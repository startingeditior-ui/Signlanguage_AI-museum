import os
import sys
import csv
import glob
import math
import cv2
import numpy as np
import mediapipe as mp

DATASET_PATH = os.path.join(os.path.dirname(__file__), "data", "asl_dataset")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "hand_landmarker.task")
CSV_PATH = os.path.join(os.path.dirname(__file__), "data", "landmarks.csv")

LABELS_NEEDED = {
    "a": "A",
    "b": "B",
    "c": "C",
    "d": "D",
    "e": "E",
    "f": "F",
    "g": "G",
    "h": "H",
    "i": "I",
    "j": "J",
    "k": "K",
    "l": "L",
    "m": "M",
    "n": "N",
    "o": "O",
    "p": "P",
    "q": "Q",
    "r": "R",
    "s": "S",
    "t": "T",
    "u": "U",
    "v": "V",
    "w": "W",
    "x": "X",
    "y": "Y",
    "z": "Z",
}


def normalize_landmarks(landmarks):
    pts = []
    for i in range(21):
        pts.append([landmarks[i * 3], landmarks[i * 3 + 1], landmarks[i * 3 + 2]])
    wrist = pts[0]
    centered = [[p[0] - wrist[0], p[1] - wrist[1], p[2] - wrist[2]] for p in pts]
    max_dist = max(math.sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2) for p in centered)
    if max_dist < 1e-6:
        return landmarks
    result = []
    for p in centered:
        result.extend([p[0] / max_dist, p[1] / max_dist, p[2] / max_dist])
    return result


def create_landmarker():
    base_options = mp.tasks.BaseOptions(model_asset_path=MODEL_PATH)
    options = mp.tasks.vision.HandLandmarkerOptions(
        base_options=base_options,
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
        num_hands=1,
        min_hand_detection_confidence=0.3,
        min_hand_presence_confidence=0.3,
        min_tracking_confidence=0.3,
    )
    return mp.tasks.vision.HandLandmarker.create_from_options(options)


def process_image(landmarker, image_path):
    img = cv2.imread(image_path)
    if img is None:
        return None

    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    angles = [0, 5, -5, 10, -10]
    for angle in angles:
        if angle != 0:
            h, w = rgb.shape[:2]
            M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0)
            rotated = cv2.warpAffine(rgb, M, (w, h),
                                     borderMode=cv2.BORDER_REFLECT)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB,
                                data=rotated)
        else:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        result = landmarker.detect(mp_image)

        if result.hand_landmarks and len(result.hand_landmarks) > 0:
            hand = result.hand_landmarks[0]
            vector = []
            for lm in hand:
                vector.extend([lm.x, lm.y, lm.z])
            return normalize_landmarks(vector)

    return None


def main():
    if not os.path.exists(MODEL_PATH):
        print(f"ERROR: Model file not found at {MODEL_PATH}")
        print("Download it from: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task")
        sys.exit(1)

    if not os.path.exists(DATASET_PATH):
        print(f"ERROR: Dataset not found at {DATASET_PATH}")
        print("Download from: https://www.kaggle.com/datasets/ayuraj/asl-dataset")
        sys.exit(1)

    os.makedirs(os.path.dirname(CSV_PATH), exist_ok=True)

    print("=" * 50)
    print("  LANDMARK EXTRACTION FROM ASL DATASET")
    print("=" * 50)
    print()

    landmarker = create_landmarker()
    print("HandLandmarker loaded successfully.")
    print()

    total_found = 0
    total_failed = 0
    class_counts = {}
    rows = []

    for folder_name, label in sorted(LABELS_NEEDED.items()):
        folder_path = os.path.join(DATASET_PATH, folder_name)
        if not os.path.isdir(folder_path):
            print(f"  SKIP: folder '{folder_name}' not found")
            continue

        images = sorted(glob.glob(os.path.join(folder_path, "*.jpeg")))
        if not images:
            print(f"  SKIP: no .jpeg files in '{folder_name}'")
            continue

        found = 0
        failed = 0

        for img_path in images:
            vector = process_image(landmarker, img_path)
            if vector is not None:
                rows.append(vector + [label])
                found += 1
                total_found += 1
            else:
                failed += 1
                total_failed += 1

        class_counts[label] = found
        status = "OK" if found > 0 else "WARN"
        print(f"  [{status}] {label}: {found}/{len(images)} detected ({failed} missed)")

    landmarker.close()

    with open(CSV_PATH, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerows(rows)

    print()
    print("=" * 50)
    print(f"  EXTRACTION COMPLETE")
    print(f"  Total: {total_found} extracted, {total_failed} failed")
    print(f"  Saved to: {CSV_PATH}")
    print()
    print("  Per class:")
    for label, count in sorted(class_counts.items()):
        print(f"    {label}: {count}")
    print("=" * 50)


if __name__ == "__main__":
    main()
