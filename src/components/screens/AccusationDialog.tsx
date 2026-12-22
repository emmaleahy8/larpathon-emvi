"use client";

import { Button } from "@/components/ui/button";
import { useGameStore } from "@/lib/store";

/** Stub. Step E5 adds who, what, why and evidence. */
export function AccusationDialog() {
  const phase = useGameStore((state) => state.phase);
  const cancel = useGameStore((state) => state.cancelAccusation);

  if (phase !== "accusing") return null;

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-night/90 text-paper">
      <p>Accusation form arrives in E5.</p>
      <Button onClick={cancel}>Back</Button>
    </div>
  );
}
