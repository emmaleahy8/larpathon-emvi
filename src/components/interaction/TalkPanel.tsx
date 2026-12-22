"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { notched, pixelFont } from "@/components/shell/pixel";
import { MAX_QUESTION_LENGTH, ROOMMATES } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { RoommateId } from "@/lib/types";
import { RoommatePortrait } from "./RoommatePortrait";

const button = `${notched} shrink-0 cursor-pointer px-4 py-1 text-xl disabled:cursor-not-allowed disabled:opacity-40`;

export function TalkPanel({ id }: { id: RoommateId }) {
  const [question, setQuestion] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const chat = useGameStore((state) => state.chats[id]);
  const mood = useGameStore((state) => state.moods[id]);
  const busy = useGameStore((state) => state.busy);
  const actionsLeft = useGameStore((state) => state.actionsLeft);
  const quotes = useGameStore((state) => state.quotes);
  const broken = useGameStore((state) => state.brokenClaimIds);
  const selected = useGameStore((state) => state.selectedEvidence);
  const clues = useGameStore((state) => state.case?.clues);
  const toggle = useGameStore((state) => state.toggleEvidence);
  const ask = useGameStore((state) => state.ask);
  const challenge = useGameStore((state) => state.challenge);
  const close = useGameStore((state) => state.closePanel);
  const callOut = useGameStore((state) => state.callOut);

  const { name, tagline } = ROOMMATES[id];
  const out = actionsLeft <= 0;
  const reply = [...chat].reverse().find((entry) => entry.from !== "player");
  const asked = [...chat].reverse().find((entry) => entry.from === "player");
  // Newest first, so the quote you can still challenge is in view.
  const own = quotes.filter((quote) => quote.speaker === id).reverse();

  useEffect(() => {
    if (!busy) input.current?.focus();
  }, [busy]);

  function send(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || busy || out) return;
    void ask(question);
    setQuestion("");
  }

  return (
    <section className={`${pixelFont.className} h-full border-t-4 border-night bg-panel p-2 text-paper`}>
      <div className={`${notched} flex h-full gap-4 bg-night px-4 py-3`}>
        <div className="flex w-28 shrink-0 flex-col items-center gap-1 text-center">
          <RoommatePortrait id={id} mood={mood} size={112} speech={busy ? undefined : reply?.text} />
          <h2 className="text-3xl leading-none text-mustard">{name}</h2>
          <p className="text-base leading-none text-paper/60">{tagline}</p>
          <button type="button" onClick={close} className={`${notched} mt-auto cursor-pointer whitespace-nowrap bg-paper/15 px-3 py-1 text-lg`}>
            End chat (Esc)
          </button>
        </div>

        <div className="flex min-w-0 flex-[3] flex-col gap-2">
          <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
            {asked && <p className="truncate text-lg leading-tight text-paper/50">You: {asked.text}</p>}
            <p className={`leading-tight ${(reply?.text.length ?? 0) > 110 ? "text-xl" : "text-2xl"}`}>
              {busy ? "…" : (reply?.text ?? "Yes? Make it quick.")}
            </p>
          </div>
          {selected.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2 text-lg" aria-label="Evidence picked">
              <li className="text-paper/60">Evidence:</li>
              {selected.map((ref) => {
                const label =
                  ref.kind === "clue"
                    ? clues?.find((clue) => clue.id === ref.id)?.title
                    : quotes.find((quote) => quote.id === ref.id)?.quote;
                return (
                  <li key={ref.id}>
                    <button type="button" onClick={() => toggle(ref)} className="max-w-52 cursor-pointer truncate bg-mustard px-2 text-ink">
                      {label} ✕
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {selected.some((ref) => ref.kind === "clue") && (
            <button type="button" onClick={() => void callOut()} disabled={busy || out} className={`${button} self-start bg-stamp text-paper`}>
              Call them out (10 min)
            </button>
          )}
          <form onSubmit={send} className="flex items-center gap-2">
            <input
              ref={input}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={MAX_QUESTION_LENGTH}
              disabled={busy || out}
              aria-label={`Ask ${name} a question`}
              placeholder={out ? "No questions left. Time to accuse." : `Ask ${name} anything (10 min)`}
              className="min-w-0 flex-1 border-2 border-paper/30 bg-panel px-3 py-1 text-xl outline-none focus:border-mustard disabled:opacity-50"
            />
            <button type="submit" disabled={busy || out || !question.trim()} className={`${button} bg-mustard text-ink`}>
              Ask
            </button>
          </form>
        </div>

        <div className="flex min-w-0 flex-[2] flex-col border-l-2 border-paper/15 pl-3">
          <h3 className="text-xl text-paper/60">{name} said</h3>
          {own.length === 0 ? (
            <p className="text-lg leading-tight text-paper/50">Nothing you can challenge yet. Ask a question.</p>
          ) : (
            <>
              <p className="text-base leading-tight text-paper/50">
                {selected.length ? "Challenge the quote your evidence disproves." : "Pick evidence in the notebook, then challenge."}
              </p>
              <ul className="mt-1 min-h-0 flex-1 space-y-2 overflow-y-auto">
                {own.map((quote) => {
                  const isBroken = broken.includes(quote.id);
                  const isEvidence = selected.some((ref) => ref.id === quote.id);
                  return (
                    <li key={quote.id} className="flex items-start gap-2 text-lg leading-tight">
                      <span className={`min-w-0 flex-1 ${isBroken ? "line-through opacity-50" : ""}`}>“{quote.quote}”</span>
                      {isBroken ? (
                        <span className="shrink-0 border-2 border-stamp px-1 text-stamp">BROKEN</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void challenge(quote.id)}
                          disabled={busy || out || !selected.length || isEvidence}
                          className="shrink-0 cursor-pointer bg-stamp px-2 text-paper disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          Challenge
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
