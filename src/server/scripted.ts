import { ROOMMATES } from "@/lib/constants";
import type { CaseProgress, Claim, RevealedClaim, RoommateId, SecretCase, Stage } from "@/lib/types";

export const PARTIAL_LINE = "That's half a point. Where's the other half?";

export function claimById(secret: SecretCase, id: string): Claim {
  const claim = secret.claims.find((item) => item.id === id);
  if (!claim) throw new Error(`Unknown claim ${id}`);
  return claim;
}

/** What the browser is allowed to know about a claim. */
export function revealed(claim: Claim): RevealedClaim {
  return { id: claim.id, speaker: claim.speaker, quote: claim.quote };
}

export function currentStage(secret: SecretCase, progress: CaseProgress, id: RoommateId): Stage {
  return secret.stages[id][progress.stage[id]];
}

/** Claims in every stage so far, current stage first, minus lies already broken. */
export function allowedClaimIds(secret: SecretCase, progress: CaseProgress, id: RoommateId): string[] {
  return secret.stages[id]
    .slice(0, progress.stage[id] + 1)
    .reverse()
    .flatMap((stage) => stage.claimIds)
    .filter((claimId) => !progress.brokenClaimIds.includes(claimId));
}

export type Nudge = { kind: "slip" | "stall"; claimId: string } | null;

/** The fact this reply has to include, if any. Call before recording the question. */
export function nudgeFor(secret: SecretCase, progress: CaseProgress, id: RoommateId): Nudge {
  const { slipId, lieId } = currentStage(secret, progress, id);
  const said = (claimId: string) => progress.revealedClaimIds.includes(claimId);

  if (slipId && !said(slipId) && lieId && said(lieId) && progress.asked[id] >= 2) {
    return { kind: "slip", claimId: slipId };
  }
  const unsaid = allowedClaimIds(secret, progress, id).find((claimId) => !said(claimId));
  return unsaid && !progress.lastAskWasNew[id] ? { kind: "stall", claimId: unsaid } : null;
}

export interface ScriptedReply {
  text: string;
  claimIds: string[];
}

/** The no-AI reply: the slip if due, else the next fact, else a deflection. */
export function scriptedReply(secret: SecretCase, progress: CaseProgress, id: RoommateId): ScriptedReply {
  const nudge = nudgeFor(secret, progress, id);
  const claimId =
    nudge?.kind === "slip"
      ? nudge.claimId
      : allowedClaimIds(secret, progress, id).find((item) => !progress.revealedClaimIds.includes(item));
  const { opener, deflections } = ROOMMATES[id];

  if (!claimId) {
    const used = progress.history[id].map((entry) => entry.text);
    const unused = deflections.find((line) => !used.includes(line));
    return { text: unused ?? "That's everything I've got. Ask someone else.", claimIds: [] };
  }
  // The catchphrase only once, so answers don't all start the same way.
  const quote = claimById(secret, claimId).quote;
  return { text: progress.asked[id] === 0 ? `${opener} ${quote}` : quote, claimIds: [claimId] };
}
