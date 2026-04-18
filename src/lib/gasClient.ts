import type { GasFetchResponse, GasWriteRequest, Player } from "@/types/player";
import { calculateMmp } from "@/lib/mmp";

const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL ?? "";

export async function fetchPlayers(): Promise<Player[]> {
  if (!GAS_URL) throw new Error("NEXT_PUBLIC_GAS_URL が設定されていません。.env.local を確認してください。");

  const res = await fetch(GAS_URL, { method: "GET", cache: "no-store" });
  if (!res.ok) throw new Error(`GAS GET 失敗: ${res.status}`);

  const data = (await res.json()) as GasFetchResponse;
  if (!data.ok || !data.players) throw new Error(data.error ?? "GAS から不正なレスポンス");

  return data.players.map((row, idx) => {
    const teamRaw = row.teamId;
    const teamId =
      teamRaw === undefined || teamRaw === null || teamRaw === "" ? null : Number(teamRaw) || null;
    return {
      id: `row-${row.rowIndex}-${idx}`,
      rowIndex: row.rowIndex,
      name: row.name,
      discordId: row.discordId,
      highestRank: row.highestRank ?? "",
      currentRank: row.currentRank ?? "",
      mmp: calculateMmp(row.highestRank, row.currentRank),
      teamId,
      note: row.note,
    };
  });
}

export async function writeTeamAssignments(players: Player[]): Promise<void> {
  if (!GAS_URL) throw new Error("NEXT_PUBLIC_GAS_URL が設定されていません。");

  const payload: GasWriteRequest = {
    action: "writeTeams",
    assignments: players.map((p) => ({ rowIndex: p.rowIndex, teamId: p.teamId })),
  };

  const res = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`GAS POST 失敗: ${res.status}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.error ?? "書き戻し失敗");
}
