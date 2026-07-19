import { LANDMARK_COUNT } from "./constants";

export function normalizeLandmarks(landmarks: number[]): number[] {
  if (landmarks.length !== LANDMARK_COUNT * 3) return landmarks;

  const pts: number[][] = [];
  for (let i = 0; i < LANDMARK_COUNT; i++) {
    pts.push([landmarks[i * 3], landmarks[i * 3 + 1], landmarks[i * 3 + 2]]);
  }

  const wrist = pts[0];
  const centered = pts.map((p) => [
    p[0] - wrist[0],
    p[1] - wrist[1],
    p[2] - wrist[2],
  ]);

  let maxDist = 0;
  for (const p of centered) {
    const d = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]);
    if (d > maxDist) maxDist = d;
  }

  if (maxDist < 1e-6) return landmarks;

  const result: number[] = [];
  for (const p of centered) {
    result.push(p[0] / maxDist, p[1] / maxDist, p[2] / maxDist);
  }
  return result;
}
