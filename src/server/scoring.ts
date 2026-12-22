import { ROOMMATES } from "@/lib/constants";
import type { Accusation, CaseProgress, EvidenceRef, Rank, Reveal, SecretCase } from "@/lib/types";
import { EngineError } from "./errors";
import { claimById, revealed } from "./scripted";

export function rankFor(total: number): Rank {
  if (total >= 90) return "S";
  if (total >= 75) return "A";
  if (total >= 55) return "B";
  return total >= 35 ? "C" : "D";
}

export function scoreAccusation(
  secret: SecretCase, progress: CaseProgress, accusation: Accusation, foundClueIds: string[],
): Reveal {
  const { clues, whatOptions, whyOptions } = secret.public;
  const { evidence } = accusation;
  const usable = (item: EvidenceRef) =>
    item.kind === "clue" ? clues.some((clue) => clue.id === item.id) : progress.revealedClaimIds.includes(item.id);
  if (
    !whatOptions.some((option) => option.id === accusation.what) ||
    !whyOptions.some((option) => option.id === accusation.why) ||
    evidence.length > 3 ||
    !evidence.every(usable)
  ) {
    throw new EngineError("bad_request", "That accusation doesn't match this case.");
  }

  const correct = {
    who: accusation.who === secret.solution.who,
    what: accusation.what === secret.solution.what,
    why: accusation.why === secret.solution.why,
  };
  const has = (item: EvidenceRef) => evidence.some((used) => used.kind === item.kind && used.id === item.id);
  let evidencePoints = 0;
  if (secret.proofs.some((list) => list.every(has))) evidencePoints = 10;
  else if (secret.proofs.some((list) => list.some(has))) evidencePoints = 5;

  const parts = {
    who: correct.who ? 40 : 0,
    what: correct.what ? 20 : 0,
    why: correct.why ? 20 : 0,
    evidence: correct.who ? evidencePoints : 0,
    efficiency: correct.who ? Math.min(10, progress.actionsLeft * 2) : 0,
  };
  const total = Object.values(parts).reduce((sum, value) => sum + value, 0);

  return {
    correct,
    score: { ...parts, total },
    rank: rankFor(total),
    solution: secret.solution,
    summary: secret.summary,
    timeline: secret.timeline,
    missedClueIds: clues.filter((clue) => !foundClueIds.includes(clue.id)).map((clue) => clue.id),
    liesCaught: progress.brokenClaimIds.length,
    liesTotal: secret.claims.filter((claim) => claim.brokenBy).length,
    secretsFound: progress.revealedClaimIds
      .map((id) => claimById(secret, id))
      .filter((claim) => claim.isSecret)
      .map(revealed),
    secretsTotal: secret.claims.filter((claim) => claim.isSecret).length,
    archetypeId: secret.archetypeId,
    archetypeName: secret.archetypeName,
    lesson: secret.lesson,
    incidentId: secret.incidentId,
    wrongAccusedLine: correct.who ? null : ROOMMATES[accusation.who].wrongAccusedLine,
    outcomes: secret.outcomes,
  };
}
