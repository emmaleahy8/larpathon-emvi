"use client";

import { ACTIONS_TOTAL, ROOMS, clockLabel } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import { notched, pixelFont } from "./pixel";

const box = `${notched} flex items-center gap-2 bg-night px-4 py-1`;

export function HeaderBar() {
  const title = useGameStore((state) => state.case?.title);
  const actionsLeft = useGameStore((state) => state.actionsLeft);
  const clues = useGameStore((state) => state.foundClueIds.length);
  const camera = useGameStore((state) => state.camera);

  return (
    <header className={`${pixelFont.className} flex h-full items-center justify-between gap-4 overflow-hidden border-b-4 border-night bg-panel px-4 text-xl text-paper`}>
      <div className="flex min-w-0 items-baseline gap-3">
        <h1 className="truncate text-3xl">{title ?? "Bad Roommates"}</h1>
        <span className="whitespace-nowrap text-mustard">
          {camera.view === "house" ? "House View" : ROOMS[camera.roomId].name}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className={box}>
          Clues <span className="text-2xl text-mustard">{clues}</span>
        </span>
        <span className={box}>
          <span className="text-paper/60">Time</span>
          <span className="text-2xl text-mustard">{clockLabel(actionsLeft)}</span>
        </span>
        <span className={box} role="status" aria-label={`${actionsLeft} questions left`}>
          <span className="flex gap-0.5" aria-hidden>
            {Array.from({ length: ACTIONS_TOTAL }, (_, i) => (
              <span key={i} className={`h-4 w-2 ${i < actionsLeft ? "bg-mustard" : "bg-paper/15"}`} />
            ))}
          </span>
          <span className={actionsLeft ? "" : "text-stamp"}>
            {actionsLeft ? `${actionsLeft} questions left` : "Time to accuse"}
          </span>
        </span>
      </div>
    </header>
  );
}
