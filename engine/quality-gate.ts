import { averageScore, type Score } from "./scoring.js";

export type GateResult = {
  passed: boolean;
  score: number;
  failures: string[];
};

export function evaluateGate(scores: Score[], minimum = 0.8): GateResult {
  const score = averageScore(scores);
  return {
    passed: scores.length > 0 && score >= minimum,
    score,
    failures: scores
      .filter((item) => item.value < minimum)
      .map((item) => `${item.criterion}: ${item.note ?? item.value}`),
  };
}
