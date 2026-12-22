"use client";

import { ROOMMATES } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { Mark } from "@/lib/store-types";
import type { RoommateId } from "@/lib/types";

/** Cluedo-style marks. Clicking a box goes round in this order, starting empty. */
const MARKS: Record<Mark, { symbol: string; word: string }> = {
  blank: { symbol: "", word: "not marked" },
  maybe: { symbol: "?", word: "Undecided" },
  no: { symbol: "✕", word: "Ruled out" },
  yes: { symbol: "✓", word: "Suspicious" },
};

function Suspect({ id }: { id: RoommateId }) {
  const mark = useGameStore((state) => state.marks[`who:${id}`] ?? "blank");
  const cycle = useGameStore((state) => state.cycleMark);
  const { name } = ROOMMATES[id];

  return (
    <li>
      <button
        type="button"
        onClick={() => cycle(`who:${id}`)}
        aria-label={`${name}: ${MARKS[mark].word}`}
        className="flex w-full items-center gap-3 rounded px-1 py-1 text-left hover:bg-ink/10"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded border-2 border-ink/60 text-lg font-bold">
          {MARKS[mark].symbol}
        </span>
        <span className={mark === "no" ? "text-base line-through opacity-60" : "text-base"}>{name}</span>
      </button>
    </li>
  );
}

export function CaseTab() {
  const gameCase = useGameStore((state) => state.case);
  if (!gameCase) return null;

  return (
    <div className="space-y-4">
      <header>
        <h2 className="font-heading text-3xl leading-tight text-stamp">{gameCase.title}</h2>
        <p className="mt-2">{gameCase.intro}</p>
      </header>

      <section>
        <h3 className="font-heading border-b border-ink/30 text-lg">Suspects</h3>
        <ul className="mt-1">
          {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
            <Suspect key={id} id={id} />
          ))}
        </ul>
        <p className="mt-2 text-xs opacity-70">? Undecided · ✕ Ruled out · ✓ Suspicious</p>
      </section>
    </div>
  );
}
