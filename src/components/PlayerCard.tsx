"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Player } from "@/types/player";

type Props = {
  player: Player;
  draggableId: string;
};

export function PlayerCard({ player, draggableId }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: draggableId,
    data: { player },
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing rounded-md border border-valorant-gray bg-valorant-gray/60 px-3 py-2 text-sm shadow-sm hover:border-valorant-red transition-colors select-none"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium truncate">{player.name}</span>
        <span className="shrink-0 rounded bg-valorant-red/90 px-2 py-0.5 text-xs font-bold text-white">
          MMP {player.mmp}
        </span>
      </div>
      <div className="mt-1 text-xs text-valorant-light/60 truncate">
        最高: {player.highestRank || "—"} / 現在: {player.currentRank || "—"}
      </div>
    </div>
  );
}
