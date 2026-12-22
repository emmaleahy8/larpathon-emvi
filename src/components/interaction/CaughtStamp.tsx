"use client";

import { useEffect, useState } from "react";
import { pixelFont } from "@/components/shell/pixel";
import { playSfx } from "@/game/sfx";
import { useGameStore } from "@/lib/store";

const SHOW_MS = 1800;

/** The big moment: stamps CAUGHT LYING or MISTAKEN, shakes the screen and plays the sounds. */
export function CaughtStamp() {
  const [stamp, setStamp] = useState<{ kind: "lying" | "mistaken"; n: number } | null>(null);

  useEffect(
    () =>
      useGameStore.subscribe((state, before) => {
        if (state.caughtCount > before.caughtCount && state.lastStamp) {
          setStamp({ kind: state.lastStamp, n: state.caughtCount });
          playSfx("caught");
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const shake = [0, -14, 12, -9, 7, -4, 0].map((x) => ({ transform: `translate(${x}px, ${-x / 3}px)` }));
            document.querySelector("main")?.animate(shake, { duration: 420, delay: 160 });
          }
        } else if (state.missCount > before.missCount) playSfx("miss");
        else if (state.foundClueIds.length > before.foundClueIds.length) playSfx("clue");
        else if (state.panel !== before.panel && state.panel.kind !== "explore") playSfx("click");
      }),
    [],
  );

  useEffect(() => {
    if (!stamp) return;
    const timer = setTimeout(() => setStamp(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [stamp]);

  if (!stamp) return null;

  return (
    <div role="alert" className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
      <p
        key={stamp.n}
        ref={(element) => {
          element?.animate(
            [
              { transform: "rotate(-8deg) scale(3)", opacity: 0 },
              { transform: "rotate(-8deg) scale(0.92)", opacity: 1, offset: 0.12 },
              { transform: "rotate(-8deg) scale(1)", opacity: 1, offset: 0.18 },
              { transform: "rotate(-8deg) scale(1)", opacity: 1, offset: 0.85 },
              { transform: "rotate(-8deg) scale(1)", opacity: 0 },
            ],
            { duration: SHOW_MS, fill: "forwards" },
          );
        }}
        className={`${pixelFont.className} border-[10px] bg-paper/95 px-10 py-3 text-8xl tracking-wider shadow-[0_0_0_6px_var(--night)] ${
          stamp.kind === "lying" ? "border-stamp text-stamp" : "border-ink text-ink"
        }`}
      >
        {stamp.kind === "lying" ? "CAUGHT LYING" : "MISTAKEN"}
      </p>
    </div>
  );
}
