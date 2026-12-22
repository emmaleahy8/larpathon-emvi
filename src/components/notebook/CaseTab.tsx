"use client";

import { ROOMMATES } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { Mark, MarkKey } from "@/lib/store-types";

const SYMBOLS: Record<Mark, string> = { blank: "", maybe: "?", no: "✕", yes: "✓" };
const WORDS: Record<Mark, string> = { blank: "unmarked", maybe: "maybe", no: "ruled out", yes: "yes" };

function Row({ markKey, label }: { markKey: MarkKey; label: string }) {
  const mark = useGameStore((state) => state.marks[markKey] ?? "blank");
  const cycle = useGameStore((state) => state.cycleMark);
  return (
    <li>
      <button
        type="button"
        onClick={() => cycle(markKey)}
        aria-label={`${label}: ${WORDS[mark]}`}
        className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-ink/10"
      >
        <span className="flex size-5 shrink-0 items-center justify-center rounded border border-ink/50 text-sm font-bold">
          {SYMBOLS[mark]}
        </span>
        <span className={mark === "no" ? "line-through opacity-60" : undefined}>{label}</span>
      </button>
    </li>
  );
}

export function CaseTab() {
  const gameCase = useGameStore((state) => state.case);
  if (!gameCase) return null;

  const groups: { title: string; rows: { key: MarkKey; label: string }[] }[] = [
    { title: "Who", rows: Object.entries(ROOMMATES).map(([id, { name }]) => ({ key: `who:${id}`, label: name })) },
    { title: "What happened", rows: gameCase.whatOptions.map((o) => ({ key: `what:${o.id}`, label: o.label })) },
    { title: "Why", rows: gameCase.whyOptions.map((o) => ({ key: `why:${o.id}`, label: o.label })) },
  ];

  return (
    <div className="space-y-3">
      <p>{gameCase.intro}</p>
      {groups.map((group) => (
        <section key={group.title}>
          <h3 className="font-heading border-b border-ink/30">{group.title}</h3>
          <ul className="mt-1">
            {group.rows.map((row) => (
              <Row key={row.key} markKey={row.key} label={row.label} />
            ))}
          </ul>
        </section>
      ))}
      <p className="text-xs opacity-70">Click to mark: ? maybe, ✕ no, ✓ yes. Just for you.</p>
    </div>
  );
}
