"use client";

import { useGameStore } from "@/lib/store";

/** Stub. Step E5 builds the reveal, score and "How do you handle it?". */
export function RevealScreen() {
  const reveal = useGameStore((state) => state.reveal);

  if (!reveal) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-night p-8 text-center text-paper">
      <p>{reveal.summary}</p>
    </div>
  );
}
