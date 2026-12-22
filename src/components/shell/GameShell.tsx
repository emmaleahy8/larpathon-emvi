"use client";

import { CaughtStamp } from "@/components/interaction/CaughtStamp";
import { InteractionPanel } from "@/components/interaction/InteractionPanel";
import { NotebookPanel } from "@/components/notebook/NotebookPanel";
import { AccusationDialog } from "@/components/screens/AccusationDialog";
import { LoadingScreen } from "@/components/screens/LoadingScreen";
import { RevealScreen } from "@/components/screens/RevealScreen";
import { useGameStore } from "@/lib/store";
import { HeaderBar } from "./HeaderBar";
import { PhaserStage } from "./PhaserStage";

export function GameShell() {
  const talking = useGameStore((state) => state.panel.kind === "talk");

  return (
    // The bottom panel grows while you talk to someone.
    <main className={`grid h-dvh grid-cols-[7fr_3fr] overflow-hidden ${talking ? "grid-rows-[8fr_50fr_42fr]" : "grid-rows-[8fr_68fr_24fr]"}`}>
      <div className="col-span-2">
        <HeaderBar />
      </div>
      <div className="min-h-0">
        <PhaserStage />
      </div>
      <div className="row-span-2 min-h-0">
        <NotebookPanel />
      </div>
      <div className="min-h-0">
        <InteractionPanel />
      </div>
      <CaughtStamp />
      <LoadingScreen />
      <AccusationDialog />
      <RevealScreen />
    </main>
  );
}
