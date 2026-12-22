import { ACTIONS_TOTAL, ROOMMATES } from "@/lib/constants";
import type { CaseProgress, EvidenceRef, Reply, RoommateId, SecretCase } from "@/lib/types";
import { ROOMMATE_IDS } from "./engine";
import { EngineError } from "./errors";
import { PARTIAL_LINE, claimById, currentStage, revealed, scriptedReply } from "./scripted";

const HISTORY_LENGTH = 6;

function perRoommate<T>(value: () => T): Record<RoommateId, T> {
  return Object.fromEntries(ROOMMATE_IDS.map((id) => [id, value()])) as Record<RoommateId, T>;
}

export function newProgress(): CaseProgress {
  return {
    actionsLeft: ACTIONS_TOTAL,
    stage: perRoommate(() => 0),
    asked: perRoommate(() => 0),
    // No question has been wasted yet.
    lastAskWasNew: perRoommate(() => true),
    revealedClaimIds: [],
    brokenClaimIds: [],
    history: perRoommate(() => []),
  };
}

function spend(progress: CaseProgress): CaseProgress {
  if (progress.actionsLeft <= 0) throw new EngineError("no_actions", "No questions left. Time to accuse.");
  const next = structuredClone(progress);
  next.actionsLeft -= 1;
  return next;
}

function remember(progress: CaseProgress, id: RoommateId, player: string, roommate: string) {
  progress.history[id] = [
    ...progress.history[id],
    { from: "player" as const, text: player },
    { from: "roommate" as const, text: roommate },
  ].slice(-HISTORY_LENGTH);
}

/**
 * Records a question and its answer. `claimIds` must already be limited to what this roommate
 * may say. Step E6 passes the AI's checked claims; the scripted fallback passes its own.
 */
export function recordAnswer(
  secret: SecretCase, progress: CaseProgress, id: RoommateId,
  question: string, answer: { text: string; claimIds: string[] },
): CaseProgress {
  const next = spend(progress);
  const fresh = answer.claimIds.filter((claimId) => !next.revealedClaimIds.includes(claimId));
  next.asked[id] += 1;
  next.lastAskWasNew[id] = fresh.length > 0;
  next.revealedClaimIds.push(...fresh);
  remember(next, id, question, answer.text);
  return next;
}

export function answerWithScript(secret: SecretCase, progress: CaseProgress, id: RoommateId, question: string) {
  const answer = scriptedReply(secret, progress, id);
  const reply: Reply = {
    text: answer.text,
    mood: "normal",
    claims: answer.claimIds.map((claimId) => revealed(claimById(secret, claimId))),
    source: "scripted",
  };
  return { reply, progress: recordAnswer(secret, progress, id, question, answer) };
}

export interface ChallengeOutcome {
  result: "caught" | "partial" | "no_match";
  stamp: "lying" | "mistaken" | null;
  reply: Reply;
  progress: CaseProgress;
}

/** Judges a challenge and replies from the script. Step E6 rewords the "caught" reply with AI. */
export function challenge(
  secret: SecretCase, progress: CaseProgress, claimId: string, evidence: EvidenceRef[],
): ChallengeOutcome {
  const claim = secret.claims.find((item) => item.id === claimId);
  if (!claim || !progress.revealedClaimIds.includes(claimId)) {
    throw new EngineError("bad_request", "You haven't heard that quote.");
  }
  if (progress.brokenClaimIds.includes(claimId)) {
    throw new EngineError("already_broken", "Already caught that one.");
  }
  const distinct = new Set(evidence.map((item) => item.id));
  const known = (item: EvidenceRef) =>
    item.kind === "clue"
      ? secret.public.clues.some((clue) => clue.id === item.id)
      : progress.revealedClaimIds.includes(item.id);
  if (evidence.length < 1 || evidence.length > 2 || distinct.size !== evidence.length || !evidence.every(known)) {
    throw new EngineError("bad_request", "You can't use that as evidence.");
  }

  const next = spend(progress);
  const id = claim.speaker;
  const has = (item: EvidenceRef) => evidence.some((used) => used.kind === item.kind && used.id === item.id);
  const lists = claim.brokenBy ?? [];

  let outcome: Omit<ChallengeOutcome, "progress">;
  if (lists.some((list) => list.every(has))) {
    next.stage[id] += 1;
    next.asked[id] = 0;
    next.lastAskWasNew[id] = true;
    next.brokenClaimIds.push(claimId);
    const stage = currentStage(secret, next, id);
    const lead = claimById(secret, stage.leadClaimId!);
    if (!next.revealedClaimIds.includes(lead.id)) next.revealedClaimIds.push(lead.id);
    outcome = {
      result: "caught",
      stamp: claim.mistaken ? "mistaken" : "lying",
      reply: { text: `${stage.breakLine} ${lead.quote}`, mood: "caught", claims: [revealed(lead)], source: "scripted" },
    };
  } else {
    const partial = lists.some((list) => list.some(has));
    const text = partial
      ? PARTIAL_LINE
      : ROOMMATES[id].deflections[next.actionsLeft % ROOMMATES[id].deflections.length];
    outcome = {
      result: partial ? "partial" : "no_match",
      stamp: null,
      reply: { text, mood: partial ? "nervous" : "normal", claims: [], source: "scripted" },
    };
  }
  remember(next, id, `Challenged: "${claim.quote}"`, outcome.reply.text);
  return { ...outcome, progress: next };
}
