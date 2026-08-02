import type { Lang } from "../utils/i18n";

interface LanguageToggleProps {
  lang: Lang;
  onToggle: () => void;
}

export function LanguageToggle({ lang, onToggle }: LanguageToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-plum/10 shadow-warm
        hover:shadow-warm-lg transition-all duration-200 text-xs font-medium text-plum/60"
      title={lang === "en" ? "\u0B85\u0BB5\u0BBF\u0BB2\u0BAE\u0BCD" : "English"}
    >
      <span className="text-base">{lang === "en" ? "\uD83C\uDDF9\uD83C\uDDED" : "\uD83C\uDDEC\uD83C\uDDE7"}</span>
      <span>{lang === "en" ? "Tamil" : "English"}</span>
    </button>
  );
}
