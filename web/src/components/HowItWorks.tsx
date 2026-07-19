const steps = [
  {
    num: "1",
    title: "Capture",
    desc: "Your webcam captures each video frame in real time.",
    icon: "1",
    color: "bg-coral/15 text-coral",
  },
  {
    num: "2",
    title: "Detect",
    desc: "MediaPipe AI finds your hand and extracts 21 landmark points.",
    icon: "2",
    color: "bg-teal/15 text-teal",
  },
  {
    num: "3",
    title: "Extract",
    desc: "The 21 points become a 63-number feature vector (x, y, z for each).",
    icon: "3",
    color: "bg-sunflower/15 text-sunflower",
  },
  {
    num: "4",
    title: "Classify",
    desc: "A neural network predicts which sign matches the landmark pattern.",
    icon: "4",
    color: "bg-periwinkle/15 text-periwinkle",
  },
  {
    num: "5",
    title: "Display",
    desc: "The recognized letter appears on screen, optionally spoken aloud.",
    icon: "5",
    color: "bg-mint/15 text-mint",
  },
];

export function HowItWorks() {
  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-plum/50 uppercase tracking-wider mb-4">
        How It Works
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
              {step.icon}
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
