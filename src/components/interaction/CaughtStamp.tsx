"use client";

import { useEffect, useState } from "react";
import { notched, pixelFont } from "@/components/shell/pixel";
import { playSfx } from "@/game/sfx";
import { useGameStore } from "@/lib/store";

const SHOW_MS = 2000;

/** Left %, top %, size in px. */
const SPATTER = [
  [-9, 12, 14], [-5, 30, 7], [-12, 68, 9], [-3, 92, 12], [14, -14, 8], [38, -9, 12], [71, -16, 7], [101, -4, 15],
  [108, 34, 8], [104, 74, 12], [112, 90, 6], [80, 110, 10], [52, 116, 7], [22, 108, 13],
];

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  const lying = stamp.kind === "lying";
  const ink = lying ? "text-stamp" : "text-ink";

  return (
    <div role="alert" className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
      {/* A flash and a darkened edge as it lands. */}
      <div
        key={`flash-${stamp.n}`}
        ref={(element) => {
          if (still()) return;
          element?.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.12 }, { opacity: 0.45, offset: 0.2 }, { opacity: 0.4, offset: 0.8 }, { opacity: 0 }], { duration: SHOW_MS, fill: "forwards" });
        }}
        className="absolute inset-0 opacity-40"
        style={{ background: "radial-gradient(ellipse at center, transparent 25%, var(--night) 100%)" }}
      />
      <div
        key={stamp.n}
        ref={(element) => {
          const land = "rotate(-7deg)";
          element?.animate(
            still()
              ? [{ transform: land, opacity: 1 }, { transform: land, opacity: 1, offset: 0.85 }, { transform: land, opacity: 0 }]
              : [
                  { transform: "rotate(-16deg) scale(3.2)", opacity: 0 },
                  { transform: `${land} scale(0.9)`, opacity: 1, offset: 0.11 },
                  { transform: `${land} scale(1.06)`, opacity: 1, offset: 0.15 },
                  { transform: `${land} scale(1)`, opacity: 1, offset: 0.2 },
                  { transform: `${land} scale(1.02)`, opacity: 1, offset: 0.86 },
                  { transform: `${land} scale(1.1)`, opacity: 0 },
                ],
            { duration: SHOW_MS, fill: "forwards" },
          );
        }}
        className={`${pixelFont.className} ${ink} relative`}
      >
        {/* Ink spatter thrown out by the impact. */}
        {SPATTER.map(([x, y, size]) => (
          <span key={`${x}-${y}`} className="absolute bg-current" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />
        ))}
        <div className={`${notched} bg-current p-2`}>
          <div className={`${notched} bg-paper p-2`}>
            <div className={`${notched} bg-current p-1`}>
              <div className={`${notched} relative bg-paper px-12 py-4 text-center leading-[0.82]`}>
                <p className={`${ink} text-9xl tracking-wider`} style={{ textShadow: "4px 4px 0 rgba(43,27,26,0.22)" }}>
                  {lying ? "CAUGHT" : "MISTAKEN"}
                </p>
                {lying && (
                  <p className={`${ink} text-9xl tracking-[0.25em]`} style={{ textShadow: "4px 4px 0 rgba(43,27,26,0.22)" }}>
                    LYING
                  </p>
                )}
                <p className={`${ink} mt-3 text-2xl tracking-[0.3em]`}>★ {lying ? "STORY BROKEN" : "HONEST ERROR"} ★</p>
                {/* Gaps where the rubber missed. */}
                <span
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "radial-gradient(var(--paper) 1.5px, transparent 2px), radial-gradient(var(--paper) 1px, transparent 1.5px)",
                    backgroundSize: "23px 19px, 13px 17px",
                    backgroundPosition: "3px 5px, 9px 2px",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
