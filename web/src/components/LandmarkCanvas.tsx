import { useRef, useEffect } from "react";
import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";

interface LandmarkCanvasProps {
  handResult: HandLandmarkerResult | null;
  videoWidth: number;
  videoHeight: number;
}

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export function LandmarkCanvas({
  handResult,
  videoWidth,
  videoHeight,
}: LandmarkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = videoWidth;
    canvas.height = videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!handResult?.landmarks || handResult.landmarks.length === 0) return;

    for (const hand of handResult.landmarks) {
      ctx.save();

      ctx.strokeStyle = "#2EC4B6";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      for (const [start, end] of HAND_CONNECTIONS) {
        const s = hand[start];
        const e = hand[end];
        ctx.beginPath();
        ctx.moveTo(s.x * canvas.width, s.y * canvas.height);
        ctx.lineTo(e.x * canvas.width, e.y * canvas.height);
        ctx.stroke();
      }

      for (let i = 0; i < hand.length; i++) {
        const lm = hand[i];
        const x = lm.x * canvas.width;
        const y = lm.y * canvas.height;
        const isFingerTip = [4, 8, 12, 16, 20].includes(i);

        ctx.beginPath();
        ctx.arc(x, y, isFingerTip ? 6 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isFingerTip ? "#8E7CFF" : "#2EC4B6";
        ctx.fill();

        if (isFingerTip) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(142, 124, 255, 0.35)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }, [handResult, videoWidth, videoHeight]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ transform: "scaleX(-1)" }}
    />
  );
}
