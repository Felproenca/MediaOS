export type Score = {
  criterion: string;
  value: number;
  note?: string;
};

export function averageScore(scores: Score[]): number {
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, score) => sum + score.value, 0);
  return total / scores.length;
}
