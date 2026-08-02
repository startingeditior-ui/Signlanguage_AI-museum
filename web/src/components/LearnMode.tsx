import { useState, useCallback, useEffect } from "react";
import { SIGN_REFERENCES, CONFIDENCE_THRESHOLD } from "../utils/constants";
import { speak } from "../utils/speech";
import { useTranslation } from "../utils/i18n";
import type { Prediction } from "../types";

interface LearnModeProps {
  prediction: Prediction | null;
}

export function LearnMode({ prediction }: LearnModeProps) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [mastered, setMastered] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const { t } = useTranslation();

  const target = SIGN_REFERENCES[targetIdx];
  const totalSigns = SIGN_REFERENCES.length;

  const nextSign = useCallback(() => {
    setTargetIdx((prev) => (prev + 1) % totalSigns);
    setFeedback(null);
  }, [totalSigns]);

  const prevSign = useCallback(() => {
    setTargetIdx((prev) => (prev - 1 + totalSigns) % totalSigns);
    setFeedback(null);
  }, [totalSigns]);

  useEffect(() => {
    if (!prediction || feedback) return;

    if (prediction.confidence < CONFIDENCE_THRESHOLD) return;

    if (prediction.label === target.label) {
      setScore((s) => s + 1);
      setTotalAttempts((t) => t + 1);
      setMastered((prev) => new Set(prev).add(targetIdx));
      setFeedback("correct");
      speak("Correct!");
      setTimeout(nextSign, 1500);
    } else {
      setTotalAttempts((t) => t + 1);
      setFeedback("wrong");
    }
  }, [prediction, target.label, feedback, nextSign, targetIdx]);

  const handleSkip = useCallback(() => {
    setTotalAttempts((t) => t + 1);
    setFeedback("wrong");
    setTimeout(nextSign, 800);
  }, [nextSign]);

  const handleReset = useCallback(() => {
    setScore(0);
    setTotalAttempts(0);
    setTargetIdx(0);
    setMastered(new Set());
    setFeedback(null);
  }, []);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider">
          {t.learnMode}
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-plum/50 font-medium">
            {t.mastered}: <span className="text-teal font-bold">{mastered.size}</span> / {totalSigns}
          </span>
          <span className="text-sm text-plum/60 font-medium">
            {t.score}: <span className="text-mint font-bold">{score}</span> / {totalAttempts}
          </span>
          <button
            onClick={handleReset}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/60 hover:bg-plum/10 font-medium transition"
          >
            {t.reset}
          </button>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-plum/10 shadow-warm text-center">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={prevSign}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/50 hover:bg-plum/10 font-medium transition"
          >
            &larr; Prev
          </button>
          <span className="text-xs text-plum/40 font-medium">
            {targetIdx + 1} / {totalSigns}
          </span>
          <button
            onClick={nextSign}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/50 hover:bg-plum/10 font-medium transition"
          >
            Next &rarr;
          </button>
        </div>

        <p className="text-plum/40 text-sm mb-2 font-medium">{t.tryToForm}</p>

        <div className="text-7xl mb-3">{target.emoji}</div>

        <div className="text-3xl font-bold text-plum mb-2">{target.label}</div>

        <p className="text-plum/50 text-sm mb-3">{target.description}</p>

        <div className="text-left bg-plum/[0.03] border-l-3 border-periwinkle/40 rounded-r-xl px-4 py-3 mb-4">
          <p className="text-xs font-semibold text-periwinkle/70 uppercase tracking-wider mb-1">
            {t.howToSign}
          </p>
          <p className="text-plum/60 text-sm leading-relaxed">
            {target.howToSign}
          </p>
        </div>

        {feedback && (
          <div
            className={`inline-block px-4 py-2 rounded-xl text-lg font-bold animate-fade-in ${
              feedback === "correct"
                ? "bg-mint/15 text-mint"
                : "bg-coral/15 text-coral"
            }`}
          >
            {feedback === "correct" ? t.correct : t.tryAgain}
          </div>
        )}

        {!feedback && (
          <p className="text-plum/30 text-sm italic">
            {t.holdSign}
          </p>
        )}

        <div className="mt-4">
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-sm rounded-xl bg-plum/5 text-plum/50 hover:bg-plum/10 font-medium transition"
          >
            {t.skip}
          </button>
        </div>
      </div>
    </div>
  );
}
