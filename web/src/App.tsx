import { useState, useCallback, useRef } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import type { AppMode, Prediction, LandmarkVector } from "./types";
import type { Lang } from "./utils/i18n";
import { translations, LanguageContext } from "./utils/i18n";
import { useHandTracking } from "./hooks/useHandTracking";
import { useClassifier } from "./hooks/useClassifier";
import { Layout } from "./components/Layout";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { Camera } from "./components/Camera";
import { LandmarkCanvas } from "./components/LandmarkCanvas";
import { SignDisplay } from "./components/SignDisplay";
import { ServiceCounter } from "./components/ServiceCounter";
import { SentenceBuilder } from "./components/SentenceBuilder";
import { LearnMode } from "./components/LearnMode";
import { DataCollector } from "./components/DataCollector";
import { HowItWorks } from "./components/HowItWorks";
import { ModeToggle } from "./components/ModeToggle";
import { AttractMode } from "./components/AttractMode";

const VIDEO_WIDTH = 640;
const VIDEO_HEIGHT = 480;
const IDLE_TIMEOUT_MS = 25000;

function LoadingOverlay({ text }: { text: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ivory">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-teal border-t-transparent animate-spin" />
        <p className="text-plum/60 text-lg font-medium">{text}</p>
        <p className="text-plum/30 text-sm mt-2">
          {translations.en.firstLoad}
        </p>
      </div>
    </div>
  );
}

function ErrorOverlay({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ivory">
      <div className="text-center max-w-md mx-4">
        <div className="text-5xl mb-4">⚠️</div>
        <p className="text-coral text-lg font-bold mb-2">{translations.en.somethingWrong}</p>
        <p className="text-plum/60 text-sm">{message}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 rounded-xl bg-teal text-white font-medium hover:bg-primary-dark transition shadow-warm"
        >
          {translations.en.retry}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<AppMode>("counter");
  const [lang, setLang] = useState<Lang>("en");
  const [handResult, setHandResult] = useState<HandLandmarkerResult | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [currentLandmarks, setCurrentLandmarks] = useState<LandmarkVector | null>(null);
  const [handDetected, setHandDetected] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const frameCountRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoaded: handLoaded, isLoading: handLoading, error: handError, detect, extractLandmarks } =
    useHandTracking();
  const { isLoading: modelLoading, isDemoMode, error: modelError, predict } =
    useClassifier();

  const t = translations[lang];

  const resetIdleTimer = useCallback(() => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => setIsIdle(true), IDLE_TIMEOUT_MS);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === "en" ? "ta" : "en"));
  }, []);

  const handleFrame = useCallback(
    (video: HTMLVideoElement) => {
      const result = detect(video);
      setHandResult(result);

      frameCountRef.current += 1;
      if (frameCountRef.current % 3 !== 0) return;

      if (!result) {
        setPrediction(null);
        setCurrentLandmarks(null);
        setHandDetected(false);
        resetIdleTimer();
        return;
      }

      const landmarks = extractLandmarks(result);
      if (!landmarks) {
        setPrediction(null);
        setCurrentLandmarks(null);
        setHandDetected(false);
        resetIdleTimer();
        return;
      }

      setCurrentLandmarks(landmarks);
      setHandDetected(true);

      if (mode !== "collect") {
        const pred = predict(landmarks);
        setPrediction(pred);
        if (pred) {
          resetIdleTimer();
        }
      }
    },
    [detect, extractLandmarks, predict, resetIdleTimer, mode]
  );

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode);
    setPrediction(null);
  }, []);

  if (handLoading || modelLoading) {
    return (
      <LoadingOverlay
        text={handLoading && !modelLoading ? t.loadingHand : t.loadingModel}
      />
    );
  }

  if (handError || modelError) {
    return <ErrorOverlay message={handError || modelError || "Unknown error"} />;
  }

  if (!hasStarted) {
    return (
      <LanguageContext.Provider value={{ lang, t }}>
        <WelcomeScreen onStart={() => setHasStarted(true)} />
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, t }}>
      <Layout lang={lang} onToggleLang={toggleLang}>
        {isDemoMode && (
          <div className="mb-4 p-3 rounded-xl bg-sunflower/15 border border-sunflower/30 text-center">
            <p className="text-sm font-medium text-plum/70">
              {t.noModel}
            </p>
            <p className="text-xs text-plum/40 mt-1">
              {t.runCollect} <code className="px-1.5 py-0.5 rounded bg-plum/5 font-mono">python collect_data.py</code> {t.thenTrain} <code className="px-1.5 py-0.5 rounded bg-plum/5 font-mono">python train_model.py</code> {t.inMlFolder}
            </p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <ModeToggle mode={mode} onModeChange={handleModeChange} />
              <div className="flex items-center gap-3 text-xs text-plum/50">
                <button
                  onClick={() => setIsActive(!isActive)}
                  className={`px-3 py-1.5 rounded-xl font-medium transition ${
                    isActive
                      ? "bg-mint/15 text-mint font-bold"
                      : "bg-plum/5 text-plum/40"
                  }`}
                >
                  {isActive ? t.cameraActive : t.cameraPaused}
                </button>
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden shadow-warm-lg border-2 border-teal/30 bg-black">
              <Camera onFrame={handleFrame} isActive={isActive} />
              <LandmarkCanvas
                handResult={handResult}
                videoWidth={VIDEO_WIDTH}
                videoHeight={VIDEO_HEIGHT}
              />
              {isIdle && isActive && <AttractMode onDismiss={resetIdleTimer} />}
            </div>

            {!handLoaded && mode !== "collect" && (
              <p className="text-center text-sunflower text-xs font-medium">
                Hand tracking model still loading... Detection may be limited.
              </p>
            )}
          </div>

          <div className="w-full lg:w-80 flex flex-col gap-4">
            {mode === "collect" ? (
              <DataCollector landmarks={currentLandmarks} isHandDetected={handDetected} />
            ) : (
              <>
                <SignDisplay prediction={prediction} />
                {mode === "learn" && (
                  <LearnMode prediction={prediction} />
                )}
              </>
            )}
          </div>
        </div>

        {/* Dynamic Mode Content Area */}
        <div className="mt-8">
          {mode === "counter" && (
            <ServiceCounter
              prediction={prediction}
              currentLabel={prediction?.label ?? null}
            />
          )}

          {mode === "interpret" && (
            <SentenceBuilder currentLabel={prediction?.label ?? null} />
          )}
        </div>

        <div className="mt-8">
          <HowItWorks />
        </div>
      </Layout>
    </LanguageContext.Provider>
  );
}
