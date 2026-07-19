import { useState, useCallback, useRef } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import type { AppMode, Prediction } from "./types";
import { useHandTracking } from "./hooks/useHandTracking";
import { useClassifier } from "./hooks/useClassifier";
import { Layout } from "./components/Layout";
import { Camera } from "./components/Camera";
import { LandmarkCanvas } from "./components/LandmarkCanvas";
import { SignDisplay } from "./components/SignDisplay";
import { SentenceBuilder } from "./components/SentenceBuilder";
import { LearnMode } from "./components/LearnMode";
import { HowItWorks } from "./components/HowItWorks";
import { ModeToggle } from "./components/ModeToggle";

const VIDEO_WIDTH = 640;
const VIDEO_HEIGHT = 480;

function LoadingOverlay({ text }: { text: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ivory">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-periwinkle border-t-transparent animate-spin" />
        <p className="text-plum/60 text-lg font-medium">{text}</p>
        <p className="text-plum/30 text-sm mt-2">
          First load downloads ~5MB of AI models (cached after)
        </p>
      </div>
    </div>
  );
}

function ErrorOverlay({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ivory">
      <div className="text-center max-w-md mx-4">
        <div className="text-5xl mb-4">!</div>
        <p className="text-coral text-lg font-bold mb-2">Something went wrong</p>
        <p className="text-plum/60 text-sm">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 rounded-xl bg-periwinkle text-white font-medium hover:bg-primary-dark transition shadow-warm"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<AppMode>("interpret");
  const [handResult, setHandResult] = useState<HandLandmarkerResult | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [isActive, setIsActive] = useState(true);
  const frameCountRef = useRef(0);

  const { isLoaded: handLoaded, isLoading: handLoading, error: handError, detect, extractLandmarks } =
    useHandTracking();
  const { isLoading: modelLoading, isDemoMode, error: modelError, predict } =
    useClassifier();

  const handleFrame = useCallback(
    (video: HTMLVideoElement) => {
      const result = detect(video);
      setHandResult(result);

      frameCountRef.current += 1;
      if (frameCountRef.current % 3 !== 0) return;

      if (!result) {
        setPrediction(null);
        return;
      }

      const landmarks = extractLandmarks(result);
      if (!landmarks) {
        setPrediction(null);
        return;
      }

      const pred = predict(landmarks);
      setPrediction(pred);
    },
    [detect, extractLandmarks, predict]
  );

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === "interpret" ? "learn" : "interpret"));
  }, []);

  if (handLoading || modelLoading) {
    return (
      <LoadingOverlay
        text={handLoading && !modelLoading ? "Loading hand tracking AI..." : "Loading classifier model..."}
      />
    );
  }

  if (handError || modelError) {
    return <ErrorOverlay message={handError || modelError || "Unknown error"} />;
  }

  return (
    <Layout>
      {isDemoMode && (
        <div className="mb-4 p-3 rounded-xl bg-sunflower/15 border border-sunflower/30 text-center">
          <p className="text-sm font-medium text-plum/70">
            No trained model found — hand tracking is active but sign prediction requires training data.
          </p>
          <p className="text-xs text-plum/40 mt-1">
            Run <code className="px-1.5 py-0.5 rounded bg-plum/5 font-mono">python collect_data.py</code> then <code className="px-1.5 py-0.5 rounded bg-plum/5 font-mono">python train_model.py</code> in the ml/ folder.
          </p>
        </div>
      )}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <ModeToggle mode={mode} onToggle={toggleMode} />
            <div className="flex items-center gap-3 text-xs text-plum/50">
              <button
                onClick={() => setIsActive(!isActive)}
                className={`px-3 py-1.5 rounded-xl font-medium transition ${
                  isActive
                    ? "bg-mint/15 text-mint"
                    : "bg-plum/5 text-plum/40"
                }`}
              >
                {isActive ? "Live" : "Paused"}
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-warm-lg border-2 border-teal/30">
            <Camera onFrame={handleFrame} isActive={isActive} />
            <LandmarkCanvas
              handResult={handResult}
              videoWidth={VIDEO_WIDTH}
              videoHeight={VIDEO_HEIGHT}
            />
          </div>

          {!handLoaded && (
            <p className="text-center text-sunflower text-xs font-medium">
              Hand tracking model still loading... Detection may be limited.
            </p>
          )}
        </div>

        <div className="w-full lg:w-80 flex flex-col gap-4">
          <SignDisplay prediction={prediction} />

          {mode === "interpret" ? (
            <SentenceBuilder currentLabel={prediction?.label ?? null} />
          ) : (
            <LearnMode prediction={prediction} />
          )}
        </div>
      </div>

      <div className="mt-6">
        <HowItWorks />
      </div>
    </Layout>
  );
}
