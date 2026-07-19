import { useState, useCallback, useEffect } from "react";
import { SIGN_REFERENCES, CONFIDENCE_THRESHOLD } from "../utils/constants";
import { speak } from "../utils/speech";
import type { Prediction } from "../types";

interface LearnModeProps {
  prediction: Prediction | null;
}

export function LearnMode({ prediction }: LearnModeProps) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const target = SIGN_REFERENCES[targetIdx];

  const nextSign = useCallback(() => {
    setTargetIdx((prev) => (prev + 1) % SIGN_REFERENCES.length);
    setFeedback(null);
  }, []);

  useEffect(() => {
    if (!prediction || feedback) return;

    if (prediction.confidence < CONFIDENCE_THRESHOLD) return;

    if (prediction.label === target.label) {
      setScore((s) => s + 1);
      setTotalAttempts((t) => t + 1);
      setFeedback("correct");
      speak("Correct!");
      setTimeout(nextSign, 1500);
    } else {
      setTotalAttempts((t) => t + 1);
      setFeedback("wrong");
    }
  }, [prediction, target.label, feedback, nextSign]);

  const handleSkip = useCallback(() => {
    setTotalAttempts((t) => t + 1);
    setFeedback("wrong");
    setTimeout(nextSign, 800);
  }, [nextSign]);

  const handleReset = useCallback(() => {
    setScore(0);
    setTotalAttempts(0);
    setTargetIdx(0);
    setFeedback(null);
  }, []);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider">
          Learn Mode
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-plum/60 font-medium">
            Score: <span className="text-mint font-bold">{score}</span> / {totalAttempts}
          </span>
          <button
            onClick={handleReset}
            className="px-3 py-1 text-xs rounded-xl bg-plum/5 text-plum/60 hover:bg-plum/10 font-medium transition"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-plum/10 shadow-warm text-center">
        <p className="text-plum/40 text-sm mb-2 font-medium">Try to form this sign:</p>

        <div className="text-7xl mb-3">{target.emoji}</div>

        <div className="text-3xl font-bold text-plum mb-2">{target.label}</div>

        <p className="text-plum/50 text-sm mb-4">{target.description}</p>

        {feedback && (
          <div
            className={`inline-block px-4 py-2 rounded-xl text-lg font-bold animate-fade-in ${
              feedback === "correct"
                ? "bg-mint/15 text-mint"
                : "bg-coral/15 text-coral"
            }`}
          >
            {feedback === "correct" ? "Correct!" : "Try again!"}
          </div>
        )}

        {!feedback && (
          <p className="text-plum/30 text-sm italic">
            Hold the sign steady for the AI to recognize it...
          </p>
        )}

        <div className="mt-4">
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-sm rounded-xl bg-plum/5 text-plum/50 hover:bg-plum/10 font-medium transition"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
