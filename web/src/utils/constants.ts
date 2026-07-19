import type { SignReference } from "../types";

export const SIGN_LABELS = [
  "A",
  "B",
  "C",
  "D",
  "I",
  "L",
  "O",
  "V",
  "W",
  "Y",
] as const;

export const SIGN_REFERENCES: SignReference[] = [
  { label: "A", emoji: "\u270A", description: "Closed fist, thumb on side" },
  { label: "B", emoji: "\u{1F590}\uFE0F", description: "Four fingers up, thumb tucked" },
  { label: "C", emoji: "\u{1F91E}", description: "Curved hand like holding a ball" },
  { label: "D", emoji: "\u261D\uFE0F", description: "Index up, other fingers touch thumb" },
  { label: "I", emoji: "\u{1F447}", description: "Pinky up, other fingers closed" },
  { label: "L", emoji: "\u{1F44D}", description: "Index and thumb form L shape" },
  { label: "O", emoji: "\u{1F90F}", description: "All fingertips touch thumb tip" },
  { label: "V", emoji: "\u270C\uFE0F", description: "Index and middle finger spread (peace)" },
  { label: "W", emoji: "\u{1F596}", description: "Three fingers up (index, middle, ring)" },
  { label: "Y", emoji: "\u{1F919}", description: "Thumb and pinky extended" },
];

export const CONFIDENCE_THRESHOLD = 0.3;
export const CONFIDENCE_HYSTERESIS = 0.15;
export const SMOOTHING_WINDOW = 8;
export const COMMIT_DELAY_MS = 500;
export const LANDMARK_COUNT = 21;
export const FEATURE_DIMENSION = LANDMARK_COUNT * 3;
