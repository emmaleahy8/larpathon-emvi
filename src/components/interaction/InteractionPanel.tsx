"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { OBJECTS, ROOMMATES, ROOMS } from "@/lib/constants";
import { useGameStore } from "@/lib/store";

/** Plain explore, inspect and talk states. Steps X3 and X4 finish them. */
export function InteractionPanel() {
  const panel = useGameStore((state) => state.panel);
  const camera = useGameStore((state) => state.camera);
  const gameCase = useGameStore((state) => state.case);
  const close = useGameStore((state) => state.closePanel);

  useEffect(() => {
    if (panel.kind === "explore") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel.kind, close]);

  let title = "The dorm";
  let text = "Pick a room to search.";
  if (panel.kind === "inspect") {
    title = panel.clue ? `${panel.clue.title}${panel.isNew ? " · new clue" : ""}` : OBJECTS[panel.objectId].name;
    text = panel.clue?.text ?? gameCase?.objectNotes[panel.objectId] ?? OBJECTS[panel.objectId].defaultNote;
  } else if (panel.kind === "talk") {
    title = ROOMMATES[panel.roommateId].name;
    text = "Questions arrive in step X4.";
  } else if (camera.view === "room") {
    title = ROOMS[camera.roomId].name;
    text = gameCase?.roomNotes[camera.roomId] ?? ROOMS[camera.roomId].defaultNote;
  }

  return (
    <section className="flex h-full items-start justify-between gap-4 overflow-y-auto bg-panel p-4 text-paper">
      <div>
        <h2 className="font-heading text-xl text-mustard">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm">{text}</p>
      </div>
      {panel.kind !== "explore" && <Button onClick={close}>Close (Esc)</Button>}
    </section>
  );
}
