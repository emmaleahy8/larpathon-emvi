import { AskRequestSchema } from "@/lib/schemas";
import type { AskResponse } from "@/lib/types";
import { handle, parseBody } from "@/server/http";
import { answer } from "@/server/dialogue";
import { openToken, sealToken } from "@/server/token";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  const { token, roommateId, question } = await parseBody(AskRequestSchema, request);
  const { secret, progress } = openToken(token);
  const result = await answer(secret, progress, roommateId, question);
  return Response.json({
    token: sealToken({ v: 1, secret, progress: result.progress }),
    reply: result.reply,
    actionsLeft: result.progress.actionsLeft,
  } satisfies AskResponse);
});
