"use client";

import { useEffect } from "react";
import { useGameStore } from "@/lib/store";
import type { ArchetypeId, GameMode } from "@/lib/types";

/** Starts a case when /play opens. Renders nothing. */
export function StartCase({ mode, archetypeId, incidentId }: {
  mode: GameMode;
  archetypeId?: ArchetypeId;
  incidentId?: string;
}) {
  const startCase = useGameStore((state) => state.startCase);

  useEffect(() => {
    void startCase(mode, archetypeId && incidentId ? { archetypeId, incidentId } : undefined);
  }, [startCase, mode, archetypeId, incidentId]);

  return null;
}
