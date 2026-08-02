import type { ReactNode } from "react";

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export type LandmarkVector = number[];

export interface Prediction {
  label: string;
  confidence: number;
}

export type AppMode = "interpret" | "learn" | "collect";

export interface SignReference {
  label: string;
  emoji: string;
  description: string;
  howToSign: string;
  renderSign: () => ReactNode;
}
