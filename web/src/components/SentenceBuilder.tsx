import { useState, useEffect, useRef, useCallback } from "react";
import { speak, stopSpeaking } from "../utils/speech";
import { COMMIT_DELAY_MS } from "../utils/constants";

interface SentenceBuilderProps {
  currentLabel: string | null;
}

export function SentenceBuilder({ currentLabel }: SentenceBuilderProps) {
  const [sentence, setSentence] = useState<string[]>([]);
  const [committedLabel, setCommittedLabel] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLabelRef = useRef<string | null>(null);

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

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider">
          Sentence
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleBackspace}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/60 hover:bg-plum/10 disabled:opacity-30 font-medium transition"
          >
            Back
          </button>
          <button
            onClick={handleClear}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-coral/10 text-coral hover:bg-coral/20 disabled:opacity-30 font-medium transition"
          >
            Clear
          </button>
          <button
            onClick={handleSpeak}
            disabled={sentence.length === 0}
            className="px-3 py-1 text-xs rounded-xl bg-teal/10 text-teal hover:bg-teal/20 disabled:opacity-30 font-medium transition"
          >
            Speak
          </button>
        </div>
      </div>

      <div className="min-h-[60px] p-4 rounded-2xl bg-white border border-plum/10 shadow-warm flex flex-wrap items-center gap-1.5">
        {sentence.length === 0 && !currentLabel && (
          <span className="text-plum/30 text-sm italic">
            Perform a sign to start building a sentence...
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
          <span
            className={`inline-block px-2 py-1 text-lg font-bold rounded-xl border-2 border-dashed transition-all duration-200 ${
              committedLabel === currentLabel
                ? "bg-mint/15 text-mint border-mint"
                : "bg-plum/5 text-plum/40 border-plum/15"
            }`}
            style={{
              clipPath:
                progress > 0
                  ? `inset(0 ${(1 - progress) * 100}% 0 0)`
                  : undefined,
            }}
          >
            {currentLabel}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-4 text-xs text-plum/35">
        <span>Space = Speak</span>
        <span>Esc = Clear</span>
        <span>Backspace = Delete last</span>
      </div>
    </div>
  );
}
