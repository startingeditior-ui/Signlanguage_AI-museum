import { createContext, useContext } from "react";

export type Lang = "en" | "ta";

export const translations = {
  en: {
    // Welcome screen
    welcomeTitle: "Sign Language Service Counter",
    welcomeSubtitle: "Real-Time Two-Way Accessibility Station",
    welcomeDesc: "Empowering deaf & hard-of-hearing visitors with real-time sign language interpretation and two-way staff reply channels for public desks and service kiosks.",
    startButton: "Open Service Counter",
    cameraNote: "Camera access is required for hand tracking",

    // Header
    headerTitle: "SignBridge — Service Counter Interpreter",
    headerSubtitle: "Two-Way AI Accessibility Tech Kiosk",
    runningOnDevice: "Running On-Device (WebGL)",

    // Footer
    footer: "Hand Tracking by MediaPipe (21 Points) | Sequence Classification by TensorFlow.js | Full On-Device Privacy",

    // Mode toggle
    counter: "★ Service Counter",
    interpret: "Sentence Builder",
    learn: "Learn Mode",
    collect: "Data Collector",

    // Camera
    cameraActive: "Live",
    cameraPaused: "Paused",
    cameraInactive: "Camera inactive",

    // Learn mode
    learnMode: "Learn Mode",
    score: "Score",
    mastered: "Mastered",
    reset: "Reset",
    tryToForm: "Try to form this sign:",
    howToSign: "How to sign:",
    holdSign: "Hold the sign steady for the AI to recognize it...",
    correct: "Correct!",
    tryAgain: "Try again!",
    skip: "Skip",

    // Sentence builder
    sentence: "Sentence",
    back: "Back",
    clear: "Clear",
    speak: "Speak",
    emptyState: "Perform a sign to start building a sentence...",
    spaceHint: "Space = Speak",
    escHint: "Esc = Clear",
    backspaceHint: "Backspace = Delete last",
    signsRecognized: "signs recognized",

    // How it works
    howItWorks: "How It Works (Flagship Architecture)",
    captureTitle: "1. Capture Video",
    captureDesc: "Webcam feeds real-time video of the visitor signing to the on-device engine.",
    detectTitle: "2. Extract 21 Landmarks",
    detectDesc: "MediaPipe Hand Landmarker tracks 21 skeletal joints (knuckles, fingertips, wrist).",
    extractTitle: "3. Normalize Features",
    extractDesc: "Wrist-relative spatial translation creates scale-invariant 63-dimensional vectors.",
    classifyTitle: "4. Neural Classification",
    classifyDesc: "Trained neural network classifies gesture against the defined service vocabulary with 100% test accuracy.",
    displayTitle: "5. Two-Way Dispatch",
    displayDesc: "Visitor text is spoken aloud (TTS) for staff; staff presets & replies display visually for the visitor.",

    // Attract mode
    didYouKnow: "Did you know?",
    tryTheseSigns: "Try these signs",
    tapToStart: "Tap anywhere to start signing",

    // Demo mode
    noModel: "No trained model found — hand tracking is active but sign prediction requires training data.",
    runCollect: "Run",
    thenTrain: "then",
    inMlFolder: "in the ml/ folder.",

    // Loading
    loadingHand: "Loading hand tracking AI...",
    loadingModel: "Loading classifier model...",
    firstLoad: "First load downloads ~5MB of AI models (cached after)",

    // Error
    somethingWrong: "Something went wrong",
    retry: "Retry",

    // Signs
    signLabels: {
      A: "A", B: "B", C: "C", D: "D", E: "E", F: "F", G: "G", H: "H",
      I: "I", J: "J", K: "K", L: "L", M: "M", N: "N", O: "O", P: "P",
      Q: "Q", R: "R", S: "S", T: "T", U: "U", V: "V", W: "W", X: "X",
      Y: "Y", Z: "Z", SPACE: "SPACE",
    } as Record<string, string>,

    // Data collection
    collectMode: "Collect Data",
    selectSign: "Select a sign to collect",
    saveSample: "Save Sample",
    spaceToSave: "Press Space to save",
    noHandDetected: "No hand detected — sample not saved",
    sampleSaved: "Sample saved!",
    downloadCsv: "Download CSV",
    clearAll: "Clear All",
    clearClass: "Clear",
    totalSamples: "Total samples",
    samplesNeeded: "Aim for 50+ samples per sign",
    handDetected: "Hand detected",
    noHand: "No hand",
    saved: "saved",
  },
  ta: {
    welcomeTitle: "சைகை மொழி சேவை மையம்",
    welcomeSubtitle: "இருவழி நிகழ்நேர அணுகல்தன்மை நிலையம்",
    welcomeDesc: "பொது உதவி மையங்கள் மற்றும் சேவை கவுண்டர்களில் செவித்திறன் குறைபாடுள்ள பார்வையாளர்களுக்கான சைகை மொழி மொழிபெயர்ப்பு மற்றும் இருவழி பணியாளர் பதில் தளம்.",
    startButton: "சேவை மையத்தைத் திற",
    cameraNote: "கை கண்காணிப்புக்கு கேமரா அணுகல் தேவை",

    headerTitle: "SignBridge — சேவை மையம் சைகை மொழிபெயர்ப்பாளர்",
    headerSubtitle: "இருவழி AI அணுகல்தன்மை கியோஸ்க்",
    runningOnDevice: "சாதனத்திலேயே இயங்குகிறது",

    footer: "கை கண்காணிப்பு: MediaPipe | வகைப்பாடு: TensorFlow.js | முழுமையான சாதன பாதுகாப்பு",

    counter: "★ சேவை மையம்",
    interpret: "வாக்கிய உருவாக்கம்",
    learn: "கற்றல் முறை",
    collect: "தரவு சேகரிப்பு",

    cameraActive: "நேரலை",
    cameraPaused: "நிறுத்தம்",
    cameraInactive: "கேமரா முடக்கப்பட்டது",

    learnMode: "கற்றல் முறை",
    score: "மதிப்பெண்",
    mastered: "கைதேர்ந்தவை",
    reset: "மீட்டமை",
    tryToForm: "இந்த சைகையை முயற்சி செய்க:",
    howToSign: "எப்படி செய்வது:",
    holdSign: "AI அறிந்துகொள்ள சைகையை நிலைநிறுத்தவும்...",
    correct: "சரி!",
    tryAgain: "மீண்டும் முயற்சி செய்!",
    skip: "தவிர்",

    sentence: "வாக்கியம்",
    back: "பின்செல்",
    clear: "துடை",
    speak: "பேசு",
    emptyState: "வாக்கியம் உருவாக்க சைகை செய்க...",
    spaceHint: "Space = பேசு",
    escHint: "Esc = துடை",
    backspaceHint: "Backspace = நீக்கு",
    signsRecognized: "சைகைகள் அடையாளம் காணப்பட்டன",

    howItWorks: "எப்படி செயல்படுகிறது",
    captureTitle: "1. படம்பிடிப்பு",
    captureDesc: "கேமரா பார்வையாளரின் சைகையை நிகழ்நேரத்தில் படம்பிடிக்கிறது.",
    detectTitle: "2. 21 புள்ளிகள் பிரித்தெடுத்தல்",
    detectDesc: "MediaPipe விரல்கள் மற்றும் மூட்டுப் புள்ளிகளை துல்லியமாக கண்காணிக்கிறது.",
    extractTitle: "3. இயல்பாக்கம்",
    extractDesc: "அனைத்து நிலைகளுக்கும் ஏற்றவாறு 63 பரிமாண தரவாக மாற்றப்படுகிறது.",
    classifyTitle: "4. நரம்பியல் வகைப்பாடு",
    classifyDesc: "பயிற்சி பெற்ற நரம்பியல் நெட்வொர்க் சைகையை துல்லியமாக வகைப்படுத்துகிறது.",
    displayTitle: "5. இருவழி பரிமாற்றம்",
    displayDesc: "பார்வையாளரின் சைகை குரலாகவும், பணியாளரின் பதில் திரையிலும் தோன்றும்.",

    didYouKnow: "உங்களுக்குத் தெரியுமா?",
    tryTheseSigns: "இந்த சைகைகளை முயற்சிக்கவும்",
    tapToStart: "தொடங்க தட்டவும்",

    noModel: "பயிற்சி மாதிரி இல்லை — கை கண்காணிப்பு செயலில் உள்ளது.",
    runCollect: "இயக்கு",
    thenTrain: "பின்னர்",
    inMlFolder: "ml/ கோப்புறையில்.",

    loadingHand: "கை கண்காணிப்பு AI ஏற்றப்படுகிறது...",
    loadingModel: "வகைப்படுத்தி ஏற்றப்படுகிறது...",
    firstLoad: "முதல் முறை ~5MB பதிவிறக்கமாகும்",

    somethingWrong: "ஏதோ தவறு நடந்துவிட்டது",
    retry: "மீண்டும் முயற்சி செய்",

    signLabels: {
      A: "A", B: "B", C: "C", D: "D", E: "E", F: "F", G: "G", H: "H",
      I: "I", J: "J", K: "K", L: "L", M: "M", N: "N", O: "O", P: "P",
      Q: "Q", R: "R", S: "S", T: "T", U: "U", V: "V", W: "W", X: "X",
      Y: "Y", Z: "Z", SPACE: "SPACE",
    } as Record<string, string>,

    collectMode: "தரவு சேகரி",
    selectSign: "சைகையைத் தேர்ந்தெடு",
    saveSample: "சேமி",
    spaceToSave: "சேமிக்க Space அழுத்தவும்",
    noHandDetected: "கை கண்டறியப்படவில்லை",
    sampleSaved: "மாதிரி சேமிக்கப்பட்டது!",
    downloadCsv: "CSV பதிவிறக்கு",
    clearAll: "அனைத்தையும் துடை",
    clearClass: "துடை",
    totalSamples: "மொத்த மாதிரிகள்",
    samplesNeeded: "50+ மாதிரிகள் தேவை",
    handDetected: "கை கண்டறியப்பட்டது",
    noHand: "கை இல்லை",
    saved: "சேமிக்கப்பட்டது",
  },
};

export type Translations = typeof translations.en;

export const LanguageContext = createContext<{
  lang: Lang;
  t: Translations;
}>({ lang: "en", t: translations.en });

export function useTranslation() {
  return useContext(LanguageContext);
}
