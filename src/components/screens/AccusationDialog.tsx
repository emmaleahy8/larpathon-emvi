"use client";

import { useState, type ReactNode } from "react";
import { PaperButton, sameRef } from "@/components/notebook/parts";
import { MAX_ANSWER_LENGTH, ROOMMATES } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { EvidenceRef, RoommateId } from "@/lib/types";

const MAX_EVIDENCE = 3;

function Question({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="font-heading text-lg">{title}</legend>
      {note && <p className="text-xs opacity-70">{note}</p>}
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Answer({ title, hint, value, onChange }: {
  title: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-heading text-lg">{title}</span>
      <input
        type="text"
        value={value}
        maxLength={MAX_ANSWER_LENGTH}
        placeholder={hint}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded border border-ink/40 bg-transparent px-3 py-2 text-sm outline-none focus:border-ink"
      />
    </label>
  );
}

function Form() {
  const gameCase = useGameStore((state) => state.case);
  const foundIds = useGameStore((state) => state.foundClueIds);
  const quotes = useGameStore((state) => state.quotes);
  const busy = useGameStore((state) => state.busy);
  const error = useGameStore((state) => state.error);
  const accuse = useGameStore((state) => state.accuse);
  const cancel = useGameStore((state) => state.cancelAccusation);

  const [who, setWho] = useState<RoommateId | null>(null);
  const [what, setWhat] = useState("");
  const [why, setWhy] = useState("");
  const [evidence, setEvidence] = useState<EvidenceRef[]>([]);

  if (!gameCase) return null;

  const items: { ref: EvidenceRef; label: string }[] = [
    ...foundIds.flatMap((id) =>
      gameCase.clues
        .filter((clue) => clue.id === id)
        .map((clue) => ({ ref: { kind: "clue" as const, id }, label: clue.title })),
    ),
    ...quotes.map((quote) => ({
      ref: { kind: "claim" as const, id: quote.id },
      label: `${ROOMMATES[quote.speaker].name}: “${quote.quote}”`,
    })),
  ];
  const has = (ref: EvidenceRef) => evidence.some((item) => sameRef(item, ref));
  const toggle = (ref: EvidenceRef) =>
    setEvidence(has(ref) ? evidence.filter((item) => !sameRef(item, ref)) : [...evidence, ref]);
  const complete = who !== null && what.trim() !== "" && why.trim() !== "";

  return (
    <div className="w-full max-w-2xl space-y-5 rounded bg-paper p-6 text-ink">
      <header>
        <h2 className="font-heading text-3xl text-stamp">Your accusation</h2>
        <p className="text-sm">You only get one.</p>
      </header>

      <Question title="Who?" note="The person whose action finally caused it.">
        {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
          <PaperButton key={id} on={who === id} onClick={() => setWho(id)} className="text-sm">
            {ROOMMATES[id].name}
          </PaperButton>
        ))}
      </Question>

      <Answer title="What happened?" hint="In your own words." value={what} onChange={setWhat} />
      <Answer title="Why?" hint="What made them do it?" value={why} onChange={setWhy} />

      <Question title="Your evidence" note={`Up to ${MAX_EVIDENCE}. ${evidence.length} picked.`}>
        {items.length === 0 && <p className="text-sm opacity-70">You found nothing. Bold.</p>}
        {items.map(({ ref, label }) => (
          <PaperButton
            key={ref.id}
            on={has(ref)}
            disabled={!has(ref) && evidence.length >= MAX_EVIDENCE}
            onClick={() => toggle(ref)}
            className="max-w-full text-left"
          >
            {label}
          </PaperButton>
        ))}
      </Question>

      {error && <p role="alert" className="text-sm text-stamp">{error}</p>}

      <footer className="flex items-center justify-between gap-3">
        <PaperButton onClick={cancel} disabled={busy} className="px-4 py-2 text-sm">
          Back to the dorm
        </PaperButton>
        <button
          type="button"
          disabled={!complete || busy}
          onClick={() => complete && accuse({ who, what, why, evidence })}
          className="font-heading rounded bg-stamp px-6 py-2 text-lg text-paper hover:opacity-90 disabled:opacity-40"
        >
          {busy ? "Judging…" : "Accuse"}
        </button>
      </footer>
    </div>
  );
}

export function AccusationDialog() {
  const phase = useGameStore((state) => state.phase);
  if (phase !== "accusing") return null;

  return (
    <div role="dialog" aria-label="Accusation" className="fixed inset-0 z-40 overflow-y-auto bg-night/90">
      <div className="flex min-h-full items-center justify-center p-4">
        <Form />
      </div>
    </div>
  );
}
