import type { ServiceScenario } from "../types";
import { SERVICE_SCENARIOS } from "../utils/counterPresets";

interface ScenarioSelectorProps {
  currentScenario: ServiceScenario;
  onSelectScenario: (scenario: ServiceScenario) => void;
}

export function ScenarioSelector({
  currentScenario,
  onSelectScenario,
}: ScenarioSelectorProps) {
  const scenarios = Object.values(SERVICE_SCENARIOS);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-plum/50 uppercase tracking-wider">
          Counter Context / Department:
        </span>
        <span className="text-[11px] text-teal font-medium">
          {SERVICE_SCENARIOS[currentScenario].badge} Desk Active
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {scenarios.map((s) => {
          const isSelected = s.id === currentScenario;
          return (
            <button
              key={s.id}
              onClick={() => onSelectScenario(s.id)}
              className={`p-2.5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? "bg-white border-teal shadow-warm ring-2 ring-teal/20 scale-[1.02]"
                  : "bg-white/60 border-plum/10 hover:bg-white hover:border-plum/20"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xl">{s.icon}</span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-teal animate-pulse" />
                )}
              </div>
              <div>
                <p
                  className={`text-xs font-bold truncate ${
                    isSelected ? "text-teal" : "text-plum/80"
                  }`}
                >
                  {s.title.split("&")[0].trim()}
                </p>
                <p className="text-[10px] text-plum/40 truncate">
                  {s.badge}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
