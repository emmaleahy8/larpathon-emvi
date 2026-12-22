"use client";

import { Pin } from "lucide-react";
import { OBJECTS, ROOMS } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { EvidenceRef } from "@/lib/types";
import { PaperButton, sameRef } from "./parts";

export function CluesTab() {
  const clues = useGameStore((state) => state.case?.clues);
  const foundIds = useGameStore((state) => state.foundClueIds);
  const pinned = useGameStore((state) => state.pinned);
  const selected = useGameStore((state) => state.selectedEvidence);
  const toggleEvidence = useGameStore((state) => state.toggleEvidence);
  const togglePin = useGameStore((state) => state.togglePin);

  const isPinned = (id: string) => pinned.some((item) => item.id === id);
  // Pinned first, otherwise in the order they were found.
  const found = foundIds
    .flatMap((id) => clues?.filter((clue) => clue.id === id) ?? [])
    .sort((a, b) => Number(isPinned(b.id)) - Number(isPinned(a.id)));

  if (!found.length) return <p className="opacity-70">No clues yet. Go and look through people&apos;s things.</p>;

  return (
    <ul className="space-y-2">
      {found.map((clue) => {
        const ref: EvidenceRef = { kind: "clue", id: clue.id };
        const chosen = selected.some((item) => sameRef(item, ref));
        const object = OBJECTS[clue.objectId];
        return (
          <li key={clue.id} className={cn("rounded border border-ink/30 p-2", chosen && "border-2 border-mustard")}>
            <h3 className="font-heading">{clue.title}</h3>
            <p className="text-xs opacity-60">
              {object.name}, {ROOMS[object.roomId].name}
            </p>
            <p className="mt-1">{clue.text}</p>
            <div className="mt-2 flex gap-2">
              <PaperButton on={chosen} onClick={() => toggleEvidence(ref)}>
                {chosen ? "Selected" : "Use as evidence"}
              </PaperButton>
              <PaperButton on={isPinned(clue.id)} onClick={() => togglePin(ref)}>
                <Pin className="size-3" /> {isPinned(clue.id) ? "Pinned" : "Pin"}
              </PaperButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
