"use client";

import { X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGameStore } from "@/lib/store";
import { CaseTab } from "./CaseTab";
import { ChatsTab } from "./ChatsTab";
import { CluesTab } from "./CluesTab";

const TRIGGER = "text-ink/70 hover:text-ink data-active:bg-ink data-active:text-paper";

/** What's currently picked for the next challenge, visible from every tab. */
function Selection() {
  const selected = useGameStore((state) => state.selectedEvidence);
  const clues = useGameStore((state) => state.case?.clues);
  const quotes = useGameStore((state) => state.quotes);
  const toggle = useGameStore((state) => state.toggleEvidence);
  if (!selected.length) return null;

  return (
    <div className="border-t border-ink/30 pt-2">
      <p className="text-xs opacity-60">Evidence picked ({selected.length} of 2)</p>
      <ul className="mt-1 space-y-1">
        {selected.map((ref) => {
          const label =
            ref.kind === "clue"
              ? clues?.find((clue) => clue.id === ref.id)?.title
              : `“${quotes.find((quote) => quote.id === ref.id)?.quote}”`;
          return (
            <li key={ref.id} className="flex items-center gap-2 rounded bg-mustard px-2 py-0.5 text-xs">
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <button type="button" aria-label="Remove" onClick={() => toggle(ref)}>
                <X className="size-3" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NotebookPanel() {
  const clueCount = useGameStore((state) => state.foundClueIds.length);
  const quoteCount = useGameStore((state) => state.quotes.length);
  const canAccuse = useGameStore((state) => state.phase === "investigating" && !state.busy);
  const accuse = useGameStore((state) => state.openAccusation);

  return (
    <aside className="flex h-full flex-col gap-2 bg-paper p-3 text-ink">
      <Tabs defaultValue="case" className="min-h-0 flex-1">
        <TabsList className="w-full bg-ink/10">
          <TabsTrigger value="case" className={TRIGGER}>Case</TabsTrigger>
          <TabsTrigger value="clues" className={TRIGGER}>Clues ({clueCount})</TabsTrigger>
          <TabsTrigger value="chats" className={TRIGGER}>Chats ({quoteCount})</TabsTrigger>
        </TabsList>
        <TabsContent value="case" className="min-h-0 overflow-y-auto">
          <CaseTab />
        </TabsContent>
        <TabsContent value="clues" className="min-h-0 overflow-y-auto">
          <CluesTab />
        </TabsContent>
        <TabsContent value="chats" className="min-h-0 overflow-y-auto">
          <ChatsTab />
        </TabsContent>
      </Tabs>
      <Selection />
      <button
        type="button"
        onClick={accuse}
        disabled={!canAccuse}
        className="font-heading w-full rounded bg-stamp py-2 text-lg text-paper hover:opacity-90 disabled:opacity-40"
      >
        Make an accusation
      </button>
    </aside>
  );
}
