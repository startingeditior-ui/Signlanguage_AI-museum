import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report
from sklearn.utils.class_weight import compute_class_weight
import tensorflow as tf
from tensorflow import keras

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "landmarks.csv")
MODEL_DIR = os.path.join(os.path.dirname(__file__), "data")
MODEL_KERAS = os.path.join(MODEL_DIR, "sign_model.h5")
MODEL_TFJS_DIR = os.path.join(os.path.dirname(__file__), "..", "web", "public", "model")


NULL_OPTIONAL_KEYS = {
    "noise_shape", "seed",
    "kernel_regularizer", "bias_regularizer", "activity_regularizer",
    "kernel_constraint", "bias_constraint",
    "beta_regularizer", "gamma_regularizer",
    "beta_constraint", "gamma_constraint",
}


def clean_config(obj):
    if obj is None or isinstance(obj, (int, float, str, bool)):
        return obj
    if isinstance(obj, dict):
        if obj.get("class_name") == "DTypePolicy":
            return obj.get("config", {}).get("name", "float32")
        if "module" in obj and "class_name" in obj:
            return {"class_name": obj["class_name"],
                    "config": clean_config(obj.get("config", {}))}
        return {k: clean_config(v) for k, v in obj.items()
                if k not in ("module", "registered_name")
                and not (k in NULL_OPTIONAL_KEYS and v is None)}
    if isinstance(obj, list):
        return [clean_config(item) for item in obj]
    return obj


def load_data():
    df = pd.read_csv(DATA_PATH, header=None)
    X = df.iloc[:, :-1].values.astype(np.float32)
    y = df.iloc[:, -1].values

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    num_classes = len(label_encoder.classes_)

    print(f"Loaded {len(X)} samples, {num_classes} classes: {list(label_encoder.classes_)}")
    print(f"Samples per class:")
    for cls in label_encoder.classes_:
        count = np.sum(y == cls)
        print(f"  {cls}: {count}")

    return X, y_encoded, label_encoder, num_classes


def build_model(input_dim, num_classes):
    model = keras.Sequential([
        keras.layers.Input(shape=(input_dim,)),
        keras.layers.Dense(512, activation="relu"),
        keras.layers.BatchNormalization(),
        keras.layers.Dropout(0.4),
        keras.layers.Dense(256, activation="relu"),
        keras.layers.BatchNormalization(),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(128, activation="relu"),
        keras.layers.BatchNormalization(),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(64, activation="relu"),
        keras.layers.Dropout(0.2),
        keras.layers.Dense(32, activation="relu"),
        keras.layers.Dense(num_classes, activation="softmax"),
    ])
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def main():
    X, y, le, num_classes = load_data()

    print(f"\nOriginal dataset: {len(X)} samples")
    noise_factor = 0.01
    num_augment = 3
    X_aug_list = [X]
    y_aug_list = [y]
    for _ in range(num_augment):
        noise = np.random.normal(0, noise_factor, X.shape).astype(np.float32)
        X_aug_list.append(X + noise)
        y_aug_list.append(y.copy())
    X = np.vstack(X_aug_list)
    y = np.concatenate(y_aug_list)
    print(f"After augmentation ({num_augment}x noisy copies): {len(X)} samples")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"\nTrain: {len(X_train)}, Test: {len(X_test)}")

    class_weights = compute_class_weight(
        class_weight="balanced",
        classes=np.arange(num_classes),
        y=y_train,
    )
    class_weight_dict = dict(enumerate(class_weights))
    print(f"Class weights: { {le.classes_[k]: round(v, 2) for k, v in class_weight_dict.items()} }")

    model = build_model(X.shape[1], num_classes)
    model.summary()

    print("\nTraining...")
    model.fit(
        X_train, y_train,
        epochs=120,
        batch_size=16,
        validation_split=0.15,
        class_weight=class_weight_dict,
        callbacks=[
            keras.callbacks.EarlyStopping(patience=20, restore_best_weights=True),
        ],
    )

    print("\nEvaluating...")
    loss, acc = model.evaluate(X_test, y_test)
    print(f"Test accuracy: {acc:.4f}")

    y_pred = np.argmax(model.predict(X_test), axis=1)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    model.save(MODEL_KERAS)
    print(f"\nKeras model saved to: {MODEL_KERAS}")

    os.makedirs(MODEL_TFJS_DIR, exist_ok=True)

    import json
    labels_path = os.path.join(MODEL_TFJS_DIR, "labels.json")
    with open(labels_path, "w") as f:
        json.dump(list(le.classes_), f)
    print(f"Labels saved to: {labels_path}")

    try:
        import tensorflowjs as tfjs
        tfjs.converters.save_keras_model(model, MODEL_TFJS_DIR)
        print(f"TF.js model saved to: {MODEL_TFJS_DIR}")
    except Exception:
        print("\nConverting to TF.js manually...")
        weights_data = bytearray()
        all_weights = []
        byte_offset = 0
        for layer in model.layers:
            ws = layer.get_weights()
            if not ws:
                continue
            weight_names = []
            if len(ws) == 2:
                weight_names = [layer.name + "/kernel", layer.name + "/bias"]
            elif len(ws) == 1:
                weight_names = [layer.name + "/kernel"]
            elif len(ws) == 4:
                weight_names = [
                    layer.name + "/gamma",
                    layer.name + "/beta",
                    layer.name + "/moving_mean",
                    layer.name + "/moving_variance",
                ]
            for name, w in zip(weight_names, ws):
                arr = w.astype(np.float32)
                byte_length = arr.nbytes
                all_weights.append({
                    "name": name,
                    "shape": list(arr.shape),
                    "dtype": "float32",
                    "byteOffset": byte_offset,
                })
                byte_offset += byte_length
                weights_data.extend(arr.tobytes())

        import json

        weights_bin = os.path.join(MODEL_TFJS_DIR, "group1-shard1of1.bin")
        with open(weights_bin, "wb") as f:
            f.write(weights_data)

        layers = [{
            "class_name": "InputLayer",
            "config": {"batch_input_shape": [None, X.shape[1]], "dtype": "float32", "name": "input_1"},
            "name": "input_1",
            "inbound_nodes": None,
        }]
        for layer in model.layers:
            raw_cfg = layer.get_config()
            layer_cfg = {
                "class_name": layer.__class__.__name__,
                "config": clean_config(raw_cfg),
                "name": layer.name,
                "inbound_nodes": None,
            }
            layers.append(layer_cfg)

        topology = {
            "class_name": "Sequential",
            "config": {"name": "sequential", "layers": layers},
            "keras_version": "2.15.0",
            "backend": "tensorflow",
        }

        model_json = {
            "format": "layers-model",
            "generatedBy": "keras v2.15.0",
            "convertedBy": None,
            "modelTopology": topology,
            "weightsManifest": [{
                "paths": ["group1-shard1of1.bin"],
                "weights": all_weights,
            }],
        }
        model_json_path = os.path.join(MODEL_TFJS_DIR, "model.json")
        with open(model_json_path, "w") as f:
            json.dump(model_json, f)
        print(f"TF.js model saved to: {MODEL_TFJS_DIR}")

    print("\nGenerating live benchmark statistics for frontend...")
    try:
        from evaluate_model import main as evaluate_main
        evaluate_main()
    except Exception as eval_err:
        print(f"Note: Could not run evaluate_model automatically ({eval_err})")

    print("\nDone! Copy web/public/model/ files to your deployment.")


if __name__ == "__main__":
    main()
