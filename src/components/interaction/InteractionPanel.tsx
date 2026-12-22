"use client";

import { useEffect } from "react";
import { notched, pixelFont } from "@/components/shell/pixel";
import { OBJECTS, ROOMMATES, ROOMS } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { ObjectId, RoomId } from "@/lib/types";

const OBJECT_IDS = Object.keys(OBJECTS) as ObjectId[];

/** The kitchen and living room are open plan, so they're searched as one. */
const sharesSpace = (a: RoomId, b: RoomId) =>
  a === b || [a, b].every((room) => room === "kitchen" || room === "living_room");

/** Explore and inspect states. Step X4 builds the talk state. */
export function InteractionPanel() {
  const panel = useGameStore((state) => state.panel);
  const camera = useGameStore((state) => state.camera);
  const nearby = useGameStore((state) => state.nearby);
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
  let tag: string | null = null;
  let text = "Your roommates all say it wasn't them. Pick a room and start searching.";
  let searchable: ObjectId[] = [];

  if (panel.kind === "inspect") {
    title = OBJECTS[panel.objectId].name;
    if (panel.clue) {
      tag = panel.isNew ? "New clue" : "Already noted";
      text = `${panel.clue.title}. ${panel.clue.text}`;
    } else {
      tag = "Nothing useful";
      text = gameCase?.objectNotes[panel.objectId] ?? OBJECTS[panel.objectId].defaultNote;
    }
  } else if (panel.kind === "talk") {
    title = ROOMMATES[panel.roommateId].name;
    tag = ROOMMATES[panel.roommateId].tagline;
    text = "Questions arrive in step X4.";
  } else if (camera.view === "room") {
    const room = camera.roomId;
    title = ROOMS[room].name;
    text = gameCase?.roomNotes[room] ?? ROOMS[room].defaultNote;
    searchable = OBJECT_IDS.filter((id) => sharesSpace(OBJECTS[id].roomId, room));
  }

  return (
    <section className={`${pixelFont.className} h-full border-t-4 border-night bg-panel p-2 text-paper`}>
      <div className={`${notched} flex h-full items-start gap-4 bg-night px-5 py-3`}>
        <div className="h-full min-w-0 flex-1 overflow-y-auto" aria-live="polite">
          <div className="flex flex-wrap items-center gap-x-3">
            <h2 className="text-3xl leading-none text-mustard">{title}</h2>
            {tag && (
              <span className={`px-2 text-lg ${tag === "New clue" ? "bg-mustard text-ink" : "bg-paper/10 text-paper/70"}`}>
                {tag}
              </span>
            )}
          </div>
          <p className="mt-2 max-w-3xl text-xl leading-tight">{text}</p>
          {searchable.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2 text-lg" aria-label="Things to search here">
              {searchable.map((id) => (
                <li
                  key={id}
                  className={`border-2 px-2 ${nearby?.id === id ? "border-mustard text-mustard" : "border-paper/20 text-paper/70"}`}
                >
                  {OBJECTS[id].name}
                </li>
              ))}
            </ul>
          )}
        </div>
        {panel.kind !== "explore" && (
          <button
            type="button"
            onClick={close}
            className={`${notched} shrink-0 cursor-pointer bg-mustard px-4 py-1 text-xl text-ink hover:bg-paper`}
          >
            Close (Esc)
          </button>
        )}
      </div>
    </section>
  );
}
