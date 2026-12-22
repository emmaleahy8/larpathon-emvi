import type { CaseProgress, EvidenceRef, SecretCase } from "@/lib/types";
import { ROOMMATE_IDS } from "./engine";
import { answerWithScript, challenge, newProgress } from "./progress";

/**
 * For tests: the fewest actions that reach the confession using scripted replies and only
 * legal moves, or null if it can't be done. `without` is a clue the player never finds.
 */
export function shortestSolution(secret: SecretCase, without?: string): number | null {
  const culprit = secret.solution.who;
  const clues = new Set(secret.public.clues.map((clue) => clue.id).filter((id) => id !== without));
  const key = (p: CaseProgress) =>
    JSON.stringify([p.stage, ROOMMATE_IDS.map((id) => Math.min(p.asked[id], 2)), [...p.revealedClaimIds].sort()]);

  const seen = new Set<string>();
  let frontier = [newProgress()];
  for (let actions = 0; frontier.length; actions += 1) {
    const next: CaseProgress[] = [];
    for (const progress of frontier) {
      if (progress.stage[culprit] === secret.stages[culprit].length - 1) return actions;
      if (progress.actionsLeft === 0) continue;
      const moves = ROOMMATE_IDS.map((id) => answerWithScript(secret, progress, id, "?").progress);
      for (const claim of secret.claims) {
        if (!claim.brokenBy || !progress.revealedClaimIds.includes(claim.id)) continue;
        if (progress.brokenClaimIds.includes(claim.id)) continue;
        const have = (item: EvidenceRef) =>
          item.kind === "clue" ? clues.has(item.id) : progress.revealedClaimIds.includes(item.id);
        const list = claim.brokenBy.find((items) => items.every(have));
        if (list) moves.push(challenge(secret, progress, claim.id, list).progress);
      }
      for (const move of moves) {
        if (!seen.has(key(move))) {
          seen.add(key(move));
          next.push(move);
        }
      }
    }
    frontier = next;
  }
  return null;
}
