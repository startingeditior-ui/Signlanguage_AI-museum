import { useState, useEffect, useRef, useCallback } from "react";
import { speak, stopSpeaking } from "../utils/speech";
import { COMMIT_DELAY_MS } from "../utils/constants";
import { useTranslation } from "../utils/i18n";

interface SentenceBuilderProps {
  currentLabel: string | null;
}

const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function SentenceBuilder({ currentLabel }: SentenceBuilderProps) {
  const [sentence, setSentence] = useState<string[]>([]);
  const [committedLabel, setCommittedLabel] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [signCount, setSignCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLabelRef = useRef<string | null>(null);
  const { t } = useTranslation();

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!currentLabel) {
      clearTimer();
      lastLabelRef.current = null;
      return;
    }

    if (currentLabel !== lastLabelRef.current) {
      clearTimer();
      lastLabelRef.current = currentLabel;
      setProgress(0);

      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        setProgress(Math.min(elapsed / COMMIT_DELAY_MS, 1));
      }, 16);

      timerRef.current = setTimeout(() => {
        clearInterval(interval);
        setProgress(1);
        setCommittedLabel(currentLabel);
        setSentence((prev) => [...prev, currentLabel]);
        setSignCount((c) => c + 1);
        clearTimer();
      }, COMMIT_DELAY_MS);

      return () => clearInterval(interval);
    }
  }, [currentLabel, clearTimer]);

  const handleSpeak = useCallback(() => {
    if (sentence.length > 0) {
      speak(sentence.join(" "));
    }
  }, [sentence]);

  const handleClear = useCallback(() => {
    setSentence([]);
    setCommittedLabel(null);
    stopSpeaking();
    clearTimer();
  }, [clearTimer]);

  const handleBackspace = useCallback(() => {
    setSentence((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        handleSpeak();
      } else if (e.key === "Escape") {
        handleClear();
      } else if (e.key === "Backspace") {
        handleBackspace();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleSpeak, handleClear, handleBackspace]);

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider">
          {t.sentence}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleBackspace}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/60 hover:bg-plum/10 disabled:opacity-30 font-medium transition"
          >
            {t.back}
          </button>
          <button
            onClick={handleClear}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-coral/10 text-coral hover:bg-coral/20 disabled:opacity-30 font-medium transition"
          >
            {t.clear}
          </button>
          <button
            onClick={handleSpeak}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-teal/10 text-teal hover:bg-teal/20 disabled:opacity-30 font-medium transition"
          >
            {t.speak}
          </button>
        </div>
      </div>

      <div className="min-h-[60px] p-4 rounded-2xl bg-white border border-plum/10 shadow-warm flex flex-wrap items-center gap-1.5">
        {sentence.length === 0 && !currentLabel && (
          <span className="text-plum/30 text-sm italic">
            {t.emptyState}
          </span>
        )}
        {sentence.map((letter, i) => (
          <span
            key={i}
            className="inline-block px-2 py-1 text-lg font-bold rounded-xl bg-periwinkle/15 text-periwinkle animate-fade-in"
          >
            {letter}
          </span>
        ))}
        {currentLabel && (
          <span className="relative inline-flex items-center justify-center">
            <svg
              className="absolute"
              width="44"
              height="44"
              viewBox="0 0 44 44"
            >
              <circle
                cx="22"
                cy="22"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-plum/10"
              />
              <circle
                cx="22"
                cy="22"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className={`transition-colors duration-200 ${
                  committedLabel === currentLabel ? "text-mint" : "text-periwinkle"
                }`}
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 22 22)"
              />
            </svg>
            <span
              className={`relative z-10 w-11 h-11 flex items-center justify-center text-lg font-bold rounded-xl ${
                committedLabel === currentLabel
                  ? "bg-mint/15 text-mint"
                  : "bg-plum/5 text-plum/40"
              }`}
            >
              {currentLabel}
            </span>
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-plum/35">
        <div className="flex items-center gap-4">
          <span>{t.spaceHint}</span>
          <span>{t.escHint}</span>
          <span>{t.backspaceHint}</span>
        </div>
        <span>
          {signCount > 0 && `${signCount} ${t.signsRecognized}`}
        </span>
      </div>
    </div>
  );
}
