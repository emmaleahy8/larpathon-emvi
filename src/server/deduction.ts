import type { SecretCase } from "@/lib/types";
import type { CaseSpec } from "./engine";

/**
 * Project pre-confession observations onto the public accusation grid.
 * No access to the selected solution index, scoring key or AI dialogue.
 * Different incidents can support the same option with different observations.
 */
export function candidates(
  { incident, archetype, casting, limits }: Pick<CaseSpec, "incident" | "archetype" | "casting" | "limits">,
  board: SecretCase["public"],
  known: ReadonlySet<string>,
): SecretCase["solution"][] {
  const people = new Set(Object.values(casting));
  const what = new Set(board.whatOptions.map((option) => option.id));
  const why = new Set(board.whyOptions.map((option) => option.id));

  for (const item of [...archetype.clues, ...archetype.claims]) {
    if (!known.has(item.id) || ("brokenBy" in item && item.brokenBy)) continue;
    for (const role of item.rulesOut ?? []) people.delete(casting[role]);
    if (!("object" in item)) continue;
    const clue = board.clues.find((entry) => entry.id === item.id);
    if (!clue) continue;
    for (const axis of item.proves ?? []) {
      if (limits) {
        const bound = limits[item.id];
        if (!bound || bound.axis !== axis || !clue.text.startsWith(bound.observation)) return [];
        const remaining = axis === "what" ? what : why;
        for (const id of remaining) if (!bound.options.includes(id)) remaining.delete(id);
        continue;
      }
      // Match the authored physical proof, never free-form prose from the model.
      const allowed = new Set(incident.solutions
        .filter((row) => {
          const proof = axis === "what" ? row.what_proof : row.why_proof;
          return proof.trim() && (clue.text === proof || clue.text.startsWith(proof + " "));
        })
        .map((row) => row[axis]));
      const remaining = axis === "what" ? what : why;
      for (const id of remaining) if (!allowed.has(id)) remaining.delete(id);
    }
  }

  return [...people].flatMap((who) =>
    [...what].flatMap((action) => [...why].map((motive) => ({ who, what: action, why: motive }))),
  );
}
