import { useState, useCallback, useEffect, useRef } from "react";
import { SIGN_REFERENCES } from "../utils/constants";
import { useTranslation } from "../utils/i18n";
import type { LandmarkVector } from "../types";

interface DataCollectorProps {
  landmarks: LandmarkVector | null;
  isHandDetected: boolean;
}

export function DataCollector({ landmarks, isHandDetected }: DataCollectorProps) {
  const [selectedLabel, setSelectedLabel] = useState("A");
  const [samples, setSamples] = useState<Map<string, LandmarkVector[]>>(new Map());
  const [toast, setToast] = useState<"saved" | "no-hand" | null>(null);
  const [flashLabel, setFlashLabel] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useTranslation();

  const totalSamples = Array.from(samples.values()).reduce((sum, arr) => sum + arr.length, 0);
  const currentSamples = samples.get(selectedLabel) ?? [];

  const showToast = useCallback((type: "saved" | "no-hand") => {
    setToast(type);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1500);
  }, []);

  const saveSample = useCallback(() => {
    if (!isHandDetected || !landmarks) {
      showToast("no-hand");
      return;
    }
    setSamples((prev) => {
      const next = new Map(prev);
      const existing = next.get(selectedLabel) ?? [];
      next.set(selectedLabel, [...existing, [...landmarks]]);
      return next;
    });
    setFlashLabel(selectedLabel);
    setTimeout(() => setFlashLabel(null), 200);
    showToast("saved");
  }, [landmarks, isHandDetected, selectedLabel, showToast]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        saveSample();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [saveSample]);

  const handleClearLabel = useCallback((label: string) => {
    setSamples((prev) => {
      const next = new Map(prev);
      next.delete(label);
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    if (window.confirm("Clear all collected samples?")) {
      setSamples(new Map());
    }
  }, []);

  const handleDownload = useCallback(() => {
    const rows: string[] = [];
    for (const [label, vectors] of samples) {
      for (const vec of vectors) {
        rows.push([...vec.map((v) => v.toFixed(6)), label].join(","));
      }
    }
    const csv = rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "landmarks.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [samples]);

  const getSampleColor = (count: number) => {
    if (count >= 50) return "bg-mint/15 text-mint border-mint/30";
    if (count >= 20) return "bg-sunflower/15 text-sunflower border-sunflower/30";
    return "bg-coral/10 text-coral/70 border-coral/20";
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider">
          {t.collectMode}
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-plum/50 font-medium">
            {t.totalSamples}: <span className="text-teal font-bold">{totalSamples}</span>
          </span>
          <button
            onClick={handleClearAll}
            disabled={totalSamples === 0}
            className="px-3 py-1 text-xs rounded-xl bg-coral/10 text-coral hover:bg-coral/20 disabled:opacity-30 font-medium transition"
          >
            {t.clearAll}
          </button>
          <button
            onClick={handleDownload}
            disabled={totalSamples === 0}
            className="px-3 py-1 text-xs rounded-xl bg-periwinkle/15 text-periwinkle hover:bg-periwinkle/25 disabled:opacity-30 font-medium transition"
          >
            {t.downloadCsv}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${
          isHandDetected ? "bg-mint/15 text-mint" : "bg-plum/5 text-plum/40"
        }`}>
          <div className={`w-2 h-2 rounded-full ${isHandDetected ? "bg-mint animate-pulse" : "bg-plum/30"}`} />
          {isHandDetected ? t.handDetected : t.noHand}
        </div>

        <button
          onClick={saveSample}
          disabled={!isHandDetected}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-150 ${
            isHandDetected
              ? "bg-teal text-white hover:bg-teal/90 shadow-warm active:scale-95"
              : "bg-plum/10 text-plum/30 cursor-not-allowed"
          }`}
        >
          {t.saveSample}
        </button>
        <span className="text-xs text-plum/30">{t.spaceToSave}</span>
      </div>

      {toast && (
        <div className={`mb-3 px-4 py-2 rounded-xl text-sm font-medium animate-fade-in ${
          toast === "saved"
            ? "bg-mint/15 text-mint"
            : "bg-coral/15 text-coral"
        }`}>
          {toast === "saved" ? `${t.sampleSaved} (${selectedLabel}: ${currentSamples.length} ${t.saved})` : t.noHandDetected}
        </div>
      )}

      <p className="text-xs text-plum/40 mb-3 font-medium">{t.selectSign}</p>

      <div className="grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-9 gap-1.5">
        {SIGN_REFERENCES.map((ref) => {
          const count = samples.get(ref.label)?.length ?? 0;
          const isSelected = ref.label === selectedLabel;
          const isFlashing = flashLabel === ref.label;
          return (
            <button
              key={ref.label}
              onClick={() => setSelectedLabel(ref.label)}
              className={`relative flex flex-col items-center py-2 px-1 rounded-xl border transition-all duration-150 ${
                isSelected
                  ? "border-teal bg-teal/10 shadow-warm"
                  : `${getSampleColor(count)} hover:shadow-warm`
              } ${isFlashing ? "ring-2 ring-mint ring-offset-1" : ""}`}
            >
              <span className="text-lg font-bold leading-tight">
                {ref.label === "SPACE" ? "SP" : ref.label}
              </span>
              <span className={`text-[10px] font-medium mt-0.5 ${count >= 50 ? "text-mint" : count >= 20 ? "text-sunflower/70" : "text-coral/50"}`}>
                {count}
              </span>
              {count > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); handleClearLabel(ref.label); }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-plum/20 text-plum/60 text-[8px] flex items-center justify-center hover:bg-coral/30 hover:text-coral transition"
                  title={t.clearClass}
                >
                  x
                </button>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-[10px] text-plum/30 mt-3 text-center">{t.samplesNeeded}</p>
    </div>
  );
}
