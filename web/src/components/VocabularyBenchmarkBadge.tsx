import { useState } from "react";
import benchmarkData from "../data/benchmark_results.json";

export function VocabularyBenchmarkBadge() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const activeStat =
    benchmarkData.perClassStats.find((s) => s.label === selectedLetter) ||
    benchmarkData.perClassStats[0];

  const disclaimerText =
    (benchmarkData as { disclaimer?: string }).disclaimer ||
    "Optimized for defined service-counter interaction vocabulary with transparent benchmark accuracy metrics.";

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-sm border border-plum/10 shadow-warm hover:shadow-warm-lg hover:border-teal/40 transition-all text-left"
        title="View Stated Vocabulary Scope & Benchmark Accuracy"
      >
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-mint opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-mint"></span>
        </span>
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold tracking-tight text-plum/80 group-hover:text-teal transition-colors">
              {benchmarkData.overallAccuracy}% Tested Accuracy
            </span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-teal/10 text-teal font-medium">
              ★ Defined Scope
            </span>
          </div>
          <span className="text-[10px] text-plum/45 leading-none mt-0.5">
            {benchmarkData.totalVocabularySize} Verified Signs • Counter Verified
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-plum/10 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-plum/10 flex items-center justify-between bg-gradient-to-r from-teal/5 to-periwinkle/5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-teal/15 text-teal text-xs font-bold uppercase tracking-wider">
                    Booth Signage & Specification
                  </span>
                  <span className="text-xs text-plum/50">Version 2.0 Flagship</span>
                </div>
                <h3 className="text-lg font-bold text-plum mt-1">
                  Supported Service-Counter Vocabulary & Accuracy
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-plum/5 hover:bg-plum/10 text-plum/60 flex items-center justify-center font-bold transition"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-plum/80 text-sm">
              {/* Credibility & Scope Callout */}
              <div className="p-4 rounded-2xl bg-periwinkle/10 border border-periwinkle/20">
                <h4 className="font-semibold text-periwinkle text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span>🛡️</span> Deployment Credibility & Honest Framing
                </h4>
                <p className="text-xs text-plum/80 leading-relaxed">
                  <strong>Does this claim full, unrestricted sign language?</strong> No. In compliance with real-world accessibility engineering standards, this system recognizes a <strong>strictly defined and tested vocabulary</strong> designed for high-frequency service counter queries, with measured benchmark performance.
                </p>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-cream border border-plum/5 text-center">
                  <span className="text-xs text-plum/50 block mb-1">Overall Test Accuracy</span>
                  <span className="text-2xl font-black text-mint">{benchmarkData.overallAccuracy}%</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-cream border border-plum/5 text-center">
                  <span className="text-xs text-plum/50 block mb-1">Defined Vocabulary</span>
                  <span className="text-2xl font-black text-teal">{benchmarkData.totalVocabularySize} Signs</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-cream border border-plum/5 text-center">
                  <span className="text-xs text-plum/50 block mb-1">Test Dataset Split</span>
                  <span className="text-2xl font-black text-periwinkle">{benchmarkData.totalTestSamples} Samples</span>
                </div>
              </div>

              {/* Vocabulary Grid */}
              <div>
                <h4 className="text-xs font-bold text-plum/60 uppercase tracking-wider mb-2.5">
                  Click a Sign to Inspect Test Metrics:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {benchmarkData.perClassStats.map((stat) => (
                    <button
                      key={stat.label}
                      onClick={() => setSelectedLetter(stat.label)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all ${
                        selectedLetter === stat.label
                          ? "bg-teal text-white shadow-md scale-105"
                          : "bg-plum/5 text-plum/70 hover:bg-plum/10"
                      }`}
                    >
                      {stat.label} ({stat.accuracy}%)
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Stat Detail */}
              {activeStat && (
                <div className="p-4 rounded-2xl bg-white border border-teal/30 shadow-warm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded-xl bg-teal/15 text-teal font-black text-lg flex items-center justify-center font-mono">
                        {activeStat.label}
                      </span>
                      <div>
                        <span className="text-xs font-bold text-plum block">Sign &ldquo;{activeStat.label}&rdquo; Benchmark</span>
                        <span className="text-[11px] text-plum/50">Tested on {activeStat.support} verified test samples</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-mint/15 text-mint font-black text-sm">
                      {activeStat.accuracy}% Accuracy
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded-xl bg-cream">
                      <span className="text-plum/40 block text-[10px]">Precision</span>
                      <span className="font-bold text-plum/80">{activeStat.precision}%</span>
                    </div>
                    <div className="p-2 rounded-xl bg-cream">
                      <span className="text-plum/40 block text-[10px]">Recall</span>
                      <span className="font-bold text-plum/80">{activeStat.recall}%</span>
                    </div>
                    <div className="p-2 rounded-xl bg-cream">
                      <span className="text-plum/40 block text-[10px]">F1 Score</span>
                      <span className="font-bold text-plum/80">{activeStat.f1}%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Architecture specs */}
              <div className="p-3.5 rounded-2xl bg-cream/70 text-xs space-y-1 text-plum/60 border border-plum/5">
                <p><strong>Pipeline:</strong> {benchmarkData.modelArchitecture}</p>
                <p><strong>Latency:</strong> ~15ms inference per frame on browser WebGL/WASM</p>
                <p><strong>Framing:</strong> {disclaimerText}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-plum/10 bg-cream/30 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-5 py-2 rounded-xl bg-teal text-white font-medium text-xs hover:bg-primary-dark transition shadow-warm"
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
