import type { Prediction } from "../types";

interface SignDisplayProps {
  prediction: Prediction | null;
}

function getConfidenceColor(conf: number): string {
  if (conf >= 0.7) return "from-mint to-teal";
  if (conf >= 0.3) return "from-teal to-periwinkle";
  return "from-plum/30 to-plum/20";
}

function getConfidenceTextColor(conf: number): string {
  if (conf >= 0.7) return "text-mint";
  if (conf >= 0.3) return "text-teal";
  return "text-plum/40";
}

export function SignDisplay({ prediction }: SignDisplayProps) {
  const displayLabel = prediction?.label ?? "\u2014";
  const conf = prediction?.confidence ?? 0;
  const confPercent = Math.round(conf * 100);
  const isActive = prediction && conf >= 0.3;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <div
          className={`w-36 h-36 rounded-3xl flex items-center justify-center text-6xl font-bold
            bg-gradient-to-br from-periwinkle/15 to-teal/15 border border-plum/10 shadow-warm
            transition-all duration-500 ease-out ${
              isActive
                ? "animate-pulse-glow scale-100"
                : prediction
                  ? "scale-[1.02] shadow-warm-lg"
                  : "scale-95 opacity-50"
            }`}
        >
          <span className="text-plum">{displayLabel}</span>
        </div>
      </div>

      {prediction && (
        <div className="w-full max-w-[200px]">
          <div className="flex justify-between text-xs text-plum/50 mb-1 font-medium">
            <span>Confidence</span>
            <span className={getConfidenceTextColor(conf)}>
              {confPercent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-plum/10 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${getConfidenceColor(conf)} transition-all duration-500 ease-out`}
              style={{ width: `${confPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
