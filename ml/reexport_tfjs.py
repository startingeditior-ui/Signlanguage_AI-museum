"""Re-export an existing Keras .h5 model to TF.js format.

Usage:
    python reexport_tfjs.py [--model path/to/model.h5] [--output path/to/web/public/model]
"""
import argparse
import json
import os
import numpy as np
import tensorflow as tf

from train_model import clean_config


def export(model_path: str, output_dir: str):
    print(f"Loading model from {model_path} ...")
    model = tf.keras.models.load_model(model_path)
    model.summary()

    os.makedirs(output_dir, exist_ok=True)

    # --- weights binary ---
    weights_data = bytearray()
    all_weights = []
    byte_offset = 0
    for layer in model.layers:
        ws = layer.get_weights()
        if not ws:
            continue
        if len(ws) == 2:
            names = [layer.name + "/kernel", layer.name + "/bias"]
        elif len(ws) == 1:
            names = [layer.name + "/kernel"]
        elif len(ws) == 4:
            names = [
                layer.name + "/gamma",
                layer.name + "/beta",
                layer.name + "/moving_mean",
                layer.name + "/moving_variance",
            ]
        else:
            print(f"  Skipping {layer.name} with {len(ws)} weight arrays")
            continue
        for name, w in zip(names, ws):
            arr = w.astype(np.float32)
            all_weights.append({
                "name": name,
                "shape": list(arr.shape),
                "dtype": "float32",
                "byteOffset": byte_offset,
            })
            byte_offset += arr.nbytes
            weights_data.extend(arr.tobytes())

    bin_path = os.path.join(output_dir, "group1-shard1of1.bin")
    with open(bin_path, "wb") as f:
        f.write(weights_data)
    print(f"Weights binary: {bin_path} ({len(weights_data)} bytes)")

    # --- topology ---
    input_dim = model.input_shape[-1]
    layers = [{
        "class_name": "InputLayer",
        "config": {"batch_input_shape": [None, input_dim], "dtype": "float32", "name": "input_1"},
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

    json_path = os.path.join(output_dir, "model.json")
    with open(json_path, "w") as f:
        json.dump(model_json, f)
    print(f"Model JSON:  {json_path}")

    # --- labels ---
    labels_path = os.path.join(output_dir, "labels.json")
    if os.path.exists(labels_path):
        print(f"Labels kept:  {labels_path}")
    else:
        print(f"Warning: {labels_path} not found, skipping")

    print("\nDone.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=os.path.join(os.path.dirname(__file__), "data", "sign_model.h5"))
    parser.add_argument("--output", default=os.path.join(os.path.dirname(__file__), "..", "web", "public", "model"))
    args = parser.parse_args()
    export(args.model, args.output)
