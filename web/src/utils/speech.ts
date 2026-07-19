let synth: SpeechSynthesis | null = null;

function getSynth(): SpeechSynthesis | null {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    if (!synth) {
      synth = window.speechSynthesis;
    }
    return synth;
  }
  return null;
}

export function speak(text: string): void {
  const s = getSynth();
  if (!s) return;
  s.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.9;
  utter.pitch = 1.0;
  utter.volume = 1.0;
  s.speak(utter);
}

export function stopSpeaking(): void {
  const s = getSynth();
  if (s) s.cancel();
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
