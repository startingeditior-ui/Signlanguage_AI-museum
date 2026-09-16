import type { AppMode } from "../types";
import { useTranslation } from "../utils/i18n";

interface ModeToggleProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function ModeToggle({ mode, onModeChange }: ModeToggleProps) {
  const { t } = useTranslation();

  const modes: { key: AppMode; label: string; badge?: string }[] = [
    { key: "counter", label: t.counter, badge: "FLAGSHIP" },
    { key: "interpret", label: t.interpret },
    { key: "learn", label: t.learn },
    { key: "collect", label: t.collect },
  ];

  return (
    <div className="flex items-center gap-1 p-1 rounded-2xl bg-white border border-plum/10 shadow-warm">
      {modes.map((m) => {
        const isActive = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onModeChange(m.key)}
            className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 ${
              isActive
                ? m.key === "counter"
                  ? "bg-gradient-to-r from-teal to-mint text-white shadow-md scale-[1.02]"
                  : m.key === "collect"
                  ? "bg-sunflower/20 text-sunflower shadow-sm"
                  : m.key === "learn"
                  ? "bg-teal/15 text-teal shadow-sm"
                  : "bg-periwinkle/15 text-periwinkle shadow-sm"
                : "text-plum/50 hover:text-plum/80 hover:bg-plum/5"
            }`}
          >
            <span>{m.label}</span>
            {m.badge && !isActive && (
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-teal/15 text-teal font-extrabold uppercase">
                {m.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
