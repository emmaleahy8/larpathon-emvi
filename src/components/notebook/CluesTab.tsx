"use client";
import { investigation, purposes } from "@/lib/investigation";

import { Pin } from "lucide-react";
import { OBJECTS, ROOMS } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { EvidenceRef } from "@/lib/types";
import { NOTE_BUTTON, PaperButton, sameRef } from "./parts";

export function CluesTab() {
  const clues = useGameStore((state) => state.case?.clues);
  const foundIds = useGameStore((state) => state.foundClueIds);
  const pinned = useGameStore((state) => state.pinned);
  const selected = useGameStore((state) => state.selectedEvidence);
  const toggleEvidence = useGameStore((state) => state.toggleEvidence);
  const togglePin = useGameStore((state) => state.togglePin);

  const isPinned = (id: string) => pinned.some((item) => item.id === id);
  // Pinned first, otherwise in the order they were found.
  const pairs = investigation(clues??[]);
  const found = foundIds
    .flatMap((id) => clues?.filter((clue) => clue.id === id) ?? [])
    .sort((a, b) => Number(isPinned(b.id)) - Number(isPinned(a.id)));

  if (!found.length) return <p className="pt-[34px] opacity-70">No clues yet. Go and look through people&apos;s things.</p>;

  return (
    <ul className="space-y-[34px] py-[34px]">
      {found.map((clue) => {
        const ref: EvidenceRef = { kind: "clue", id: clue.id };
        const chosen = selected.some((item) => sameRef(item, ref));
        const object = OBJECTS[clue.objectId];
        return (
          <li key={clue.id} className={cn(chosen && "bg-mustard/25")}>
            <h3 className="text-3xl leading-[34px] text-stamp">{clue.title}</h3>
            <p className="text-xl leading-[34px] opacity-60">
              {clue.prop ? 'Loose evidence' : object.name}, {ROOMS[object.roomId].name}
            </p>
            <p>{clue.text}</p>
            <p className="text-xl text-stamp">{purposes[clue.id]??pairs.find(([a,b])=>[a,b].includes(clue.id))?.[2]}</p>
            <div className="flex h-[34px] items-center gap-2">
              <PaperButton className={NOTE_BUTTON} on={chosen} onClick={() => toggleEvidence(ref)}>
                {chosen ? "Selected" : "Select clue"}
              </PaperButton>
              <PaperButton className={NOTE_BUTTON} on={isPinned(clue.id)} onClick={() => togglePin(ref)}>
                <Pin className="size-3" /> {isPinned(clue.id) ? "Pinned" : "Pin"}
              </PaperButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
