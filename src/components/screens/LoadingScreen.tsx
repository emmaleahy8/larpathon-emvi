"use client";

import { Button } from "@/components/ui/button";
import { useGameStore } from "@/lib/store";

/** Covers loading, intro and error. Step E5 makes it look good. */
export function LoadingScreen() {
  const phase = useGameStore((state) => state.phase);
  const gameCase = useGameStore((state) => state.case);
  const error = useGameStore((state) => state.error);
  const begin = useGameStore((state) => state.beginInvestigation);

  if (phase !== "loading" && phase !== "intro" && phase !== "error") return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-night p-8 text-center text-paper">
      {phase === "loading" && <p>Opening the case file…</p>}
      {phase === "error" && <p>{error}</p>}
      {phase === "intro" && gameCase && (
        <>
          <h1 className="font-heading text-4xl">{gameCase.title}</h1>
          <p className="max-w-lg">{gameCase.intro}</p>
          <Button onClick={begin}>Start investigating</Button>
        </>
      )}
    </div>
  );
}
