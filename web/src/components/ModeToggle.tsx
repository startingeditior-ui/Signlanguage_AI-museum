import type { AppMode } from "../types";
import { useTranslation } from "../utils/i18n";

interface ModeToggleProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  const { t } = useTranslation();

  const modes: { key: AppMode; label: string }[] = [
    { key: "interpret", label: t.interpret },
    { key: "learn", label: t.learn },
    { key: "collect", label: t.collect },
  ];

  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-plum/10 shadow-warm">
      {modes.map((m) => (
        <button
          key={m.key}
          onClick={() => onModeChange(m.key)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === m.key
              ? m.key === "collect"
                ? "bg-sunflower/20 text-sunflower shadow-sm"
                : m.key === "learn"
                ? "bg-teal/15 text-teal shadow-sm"
                : "bg-periwinkle/15 text-periwinkle shadow-sm"
              : "text-plum/40 hover:text-plum/60 hover:bg-plum/5"
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
