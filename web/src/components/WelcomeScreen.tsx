import { useTranslation } from "../utils/i18n";

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ivory">
      <div className="text-center max-w-lg mx-4 animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-periwinkle to-teal flex items-center justify-center text-4xl shadow-warm-lg">
          ✋
        </div>

        <h1 className="text-3xl font-bold text-plum mb-2">
          {t.welcomeTitle}
        </h1>
        <p className="text-sm text-periwinkle font-semibold mb-4">
          {t.welcomeSubtitle}
        </p>

        <p className="text-plum/50 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
          {t.welcomeDesc}
        </p>

        <button
          onClick={onStart}
          className="px-8 py-3 rounded-2xl bg-gradient-to-r from-periwinkle to-teal text-white font-semibold text-base
            shadow-warm-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
        >
          {t.startButton}
        </button>

        <p className="text-plum/25 text-xs mt-6">
          {t.cameraNote}
        </p>
      </div>
    </div>
  );
}
