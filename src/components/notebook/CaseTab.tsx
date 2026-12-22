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
        className="flex h-7 w-full cursor-pointer items-center gap-3 text-left hover:bg-ink/10"
      >
        <span className="flex size-6 shrink-0 items-center justify-center border-2 border-ink/70 text-xl leading-none">
          {MARKS[mark].symbol}
        </span>
        <span className={mark === "no" ? "text-xl line-through opacity-60" : "text-xl"}>{name}</span>
      </button>
    </li>
  );
}

export function CaseTab() {
  const gameCase = useGameStore((state) => state.case);
  if (!gameCase) return null;

  return (
    <div className="space-y-7 pb-7">
      <header>
        <h2 className="text-4xl leading-[3.5rem] text-stamp">{gameCase.title}</h2>
        <p>{gameCase.intro}</p>
      </header>

      <section>
        <h3 className="text-2xl leading-7 underline underline-offset-4">Suspects</h3>
        <ul>
          {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
            <Suspect key={id} id={id} />
          ))}
        </ul>
        <p className="text-base leading-7 opacity-70">? Undecided · ✕ Ruled out · ✓ Suspicious</p>
      </section>
    </div>
  );
}
