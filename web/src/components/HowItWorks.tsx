import { useTranslation } from "../utils/i18n";

export function HowItWorks() {
  const { t } = useTranslation();

  const steps = [
    {
      num: "1",
      title: t.captureTitle,
      desc: t.captureDesc,
      color: "bg-coral/15 text-coral",
    },
    {
      num: "2",
      title: t.detectTitle,
      desc: t.detectDesc,
      color: "bg-teal/15 text-teal",
    },
    {
      num: "3",
      title: t.extractTitle,
      desc: t.extractDesc,
      color: "bg-sunflower/15 text-sunflower",
    },
    {
      num: "4",
      title: t.classifyTitle,
      desc: t.classifyDesc,
      color: "bg-periwinkle/15 text-periwinkle",
    },
    {
      num: "5",
      title: t.displayTitle,
      desc: t.displayDesc,
      color: "bg-mint/15 text-mint",
    },
  ];

  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider mb-4">
        {t.howItWorks}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {steps.map((step, i) => (
          <div
            key={step.num}
            className="relative p-4 rounded-2xl bg-white border border-plum/10 shadow-warm text-center"
          >
            <div
              className={`w-10 h-10 rounded-xl ${step.color} flex items-center justify-center text-sm font-bold mx-auto mb-2`}
            >
              {step.num}
            </div>
            <div className="text-sm font-bold text-plum mb-1">{step.title}</div>
            <div className="text-xs text-plum/45 leading-relaxed">
              {step.desc}
            </div>

            {i < steps.length - 1 && (
              <div className="hidden sm:block absolute top-1/2 -right-3 text-plum/15 text-lg">
                →
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
