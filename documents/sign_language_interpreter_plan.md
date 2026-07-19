# Sign Language Interpreter — Project Plan
### AI Museum — Interactive Educational Station (4-Day Build)

---

## 1. Concept Overview

> An interactive station where a visitor performs a hand sign in front of a webcam, and the AI
> reads it in real time, translating it into on-screen text (and optionally speech). The station
> is designed to do two things at once: let visitors experience sign-to-text translation
> themselves, and teach them — through a visible "how it works" layer — how the AI is actually
> recognizing their hand shape.

---

## 2. Scope Definition (Critical for a 4-Day Build)

To make this genuinely finishable in 4 days, scope it deliberately:

- **In scope**: recognizing a curated set of ~10–15 **static hand signs** (a held hand shape,
  not a movement) — e.g. a subset of the alphabet.
- **Stretch goal only (Day 4, if time allows)**: 2–3 simple **motion-based word signs**
  (e.g. "hello," "thank you") — these need tracking hand movement over several frames, which is
  meaningfully harder, so treat this as a bonus, not a core requirement.
- **Choose your standard**: 
  - **ASL alphabet (recommended default)** — one-handed, extremely well-documented, fastest to
    build given the timeline.
  - **ISL (Indian Sign Language)** — more locally relevant for your audience, but many ISL
    letters use two hands, which adds complexity. Feasible with MediaPipe (it supports 2-hand
    tracking) but will take longer to collect data and tune — only choose this if your team is
    confident in the tighter timeline.
- **Suggested starter sign set (ASL, visually distinct, beginner-friendly)**: A, B, C, I, L, O, V,
  Y, plus 2–3 more of your choice. Picking visually distinct signs reduces classifier confusion
  and keeps demo accuracy high.

---

## 3. How It Works (Technical Pipeline)

1. **Capture**: webcam feed, frame by frame.
2. **Hand landmark detection**: MediaPipe Hands (pretrained, free, runs in real time on CPU)
   extracts 21 (x, y, z) points per hand — fingertips, knuckles, wrist, etc.
3. **Feature extraction**: those 21 points are flattened into a numeric feature vector
   (this is what actually gets classified — not the image itself).
4. **Classification**: a lightweight classifier (trained by your team on collected examples)
   predicts which sign the landmark pattern matches.
5. **Output**: predicted letter/word shown as on-screen text, optionally read aloud via
   text-to-speech.
6. **"How it works" overlay**: the screen also shows the raw skeleton/landmark points on top of
   the visitor's hand — this is the piece that turns it from "just a magic trick" into an actual
   teaching moment about how the AI sees their hand.

---

## 4. Tech Stack

| Component | Tool | Why |
|---|---|---|
| Hand tracking | `MediaPipe Hands` | Free, pretrained, real-time, CPU-friendly — no training needed for this part |
| Webcam capture | `OpenCV` | Standard, simple video I/O |
| Classifier | `scikit-learn` (RandomForestClassifier or simple MLP) | Trains in seconds/minutes on landmark data — no GPU needed |
| Text-to-speech | `pyttsx3` (offline) | Works fully offline — important for a 2-day event with no dependency on venue Wi-Fi |
| UI | OpenCV overlay (`cv2.putText`) for MVP, optional Tkinter/Streamlit polish if time allows | Fastest path to a working demo first |

Note: this entire pipeline is lightweight enough to run smoothly even on your **Lenovo laptop's
CPU-only setup** from the earlier hardware assessment — no GPU dependency for this project.

---

## 5. Data Collection Plan

Since you're classifying landmark coordinates (not raw images), data collection is much faster
than it sounds — you don't need thousands of images, just a few hundred landmark samples per sign.

- **Target**: ~150–300 samples per sign, collected from multiple team members (different hand
  sizes/angles improve real-world accuracy).
- **Method**: write a quick capture script (Day 1) where a team member holds a sign, presses a key
  to label it, and the script logs the 21-point landmark vector + label to a CSV. Repeat for each
  sign, varying hand position/distance slightly each time.
- **Why this is fast**: capturing 200 samples per sign takes only a few minutes per sign since
  you're just holding a pose and pressing a key repeatedly — not hand-labeling images.

---

## 6. Starter Code

### Landmark capture (data collection)
```python
import cv2
import mediapipe as mp
import csv

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)
cap = cv2.VideoCapture(0)

label = "A"  # change this per recording session
f = open("landmarks.csv", "a", newline="")
writer = csv.writer(f)

while True:
    ret, frame = cap.read()
    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)

    if results.multi_hand_landmarks:
        hand = results.multi_hand_landmarks[0]
        mp.solutions.drawing_utils.draw_landmarks(frame, hand, mp_hands.HAND_CONNECTIONS)
        row = [c for lm in hand.landmark for c in (lm.x, lm.y, lm.z)]
        if cv2.waitKey(1) & 0xFF == ord('s'):  # press 's' to save a sample
            writer.writerow(row + [label])

    cv2.imshow("Data Collection", frame)
    if cv2.waitKey(1) & 0xFF == 27:  # ESC to quit
        break

cap.release()
f.close()
```

### Training the classifier
```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

data = pd.read_csv("landmarks.csv", header=None)
X, y = data.iloc[:, :-1], data.iloc[:, -1]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

clf = RandomForestClassifier(n_estimators=100)
clf.fit(X_train, y_train)
print("Accuracy:", clf.score(X_test, y_test))

joblib.dump(clf, "sign_classifier.pkl")
```

### Live inference with on-screen translation + speech
```python
import cv2, mediapipe as mp, joblib, pyttsx3

clf = joblib.load("sign_classifier.pkl")
engine = pyttsx3.init()
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(max_num_hands=1, min_detection_confidence=0.7)
cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = hands.process(rgb)

    if results.multi_hand_landmarks:
        hand = results.multi_hand_landmarks[0]
        mp.solutions.drawing_utils.draw_landmarks(frame, hand, mp_hands.HAND_CONNECTIONS)
        row = [[c for lm in hand.landmark for c in (lm.x, lm.y, lm.z)]]
        prediction = clf.predict(row)[0]
        cv2.putText(frame, f"Sign: {prediction}", (20, 50),
                    cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 255, 0), 3)

    cv2.imshow("Sign Language Interpreter", frame)
    key = cv2.waitKey(1) & 0xFF
    if key == ord('t'):  # press 't' to hear it spoken aloud
        engine.say(prediction)
        engine.runAndWait()
    if key == 27:
        break
```

---

## 7. Interactive & Educational Design

Two modes, toggled with a key press or on-screen button:

- **Interpret Mode** (core experience): visitor signs, AI translates live on screen, with optional
  spoken output.
- **Learn Mode** (educational, playful): screen shows a reference image of a sign, visitor tries
  to match it, gets live feedback ("Correct!" / "Try again") — turns the booth into a mini lesson,
  not just a demo.
- **"How It Works" panel**: keep the landmark skeleton overlay visible at all times (as in the
  code above) — this alone does most of the educational work, since visitors can see exactly what
  the AI is "looking at."
- **Optional gamification**: a small on-screen counter — "Signs learned today: X" — encourages
  visitors to try multiple signs instead of just one.

---

## 8. 4-Day Build Schedule

### Day 1 — Setup & Data Collection
- Finalize sign set (ASL vs ISL decision, exact 10–15 signs).
- Set up MediaPipe + OpenCV pipeline, confirm webcam landmark detection works.
- Write and test the data collection script.
- Team collects 150–300 samples per sign (split this across team members for speed).

### Day 2 — Train & Validate
- Clean the dataset, train the RandomForest classifier.
- Check accuracy; identify any commonly confused signs.
- Collect extra samples for weak/confused signs if needed, retrain.
- Get the live inference loop working end-to-end (webcam → prediction → on-screen text).

### Day 3 — Build the Interactive Experience
- Add Learn Mode with reference images and correctness feedback.
- Add text-to-speech output.
- Add the landmark skeleton overlay as the permanent "how it works" visual.
- Add the simple gamification counter.

### Day 4 — Integration, Testing & Booth Prep
- Full run-through testing under actual venue-like lighting.
- Fix any misclassification issues found during testing with fresh (non-team-member) testers.
- Prepare booth signage: reference chart of the signs the system recognizes, and a short
  explainer poster of the pipeline (Section 3) for visitors who want more detail.
- Record a fallback screen-capture video in case of live failure.

---

## 9. Team Roles

- **Data Lead** — manages sign selection and data collection sessions.
- **ML Lead** — trains and tunes the classifier, handles accuracy troubleshooting.
- **Interaction Lead** — builds Learn Mode, TTS integration, and the overlay UI.
- **Testing/Booth Lead** — runs Day 4 testing with outside users, preps signage and fallback video.

---

## 10. Fallback Plan

- If a specific sign consistently misclassifies under booth lighting, quietly drop it from the
  active set rather than risk a bad live experience — a smaller, reliable sign set beats a larger,
  shaky one.
- Keep a **pre-recorded video loop** of the interpreter working correctly, playing on a small
  screen nearby, so the booth always has something working even during troubleshooting.
- Test under the **actual lighting you'll have at the venue** — hand-tracking accuracy is
  sensitive to lighting conditions, and this is the single most common cause of live-demo failure
  for this type of project.

---

## 11. Success Criteria

- [ ] Reliably recognizes at least 8–10 static signs with good accuracy under venue lighting.
- [ ] Learn Mode gives clear correct/incorrect feedback.
- [ ] Landmark overlay visibly shows visitors "how the AI sees their hand."
- [ ] Runs smoothly offline, including on the Lenovo's CPU-only hardware.
- [ ] Fallback video ready in case of live issues.

---

*Next step: Day 1 tasks should start immediately — sign set finalization and data collection are
the true time-critical path in a 4-day build. Everything downstream depends on this being done
on schedule.*
