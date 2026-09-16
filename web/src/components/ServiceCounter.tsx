import { useState, useEffect, useRef, useCallback } from "react";
import type { Prediction, ServiceScenario, CounterMessage } from "../types";
import { SERVICE_SCENARIOS } from "../utils/counterPresets";
import { speak, stopSpeaking } from "../utils/speech";
import { playNotificationChime } from "../utils/soundEffects";
import { COMMIT_DELAY_MS } from "../utils/constants";
import { ScenarioSelector } from "./ScenarioSelector";
import { useTranslation } from "../utils/i18n";

interface ServiceCounterProps {
  prediction: Prediction | null;
  currentLabel: string | null;
}

const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ServiceCounter({
  prediction,
  currentLabel,
}: ServiceCounterProps) {
  const [scenario, setScenario] = useState<ServiceScenario>("reception");
  const [ticketNumber, setTicketNumber] = useState(101);
  const [messages, setMessages] = useState<CounterMessage[]>([
    {
      id: "init_1",
      sender: "staff",
      text: "Hello! Welcome to the counter. How can I assist you today?",
      timestamp: Date.now() - 10000,
      category: "greeting",
    },
  ]);
  const [currentSentence, setCurrentSentence] = useState<string[]>([]);
  const [committedLabel, setCommittedLabel] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [customReply, setCustomReply] = useState("");
  const [autoTts, setAutoTts] = useState(true);
  const [lastStaffReply, setLastStaffReply] = useState<string>(
    "Hello! Welcome to the counter. How can I assist you today?"
  );
  const [visitorAlert, setVisitorAlert] = useState(false);
  const [showDemoScript, setShowDemoScript] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLabelRef = useRef<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const { lang } = useTranslation();

  const activeScenarioMeta = SERVICE_SCENARIOS[scenario];

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProgress(0);
  }, []);

  // Scroll chat to bottom when messages update
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Sign accumulation logic
  useEffect(() => {
    if (!currentLabel) {
      clearTimer();
      lastLabelRef.current = null;
      return;
    }

    if (currentLabel !== lastLabelRef.current) {
      clearTimer();
      lastLabelRef.current = currentLabel;
      setProgress(0);

      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        setProgress(Math.min(elapsed / COMMIT_DELAY_MS, 1));
      }, 16);

      timerRef.current = setTimeout(() => {
        clearInterval(interval);
        setProgress(1);
        setCommittedLabel(currentLabel);

        if (currentLabel === "SPACE") {
          setCurrentSentence((prev) => {
            if (prev.length > 0) {
              const fullWord = prev.join("");
              sendVisitorMessage(fullWord);
              return [];
            }
            return prev;
          });
        } else {
          setCurrentSentence((prev) => [...prev, currentLabel]);
        }

        clearTimer();
      }, COMMIT_DELAY_MS);

      return () => clearInterval(interval);
    }
  }, [currentLabel, clearTimer]);

  const sendVisitorMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const newMsg: CounterMessage = {
        id: `vis_${Date.now()}`,
        sender: "visitor",
        text: text.trim(),
        timestamp: Date.now(),
        confidence: prediction?.confidence ? Math.round(prediction.confidence * 100) : 99,
      };

      setMessages((prev) => [...prev, newMsg]);

      // Speak aloud for the counter staff
      if (autoTts) {
        speak(`Visitor says: ${text.trim()}`);
      }
    },
    [autoTts, prediction]
  );

  const handleSendCurrentBuffer = useCallback(() => {
    if (currentSentence.length > 0) {
      sendVisitorMessage(currentSentence.join(""));
      setCurrentSentence([]);
    }
  }, [currentSentence, sendVisitorMessage]);

  const handleSendQuickPhrase = useCallback(
    (phrase: string) => {
      sendVisitorMessage(phrase);
    },
    [sendVisitorMessage]
  );

  const handleStaffReply = useCallback(
    (text: string, category: string = "action") => {
      if (!text.trim()) return;
      const newMsg: CounterMessage = {
        id: `stf_${Date.now()}`,
        sender: "staff",
        text: text.trim(),
        timestamp: Date.now(),
        category,
      };

      setMessages((prev) => [...prev, newMsg]);
      setLastStaffReply(text.trim());
      setVisitorAlert(true);
      playNotificationChime();
      setTimeout(() => setVisitorAlert(false), 3000);

      if (autoTts) {
        speak(text.trim());
      }
    },
    [autoTts]
  );

  const handleCustomReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customReply.trim()) {
      handleStaffReply(customReply.trim(), "custom");
      setCustomReply("");
    }
  };

  const handleClearSession = () => {
    stopSpeaking();
    setTicketNumber((n) => n + 1);
    setMessages([
      {
        id: `init_${Date.now()}`,
        sender: "staff",
        text: lang === "ta" ? "புதிய சேவை அமர்வு தொடங்கியது. எவ்வாறு உதவலாம்?" : "New counter session started. How can I help you?",
        timestamp: Date.now(),
        category: "greeting",
      },
    ]);
    setCurrentSentence([]);
    setCommittedLabel(null);
    clearTimer();
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div className="space-y-6">
      {/* Top Section: Scenario Selector & Counter Status */}
      <div className="p-4 bg-white rounded-3xl border border-plum/10 shadow-warm">
        <ScenarioSelector
          currentScenario={scenario}
          onSelectScenario={setScenario}
        />
      </div>

      {/* Visitor Active Response Banner (Immediate High-Visibility Feedback) */}
      <div
        className={`p-4 rounded-3xl border-2 transition-all duration-300 ${
          visitorAlert
            ? "bg-mint/15 border-mint shadow-warm-lg scale-[1.01]"
            : "bg-white border-periwinkle/30 shadow-warm"
        }`}
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-periwinkle animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-periwinkle">
              {lang === "ta" ? "பணியாளர் பதில் (பார்வையாளர் திரை)" : "Staff Response (Visitor Facing Display)"}
            </span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-plum/5 text-plum/50 font-mono font-bold">
              Token #{ticketNumber}
            </span>
          </div>
          <button
            onClick={() => speak(lastStaffReply)}
            className="text-xs text-plum/50 hover:text-teal font-medium flex items-center gap-1 transition"
            title="Repeat Spoken Response"
          >
            <span>🔊</span> {lang === "ta" ? "மீண்டும் பேசு" : "Replay Audio"}
          </button>
        </div>
        <p className="text-lg md:text-xl font-bold text-plum leading-snug">
          &ldquo;{lastStaffReply}&rdquo;
        </p>
      </div>

      {/* Flagship Split Workspace: Left = Visitor Signing Buffer & Quick Signs; Right = Counter Staff Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / VISITOR PANEL (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 bg-white rounded-3xl border border-plum/10 shadow-warm flex flex-col justify-between flex-1">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-base">🧏</span>
                  <h3 className="text-sm font-bold text-plum uppercase tracking-wider">
                    {lang === "ta" ? "பார்வையாளர் நேரலை உள்ளீடு" : "Visitor Live Input"}
                  </h3>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-lg bg-mint/15 text-mint font-bold">
                  {lang === "ta" ? "கேமரா நேரலை" : "Camera Active"}
                </span>
              </div>

              {/* Current Sign Stream & Letter Buffer */}
              <div className="p-3.5 bg-cream/70 rounded-2xl border border-plum/5 mb-3">
                <span className="text-[11px] font-semibold text-plum/50 block mb-2">
                  {lang === "ta" ? "தற்போதைய வார்த்தை தாங்கல்:" : "Current Word Buffer:"}
                </span>
                <div className="min-h-[50px] flex flex-wrap items-center gap-1.5">
                  {currentSentence.length === 0 && !currentLabel && (
                    <span className="text-xs text-plum/35 italic">
                      {lang === "ta"
                        ? "கேமரா முன் சைகை செய்து வார்த்தையை உருவாக்கவும், சமர்ப்பிக்க [SPACE] செய்க."
                        : "Sign in front of camera to compose word, or sign [SPACE] to submit."}
                    </span>
                  )}
                  {currentSentence.map((ch, idx) => (
                    <span
                      key={idx}
                      className="inline-block px-2.5 py-1 text-base font-bold font-mono rounded-xl bg-teal/15 text-teal shadow-xs animate-fade-in"
                    >
                      {ch}
                    </span>
                  ))}
                  {currentLabel && (
                    <span className="relative inline-flex items-center justify-center">
                      <svg
                        className="absolute"
                        width="36"
                        height="36"
                        viewBox="0 0 36 36"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-plum/10"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          className={`transition-colors duration-200 ${
                            committedLabel === currentLabel
                              ? "text-mint"
                              : "text-teal"
                          }`}
                          strokeDasharray={RING_CIRCUMFERENCE}
                          strokeDashoffset={dashOffset}
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <span
                        className={`relative z-10 w-9 h-9 flex items-center justify-center text-sm font-bold font-mono rounded-xl ${
                          committedLabel === currentLabel
                            ? "bg-mint/15 text-mint"
                            : "bg-teal/10 text-teal"
                        }`}
                      >
                        {currentLabel === "SPACE" ? "␣" : currentLabel}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Buffer Actions */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={handleSendCurrentBuffer}
                  disabled={currentSentence.length === 0}
                  className="flex-1 py-2 px-3 rounded-xl bg-teal text-white text-xs font-bold hover:bg-primary-dark disabled:opacity-30 transition shadow-warm flex items-center justify-center gap-1.5"
                >
                  <span>📤</span> {lang === "ta" ? "பணியாளரிடம் சமர்ப்பி" : "Submit Word to Staff"}
                </button>
                <button
                  onClick={() => setCurrentSentence((prev) => prev.slice(0, -1))}
                  disabled={currentSentence.length === 0}
                  className="py-2 px-3 rounded-xl bg-plum/5 text-plum/70 text-xs font-medium hover:bg-plum/10 disabled:opacity-30 transition"
                  title="Backspace"
                >
                  ⌫
                </button>
                <button
                  onClick={() => setCurrentSentence([])}
                  disabled={currentSentence.length === 0}
                  className="py-2 px-3 rounded-xl bg-coral/10 text-coral text-xs font-medium hover:bg-coral/20 disabled:opacity-30 transition"
                  title="Clear Buffer"
                >
                  ✕
                </button>
              </div>

              {/* Suggested Contextual Visitor Phrases / Shortcuts */}
              <div>
                <span className="text-[11px] font-bold text-plum/50 uppercase tracking-wider block mb-2">
                  {lang === "ta"
                    ? `${activeScenarioMeta.badgeTa || activeScenarioMeta.badge} பொது சைகைகள்:`
                    : `Suggested ${activeScenarioMeta.badge} Phrases:`}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeScenarioMeta.suggestedVisitorPhrases.map((phrase) => (
                    <button
                      key={phrase}
                      onClick={() => handleSendQuickPhrase(phrase)}
                      className="px-2.5 py-1 rounded-xl bg-periwinkle/10 hover:bg-periwinkle/25 text-periwinkle text-xs font-bold transition flex items-center gap-1 shadow-xs"
                    >
                      <span>💬</span> {phrase}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Demo Script Button */}
            <div className="mt-4 pt-3 border-t border-plum/10 flex items-center justify-between text-xs text-plum/50">
              <span>{lang === "ta" ? "நேரலை செயல்முறை வழிகாட்டி" : "Booth Rehearsal Guide"}</span>
              <button
                onClick={() => setShowDemoScript(!showDemoScript)}
                className="text-teal font-semibold hover:underline"
              >
                {showDemoScript ? "Hide Demo Flow" : "View Live Demo Script"}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT / COUNTER STAFF CONTROL & REPLY PANEL (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 bg-white rounded-3xl border border-plum/10 shadow-warm flex flex-col h-[480px]">
            {/* Staff Header */}
            <div className="flex items-center justify-between pb-3 border-b border-plum/10">
              <div className="flex items-center gap-2">
                <span className="text-base">🧑‍💼</span>
                <div>
                  <h3 className="text-sm font-bold text-plum">
                    {lang === "ta" ? "சேவை மைய பணியாளர் தளம்" : "Counter Staff Desk & Response Channel"}
                  </h3>
                  <p className="text-[11px] text-plum/50">
                    {lang === "ta" ? "இருவழி குரல் மற்றும் நேரலை பதில் அமைப்பு" : "Two-way speech synthesizer & live reply dispatcher"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoTts(!autoTts)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition ${
                    autoTts
                      ? "bg-mint/15 text-mint font-bold"
                      : "bg-plum/5 text-plum/40"
                  }`}
                  title="Toggle automatic speech announcement"
                >
                  🔊 Audio: {autoTts ? "ON" : "OFF"}
                </button>
                <button
                  onClick={handleClearSession}
                  className="px-2.5 py-1 rounded-xl bg-plum/5 hover:bg-plum/10 text-plum/60 text-xs font-medium transition"
                  title="Reset counter session"
                >
                  {lang === "ta" ? "அமர்வு மீட்டமை" : "Reset Session"}
                </button>
              </div>
            </div>

            {/* Dialogue Transcript Log */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === "visitor" ? "items-start" : "items-end"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="text-[10px] font-bold uppercase text-plum/40">
                      {msg.sender === "visitor" ? (lang === "ta" ? "🧏 பார்வையாளர்" : "🧏 Signing Visitor") : (lang === "ta" ? "🧑‍💼 பணியாளர்" : "🧑‍💼 Counter Staff")}
                    </span>
                    {msg.confidence && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-mint/15 text-mint font-bold">
                        {msg.confidence}% Confidence
                      </span>
                    )}
                    <span className="text-[9px] text-plum/30">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  </div>
                  <div
                    className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-xs ${
                      msg.sender === "visitor"
                        ? "bg-teal/10 text-plum border border-teal/20 rounded-tl-sm font-medium"
                        : "bg-gradient-to-r from-periwinkle to-primary-dark text-white rounded-tr-sm font-medium"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            {/* Quick Preset Replies */}
            <div className="pt-3 border-t border-plum/10">
              <span className="text-[11px] font-bold text-plum/50 uppercase tracking-wider block mb-2">
                {lang === "ta" ? "விரைவு பதில்கள்:" : `Quick Counter Presets (${activeScenarioMeta.title.split("&")[0]}):`}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3">
                {activeScenarioMeta.presetReplies.map((reply) => {
                  const replyText = (lang === "ta" && reply.textTa) ? reply.textTa : reply.text;
                  return (
                    <button
                      key={reply.id}
                      onClick={() => handleStaffReply(replyText, reply.category)}
                      className="p-2 rounded-xl bg-cream hover:bg-plum/5 border border-plum/5 text-left text-xs font-medium text-plum/80 hover:text-plum transition flex items-start gap-1.5 group"
                    >
                      <span>{reply.icon || "💬"}</span>
                      <span className="line-clamp-2 leading-tight text-[11px] group-hover:text-periwinkle">
                        {replyText}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Typed Reply Input */}
              <form
                onSubmit={handleCustomReplySubmit}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={customReply}
                  onChange={(e) => setCustomReply(e.target.value)}
                  placeholder={lang === "ta" ? "பார்வையாளருக்கு பதில் தட்டச்சு செய்யவும்..." : "Type custom staff reply to visitor (Enter to send)..."}
                  className="flex-1 px-4 py-2 text-xs rounded-xl bg-cream border border-plum/10 focus:outline-none focus:ring-2 focus:ring-periwinkle/30 text-plum placeholder:text-plum/30"
                />
                <button
                  type="submit"
                  disabled={!customReply.trim()}
                  className="px-4 py-2 rounded-xl bg-periwinkle text-white text-xs font-bold hover:bg-primary-dark disabled:opacity-30 transition shadow-warm"
                >
                  {lang === "ta" ? "அனுப்பு" : "Send Reply"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Live Demo Rehearsal Modal / Guide */}
      {showDemoScript && (
        <div className="p-5 bg-gradient-to-r from-teal/10 via-white to-periwinkle/10 rounded-3xl border border-teal/20 shadow-warm animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-plum flex items-center gap-2">
              <span>🎯</span> Live Booth Demo Flow & Judging Walkthrough
            </h4>
            <button
              onClick={() => setShowDemoScript(false)}
              className="text-xs text-plum/50 hover:text-plum font-bold"
            >
              ✕ Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-plum/80">
            <div className="p-3 bg-white rounded-2xl border border-plum/10">
              <span className="w-5 h-5 rounded-full bg-teal text-white font-bold flex items-center justify-center text-[10px] mb-2">
                1
              </span>
              <p className="font-bold text-plum mb-1">Visitor Signs Query</p>
              <p className="text-plum/60">
                Visitor performs supported signs (e.g. <code>H-E-L-P</code> or <code>F-O-R-M</code>) in front of the camera. The neural net extracts 21 landmarks and classifies the gesture.
              </p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-plum/10">
              <span className="w-5 h-5 rounded-full bg-periwinkle text-white font-bold flex items-center justify-center text-[10px] mb-2">
                2
              </span>
              <p className="font-bold text-plum mb-1">Staff Receives Text & TTS</p>
              <p className="text-plum/60">
                The recognized message appears in the live transcript log and is immediately announced aloud via Text-to-Speech for the counter attendant.
              </p>
            </div>
            <div className="p-3 bg-white rounded-2xl border border-plum/10">
              <span className="w-5 h-5 rounded-full bg-mint text-white font-bold flex items-center justify-center text-[10px] mb-2">
                3
              </span>
              <p className="font-bold text-plum mb-1">Staff Replies Visually</p>
              <p className="text-plum/60">
                Staff clicks a scenario preset or types a reply. The visitor display highlights the response with large text and a notification audio chime.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
