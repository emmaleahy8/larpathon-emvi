import { ChallengeRequestSchema } from "@/lib/schemas";
import type { ChallengeResponse } from "@/lib/types";
import { handle, parseBody } from "@/server/http";
import { callOut, confront } from "@/server/dialogue";
import type { ChallengeOutcome } from "@/server/progress";
import { openToken, sealToken } from "@/server/token";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  const { token, claimId, roommateId, evidence } = await parseBody(ChallengeRequestSchema, request);
  const { secret, progress } = openToken(token);
  const outcome: ChallengeOutcome & { brokenClaimId?: string } = claimId
    ? await confront(secret, progress, claimId, evidence)
    : await callOut(secret, progress, roommateId!, evidence);
  const { result, stamp, reply, progress: next } = outcome;
  return Response.json({
    token: sealToken({ v: 1, secret, progress: next }),
    result,
    stamp,
    reply,
    brokenClaimId: outcome.brokenClaimId,
    actionsLeft: next.actionsLeft,
  } satisfies ChallengeResponse);
});
