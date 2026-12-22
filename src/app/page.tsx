import Link from "next/link";
import { RoommatePortrait } from "@/components/interaction/RoommatePortrait";
import { notched, pixelFont } from "@/components/shell/pixel";
import { ROOMMATES } from "@/lib/constants";
import type { RoommateId } from "@/lib/types";

const STEPS = [
  ["Search", "Walk the flat and inspect what looks out of place."],
  ["Question", "Ask anything in your own words. Each question costs ten minutes."],
  ["Accuse", "Catch their lies with evidence, then name who, what and why. Once."],
];

const button = `${notched} px-8 py-2 text-3xl hover:brightness-110`;

export default function HomePage() {
  return (
    <main className={`${pixelFont.className} flex min-h-dvh flex-col items-center justify-center gap-5 bg-night p-6 text-center text-paper`}>
      <div>
        <h1 className="text-8xl leading-none text-mustard" style={{ textShadow: "5px 5px 0 var(--stamp)" }}>
          Bad Roommates
        </h1>
        <p className="mt-2 text-3xl">Someone has messed up. Nobody has &apos;fessed up.</p>
      </div>

      <ul className="flex flex-wrap justify-center gap-4" aria-label="Your roommates">
        {(Object.keys(ROOMMATES) as RoommateId[]).map((id) => (
          <li key={id} className={`${notched} flex w-40 flex-col items-center gap-1 bg-panel p-3`}>
            <RoommatePortrait id={id} mood="normal" size={96} />
            <span className="text-3xl leading-none text-mustard">{ROOMMATES[id].name}</span>
            <span className="text-lg leading-tight text-paper/60">{ROOMMATES[id].tagline}</span>
          </li>
        ))}
      </ul>

      <ol className="grid max-w-3xl gap-3 sm:grid-cols-3" aria-label="How to play">
        {STEPS.map(([title, text], i) => (
          <li key={title} className={`${notched} bg-paper px-3 py-2 text-ink`}>
            <p className="text-2xl text-stamp">
              {i + 1}. {title}
            </p>
            <p className="text-xl leading-tight">{text}</p>
          </li>
        ))}
      </ol>

      <nav className="flex flex-wrap justify-center gap-4">
        <Link className={`${button} bg-mustard text-ink`} href="/play?mode=daily">
          Daily Case
        </Link>
        <Link className={`${button} bg-paper text-ink`} href="/play?mode=free">
          Free Play
        </Link>
      </nav>
      <p className="text-lg text-paper/50">
        Best on a laptop, with a keyboard. Your roommates are AI, so don&apos;t type personal details.
      </p>
    </main>
  );
}
