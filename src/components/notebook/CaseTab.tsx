"use client";
import { Leads } from "./Leads";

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
        className="flex h-[34px] w-full cursor-pointer items-center gap-3 text-left hover:bg-ink/10"
      >
        <span className="flex size-7 shrink-0 items-center justify-center border-2 border-ink/70 text-2xl leading-none">
          {MARKS[mark].symbol}
        </span>
        <span className={mark === "no" ? "text-[28px] line-through opacity-60" : "text-[28px]"}>{name}</span>
      </button>
    </li>
  );
}

export function CaseTab() {
  const gameCase = useGameStore((state) => state.case);
  if (!gameCase) return null;

  return (
    <div className="space-y-[34px] pb-[34px]">
      <header>
        <h2 className="text-[40px] leading-[68px] text-stamp">{gameCase.title}</h2>
        <p>{gameCase.intro}</p>
      </header>

      <Leads key={gameCase.caseId} />
      <section>
        <h3 className="text-3xl leading-[34px] underline underline-offset-4">Suspects</h3>
        <ul>
          {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
            <Suspect key={id} id={id} />
          ))}
        </ul>
        <p className="flex flex-wrap gap-x-4 text-xl leading-[34px] opacity-70">
          <span>? Undecided</span>
          <span>✕ Ruled out</span>
          <span>✓ Suspicious</span>
        </p>
      </section>
    </div>
  );
}
