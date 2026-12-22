import { randomUUID } from "node:crypto";
import { CreateCaseRequestSchema } from "@/lib/schemas";
import { aiEnabled } from "@/server/ai";
import { writeFreeCase } from "@/server/case-writer";
import { createFreeCase } from "@/server/engine";
import { caseResponse, handle, parseBody, rateLimit } from "@/server/http";
import { caseWriter } from "@/server/writer";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  rateLimit(request);
  const body = await parseBody(CreateCaseRequestSchema, request);
  const seed = randomUUID();
  if (!aiEnabled()) return Response.json(caseResponse(createFreeCase(body, seed)));

  const { secret, detailsSource } = await writeFreeCase(body, seed, caseWriter);
  console.log(`case details: ${detailsSource}`);
  return Response.json(caseResponse(secret));
});
