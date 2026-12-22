"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { PaperButton } from "@/components/notebook/parts";
import { playSfx } from "@/game/sfx";
import { ROOMMATES } from "@/lib/constants";
import { saveDaily, shareText } from "@/lib/daily";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { HandleChoice } from "@/lib/types";

const CHOICES: { id: HandleChoice; label: string }[] = [
  { id: "private_chat", label: "Private chat" },
  { id: "group_chat", label: "Post in the group chat" },
  { id: "let_it_go", label: "Let it go" },
];

function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded bg-paper p-5 text-ink">
      {title && <h3 className="font-heading mb-2 text-lg">{title}</h3>}
      {children}
    </section>
  );
}

/** Records the first finish of a Daily Case and offers it as text to share. */
function Share() {
  const [status, setStatus] = useState<string | null>(null);

  async function copy() {
    const { reveal, case: gameCase, actionsLeft } = useGameStore.getState();
    if (!reveal || !gameCase?.dateKey) return;
    const result = saveDaily(gameCase.dateKey, {
      score: reveal.score.total, rank: reveal.rank, liesCaught: reveal.liesCaught,
      liesTotal: reveal.liesTotal, secrets: reveal.secretsFound.length, actionsLeft,
    });
    const text = shareText(gameCase.dateKey, result, window.location.origin);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied. Go and gloat.");
    } catch {
      setStatus(text);
    }
  }

  return (
    <div className="text-center">
      <PaperButton onClick={copy} className="border-paper px-4 py-2 text-sm text-paper hover:bg-paper/10">
        Share result
      </PaperButton>
      {status && <p className="mt-2 text-sm text-paper">{status}</p>}
    </div>
  );
}

export function RevealScreen() {
  const reveal = useGameStore((state) => state.reveal);
  const gameCase = useGameStore((state) => state.case);
  const choice = useGameStore((state) => state.handleChoice);
  const choose = useGameStore((state) => state.chooseHandling);
  const startCase = useGameStore((state) => state.startCase);
  const solved = reveal?.correct.who;

  useEffect(() => {
    if (solved !== undefined) playSfx(solved ? "win" : "lose");
  }, [solved]);

  useEffect(() => {
    const { case: finished, actionsLeft } = useGameStore.getState();
    if (!reveal || !finished?.dateKey) return;
    saveDaily(finished.dateKey, {
      score: reveal.score.total, rank: reveal.rank, liesCaught: reveal.liesCaught,
      liesTotal: reveal.liesTotal, secrets: reveal.secretsFound.length, actionsLeft,
    });
  }, [reveal]);

  if (!reveal || !gameCase) return null;

  const answers = [
    { name: "Who", answer: ROOMMATES[reveal.solution.who].name, right: reveal.correct.who, points: reveal.score.who },
    { name: "What", answer: reveal.solution.what, right: reveal.correct.what, points: reveal.score.what },
    { name: "Why", answer: reveal.solution.why, right: reveal.correct.why, points: reveal.score.why },
  ];
  const missed = gameCase.clues.filter((clue) => reveal.missedClueIds.includes(clue.id));

  return (
    <div role="dialog" aria-label="Case closed" className="fixed inset-0 z-40 overflow-y-auto bg-night">
      <div className="mx-auto max-w-2xl space-y-4 p-4 py-8">
        <header className="flex items-center justify-between gap-4 text-paper">
          <div>
            <p className="text-sm text-mustard">{gameCase.title}</p>
            <h2 className="font-heading text-4xl">{solved ? "Case closed" : "Wrong roommate"}</h2>
          </div>
          <div className="font-heading -rotate-6 rounded border-4 border-stamp px-4 py-2 text-center text-stamp">
            <p className="text-5xl">{reveal.rank}</p>
            <p className="text-sm">{reveal.score.total}/100</p>
          </div>
        </header>

        {reveal.wrongAccusedLine && <p className="text-paper">{reveal.wrongAccusedLine}</p>}

        <Card>
          <ul className="space-y-1">
            {answers.map((item) => (
              <li key={item.name} className="flex justify-between gap-3">
                <span>
                  <span className={cn("mr-2 font-bold", item.right ? "text-safe" : "text-stamp")}>
                    {item.right ? "✓" : "✕"}
                  </span>
                  {item.name}: {item.answer}
                </span>
                <span>+{item.points}</span>
              </li>
            ))}
            <li className="flex justify-between">
              <span>Evidence</span>
              <span>+{reveal.score.evidence}</span>
            </li>
            <li className="flex justify-between">
              <span>Questions to spare</span>
              <span>+{reveal.score.efficiency}</span>
            </li>
          </ul>
          <p className="mt-2 text-sm opacity-70">
            Lies caught: {reveal.liesCaught} of {reveal.liesTotal}
          </p>
        </Card>

        <Card title={`This was ${reveal.archetypeName}`}>
          <p className="text-sm">{reveal.lesson}</p>
        </Card>

        <Card title="What really happened">
          <p>{reveal.summary}</p>
          <ul className="mt-3 space-y-1 text-sm">
            {reveal.timeline.map((event, index) => (
              <li key={index} className="flex gap-3">
                <span className="font-heading w-12 shrink-0">{event.time}</span>
                <span>{event.text}</span>
              </li>
            ))}
          </ul>
        </Card>

        {reveal.secretsTotal > 0 && (
          <Card title={`House secrets: ${reveal.secretsFound.length} of ${reveal.secretsTotal}`}>
            {reveal.secretsFound.length === 0 && <p className="text-sm opacity-70">Still buried. Probably for the best.</p>}
            <ul className="space-y-1 text-sm">
              {reveal.secretsFound.map((secret) => (
                <li key={secret.id}>
                  {ROOMMATES[secret.speaker].name}: &ldquo;{secret.quote}&rdquo;
                </li>
              ))}
            </ul>
          </Card>
        )}

        {missed.length > 0 && (
          <Card title="Clues you missed">
            <p className="text-sm">{missed.map((clue) => clue.title).join(", ")}</p>
          </Card>
        )}

        <Card title="How do you handle it?">
          <div className="flex flex-wrap gap-2">
            {CHOICES.map((item) => (
              <PaperButton key={item.id} on={choice === item.id} onClick={() => choose(item.id)} className="text-sm">
                {item.label}
              </PaperButton>
            ))}
          </div>
          {choice && <p className="mt-3">{reveal.outcomes[choice]}</p>}
        </Card>

        {gameCase.dateKey && <Share />}

        <footer className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => startCase("free")}
            className="font-heading rounded bg-mustard px-6 py-2 text-lg text-ink hover:opacity-90"
          >
            Play again
          </button>
          <Link href="/" className="text-sm text-paper underline">Home</Link>
        </footer>
      </div>
    </div>
  );
}
