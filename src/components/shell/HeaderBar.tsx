"use client";

import { clockLabel } from "@/lib/constants";
import { useGameStore } from "@/lib/store";

export function HeaderBar() {
  const title = useGameStore((state) => state.case?.title);
  const actionsLeft = useGameStore((state) => state.actionsLeft);

  return (
    <header className="flex h-full items-center justify-between bg-panel px-4 text-paper">
      <span className="font-heading text-xl">{title ?? "Bad Roommates"}</span>
      <span className="text-sm">
        {clockLabel(actionsLeft)} · {actionsLeft} questions left
      </span>
    </header>
  );
}
