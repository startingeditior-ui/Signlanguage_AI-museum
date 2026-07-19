import type { AppMode } from "../types";

interface ModeToggleProps {
  mode: AppMode;
  onToggle: () => void;
}

export function ModeToggle({ mode, onToggle }: ModeToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-plum/10 shadow-warm
        hover:shadow-warm-lg transition-all duration-200 text-sm font-medium"
    >
      <div
        className={`w-8 h-4 rounded-full relative transition-colors duration-200 ${
          mode === "interpret" ? "bg-periwinkle" : "bg-teal"
        }`}
      >
        <div
          className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform duration-200 ${
            mode === "interpret" ? "translate-x-0.5" : "translate-x-4"
          }`}
        />
      </div>
      <span className="text-plum/70">
        {mode === "interpret" ? "Interpret" : "Learn"}
      </span>
    </button>
  );
}
