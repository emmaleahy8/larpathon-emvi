import { AskRequestSchema } from "@/lib/schemas";
import type { AskResponse } from "@/lib/types";
import { handle, parseBody } from "@/server/http";
import { answerWithScript } from "@/server/progress";
import { openToken, sealToken } from "@/server/token";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  const { token, roommateId, question } = await parseBody(AskRequestSchema, request);
  const { secret, progress } = openToken(token);
  const answer = answerWithScript(secret, progress, roommateId, question);
  return Response.json({
    token: sealToken({ v: 1, secret, progress: answer.progress }),
    reply: answer.reply,
    actionsLeft: answer.progress.actionsLeft,
  } satisfies AskResponse);
});
