"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Player } from "@/types/player";
import { PlayerCard } from "./PlayerCard";

type Props = {
  droppableId: string;
  title: string;
  totalMmp: number;
  members: Player[];
  highlightDelta?: number;
};

export function TeamColumn({ droppableId, title, totalMmp, members, highlightDelta }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: droppableId });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-lg border-2 p-3 transition-colors min-h-[280px] ${
        isOver ? "border-valorant-red bg-valorant-red/10" : "border-valorant-gray bg-valorant-dark/40"
      }`}
    >
      <div className="mb-3 flex items-baseline justify-between border-b border-valorant-gray/50 pb-2">
        <h3 className="text-base font-bold tracking-wide">{title}</h3>
        <div className="text-right">
          <div className="text-xs text-valorant-light/60">合計MMP</div>
          <div className="text-lg font-bold text-valorant-red">
            {totalMmp}
            {highlightDelta !== undefined && highlightDelta !== 0 && (
              <span className="ml-1 text-xs text-valorant-light/50">
                ({highlightDelta > 0 ? "+" : ""}
                {highlightDelta})
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 flex-1">
        {members.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-xs text-valorant-light/40">
            ここにドロップ
          </div>
        ) : (
          members.map((m) => (
            <PlayerCard key={m.id} player={m} draggableId={m.id} />
          ))
        )}
      </div>
      <div className="mt-2 text-xs text-valorant-light/50 text-right">
        メンバー数: {members.length}
      </div>
    </div>
  );
}
