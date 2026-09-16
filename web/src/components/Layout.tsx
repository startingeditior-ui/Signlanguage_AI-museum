import type { ReactNode } from "react";
import type { Lang } from "../utils/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { VocabularyBenchmarkBadge } from "./VocabularyBenchmarkBadge";
import { useTranslation } from "../utils/i18n";

interface LayoutProps {
  children: ReactNode;
  lang: Lang;
  onToggleLang: () => void;
}

export function Layout({ children, lang, onToggleLang }: LayoutProps) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <header className="bg-white border-b border-plum/10 shadow-warm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal via-mint to-periwinkle flex items-center justify-center text-xl shadow-warm text-white font-bold">
              🧏
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-plum leading-tight">
                  {t.headerTitle}
                </h1>
                <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-teal/15 text-teal font-extrabold uppercase tracking-wide">
                  Flagship Kiosk
                </span>
              </div>
              <p className="text-xs text-plum/50">{t.headerSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <VocabularyBenchmarkBadge />
            <LanguageToggle lang={lang} onToggle={onToggleLang} />
            <div className="hidden md:flex items-center gap-1.5 text-xs text-plum/50 px-2.5 py-1 rounded-xl bg-plum/5">
              <div className="w-2 h-2 rounded-full bg-mint animate-pulse" />
              <span className="text-[11px] font-medium">{t.runningOnDevice}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {children}
      </main>

      <footer className="border-t border-plum/10 py-3 text-center text-xs text-plum/40 bg-white/50">
        {t.footer}
      </footer>
    </div>
  );
}
