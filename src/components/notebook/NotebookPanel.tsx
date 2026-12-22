"use client";

import { useState } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { Patrick_Hand } from "next/font/google";
import { X } from "lucide-react";
import { notched, pixelFont } from "@/components/shell/pixel";
import { useGameStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CaseTab } from "./CaseTab";
import { ChatsTab } from "./ChatsTab";
import { CluesTab } from "./CluesTab";

const handwriting = Patrick_Hand({ subsets: ["latin"], weight: "400" });

const TABS = ["case", "clues", "chats"] as const;
type TabName = (typeof TABS)[number];
const CONTENT: Record<TabName, () => React.ReactNode> = { case: CaseTab, clues: CluesTab, chats: ChatsTab };

/** Stepped top corners, like a pixel-art folder tab. */
const FOLDER_TAB =
  "[clip-path:polygon(0_100%,0_8px,4px_8px,4px_4px,8px_4px,8px_0,calc(100%-8px)_0,calc(100%-8px)_4px,calc(100%-4px)_4px,calc(100%-4px)_8px,100%_8px,100%_100%)]";

/** One lined sheet. */
function Page({ tab }: { tab: TabName }) {
  const Content = CONTENT[tab];
  return (
    <div className="relative h-full border-4 border-[#2b1b1a] bg-paper">
      <div className="notebook-lines h-full overflow-y-auto pr-3 pl-12 text-2xl leading-[34px]">
        <Content />
      </div>
      {/* The red margin line. */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-9 w-0.5 bg-stamp/45" />
    </div>
  );
}

/** The wire rings down the side of a flip notebook. */
function Rings() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-2 -left-3 z-20 flex flex-col justify-between">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="flex items-center">
          <span className="h-2.5 w-6 border-2 border-[#2b1b1a] bg-[#9aa0a6] shadow-[inset_0_2px_0_#ece4d6]" />
          <span className="size-2 bg-[#2b1b1a]" />
        </span>
      ))}
    </div>
  );
}

/** What's currently picked for the next challenge, visible from every tab. */
function Selection() {
  const selected = useGameStore((state) => state.selectedEvidence);
  const clues = useGameStore((state) => state.case?.clues);
  const quotes = useGameStore((state) => state.quotes);
  const toggle = useGameStore((state) => state.toggleEvidence);
  const connect = useGameStore(s=>s.connectClues);
  const message = useGameStore(s=>s.linkMessage);
  if (!selected.length && !message) return null;

  return (
    <div className="text-paper">
      {message && <p role="status" className="bg-mustard px-2 text-xl leading-tight text-ink">{message}</p>}
      {selected.length===2 && selected.every(r=>r.kind==="clue") ?
        <button className="w-full cursor-pointer bg-paper text-xl text-ink hover:bg-mustard" onClick={connect}>Connect clues · Free</button>
        : selected.length>0 && <p className="text-lg text-paper/80">Pick two clues to connect or challenge a quote</p>}
      <ul className="mt-1 space-y-1">
        {selected.map((ref) => {
          const label =
            ref.kind === "clue"
              ? clues?.find((clue) => clue.id === ref.id)?.title
              : `“${quotes.find((quote) => quote.id === ref.id)?.quote}”`;
          return (
            <li key={ref.id} className="flex items-center gap-2 bg-mustard px-2 text-xl text-ink">
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <button type="button" aria-label="Remove" onClick={() => toggle(ref)} className="cursor-pointer">
                <X className="size-4" />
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
  const [tab, setTab] = useState<TabName>("case");
  /** The page being turned from, while the animation runs. */
  const [from, setFrom] = useState<TabName | null>(null);

  const labels: Record<TabName, string> = {
    case: "Case",
    clues: `Clues (${clueCount})`,
    chats: `Chats (${quoteCount})`,
  };
  // Going forward, the old page curls into the binding. Going back, the new page uncurls out of it.
  const forward = from !== null && TABS.indexOf(tab) > TABS.indexOf(from);
  const under = from !== null && !forward ? from : tab;
  const leaf = from === null ? null : forward ? from : tab;

  const turn = `600ms ease-in-out ${forward ? "normal" : "reverse"} forwards`;

  function turnTo(next: TabName) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFrom(still ? null : tab);
    setTab(next);
  }

  return (
    <aside className={cn(handwriting.className, "flex h-full flex-col gap-2 border-l-4 border-night bg-panel p-2 text-ink")}>
      <Tabs.Root value={tab} onValueChange={(next) => turnTo(next as TabName)} className="flex min-h-0 flex-1 flex-col pl-3">
        <Tabs.List className="flex items-end gap-1 pl-1">
          {TABS.map((name) => (
            <Tabs.Tab
              key={name}
              value={name}
              className={cn(
                FOLDER_TAB,
                "min-w-0 flex-auto cursor-pointer whitespace-nowrap bg-[#2b1b1a] px-0.5 pt-1 text-xl",
                name === tab ? "h-12" : "h-10",
              )}
            >
              <span
                className={cn(FOLDER_TAB, "flex h-full items-center justify-center", name === tab ? "bg-paper" : "bg-[#cbb98f]")}
              >
                {labels[name]}
              </span>
            </Tabs.Tab>
          ))}
        </Tabs.List>

        {/* The shadow is the stack of pages underneath. */}
        <div className="relative mr-2 mb-2 min-h-0 flex-1 shadow-[4px_4px_0_#cbb98f,8px_8px_0_#2b1b1a]">
          <Tabs.Panel value={tab} className="absolute inset-0 outline-none">
            <Page key={under} tab={under} />
          </Tabs.Panel>
          {leaf && (
            <div
              key={`${from}-${tab}`}
              aria-hidden
              inert
              onAnimationEnd={() => setFrom(null)}
              className="pointer-events-none absolute inset-0 z-10"
            >
              <div className="h-full" style={{ animation: `curl-sheet ${turn}` }}>
                <Page tab={leaf} />
              </div>
              {/* The back of the page, rolled over at the cut edge. */}
              <div
                className="absolute inset-y-0 -translate-x-full rounded-l-[50%_6%] border-y-4 border-r-4 border-[#2b1b1a] bg-[linear-gradient(to_right,#b9a67c,#fffaf0_45%,#e6d9b8_75%,#a8956c)] shadow-[10px_0_14px_rgb(0_0_0/0.35)]"
                style={{ animation: `curl-edge ${turn}` }}
              />
            </div>
          )}
          <Rings />
        </div>
      </Tabs.Root>

      <Selection />
      <button
        type="button"
        onClick={accuse}
        disabled={!canAccuse}
        className={cn(pixelFont.className, notched, "w-full cursor-pointer bg-stamp py-2 text-3xl text-paper hover:brightness-110 disabled:cursor-default disabled:opacity-40")}
      >
        Make an accusation
      </button>
    </aside>
  );
}
