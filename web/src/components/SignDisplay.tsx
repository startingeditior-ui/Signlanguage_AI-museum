import type { Prediction } from "../types";

interface SignDisplayProps {
  prediction: Prediction | null;
}

export function SignDisplay({ prediction }: SignDisplayProps) {
  const displayLabel = prediction?.label ?? "—";
  const conf = prediction?.confidence ?? 0;
  const confPercent = Math.round(conf * 100);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div
          className={`w-36 h-36 rounded-3xl flex items-center justify-center text-6xl font-bold
            bg-gradient-to-br from-periwinkle/15 to-teal/15 border border-plum/10 shadow-warm
            transition-all duration-300 ${
              prediction ? "animate-pulse-glow scale-100" : "scale-95 opacity-50"
            }`}
        >
          <span className="text-plum">{displayLabel}</span>
        </div>
      </div>

      {prediction && (
        <div className="w-full max-w-[200px]">
          <div className="flex justify-between text-xs text-plum/50 mb-1 font-medium">
            <span>Confidence</span>
            <span>{confPercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-plum/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-periwinkle to-teal transition-all duration-300"
              style={{ width: `${confPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
