import cv2
import csv
import os
import sys
import math
import time
import argparse
import mediapipe as mp
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "hand_landmarker.task")

LABEL_MAP = {
    ord("1"): "A",
    ord("2"): "B",
    ord("3"): "C",
    ord("4"): "D",
    ord("5"): "E",
    ord("6"): "F",
    ord("7"): "G",
    ord("8"): "H",
    ord("9"): "I",
    ord("0"): "J",
    ord("q"): "K",
    ord("w"): "L",
    ord("e"): "M",
    ord("r"): "N",
    ord("t"): "O",
    ord("y"): "P",
    ord("u"): "Q",
    ord("i"): "R",
    ord("o"): "S",
    ord("p"): "T",
    ord("a"): "U",
    ord("s"): "V",
    ord("d"): "W",
    ord("f"): "X",
    ord("g"): "Y",
    ord("h"): "Z",
    ord("b"): "SPACE",
}

LABEL_ORDER = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
               "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "SPACE"]

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
CSV_PATH = os.path.join(DATA_DIR, "landmarks.csv")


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


def count_existing():
    counts = {label: 0 for label in LABEL_ORDER}
    if os.path.exists(CSV_PATH):
        with open(CSV_PATH, "r") as f:
            reader = csv.reader(f)
            for row in reader:
                if row:
                    label = row[-1]
                    if label in counts:
                        counts[label] += 1
    return counts


def create_landmarker():
    base_options = mp.tasks.BaseOptions(model_asset_path=MODEL_PATH)
    options = mp.tasks.vision.HandLandmarkerOptions(
        base_options=base_options,
        running_mode=mp.tasks.vision.RunningMode.VIDEO,
        num_hands=1,
        min_hand_detection_confidence=0.5,
        min_hand_presence_confidence=0.5,
        min_tracking_confidence=0.3,
    )
    return mp.tasks.vision.HandLandmarker.create_from_options(options)


def main():
    parser = argparse.ArgumentParser(description="Collect sign language training data from webcam")
    parser.add_argument("--clear", action="store_true", help="Delete existing landmarks.csv before starting")
    args = parser.parse_args()

    if not os.path.exists(MODEL_PATH):
        print(f"ERROR: Model file not found at {MODEL_PATH}")
        print("Download it from: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task")
        sys.exit(1)

    os.makedirs(DATA_DIR, exist_ok=True)

    if args.clear and os.path.exists(CSV_PATH):
        os.remove(CSV_PATH)
        print(f"Cleared old data: {CSV_PATH}")

    f = open(CSV_PATH, "a", newline="")
    writer = csv.writer(f)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("ERROR: Cannot open webcam.")
        sys.exit(1)

    landmarker = create_landmarker()

    current_label = "A"
    counts = count_existing()
    total_saved = sum(counts.values())

    print("=" * 60)
    print("  SIGN LANGUAGE DATA COLLECTION TOOL")
    print("=" * 60)
    print()
    print("  Key bindings (press letter to switch label):")
    for key_code, label in LABEL_MAP.items():
        key_char = chr(key_code)
        print(f"    '{key_char}' -> {label}")
    print()
    print("  's'  -> Save one sample of current label")
    print("  'q'  -> Quit")
    print()
    print("=" * 60)
    print()
    print("  TIP: Hold each sign at different angles and distances.")
    print("       Aim for 50-100 samples per sign.")
    print()

    start_time = time.time()

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame = cv2.flip(frame, 1)
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        timestamp_ms = int((time.time() - start_time) * 1000)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        result = landmarker.detect_for_video(mp_image, timestamp_ms)

        hand_landmarks = None
        if result.hand_landmarks and len(result.hand_landmarks) > 0:
            hand_landmarks = result.hand_landmarks[0]
            h, w, _ = frame.shape
            for lm in hand_landmarks:
                cx, cy = int(lm.x * w), int(lm.y * h)
                cv2.circle(frame, (cx, cy), 4, (46, 196, 182), -1)

            connections = mp.tasks.vision.HandLandmarksConnections.HAND_CONNECTIONS
            for conn in connections:
                s = hand_landmarks[conn.start]
                e = hand_landmarks[conn.end]
                cv2.line(frame,
                         (int(s.x * w), int(s.y * h)),
                         (int(e.x * w), int(e.y * h)),
                         (46, 196, 182), 2)

        h, w, _ = frame.shape
        cv2.rectangle(frame, (0, 0), (w, 40), (30, 30, 30), -1)
        cv2.putText(
            frame,
            f"Label: {current_label}  |  Saved: {total_saved}  |  Press 's' to save",
            (10, 28),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (255, 255, 255),
            1,
        )

        y_offset = 70
        cv2.putText(
            frame,
            "Samples per sign:",
            (10, y_offset),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.45,
            (200, 200, 200),
            1,
        )
        y_offset += 25
        col_width = 80
        max_rows = 10
        for i, label in enumerate(LABEL_ORDER):
            c = counts.get(label, 0)
            color = (0, 255, 0) if c >= 50 else (0, 180, 255) if c >= 20 else (0, 0, 255)
            prefix = ">>" if label == current_label else "  "
            col = i // max_rows
            row = i % max_rows
            x = 10 + col * col_width
            cv2.putText(
                frame,
                f"{prefix}{label}:{c:3d}",
                (x, y_offset + row * 20),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.35,
                color,
                1,
            )

        cv2.imshow("Data Collection - Press 's' to save", frame)

        key = cv2.waitKey(1) & 0xFF

        if key in LABEL_MAP:
            current_label = LABEL_MAP[key]
            print(f"[Switched] Label -> {current_label}")

        elif key == ord("s"):
            if hand_landmarks is not None:
                raw = []
                for lm in hand_landmarks:
                    raw.extend([lm.x, lm.y, lm.z])
                normalized = normalize_landmarks(raw)
                row = normalized + [current_label]
                writer.writerow(row)
                f.flush()
                total_saved += 1
                counts[current_label] = counts.get(current_label, 0) + 1
                print(f"[Saved] {current_label} (total: {total_saved})")
            else:
                print("[Warning] No hand detected, sample NOT saved.")

        elif key == ord("q"):
            break

    cap.release()
    f.close()
    landmarker.close()
    cv2.destroyAllWindows()
    print(f"\nDone. Total samples saved this session: {total_saved}")
    print(f"Data saved to: {CSV_PATH}")
    print("Next step: python train_model.py")


if __name__ == "__main__":
    main()
