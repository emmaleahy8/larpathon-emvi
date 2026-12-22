import { randomUUID } from "node:crypto";
import { CreateCaseRequestSchema } from "@/lib/schemas";
import { createFreeCase } from "@/server/engine";
import { caseResponse, handle, parseBody, rateLimit } from "@/server/http";

export const maxDuration = 30;

export const POST = handle(async (request) => {
  rateLimit(request);
  const body = await parseBody(CreateCaseRequestSchema, request);
  return Response.json(caseResponse(createFreeCase(body, randomUUID())));
});
