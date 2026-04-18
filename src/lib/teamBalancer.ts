import type { Player } from "@/types/player";

export function balanceTeams(players: Player[], teamCount: number): Player[] {
  if (teamCount <= 0) return players.map((p) => ({ ...p, teamId: null }));

  const sorted = [...players].sort((a, b) => b.mmp - a.mmp);
  const buckets: Player[][] = Array.from({ length: teamCount }, () => []);
  const totals: number[] = new Array(teamCount).fill(0);
  const desiredSize = Math.ceil(players.length / teamCount);

  for (const player of sorted) {
    let targetIdx = -1;
    let bestTotal = Number.POSITIVE_INFINITY;
    for (let i = 0; i < teamCount; i++) {
      if (buckets[i].length >= desiredSize) continue;
      if (totals[i] < bestTotal) {
        bestTotal = totals[i];
        targetIdx = i;
      }
    }
    if (targetIdx === -1) {
      let smallest = 0;
      for (let i = 1; i < teamCount; i++) {
        if (buckets[i].length < buckets[smallest].length) smallest = i;
      }
      targetIdx = smallest;
    }
    buckets[targetIdx].push(player);
    totals[targetIdx] += player.mmp;
  }

  const result: Player[] = [];
  buckets.forEach((bucket, idx) => {
    bucket.forEach((p) => result.push({ ...p, teamId: idx + 1 }));
  });
  return result;
}

export function summarizeTeams(players: Player[], teamCount: number) {
  const teams = Array.from({ length: teamCount }, (_, i) => ({
    id: i + 1,
    name: `Team ${i + 1}`,
    members: [] as Player[],
    totalMmp: 0,
  }));
  const unassigned: Player[] = [];
  for (const p of players) {
    if (p.teamId == null || p.teamId < 1 || p.teamId > teamCount) {
      unassigned.push(p);
    } else {
      const team = teams[p.teamId - 1];
      team.members.push(p);
      team.totalMmp += p.mmp;
    }
  }
  return { teams, unassigned };
}
