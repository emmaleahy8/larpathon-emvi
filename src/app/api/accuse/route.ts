import { AccuseRequestSchema } from "@/lib/schemas";
import { handle, parseBody } from "@/server/http";
import { scoreAccusation } from "@/server/scoring";
import { openToken } from "@/server/token";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  const { token, accusation, foundClueIds } = await parseBody(AccuseRequestSchema, request);
  const { secret, progress } = openToken(token);
  return Response.json(scoreAccusation(secret, progress, accusation, foundClueIds));
});
