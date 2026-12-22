import { Suspense } from "react";
import { GameShell } from "@/components/shell/GameShell";
import { StartCase } from "./StartCase";
import type { ArchetypeId } from "@/lib/types";

const ARCHETYPE_IDS: ArchetypeId[] = [
  "alibi", "guilty_secret", "chain_reaction", "cover_up", "false_premise", "anonymous_evidence",
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function CaseFromUrl({ searchParams }: { searchParams: SearchParams }) {
  const { mode, archetype, incident } = await searchParams;

  return (
    <StartCase
      mode={mode === "daily" ? "daily" : "free"}
      archetypeId={ARCHETYPE_IDS.find((id) => id === archetype)}
      incidentId={typeof incident === "string" ? incident : undefined}
    />
  );
}

export default function PlayPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <Suspense>
        <CaseFromUrl searchParams={searchParams} />
      </Suspense>
      <GameShell />
    </>
  );
}
