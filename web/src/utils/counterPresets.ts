import type { ServicePresetReply, ServiceScenario } from "../types";

export interface ScenarioMeta {
  id: ServiceScenario;
  title: string;
  titleTa?: string;
  subtitle: string;
  subtitleTa?: string;
  icon: string;
  badge: string;
  badgeTa?: string;
  suggestedVisitorPhrases: string[];
  presetReplies: (ServicePresetReply & { textTa?: string })[];
}

export const SERVICE_SCENARIOS: Record<ServiceScenario, ScenarioMeta> = {
  reception: {
    id: "reception",
    title: "Reception & Information Desk",
    titleTa: "வரவேற்பு மற்றும் தகவல் மையம்",
    subtitle: "General inquiries, visitor passes & directional guidance",
    subtitleTa: "பொது விசாரணைகள், வருகையாளர் அனுமதி மற்றும் வழிகாட்டுதல்",
    icon: "🏢",
    badge: "Public Desk",
    badgeTa: "பொது மையம்",
    suggestedVisitorPhrases: ["HELP", "FORM", "MEET", "PASS", "NAME", "ROOM"],
    presetReplies: [
      {
        id: "rec_1",
        text: "Hello! Welcome to our counter. How can I assist you?",
        textTa: "வணக்கம்! எங்கள் சேவை மையத்திற்கு வரவேற்கிறோம். எவ்வாறு உதவலாம்?",
        category: "greeting",
        icon: "👋",
      },
      {
        id: "rec_2",
        text: "Please sign in using the visitor log form here.",
        textTa: "இங்குள்ள வருகையாளர் பதிவேட்டில் கையொப்பமிடுங்கள்.",
        category: "action",
        icon: "📝",
      },
      {
        id: "rec_3",
        text: "Please wait a moment in the waiting lounge.",
        textTa: "தயவுசெய்து காத்திருப்பு பகுதியில் சிறிது நேரம் காத்திருங்கள்.",
        category: "action",
        icon: "⏳",
      },
      {
        id: "rec_4",
        text: "Take the elevator to the 2nd floor, Room 204.",
        textTa: "மின்தூக்கி மூலம் 2வது தளம், அறை 204 க்கு செல்லவும்.",
        category: "direction",
        icon: "📍",
      },
      {
        id: "rec_5",
        text: "Here is your visitor badge. Have a nice day!",
        textTa: "இதோ உங்கள் வருகையாளர் அட்டை. நல்ல நாளாக அமையட்டும்!",
        category: "confirmation",
        icon: "🪪",
      },
      {
        id: "rec_6",
        text: "Thank you for visiting! Let me know if you need anything else.",
        textTa: "வருகைக்கு நன்றி! வேறு ஏதேனும் உதவி தேவைப்பட்டால் கூறவும்.",
        category: "confirmation",
        icon: "✨",
      },
    ],
  },
  bank: {
    id: "bank",
    title: "Bank & Financial Counter",
    titleTa: "வங்கி மற்றும் நிதி சேவை கவுண்டர்",
    subtitle: "Account services, deposits, withdrawals & KYC",
    subtitleTa: "கணக்கு சேவைகள், வைப்பு, பணம் பெறுதல் மற்றும் KYC",
    icon: "🏦",
    badge: "Financial",
    badgeTa: "வங்கி",
    suggestedVisitorPhrases: ["CASH", "CARD", "HELP", "PAY", "OPEN", "ACC"],
    presetReplies: [
      {
        id: "bnk_1",
        text: "Welcome to the Bank. How may I help with your account?",
        textTa: "வங்கிக்கு வரவேற்கிறோம். உங்கள் கணக்கு தொடர்பான உதவி என்ன?",
        category: "greeting",
        icon: "🏦",
      },
      {
        id: "bnk_2",
        text: "Please present your government ID and account card.",
        textTa: "உங்கள் அடையாள அட்டை மற்றும் வங்கி அட்டையை காண்பிக்கவும்.",
        category: "action",
        icon: "🪪",
      },
      {
        id: "bnk_3",
        text: "Please fill out this deposit / withdrawal slip.",
        textTa: "இந்த வைப்பு / பணம் எடுக்கும் படிவத்தை நிரப்பவும்.",
        category: "action",
        icon: "✍️",
      },
      {
        id: "bnk_4",
        text: "Your transaction is complete. Here is your printed receipt.",
        textTa: "உங்கள் பரிவர்த்தனை முடிந்தது. இதோ ரசீது.",
        category: "confirmation",
        icon: "🧾",
      },
      {
        id: "bnk_5",
        text: "Please proceed to Counter 4 for manager authorization.",
        textTa: "மேலாளர் அனுமதிக்காக கவுண்டர் 4-க்கு செல்லவும்.",
        category: "direction",
        icon: "➡️",
      },
      {
        id: "bnk_6",
        text: "Your token number will be announced on the main display.",
        textTa: "உங்கள் டோக்கன் எண் முதன்மை திரையில் அறிவிக்கப்படும்.",
        category: "action",
        icon: "🔢",
      },
    ],
  },
  hospital: {
    id: "hospital",
    title: "Hospital & Clinic Registration",
    titleTa: "மருத்துவமனை மற்றும் கிளினிக் பதிவு",
    subtitle: "Patient intake, doctor appointments & pharmacy desk",
    subtitleTa: "நோயாளி பதிவு, மருத்துவர் சந்திப்பு மற்றும் மருந்தகம்",
    icon: "🏥",
    badge: "Healthcare",
    badgeTa: "சுகாதாரம்",
    suggestedVisitorPhrases: ["DOC", "HELP", "PAIN", "CARE", "MED", "ROOM"],
    presetReplies: [
      {
        id: "hos_1",
        text: "Hello! Are you here for OPD consultation or emergency?",
        textTa: "வணக்கம்! மருத்துவர் ஆலோசனைக்கா அல்லது அவசர சிகிச்சைக்கா?",
        category: "greeting",
        icon: "🩺",
      },
      {
        id: "hos_2",
        text: "Please show your patient registration card or insurance ID.",
        textTa: "நோயாளி அட்டை அல்லது காப்பீட்டு அட்டையைக் காண்பிக்கவும்.",
        category: "action",
        icon: "📋",
      },
      {
        id: "hos_3",
        text: "The doctor is available in Clinic Room 12 down the hall.",
        textTa: "மருத்துவர் அறை எண் 12ல் உள்ளார்.",
        category: "direction",
        icon: "🚪",
      },
      {
        id: "hos_4",
        text: "Please take a seat. A nurse will call your name shortly.",
        textTa: "தயவுசெய்து அமரவும். செவிலியர் விரைவில் அழைப்பார்.",
        category: "action",
        icon: "💺",
      },
      {
        id: "hos_5",
        text: "Your prescription has been sent to the Ground Floor Pharmacy.",
        textTa: "மருந்து சீட்டு தரைத்தள மருந்தகத்திற்கு அனுப்பப்பட்டுள்ளது.",
        category: "direction",
        icon: "💊",
      },
      {
        id: "hos_6",
        text: "Emergency assistance is on the way. Please stay calm.",
        textTa: "அவசர உதவி வந்துகொண்டிருக்கிறது. அமைதியாக இருக்கவும்.",
        category: "confirmation",
        icon: "🚨",
      },
    ],
  },
  transit: {
    id: "transit",
    title: "Transit & Ticket Kiosk",
    titleTa: "போக்குவரத்து மற்றும் பயணச்சீட்டு மையம்",
    subtitle: "Train, bus, flight bookings & platform inquiries",
    subtitleTa: "ரயில், பேருந்து முன்பதிவு மற்றும் நடைமேடை வழிகாட்டல்",
    icon: "🎫",
    badge: "Transport",
    badgeTa: "போக்குவரத்து",
    suggestedVisitorPhrases: ["TICKET", "BUS", "TRAIN", "TIME", "GATE", "MAP"],
    presetReplies: [
      {
        id: "trn_1",
        text: "Hello! Where would you like to travel today?",
        textTa: "வணக்கம்! இன்று எங்கு பயணம் செய்ய விரும்புகிறீர்கள்?",
        category: "greeting",
        icon: "🚆",
      },
      {
        id: "trn_2",
        text: "Single journey or round-trip ticket?",
        textTa: "ஒரு வழி பயணமா அல்லது இரு வழி பயணமா?",
        category: "action",
        icon: "🎟️",
      },
      {
        id: "trn_3",
        text: "Platform 3 on your right. Train departs in 10 minutes.",
        textTa: "நடைமேடை 3 வலதுபுறம் உள்ளது. ரயில் 10 நிமிடத்தில் புறப்படும்.",
        category: "direction",
        icon: "🕒",
      },
      {
        id: "trn_4",
        text: "Please tap your transit smartcard on the terminal reader.",
        textTa: "உங்கள் ஸ்மார்ட் கார்டை சாதனத்தில் வைக்கவும்.",
        category: "action",
        icon: "💳",
      },
      {
        id: "trn_5",
        text: "Here is your validated ticket and platform itinerary.",
        textTa: "இதோ உங்கள் பயணச்சீட்டு.",
        category: "confirmation",
        icon: "📄",
      },
      {
        id: "trn_6",
        text: "Have a safe and pleasant journey!",
        textTa: "பாதுகாப்பான மற்றும் இனிய பயணமாக அமையட்டும்!",
        category: "confirmation",
        icon: "🌟",
      },
    ],
  },
};
