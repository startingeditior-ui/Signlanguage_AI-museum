import type { SignReference } from "../types";
import { SignA } from "../assets/asl-signs/SignA";
import { SignB } from "../assets/asl-signs/SignB";
import { SignC } from "../assets/asl-signs/SignC";
import { SignD } from "../assets/asl-signs/SignD";
import { SignE } from "../assets/asl-signs/SignE";
import { SignF } from "../assets/asl-signs/SignF";
import { SignG } from "../assets/asl-signs/SignG";
import { SignH } from "../assets/asl-signs/SignH";
import { SignI } from "../assets/asl-signs/SignI";
import { SignJ } from "../assets/asl-signs/SignJ";
import { SignK } from "../assets/asl-signs/SignK";
import { SignL } from "../assets/asl-signs/SignL";
import { SignM } from "../assets/asl-signs/SignM";
import { SignN } from "../assets/asl-signs/SignN";
import { SignO } from "../assets/asl-signs/SignO";
import { SignP } from "../assets/asl-signs/SignP";
import { SignQ } from "../assets/asl-signs/SignQ";
import { SignR } from "../assets/asl-signs/SignR";
import { SignS } from "../assets/asl-signs/SignS";
import { SignT } from "../assets/asl-signs/SignT";
import { SignU } from "../assets/asl-signs/SignU";
import { SignV } from "../assets/asl-signs/SignV";
import { SignW } from "../assets/asl-signs/SignW";
import { SignX } from "../assets/asl-signs/SignX";
import { SignY } from "../assets/asl-signs/SignY";
import { SignZ } from "../assets/asl-signs/SignZ";
import { SignSpace } from "../assets/asl-signs/SignSpace";

export const SIGN_LABELS = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
  "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
  "U", "V", "W", "X", "Y", "Z", "SPACE",
] as const;

export const SIGN_REFERENCES: SignReference[] = [
  {
    label: "A", emoji: "✊",
    description: "Closed fist, thumb resting on the side",
    howToSign: "Make a closed fist. Rest your thumb against the side of your index finger, not across the front. Keep all four fingers curled tightly into your palm.",
    renderSign: () => <SignA />,
  },
  {
    label: "B", emoji: "🖐",
    description: "Four fingers up together, thumb folded across the palm",
    howToSign: "Hold four fingers straight up and pressed together. Fold your thumb across the front of your palm. Keep all fingers tight and flat, not spread apart.",
    renderSign: () => <SignB />,
  },
  {
    label: "C", emoji: "🤏",
    description: "Curved hand, like holding a small ball",
    howToSign: "Curve all four fingers and your thumb to form a C shape. Imagine you are gently holding a small ball. There should be a visible gap between your fingertips and thumb.",
    renderSign: () => <SignC />,
  },
  {
    label: "D", emoji: "☝️",
    description: "Index finger up, others curled touching thumb",
    howToSign: "Point your index finger straight up. Touch the tips of your middle, ring, and pinky fingers to your thumb, forming a round oval shape below the index finger.",
    renderSign: () => <SignD />,
  },
  {
    label: "E", emoji: "🫳",
    description: "Fingers curled tightly over the thumb",
    howToSign: "Curl all four fingers down tightly so the tips rest on top of your thumb, which is tucked across the palm. The hand looks like a tight claw with no fingers extended.",
    renderSign: () => <SignE />,
  },
  {
    label: "F", emoji: "👌",
    description: "Three fingers up, index and thumb form a circle",
    howToSign: "Extend your middle, ring, and pinky fingers straight up and spread slightly. Touch your index finger tip to your thumb tip to form a circle. This is like the OK gesture with three fingers up.",
    renderSign: () => <SignF />,
  },
  {
    label: "G", emoji: "👊",
    description: "Index finger and thumb point sideways, other fingers curled",
    howToSign: "Make a fist with your thumb tucked under your index finger. Extend your index finger and thumb so they point sideways to the side, slightly apart as if pinching something.",
    renderSign: () => <SignG />,
  },
  {
    label: "H", emoji: "🤟",
    description: "Index and middle fingers point sideways together",
    howToSign: "Extend your index and middle fingers straight out to the side, pressed together. Tuck your ring finger, pinky, and thumb into your palm.",
    renderSign: () => <SignH />,
  },
  {
    label: "I", emoji: "🤙",
    description: "Pinky finger up, others closed",
    howToSign: "Extend only your pinky finger straight up. Keep your index, middle, and ring fingers closed tightly into your palm. Hold your thumb tucked against the folded fingers.",
    renderSign: () => <SignI />,
  },
  {
    label: "J", emoji: "🤙",
    description: "Pinky finger traces a J shape in the air",
    howToSign: "Extend your pinky finger straight up, then draw a J shape in the air by sweeping down and curving the pinky inward toward your palm. Keep all other fingers closed.",
    renderSign: () => <SignJ />,
  },
  {
    label: "K", emoji: "✌️",
    description: "Index and middle fingers up in a V, thumb between them",
    howToSign: "Extend your index and middle fingers upward in a V shape. Place your thumb between them, touching the base of the middle finger. Ring and pinky fingers fold into your palm.",
    renderSign: () => <SignK />,
  },
  {
    label: "L", emoji: "👆",
    description: "Thumb and index form an L shape, other fingers curled",
    howToSign: "Extend your index finger straight up and stick your thumb out to the side at a right angle, forming an L shape. Curl your middle, ring, and pinky fingers into your palm.",
    renderSign: () => <SignL />,
  },
  {
    label: "M", emoji: "✊",
    description: "Three fingers folded over the thumb",
    howToSign: "Fold your index, middle, and ring fingers down over your thumb. Your thumb peeks out between the ring finger and pinky. The pinky and thumb tuck against the palm.",
    renderSign: () => <SignM />,
  },
  {
    label: "N", emoji: "✊",
    description: "Two fingers folded over the thumb",
    howToSign: "Fold your index and middle fingers down over your thumb. Your thumb peeks out between the middle and ring fingers. Ring and pinky tuck against the palm.",
    renderSign: () => <SignN />,
  },
  {
    label: "O", emoji: "👌",
    description: "All fingertips touch thumb tip, forming a circle",
    howToSign: "Touch all four fingertips to your thumb tip so they meet at one point, forming a round O shape. Your hand looks like it is holding a small donut or ball.",
    renderSign: () => <SignO />,
  },
  {
    label: "P", emoji: "👇",
    description: "Like K but pointing downward",
    howToSign: "Extend your index and middle fingers downward in an inverted V. Place your thumb between them. Ring and pinky fingers fold against your palm. This looks like a downward-pointing K.",
    renderSign: () => <SignP />,
  },
  {
    label: "Q", emoji: "🤏",
    description: "Index and thumb pinch downward, like grabbing something",
    howToSign: "Point your index finger and thumb downward, slightly apart as if about to pinch something small. Tuck your other three fingers into your palm.",
    renderSign: () => <SignQ />,
  },
  {
    label: "R", emoji: "🤞",
    description: "Index and middle fingers crossed",
    howToSign: "Extend your index and middle fingers upward, then cross the middle finger over the index finger. Tuck your ring finger, pinky, and thumb into your palm.",
    renderSign: () => <SignR />,
  },
  {
    label: "S", emoji: "✊",
    description: "Closed fist with thumb wrapped over the fingers",
    howToSign: "Make a tight closed fist. Wrap your thumb across the front of your curled fingers (not tucked inside). All fingers are pressed tightly together.",
    renderSign: () => <SignS />,
  },
  {
    label: "T", emoji: "✊",
    description: "Closed fist with thumb tucked under index finger",
    howToSign: "Make a fist, but tuck your thumb under your index finger so it peeks out between the index and middle fingers. The other fingers curl tightly over the thumb.",
    renderSign: () => <SignT />,
  },
  {
    label: "U", emoji: "✌️",
    description: "Index and middle fingers straight up, pressed together",
    howToSign: "Extend your index and middle fingers straight up and press them together tightly. Keep your ring finger, pinky, and thumb folded into your palm.",
    renderSign: () => <SignU />,
  },
  {
    label: "V", emoji: "✌️",
    description: "Index and middle fingers spread apart (peace sign)",
    howToSign: "Extend your index and middle fingers upward and spread them apart to form a V shape. Keep your ring finger, pinky, and thumb folded down into your palm.",
    renderSign: () => <SignV />,
  },
  {
    label: "W", emoji: "🫶",
    description: "Index, middle, and ring fingers spread",
    howToSign: "Extend your index, middle, and ring fingers upward, spread apart evenly. Hold your pinky finger down against your palm using your thumb.",
    renderSign: () => <SignW />,
  },
  {
    label: "X", emoji: "☝️",
    description: "Index finger with a hook shape, others curled",
    howToSign: "Extend your index finger upward, then curl it into a hook shape. Keep your other fingers closed into your palm with your thumb resting against them.",
    renderSign: () => <SignX />,
  },
  {
    label: "Y", emoji: "🤙",
    description: "Thumb and pinky extended, middle fingers curled",
    howToSign: "Extend your thumb and pinky finger outward to the sides. Keep your index, middle, and ring fingers curled tightly into your palm. This looks like the shaka or hang loose gesture.",
    renderSign: () => <SignY />,
  },
  {
    label: "Z", emoji: "👇",
    description: "Index finger traces a Z shape in the air",
    howToSign: "Extend your index finger and use it to trace a Z shape in the air: draw a horizontal line right, diagonal down-left, then another horizontal line right. Keep other fingers closed.",
    renderSign: () => <SignZ />,
  },
  {
    label: "SPACE", emoji: "🖐️",
    description: "Open flat palm with fingers spread, facing the camera",
    howToSign: "Open your hand completely with all five fingers spread apart. Hold your palm flat and facing the camera. This gesture represents a space between words when fingerspelling.",
    renderSign: () => <SignSpace />,
  },
];

export const CONFIDENCE_THRESHOLD = 0.3;
export const CONFIDENCE_HYSTERESIS = 0.15;
export const SMOOTHING_WINDOW = 10;
export const COMMIT_DELAY_MS = 500;
export const LANDMARK_COUNT = 21;
export const FEATURE_DIMENSION = LANDMARK_COUNT * 3;
