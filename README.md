# Sign Language Interpreter

A real-time American Sign Language (ASL) interpreter that runs entirely in the browser. Hold an ASL letter sign up to your webcam and the app reads it live, showing the detected letter with a confidence score — and can speak it aloud. Also includes a "Learn Mode" for practicing signs and a "Collect Mode" for gathering new training data.

## How it works

1. Your webcam captures your hand.
2. **MediaPipe Hands** extracts 21 landmark points from your hand (fingertips, knuckles, wrist).
3. A **TensorFlow.js** neural network classifies the landmark pattern into one of the trained signs.
4. The recognized letter appears on screen with a confidence meter and a live skeleton overlay.

## Repo layout

| Path | What it is |
|---|---|
| `web/` | The browser app — React 19 + TypeScript + Vite + Tailwind |
| `web/public/model/` | The **trained model** shipped with the repo (TF.js format: `model.json`, `group1-shard1of1.bin`, `labels.json`) |
| `web/public/collector.html` | Standalone browser-based data collector (no Python needed) |
| `ml/` | Python pipeline for collecting data and retraining the model |
| `ml/data/landmarks.csv` | Already-collected training data (21 landmarks × 3 coords + label per row) |
| `ml/models/hand_landmarker.task` | MediaPipe hand-tracking model (needed for the Python data tools) |
| `documents/` | Planning docs and project metadata |

## Prerequisites

- **Node.js** 22 LTS or newer (Vite 8 needs `^20.19` or `>=22.12`).
- **A webcam** (any built-in or USB camera).
- **Internet on first load** — MediaPipe WASM files and the hand-tracking model are fetched from a CDN the first time the page loads. After that they are cached by the browser.
- **Python 3.10** — only needed for the optional "retrain the model" section. TensorFlow on Windows is verified with Python 3.10; 3.8–3.12 also generally works.
- **Git** — to clone the repository.

> **Important — camera access needs a "secure context"**: browsers block webcam access on plain `file://` pages. You **cannot** double-click `index.html` and get the camera to work. Always serve the app through `localhost` (which browsers treat as secure). Everything below already does this.

## Quick start — run the app on your laptop

```bash
# 1. Get the code
git clone <repo-url>
cd <repo-folder>

# 2. Install the web app dependencies
cd web
npm install

# 3. Start the dev server
npm run dev
```

- Open the URL Vite prints (default: **http://localhost:5173**).
- Allow the camera permission prompt when the browser asks.
- Click **Start Experience**, then hold up an ASL sign in front of the camera.

This uses the model already shipped in `web/public/model/` — no training needed.

## Deploy to other laptops (build once, then just serve)

You only need this if you want to run the app on additional machines (e.g. a booth demo) without cloning the repo there.

```bash
# 1. Build once on any machine with Node
cd web
npm install
npm run build
```

This produces a self-contained `web/dist/` folder (HTML, JS, CSS, and the trained model).

```bash
# 2. Copy web/dist/ to the target laptop
# 3. Serve it locally from inside the dist folder (pick one):
npx serve -l 5000        # if Node is installed
python -m http.server 5000   # if only Python is installed
```

Then open **http://localhost:5000** in Chrome or Edge, allow the camera, and sign.

## Retrain the model (optional)

The repo already ships a trained model, so you only need this to **add signs** or **improve accuracy** with your own data.

### 1. Set up Python

```bash
cd ml

# Create a virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# (macOS / Linux)
# python -m venv venv
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

The MediaPipe hand-tracking model is already at `ml/models/hand_landmarker.task`. If it's ever missing, download it from:
`https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task`

### 2. Collect training data

Aim for **50–100 samples per sign**, varying angle and distance slightly each time. Two ways to collect:

**Option A — Python tool (recommended):**
```bash
cd ml
python collect_data.py
```
Controls: press the key shown on screen to switch signs (e.g. `1` → A, `2` → B, `b` → SPACE), press **`s`** to save the current frame's sample, press **`q`** to quit. Samples are appended to `ml/data/landmarks.csv`. Use `--clear` to start fresh: `python collect_data.py --clear`.

**Option B — Browser tool:** start the web app (`cd web && npm run dev`) and open **http://localhost:5173/collector.html**. Same workflow, but you download the CSV when done and save it as `ml/data/landmarks.csv`.

### 3. Train the model

```bash
cd ml
python train_model.py
```

This loads `ml/data/landmarks.csv`, applies data augmentation and class weighting, trains a neural network, prints a test accuracy report, and then:
- Saves the Keras model to `ml/data/sign_model.h5`
- Exports the TensorFlow.js model + `labels.json` to `web/public/model/` (what the web app loads)

Reload the web app — it now uses your new model.

### 4. Re-export an existing model (optional)

If you trained a model separately and only have the `.h5` file, re-export it to TF.js:

```bash
cd ml
python reexport_tfjs.py
```

Run `python reexport_tfjs.py --help` for custom input/output paths.

## Data format

- `ml/data/landmarks.csv` rows contain **64 values**: 63 numbers (21 hand landmarks × x/y/z, normalized relative to the wrist) followed by a **label** column (`A`–`Z` or `SPACE`).
- The file has **no header**.
- The browser collector's "Load CSV" button expects this same format.

## Troubleshooting

| Problem | Fix |
|---|---|
| App shows a "no model / demo mode" banner | `web/public/model/` is missing or incomplete. Re-run training (`python train_model.py`) to regenerate `model.json`, the `.bin` weights, and `labels.json`. |
| Camera doesn't start | The page must be served via `http://localhost`, not opened from `file://`. Check the browser's camera permission (Chrome/Edge settings → Site permissions). Try a different browser if stuck. |
| First load is slow or blank | MediaPipe WASM + hand model are downloaded from a CDN on first load. Wait a few seconds and make sure you have internet. |
| `npm install` then build fails with a `@tailwindcss/vite` / `tailwindcss` error | The project uses Tailwind CSS, and these two packages are declared in `package.json`. If your installed version is stale, run `npm install` again or `npm install -D tailwindcss @tailwindcss/vite`. |
| TensorFlow install fails on Windows | Stick to the Python 3.10 virtual environment described above (verified for Windows). `tensorflowjs` is only needed if you want to use the CLI converter instead of `train_model.py`'s built-in export: `pip install tensorflowjs==4.22.0 --no-deps`. |
| Poor recognition / wrong letters | Collect more samples for the weak signs (aim for 100+/sign, vary angles), then retrain. Good lighting helps hand tracking a lot. |

## Project docs

- `documents/sign_language_interpreter_plan.md` — original project plan and concept
- `documents/sign_language_deployment_ui_plan.md` — deployment and UI/UX plan
- `documents/project_metadata.json` — exhibit metadata (purpose, features, keywords)
