# Sign Language Interpreter — Deployment & UI/UX Plan
### AI Museum — Zone 5 Project (based on the `Signlanguage_AI-museum-main` codebase)

---

## 1. What's Actually In The Project (Confirmed From Code)

- **Framework**: React 19 + TypeScript + Vite — a genuinely modern, well-structured setup.
- **Hand tracking**: `@mediapipe/tasks-vision` — runs fully in-browser (WASM), no server needed.
- **Classification**: `@tensorflow/tfjs` loading a pre-trained Keras model already converted to
  TensorFlow.js format (`web/public/model/model.json` + `labels.json` + weight shard).
- **Trained signs**: A, B, C, D, I, L, O, V, W, Y — 10 classes, ~218 samples/class already collected
  and trained (`ml/data/landmarks.csv`, 2,180 rows).
- **Two modes already built**: Interpret Mode (`SentenceBuilder`) and Learn Mode (`LearnMode`) —
  matching the original project plan exactly.
- **Key insight**: this is a **fully static website**. Once built, there is no Python backend to
  run at the booth — Python is only needed on the machine that *trains* the model, not the ones
  that *demo* it.

---

## 2. Deployment Plan — Running This on Multiple Laptops

### Important technical note: camera access needs a "secure context"
Browsers block webcam access (`getUserMedia`) on plain `file://` pages for security reasons.
This means you **cannot** just double-click `index.html` and expect the camera to work — the site
must be served through `localhost` (which browsers always treat as secure) or real HTTPS.
This single fact drives the whole deployment approach below.

### Step 1 — Build once (on your main development laptop)
```bash
cd web
npm install
npm run build
```
This produces a `web/dist/` folder — this is the entire, self-contained website (HTML, JS, CSS,
and the trained model files already bundled in, since they live under `public/model/`).

### Step 2 — Get the built site onto each laptop
Two options, pick based on what's easiest for your team:

- **Option A — Copy the built folder (recommended for booth laptops)**
  Copy the whole `web/dist/` folder to a USB drive, then onto each of the 3 laptops
  (Victus, TUF, Lenovo). This is the smallest, simplest thing to move — no need to copy the `ml/`
  folder, `node_modules`, or any Python dependencies onto the demo laptops at all.

- **Option B — Clone the whole repo and build on each laptop**
  Only do this if you expect to make UI changes directly on multiple machines. Otherwise it's
  unnecessary extra setup (Node install + `npm install` on every laptop) for something that just
  needs to *run*.

### Step 3 — Serve the site locally on each laptop (this is the part that makes the camera work)
On each laptop, from inside the copied `dist` folder, run **one** of these (whichever tool is
already available on that machine):

- **If Node.js is installed:**
  ```bash
  npx serve -l 5000
  ```
  or, if you copied the whole project (not just `dist`):
  ```bash
  npm run preview
  ```
  (this uses Vite's built-in preview server, default port 4173)

- **If only Python is installed** (likely already true, since your ML pipeline needs it):
  ```bash
  cd dist
  python -m http.server 5000
  ```

Then open **Chrome or Edge** on that laptop and go to `http://localhost:5000` (or whatever port was
shown) — allow the camera permission prompt when it appears.

### Step 4 — Recommended one-time setup per laptop
- Install **Node.js LTS** on each laptop once, ahead of the event (takes ~5 minutes, free) — this
  guarantees the `npx serve` option works everywhere regardless of Python version differences.
- Bookmark the `localhost:5000` URL and/or set the browser to open directly to it in kiosk/fullscreen
  mode, so a volunteer doesn't need to run commands live at the booth.
- Test the full flow (camera permission → hand tracking → prediction) on **each of the 3 laptops
  individually** — don't assume it behaves identically on the Lenovo's integrated webcam vs. the
  Victus/TUF's cameras.

### Step 5 — Offline considerations
- The page pulls the **Poppins** font from Google Fonts on first load (see `index.html`) — if
  venue Wi-Fi is unreliable, it gracefully falls back to system fonts (already configured in
  `index.css`), so this won't break functionality, just slightly changes the look.
- Everything else (MediaPipe WASM files, the TensorFlow.js model, all app code) is bundled locally
  in the `dist` folder — **no internet needed** for the actual sign-recognition functionality once
  built.

### Deployment Checklist
- [ ] `npm run build` completed successfully on the dev machine.
- [ ] `dist/` folder copied to all 3 laptops.
- [ ] Node.js installed on all 3 laptops (for `npx serve`), or confirmed Python fallback works.
- [ ] Camera permission tested and granted on each laptop's browser.
- [ ] Full sign-recognition flow tested on each laptop individually.
- [ ] Browser set to fullscreen/kiosk mode for the booth.

---

## 3. Current UI/UX — What's Already Working Well

- Clean, consistent color system already in place (`ivory`, `plum`, `coral`, `teal`, `sunflower`,
  `periwinkle`, `mint`) — matches the museum's established visual identity.
- Live landmark skeleton overlay (`LandmarkCanvas`) already color-codes fingertips vs. joints —
  this is genuinely good "how it works" educational design, already built.
- Confidence bar, animated glow on active prediction, and a fade-in animation system already exist.
- Both Interpret and Learn modes are functional with real feedback loops (correct/wrong, score
  tracking, speech output).

This is a strong base — the improvements below are about *polish and impact for a live event
crowd*, not fixing something broken.

---

## 4. UI/UX Improvement Plan

### Quick Wins (highest impact for lowest effort — do these first)

1. **Add a welcome/idle screen before the camera view**
   Right now the app likely jumps straight into requesting camera access on load. Add a simple
   intro screen — sign name, a "Tap to Start" button, and a one-line explainer — so the booth
   doesn't feel like it's demanding camera permission the instant someone walks up. This also gives
   you a natural moment to display your zone branding (ties in with the hero image/theme already
   created for this project).

2. **Turn `LearnMode`'s emoji references into real hand-shape visuals**
   Currently `SIGN_REFERENCES` in `constants.ts` uses emoji (✊, 🖐️, 🤞, etc.) as stand-ins for
   each sign — emoji hand shapes don't always match true ASL form and can look inconsistent across
   devices/fonts. Replace these with simple custom line-art hand-pose icons (same visual style as
   your AR kiosk's node icons) or, even better, a short reference photo/GIF of the correct sign —
   this directly improves how clearly visitors learn the actual sign.

3. **Add an idle "attract mode"**
   If no hand is detected for ~15–20 seconds, cycle the screen through a few things: rotating
   "did you know" facts about sign language, or a preview of signs the system can recognize. This
   mirrors the same idle/attract-mode pattern already built into your AR kiosk project — keeps the
   booth visually alive when nobody's actively using it.

4. **Make the confidence meter feel more alive**
   The current confidence bar (`SignDisplay`) is functional but static-feeling. Add a smoother
   animated fill transition and a color shift (e.g., dim → teal → mint as confidence rises) so
   visitors get an intuitive, game-like sense of "getting warmer" as they refine their hand shape.

### Moderate Improvements

5. **Expand `SentenceBuilder`'s feedback**
   Currently it shows a dashed border while committing a letter. Consider adding a small circular
   progress ring directly around the live confidence display (rather than just the clip-path
   effect) — a full ring filling up as the 500ms commit delay elapses gives clearer, more visible
   feedback of "hold it a little longer" to first-time users.

6. **Add a session stats footer** — e.g., *"12 signs recognized this session"* or a small
   "Signs mastered" tracker in Learn Mode — ties into the same lightweight gamification pattern
   used elsewhere in your event (crowd counter, AR discovery trail), giving your whole event a
   consistent "everything tracks a little progress" feel.

7. **Add a language toggle for on-screen labels (English / Tamil)** — a lightweight touch that
   reflects your event's earlier interest in regional-language relevance, and costs little since
   it only affects static UI text, not the model itself.

### Stretch Goals (if time remains)

8. **"Real hands, real people" carousel** on the welcome screen — a few photos of team members
   successfully using the station, to visually reassure new visitors it's easy and fun before they
   try.
9. **Sign-of-the-day highlight** — feature one sign prominently each event day with a small
   "spotlight" style card, encouraging repeat visitors to learn a new one each day of your 2-day event.
10. **Expand beyond single letters toward a couple of full words** (as noted as a stretch goal in
    the original project plan) — only pursue this if the 10-letter system is fully stable first.

---

## 5. Suggested Implementation Order

| Priority | Task | Why First |
|---|---|---|
| 1 | Deployment tested on all 3 laptops | Nothing else matters if it doesn't run at the booth |
| 2 | Welcome/idle screen | First thing every visitor sees — highest visibility impact |
| 3 | Real hand-shape visuals in Learn Mode | Directly improves the core teaching goal of the station |
| 4 | Idle attract-mode cycling | Keeps the booth lively between visitors |
| 5 | Confidence meter animation polish | Nice-to-have visual refinement |
| 6 | Session stats / language toggle / stretch ideas | Only if time remains after the above |

---

## 6. Testing Checklist Before Event Day

- [ ] Confirmed working camera + predictions on all 3 laptops, under actual venue-like lighting.
- [ ] Welcome screen doesn't block or delay camera permission unnecessarily.
- [ ] Learn Mode reference visuals are clear and match real ASL hand shapes.
- [ ] Idle attract-mode doesn't interfere with an active user mid-session.
- [ ] Fallback screen-recording ready in case of live failure (per the original project plan).

---

*Next step: run the deployment checklist (Section 2) on all 3 laptops first — this validates the
foundation before spending time on UI polish. Once confirmed working everywhere, move to the
welcome screen and Learn Mode visuals, since those affect what every single visitor sees first.*
