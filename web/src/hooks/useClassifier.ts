import { useRef, useCallback, useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import type { LandmarkVector, Prediction } from "../types";
import {
  CONFIDENCE_THRESHOLD,
  CONFIDENCE_HYSTERESIS,
  SMOOTHING_WINDOW,
  FEATURE_DIMENSION,
} from "../utils/constants";

interface UseClassifierReturn {
  isLoaded: boolean;
  isLoading: boolean;
  isDemoMode: boolean;
  error: string | null;
  predict: (landmarks: LandmarkVector) => Prediction | null;
}

export function useClassifier(): UseClassifierReturn {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const modelRef = useRef<tf.LayersModel | null>(null);
  const labelsRef = useRef<string[]>([]);
  const historyRef = useRef<Array<{ label: string; confidence: number }>>([]);
  const lastOutputRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setIsLoading(true);
      try {
        await tf.ready();

        const modelUrl = "/model/model.json";
        let model: tf.LayersModel;
        try {
          model = await tf.loadLayersModel(modelUrl);
        } catch (loadErr) {
          console.error("Failed to load model from /model/model.json:", loadErr);
          if (!cancelled) {
            setIsDemoMode(true);
            setIsLoading(false);
          }
          return;
        }

        try {
          const resp = await fetch("/model/labels.json");
          if (resp.ok) {
            labelsRef.current = await resp.json();
          }
        } catch {
          console.warn("No labels.json found, using default labels");
        }

        if (!cancelled) {
          modelRef.current = model;
          setIsLoaded(true);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load classifier model"
          );
          setIsLoading(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  const predict = useCallback(
    (landmarks: LandmarkVector): Prediction | null => {
      if (!modelRef.current) return null;
      if (landmarks.length !== FEATURE_DIMENSION) return null;

      const inputTensor = tf.tensor2d([landmarks], [1, FEATURE_DIMENSION]);
      const outputTensor = modelRef.current.predict(inputTensor) as tf.Tensor;
      const probabilities = outputTensor.dataSync() as Float32Array;

      inputTensor.dispose();
      outputTensor.dispose();

      const maxIdx = probabilities.indexOf(Math.max(...probabilities));
      const confidence = probabilities[maxIdx];

      const rawLabel =
        labelsRef.current.length > maxIdx
          ? labelsRef.current[maxIdx]
          : String.fromCharCode(65 + maxIdx);

      historyRef.current.push({ label: rawLabel, confidence });
      if (historyRef.current.length > SMOOTHING_WINDOW) {
        historyRef.current.shift();
      }

      const weightedCounts = new Map<string, number>();
      const windowLen = historyRef.current.length;
      for (let i = 0; i < windowLen; i++) {
        const entry = historyRef.current[i];
        const weight = (i + 1) / windowLen;
        const prev = weightedCounts.get(entry.label) || 0;
        weightedCounts.set(entry.label, prev + weight);
      }

      let bestLabel = "";
      let bestScore = 0;
      for (const [label, score] of weightedCounts) {
        if (score > bestScore) {
          bestScore = score;
          bestLabel = label;
        }
      }

      const matchingEntries = historyRef.current.filter(
        (e) => e.label === bestLabel
      );
      const avgConfidence =
        matchingEntries.reduce((sum, e) => sum + e.confidence, 0) /
        matchingEntries.length;

      const isSameAsLast = bestLabel === lastOutputRef.current;
      const threshold = isSameAsLast ? CONFIDENCE_HYSTERESIS : CONFIDENCE_THRESHOLD;

      if (avgConfidence < threshold) {
        if (isSameAsLast) {
          lastOutputRef.current = null;
          historyRef.current = [];
        }
        return null;
      }

      lastOutputRef.current = bestLabel;
      return { label: bestLabel, confidence: avgConfidence };
    },
    []
  );

  return { isLoaded, isLoading, isDemoMode, error, predict };
}
