import { useRef, useCallback, useState, useEffect } from "react";
import {
  HandLandmarker,
  FilesetResolver,
  type HandLandmarkerResult,
} from "@mediapipe/tasks-vision";
import type { LandmarkVector } from "../types";
import { LANDMARK_COUNT } from "../utils/constants";
import { normalizeLandmarks } from "../utils/preprocess";

interface UseHandTrackingReturn {
  handLandmarker: HandLandmarker | null;
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  detect: (video: HTMLVideoElement) => HandLandmarkerResult | null;
  extractLandmarks: (result: HandLandmarkerResult) => LandmarkVector | null;
}

export function useHandTracking(): UseHandTrackingReturn {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setIsLoading(true);
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.3,
        });

        if (!cancelled) {
          handLandmarkerRef.current = handLandmarker;
          setIsLoaded(true);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load hand tracking model"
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

  const detect = useCallback(
    (video: HTMLVideoElement): HandLandmarkerResult | null => {
      if (!handLandmarkerRef.current || !video || video.readyState < 2) {
        return null;
      }
      try {
        const result = handLandmarkerRef.current.detectForVideo(
          video,
          performance.now()
        );
        return result;
      } catch {
        return null;
      }
    },
    []
  );

  const extractLandmarks = useCallback(
    (result: HandLandmarkerResult): LandmarkVector | null => {
      if (!result.landmarks || result.landmarks.length === 0) return null;

      const hand = result.landmarks[0];
      if (hand.length !== LANDMARK_COUNT) return null;

      const vector: number[] = [];
      for (const lm of hand) {
        vector.push(lm.x, lm.y, lm.z);
      }
      return normalizeLandmarks(vector);
    },
    []
  );

  return { handLandmarker: handLandmarkerRef.current, isLoaded, isLoading, error, detect, extractLandmarks };
}
