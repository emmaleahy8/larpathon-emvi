import { z } from "zod";

const roommateId = z.enum(["arjun", "rohan", "kabir", "dev"]);
const id = z.string().min(1).max(60);
const token = z.string().min(1).max(60_000);
const evidenceRef = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("clue"), id }),
  z.object({ kind: z.literal("claim"), id }),
]);

const caseType = z.object({
  archetypeId: z.enum(["alibi", "guilty_secret", "chain_reaction", "cover_up", "false_premise", "anonymous_evidence"]),
  incidentId: id,
});

export const CreateCaseRequestSchema = z.object({
  recent: z.array(caseType).max(5),
  force: caseType.optional(),
});
export const DailyQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export const AskRequestSchema = z.object({
  token,
  roommateId,
  question: z.string().trim().min(1).max(200),
});
export const ChallengeRequestSchema = z
  .object({ token, claimId: id.optional(), roommateId: roommateId.optional(), evidence: z.array(evidenceRef).min(1).max(2) })
  .refine((body) => body.claimId || body.roommateId);
export const AccuseRequestSchema = z.object({
  token,
  accusation: z.object({
    who: roommateId,
    what: z.string().trim().min(1).max(200),
    why: z.string().trim().min(1).max(200),
    evidence: z.array(evidenceRef).max(3),
  }),
  foundClueIds: z.array(id).max(15),
});
