import type { ReactNode } from "react";
import type { Lang } from "../utils/i18n";
import { LanguageToggle } from "./LanguageToggle";

interface LayoutProps {
  children: ReactNode;
  lang: Lang;
  onToggleLang: () => void;
}

export function Layout({ children, lang, onToggleLang }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <header className="bg-white border-b border-plum/10 shadow-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-periwinkle to-teal flex items-center justify-center text-xl shadow-warm">
              ✋
            </div>
            <div>
              <h1 className="text-lg font-bold text-plum leading-tight">
                Sign Language Interpreter
              </h1>
              <p className="text-xs text-plum/50">AI Museum Interactive Station</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle lang={lang} onToggle={onToggleLang} />
            <div className="flex items-center gap-2 text-xs text-plum/50">
              <div className="w-2 h-2 rounded-full bg-mint animate-pulse" />
              <span>Running on-device</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {children}
      </main>

      <footer className="border-t border-plum/10 py-3 text-center text-xs text-plum/30">
        Hand tracking powered by MediaPipe | Classification by TensorFlow.js | All processing runs in your browser
      </footer>
    </div>
  );
}
