export const RANK_POINTS: Record<string, number> = {
  "アイアン 1": 1,
  "アイアン 2": 2,
  "アイアン 3": 3,
  "ブロンズ 1": 4,
  "ブロンズ 2": 5,
  "ブロンズ 3": 6,
  "シルバー 1": 7,
  "シルバー 2": 8,
  "シルバー 3": 9,
  "ゴールド 1": 10,
  "ゴールド 2": 11,
  "ゴールド 3": 12,
  "プラチナ 1": 13,
  "プラチナ 2": 14,
  "プラチナ 3": 15,
  "ダイヤ 1": 16,
  "ダイヤ 2": 17,
  "ダイヤ 3": 18,
  "アセンダント 1": 19,
  "アセンダント 2": 20,
  "アセンダント 3": 21,
  "イモータル 1": 22,
  "イモータル 2": 23,
  "イモータル 3": 24,
  "レディアント": 25,
};

const INVALID_TOKENS = new Set(["", "なし", "未入力", "none", "None", "-", "ー"]);

export function rankToPoint(rank: string | undefined | null): number {
  if (rank == null) return 0;
  const trimmed = String(rank).trim();
  if (INVALID_TOKENS.has(trimmed)) return 0;
  return RANK_POINTS[trimmed] ?? 0;
}

function isValidRank(rank: string | undefined | null): boolean {
  return rankToPoint(rank) > 0;
}

export function calculateMmp(highestRank: string | undefined | null, currentRank: string | undefined | null): number {
  const highValid = isValidRank(highestRank);
  const curValid = isValidRank(currentRank);
  const high = rankToPoint(highestRank);
  const cur = rankToPoint(currentRank);

  if (!highValid && !curValid) return 0;
  if (!curValid) return high;
  if (!highValid) return cur;
  if (cur > high) return cur;
  return Math.round((high + cur) / 2);
}
