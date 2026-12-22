import { DailyQuerySchema } from "@/lib/schemas";
import { aiEnabled } from "@/server/ai";
import { writeDailyCase } from "@/server/case-writer";
import { createDailyCase } from "@/server/engine";
import { EngineError } from "@/server/errors";
import { caseResponse, handle, parse } from "@/server/http";
import { caseWriter } from "@/server/writer";

export const maxDuration = 30;

const utcDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export const GET = handle(async (request) => {
  const { date } = parse(DailyQuerySchema, { date: new URL(request.url).searchParams.get("date") });
  const now = Date.now();
  if (date !== utcDate(now) && date !== utcDate(now - 86_400_000)) {
    throw new EngineError("bad_request", "That Daily Case is closed.");
  }
  const secret = aiEnabled() ? (await writeDailyCase(date, caseWriter)).secret : createDailyCase(date);
  return Response.json(caseResponse(secret), {
    headers: { "Cache-Control": "public, s-maxage=3600" },
  });
});
