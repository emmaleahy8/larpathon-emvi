"use client";

import { ROOMMATES } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { EvidenceRef, RevealedClaim, RoommateId } from "@/lib/types";
import { NOTE_BUTTON, PaperButton, sameRef } from "./parts";

function Quote({ quote }: { quote: RevealedClaim }) {
  const broken = useGameStore((state) => state.brokenClaimIds.includes(quote.id));
  const selected = useGameStore((state) => state.selectedEvidence);
  const talkingTo = useGameStore((state) => (state.panel.kind === "talk" ? state.panel.roommateId : null));
  const ready = useGameStore((state) => !state.busy && state.phase === "investigating" && state.actionsLeft > 0);
  const toggleEvidence = useGameStore((state) => state.toggleEvidence);
  const challenge = useGameStore((state) => state.challenge);

  const ref: EvidenceRef = { kind: "claim", id: quote.id };
  const chosen = selected.some((item) => sameRef(item, ref));

  let blocker: string | null = null;
  if (talkingTo !== quote.speaker) blocker = `Talk to ${ROOMMATES[quote.speaker].name} to challenge this.`;
  else if (!selected.length) blocker = "Pick your evidence first.";
  else if (chosen) blocker = "A quote can't disprove itself.";

  return (
    <li className={cn(chosen && "bg-mustard/25")}>
      <p className={cn(broken && "line-through opacity-60")}>&ldquo;{quote.quote}&rdquo;</p>
      {broken && (
        <span className="inline-block h-[34px] -rotate-3 border-2 border-stamp px-2 text-xl leading-[30px] text-stamp">
          BROKEN
        </span>
      )}
      <div className="flex min-h-[34px] flex-wrap items-center gap-2">
        <PaperButton className={NOTE_BUTTON} on={chosen} onClick={() => toggleEvidence(ref)}>
          {chosen ? "Selected" : "Use as evidence"}
        </PaperButton>
        {!broken && (
          <PaperButton
            disabled={!ready || blocker !== null}
            onClick={() => challenge(quote.id)}
            className={cn(NOTE_BUTTON, "border-stamp text-stamp")}
          >
            Challenge
          </PaperButton>
        )}
      </div>
      {!broken && blocker && <p className="text-xl leading-[34px] opacity-60">{blocker}</p>}
    </li>
  );
}

export function ChatsTab() {
  const quotes = useGameStore((state) => state.quotes);
  if (!quotes.length) return <p className="pt-[34px] opacity-70">No quotes yet. Ask somebody something.</p>;

  return (
    <div className="space-y-[34px] py-[34px]">
      {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => {
        const own = quotes.filter((quote) => quote.speaker === id);
        if (!own.length) return null;
        return (
          <section key={id}>
            <h3 className="flex items-center gap-2 text-3xl leading-[34px]">
              <span className="size-3 rounded-full" style={{ backgroundColor: ROOMMATES[id].color }} />
              {ROOMMATES[id].name}
            </h3>
            <ul className="space-y-[34px]">
              {own.map((quote) => (
                <Quote key={quote.id} quote={quote} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
