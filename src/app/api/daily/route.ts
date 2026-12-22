import { DailyQuerySchema } from "@/lib/schemas";
import { createDailyCase } from "@/server/engine";
import { EngineError } from "@/server/errors";
import { caseResponse, handle, parse } from "@/server/http";

export const maxDuration = 30;

const utcDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export const GET = handle(async (request) => {
  const { date } = parse(DailyQuerySchema, { date: new URL(request.url).searchParams.get("date") });
  const now = Date.now();
  if (date !== utcDate(now) && date !== utcDate(now - 86_400_000)) {
    throw new EngineError("bad_request", "That Daily Case is closed.");
  }
  return Response.json(caseResponse(createDailyCase(date)), {
    headers: { "Cache-Control": "public, s-maxage=3600" },
  });
});
