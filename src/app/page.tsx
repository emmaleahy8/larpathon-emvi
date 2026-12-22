import Link from "next/link";
import { RoommatePortrait } from "@/components/interaction/RoommatePortrait";
import { notched, pixelFont } from "@/components/shell/pixel";
import { ACTIONS_TOTAL, ROOMMATES } from "@/lib/constants";
import type { RoommateId } from "@/lib/types";
import { DailyStreak } from "./DailyStreak";

const STEPS = [
  "Click a room, then walk with WASD or the arrows. E searches or talks, M shows the house.",
  `Ask your roommates anything. You get ${ACTIONS_TOTAL} questions.`,
  "Pick up to two pieces of evidence in the notebook, then challenge the quote they disprove.",
  "Accuse once: who did it, what happened and why, in your own words.",
];

export default function HomePage() {
  return (
    <main className={`${pixelFont.className} flex min-h-dvh flex-col items-center justify-center gap-6 bg-night p-6 text-center text-paper`}>
      <header>
        <h1 className="text-7xl leading-none text-mustard sm:text-8xl">Bad Roommates</h1>
        <p className="mt-2 text-2xl">Someone has messed up. Nobody has &apos;fessed up.</p>
      </header>

      <ul className="flex flex-wrap justify-center gap-4" aria-label="Your roommates">
        {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
          <li key={id} className={`${notched} flex w-36 flex-col items-center gap-1 bg-panel p-2`}>
            <RoommatePortrait id={id} mood="normal" size={80} />
            <span className="text-2xl leading-none text-mustard">{ROOMMATES[id].name}</span>
            <span className="text-lg leading-tight text-paper/60">{ROOMMATES[id].tagline}</span>
          </li>
        ))}
      </ul>

      <nav className="flex flex-wrap justify-center gap-4 text-3xl">
        <Link className={`${notched} bg-mustard px-8 py-2 text-ink hover:bg-paper`} href="/play?mode=daily">Daily Case</Link>
        <Link className={`${notched} bg-panel px-8 py-2 hover:bg-paper/20`} href="/play?mode=free">Free Play</Link>
      </nav>

      <DailyStreak />

      <section className={`${notched} w-full max-w-2xl bg-panel px-6 py-4 text-left`}>
        <h2 className="text-3xl text-mustard">How to play</h2>
        <ol className="mt-2 space-y-1 text-xl leading-tight">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="text-mustard">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-lg text-paper/60">
        Questions and answers are sent to an AI service. Don&apos;t type personal details.
      </p>
      <p className={`${notched} bg-stamp px-4 py-1 text-xl lg:hidden`}>Built for a laptop. You&apos;ll want a keyboard.</p>
    </main>
  );
}
