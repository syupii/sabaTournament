"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { Player } from "@/types/player";
import { fetchPlayers, writeTeamAssignments } from "@/lib/gasClient";
import { balanceTeams, summarizeTeams } from "@/lib/teamBalancer";
import { buildDiscordText } from "@/lib/discordExport";
import { TeamColumn } from "@/components/TeamColumn";
import { PlayerCard } from "@/components/PlayerCard";

const UNASSIGNED_ID = "unassigned";
const TEAM_PREFIX = "team-";

export default function Page() {
  const { data, error, isLoading, mutate } = useSWR<Player[]>("players", fetchPlayers, {
    revalidateOnFocus: false,
  });

  const [players, setPlayers] = useState<Player[] | null>(null);
  const [teamCount, setTeamCount] = useState(2);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  const current = players ?? data ?? [];

  const { teams, unassigned } = useMemo(
    () => summarizeTeams(current, teamCount),
    [current, teamCount],
  );

  const avgMmp = useMemo(() => {
    const assigned = teams.flatMap((t) => t.members);
    if (assigned.length === 0) return 0;
    return Math.round(assigned.reduce((s, p) => s + p.mmp, 0) / teams.length);
  }, [teams]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleSimulate() {
    if (current.length === 0) return;
    setPlayers(balanceTeams(current, teamCount));
    setStatusMsg(`チーム ${teamCount} 個に自動分けしました。`);
  }

  function handleReset() {
    setPlayers(current.map((p) => ({ ...p, teamId: null })));
    setStatusMsg("全員を未割り当てに戻しました。");
  }

  function handleReload() {
    setPlayers(null);
    setStatusMsg(null);
    mutate();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const playerId = String(active.id);
    const target = String(over.id);

    let newTeamId: number | null = null;
    if (target === UNASSIGNED_ID) {
      newTeamId = null;
    } else if (target.startsWith(TEAM_PREFIX)) {
      newTeamId = Number(target.slice(TEAM_PREFIX.length));
    } else {
      return;
    }

    setPlayers((prev) => {
      const base = prev ?? data ?? [];
      return base.map((p) => (p.id === playerId ? { ...p, teamId: newTeamId } : p));
    });
  }

  async function handleCopyDiscord() {
    const text = buildDiscordText(current, teamCount);
    try {
      await navigator.clipboard.writeText(text);
      setStatusMsg("Discord 用テキストをクリップボードにコピーしました。");
    } catch {
      setStatusMsg("コピーに失敗しました。下のテキストを手動でコピーしてください。");
    }
  }

  async function handleWriteBack() {
    if (current.length === 0) return;
    setPosting(true);
    setStatusMsg("スプレッドシートへ書き戻し中…");
    try {
      await writeTeamAssignments(current);
      setStatusMsg("スプレッドシート (1枚目) への書き戻しが完了しました。");
    } catch (err) {
      setStatusMsg(`書き戻し失敗: ${(err as Error).message}`);
    } finally {
      setPosting(false);
    }
  }

  const discordPreview = useMemo(
    () => (current.length > 0 ? buildDiscordText(current, teamCount) : ""),
    [current, teamCount],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-valorant-gray pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide">
            <span className="text-valorant-red">VALORANT</span> Tournament Manager
          </h1>
          <p className="text-sm text-valorant-light/60">
            参加者一覧の取得・MMP 計算・チーム分け・Discord 出力・シート書き戻しを行います。
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <label className="text-valorant-light/70">チーム数</label>
          <input
            type="number"
            min={1}
            max={20}
            value={teamCount}
            onChange={(e) => setTeamCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
            className="w-16 rounded border border-valorant-gray bg-valorant-dark px-2 py-1 text-center"
          />
          <button
            onClick={handleSimulate}
            disabled={current.length === 0}
            className="rounded bg-valorant-red px-3 py-1.5 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-40"
          >
            自動シミュレーション
          </button>
          <button
            onClick={handleReset}
            className="rounded border border-valorant-gray px-3 py-1.5 text-sm hover:bg-valorant-gray/40"
          >
            リセット
          </button>
          <button
            onClick={handleReload}
            className="rounded border border-valorant-gray px-3 py-1.5 text-sm hover:bg-valorant-gray/40"
          >
            再取得
          </button>
        </div>
      </header>

      {isLoading && <p className="text-valorant-light/60">参加者データを取得中…</p>}
      {error && (
        <div className="mb-4 rounded border border-red-500/50 bg-red-500/10 p-3 text-sm">
          <strong className="text-red-400">取得失敗:</strong> {(error as Error).message}
          <p className="mt-1 text-xs text-valorant-light/60">
            <code>.env.local</code> の <code>NEXT_PUBLIC_GAS_URL</code> を確認してください。
          </p>
        </div>
      )}
      {statusMsg && (
        <div className="mb-4 rounded border border-valorant-gray bg-valorant-gray/30 px-3 py-2 text-sm">
          {statusMsg}
        </div>
      )}

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_1fr]">
          <section>
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-valorant-light/70">
              未割り当て ({unassigned.length})
            </h2>
            <UnassignedColumn members={unassigned} />
          </section>

          <section>
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-valorant-light/70">
              チーム ({teams.length})
              {avgMmp > 0 && (
                <span className="ml-2 text-xs font-normal text-valorant-light/50">
                  平均合計MMP: {avgMmp}
                </span>
              )}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {teams.map((t) => (
                <TeamColumn
                  key={t.id}
                  droppableId={`${TEAM_PREFIX}${t.id}`}
                  title={t.name}
                  totalMmp={t.totalMmp}
                  members={t.members}
                  highlightDelta={t.totalMmp - avgMmp}
                />
              ))}
            </div>
          </section>
        </div>
      </DndContext>

      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-valorant-gray bg-valorant-dark/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold">Discord 出力</h3>
            <button
              onClick={handleCopyDiscord}
              disabled={current.length === 0}
              className="rounded bg-valorant-red px-3 py-1 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-40"
            >
              クリップボードにコピー
            </button>
          </div>
          <textarea
            readOnly
            value={discordPreview}
            className="h-56 w-full rounded border border-valorant-gray bg-valorant-dark p-2 font-mono text-xs"
          />
        </div>
        <div className="rounded-lg border border-valorant-gray bg-valorant-dark/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold">スプレッドシート書き戻し (1枚目シート)</h3>
            <button
              onClick={handleWriteBack}
              disabled={current.length === 0 || posting}
              className="rounded bg-valorant-red px-3 py-1 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-40"
            >
              {posting ? "送信中…" : "POST 送信"}
            </button>
          </div>
          <p className="text-xs text-valorant-light/60">
            現在のチーム割り当てを GAS 経由で <strong>1 枚目のシート</strong> の該当行に書き戻します。
            GAS 側は <code>spreadsheet.getSheets()[0]</code> でシートを明示指定しています。
          </p>
          <ul className="mt-3 max-h-40 overflow-auto text-xs text-valorant-light/70">
            {current.map((p) => (
              <li key={p.id} className="flex justify-between gap-2 border-b border-valorant-gray/40 py-0.5">
                <span>row {p.rowIndex} : {p.name}</span>
                <span className="text-valorant-red">team {p.teamId ?? "—"}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function UnassignedColumn({ members }: { members: Player[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: UNASSIGNED_ID });
  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[280px] flex-col gap-2 rounded-lg border-2 p-3 ${
        isOver ? "border-valorant-red bg-valorant-red/10" : "border-valorant-gray bg-valorant-dark/40"
      }`}
    >
      {members.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-xs text-valorant-light/40">
          全員チームに割り当て済み
        </div>
      ) : (
        members.map((m) => <PlayerCard key={m.id} player={m} draggableId={m.id} />)
      )}
    </div>
  );
}
