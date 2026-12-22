"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS_TOTAL } from "@/lib/constants";
import { useGameStore } from "@/lib/store";

/** Covers loading, the case intro and errors. */
export function LoadingScreen() {
  const phase = useGameStore((state) => state.phase);
  const gameCase = useGameStore((state) => state.case);
  const error = useGameStore((state) => state.error);
  const begin = useGameStore((state) => state.beginInvestigation);

  if (phase !== "loading" && phase !== "intro" && phase !== "error") return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-night text-paper">
      <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
        {phase === "loading" && (
          <>
            <LoaderCircle className="size-8 animate-spin text-mustard" />
            <p className="font-heading">Opening the case file…</p>
          </>
        )}

        {phase === "error" && (
          <>
            <p className="max-w-md">{error}</p>
            <div className="flex gap-3">
              <Button onClick={() => window.location.reload()}>Try again</Button>
              <Link href="/" className="self-center text-sm underline">Home</Link>
            </div>
          </>
        )}

        {phase === "intro" && gameCase && (
          <div className="w-full max-w-lg -rotate-1 rounded bg-paper p-8 text-ink shadow-xl">
            <p className="text-xs uppercase tracking-widest text-stamp">
              {gameCase.mode === "daily" ? `Daily Case · ${gameCase.dateKey}` : "Free Play"}
            </p>
            <h1 className="font-heading mt-2 text-4xl">{gameCase.title}</h1>
            <p className="mt-4">{gameCase.intro}</p>
            <p className="mt-4 text-sm opacity-70">
              {ACTIONS_TOTAL} questions. Search the dorm, catch the lies, accuse once.
            </p>
            <button
              type="button"
              onClick={begin}
              className="font-heading mt-6 rounded bg-stamp px-6 py-2 text-lg text-paper hover:opacity-90"
            >
              Start investigating
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
