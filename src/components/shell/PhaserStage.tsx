"use client";

import { VT323 } from "next/font/google";
import { useEffect, useRef } from "react";
import type * as PhaserType from "phaser";
import { useGameStore } from "@/lib/store";

const pixel = VT323({ subsets: ["latin"], weight: "400" });

/** Mounts the Phaser dorm. Phaser is only ever loaded in the browser. */
export function PhaserStage() {
  const holder = useRef<HTMLDivElement>(null);
  const inHouse = useGameStore((state) => state.camera.view === "house");

  useEffect(() => {
    let game: PhaserType.Game | undefined;
    let gone = false;

    void (async () => {
      const [Phaser, { DormScene }] = await Promise.all([import("phaser"), import("@/game/DormScene")]);
      await document.fonts.load(`24px ${pixel.style.fontFamily}`).catch(() => []);
      if (gone || !holder.current) return;
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: holder.current,
        pixelArt: true,
        banner: false,
        scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
        scene: new DormScene(pixel.style.fontFamily),
      });
    })();

    return () => {
      gone = true;
      game?.destroy(true);
    };
  }, []);

  return (
    <div className="relative h-full overflow-hidden bg-night">
      {/* Phaser resizes the element it mounts in, so the wrapper keeps room for the hint. */}
      <div className="absolute inset-x-0 top-0 bottom-9">
        <div ref={holder} />
      </div>
      {/* Faint scanlines. */}
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0_3px,rgb(0_0_0/0.09)_3px_4px)]" />
      <p className={`${pixel.className} pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-night/90 px-4 py-1 text-lg tracking-widest text-paper`}>
        {inHouse ? "click a room to go in" : "WASD move · E interact · M house view"}
      </p>
    </div>
  );
}
