"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { isMuted, setMuted } from "@/game/sfx";
import { ACTIONS_TOTAL, ROOMS, clockLabel } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import { notched, pixelFont } from "./pixel";

const box = `${notched} flex items-center gap-2 bg-night px-4 py-1`;

const never = () => () => {};

function MuteButton() {
  // The saved choice only exists in the browser, so the server renders "sound on".
  const saved = useSyncExternalStore(never, isMuted, () => false);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const muted = chosen ?? saved;
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button
      type="button"
      onClick={() => {
        setMuted(!muted);
        setChosen(!muted);
      }}
      aria-label="Sound"
      aria-pressed={!muted}
      className={`${box} cursor-pointer px-3 py-2`}
    >
      <Icon className="size-5" />
    </button>
  );
}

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
        <MuteButton />
      </div>
    </header>
  );
}
