import { ChallengeRequestSchema } from "@/lib/schemas";
import type { ChallengeResponse } from "@/lib/types";
import { handle, parseBody } from "@/server/http";
import { confront } from "@/server/dialogue";
import { openToken, sealToken } from "@/server/token";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  const { token, claimId, evidence } = await parseBody(ChallengeRequestSchema, request);
  const { secret, progress } = openToken(token);
  const { result, stamp, reply, progress: next } = await confront(secret, progress, claimId, evidence);
  return Response.json({
    token: sealToken({ v: 1, secret, progress: next }),
    result,
    stamp,
    reply,
    actionsLeft: next.actionsLeft,
  } satisfies ChallengeResponse);
});
