import { useState, useEffect, useCallback } from "react";
import { SIGN_REFERENCES } from "../utils/constants";
import { useTranslation } from "../utils/i18n";

const FACTS = [
  { en: "ASL is a complete language with its own grammar \u2014 it is not simply signed English.", ta: "ASL \u0B87\u0BB2\u0BCD \u0B85\u0BB4\u0B95\u0BBE\u0BB5\u0BB2\u0BBE\u0BA9 \u0B85\u0B9A\u0BC6\u0BB0\u0BBF\u0B95 \u0B85\u0B9A\u0BC6 \u0B9A\u0BCA\u0BAA\u0BAE\u0BCD \u0BAA\u0BC1\u0BB0\u0BCD\u0BAE\u0BCD\u0B95\u0BB2\u0BC1\u0B9F\u0BBF \u0B89\u0B99\u0BCD\u0B95\u0B9D \u2014 \u0B87\u0B94 \u0B86\u0B99\u0BCD\u0B95\u0B95\u0BCD \u0B8E\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4 \u0B95\u0BC8\u0B99\u0BCD\u0B95\u0BB3\u0BCd \u0B85\u0B9A\u0BC6\u0BB0\u0BBF\u0B95\u0BCD\u0B9F\u0BBE \u0B87\u0BB2\u0BCd\u0BB2\u0B95\u0BCD\u0BAA\u0BBF\u0BBF \u0B87\u0BB0\u0BC1\u0B95\u0BCd\u0BB1\u0B95\u0BCd\u0BAA\u0B9F\u0BC1\u0B99\u0BCd\u0B95\u0B9D." },
  { en: "There are over 300 sign languages used around the world.", ta: "\u0B89\u0BB2\u0B95\u0BB0\u0BAE\u0BCD \u0BAA\u0BBF\u0BB0\u0BC1\u0B95\u0BBF\u0BB4\u0BC0 \u0B87\u0BB2\u0BCd \u0BB8\u0BC1\u0BAE\u0BBE\u0BB0\u0BCD 300 \u0B95\u0BC1\u0BB1\u0BBF \u0B87\u0BB2\u0BCd\u0B95\u0BB3\u0BCd \u0BAA\u0BC7\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0B9A\u0BCd\u0B9A \u0BB0\u0BC1\u0BC8\u0BAF\u0BBF\u0B9F\u0BC1." },
  { en: "ASL uses hand shape, position, movement, and facial expressions to convey meaning.", ta: "ASL \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCd\u0BAA\u0B9F\u0BCd \u0BAA\u0BB0\u0BC1\u0BBE\u0BAE\u0BBF \u0BA4\u0BAE\u0BBF\u0BA9\u0BCD\u0BA4\u0BBE\u0BB0\u0BCD \u0B95\u0BC8\u0BB5\u0BBF, \u0BA4\u0BBF\u0BBF\u0BAF\u0BAE\u0BCD, \u0B87\u0BAF\u0B95\u0BCD\u0BA4\u0BC1\u0B95\u0BCD\u0BB1\u0BC1\u0BAE\u0BCd \u0BAA\u0BB2\u0BB0\u0B99\u0BCD\u0B95 \u0B9A\u0BC6\u0BB2\u0BB0\u0BCD\u0BAA\u0B9F\u0BC1\u0B99\u0BCd\u0B95\u0BB3\u0BCd \u0BAA\u0BC7\u0BA9\u0BCd\u0BAA\u0B9F\u0BC1\u0B9A\u0BCd\u0B9A \u0BB0\u0BC1\u0BC8\u0BAF\u0BBF\u0B9F\u0BC1." },
  { en: "The alphabet in ASL uses one-handed signs for each letter.", ta: "ASL \u0B87\u0BB2\u0BCd \u0B85\u0B9A\u0BC8\u0BAA\u0BBF\u0BBF\u0B9F\u0BBF \u0B8E\u0BA4\u0BCd\u0BA4 \u0B8E\u0BB4\u0BC1\u0BA4\u0BCD\u0BA4\u0B95\u0BCD\u0B95\u0BB3\u0BCd \u0B95\u0BC8\u0BB0\u0BCD \u0B95\u0BC1\u0BB1\u0BBF \u0B9F\u0BC6\u0BAF\u0BBE\u0B9F\u0BCd\u0BAA\u0B9F\u0B9F\u0BC8 \u0BAA\u0BC7\u0BA9\u0BCd\u0BAA\u0B9F\u0BC1\u0B9A\u0BCd\u0B9A \u0BB0\u0BC1\u0BC8\u0BAF\u0BBF\u0B9F\u0BC1." },
  { en: "ASL became widely recognized as a legitimate language in the 1960s thanks to William Stokoe.", ta: "1960\u0B95\u0BB3\u0BCD \u0BB5\u0BBF\u0BB2\u0BBF\u0BAF\u0BA4\u0B9A\u0BCD\u0B9A\u0BAA\u0BCD\u0BAA\u0B9F\u0BCd \u0B95\u0BBE\u0BB0\u0BA3\u0BCD\u0BAA\u0BBF\u0BBF\u0BB2\u0BCD \u0B9A\u0BC6\u0BB2\u0BCd\u0BAA\u0BC1 \u0B95\u0BC8\u0BB2\u0BBF\u0BB2\u0B95\u0BAE\u0BCd \u0B89\u0BB0\u0BC1\u0BB5\u0BBE\u0B95\u0BCD\u0BB2\u0BBF \u0BAA\u0BC7\u0BB1\u0BAA\u0BCd\u0BAA\u0B9F\u0BC1\u0B95\u0BBF\u0BB1\u0BA4\u0BC1." },
  { en: "Fingerspelling is used in ASL for names, places, and words without a dedicated sign.", ta: "ASL \u0B87\u0BB2\u0BCd \u0BAA\u0BCA\u0BB0\u0BC1\u0B9F\u0BCd\u0BAA\u0B9F\u0BCd \u0BAA\u0BC6\u0BAF\u0BB0\u0BB2\u0BCD\u0BAA\u0BBE\u0BB2\u0BCD, \u0B87\u0BAF\u0B95\u0BBF\u0B9F\u0BCd\u0B9F\u0BC1\u0B95\u0BB3\u0BCd \u0B94\u0B99\u0BCD\u0B95\u0BB3\u0BCd \u0B85\u0BB5\u0B9A\u0BCD\u0BAA\u0B9F\u0BCd \u0BA4\u0BA8\u0BBF\u0BAF\u0B99\u0BCD\u0BCD \u0B95\u0BC1\u0BB1\u0BBF \u0B9F\u0BC6\u0BAF\u0BBE\u0B9F\u0BCd\u0BAA\u0B9F\u0B9F\u0BC8 \u0BAA\u0BC7\u0BA9\u0BCd\u0BAA\u0B9F\u0BC1\u0B9A\u0BCd\u0B9A \u0BB0\u0BC1\u0BC8\u0BAF\u0BBF\u0B9F\u0BC1." },
];

interface AttractModeProps {
  onDismiss: () => void;
}

export function AttractMode({ onDismiss }: AttractModeProps) {
  const [factIdx, setFactIdx] = useState(0);
  const [signIdx, setSignIdx] = useState(0);
  const [showFact, setShowFact] = useState(true);
  const { t, lang } = useTranslation();

  useEffect(() => {
    const interval = setInterval(() => {
      setShowFact((prev) => {
        if (!prev) {
          setSignIdx((s) => (s + 1) % SIGN_REFERENCES.length);
        } else {
          setFactIdx((f) => (f + 1) % FACTS.length);
        }
        return !prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClick = useCallback(() => {
    onDismiss();
  }, [onDismiss]);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-ivory/90 backdrop-blur-sm cursor-pointer animate-fade-in z-10"
      onClick={handleClick}
      onKeyDown={handleClick}
      tabIndex={0}
      role="button"
    >
      <div className="text-center max-w-md mx-4 px-6">
        {showFact ? (
          <div className="animate-fade-in">
            <p className="text-xs font-semibold text-periwinkle uppercase tracking-wider mb-3">
              {t.didYouKnow}
            </p>
            <p className="text-plum/70 text-base leading-relaxed">
              {FACTS[factIdx][lang]}
            </p>
          </div>
        ) : (
          <div className="animate-fade-in">
            <p className="text-xs font-semibold text-teal uppercase tracking-wider mb-3">
              {t.tryTheseSigns}
            </p>
            <div className="w-28 h-28 mx-auto text-periwinkle">
              {SIGN_REFERENCES[signIdx].renderSign()}
            </div>
            <p className="text-plum/60 text-sm font-medium">
              {SIGN_REFERENCES[signIdx].label}
            </p>
          </div>
        )}

        <p className="text-plum/25 text-xs mt-6">
          {t.tapToStart}
        </p>
      </div>
    </div>
  );
}
