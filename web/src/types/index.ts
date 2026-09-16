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

export type AppMode = "counter" | "interpret" | "learn" | "collect";

export interface SignReference {
  label: string;
  emoji: string;
  description: string;
  howToSign: string;
  renderSign: () => ReactNode;
}

export type ServiceScenario = "reception" | "bank" | "hospital" | "transit";

export interface ServicePresetReply {
  id: string;
  text: string;
  category: "greeting" | "action" | "direction" | "confirmation";
  icon?: string;
}

export interface CounterMessage {
  id: string;
  sender: "visitor" | "staff";
  text: string;
  timestamp: number;
  category?: string;
  confidence?: number;
}

export interface PerClassStat {
  label: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
  accuracy: number;
}

export interface BenchmarkResultData {
  overallAccuracy: number;
  totalTestSamples: number;
  totalVocabularySize: number;
  testedLabels: string[];
  perClassStats: PerClassStat[];
  confusionMatrix?: number[][];
  modelArchitecture: string;
  domain: string;
  timestamp: string;
}
