import type { z } from "zod";
import type { ApiError, ApiErrorCode, CaseResponse, SecretCase } from "@/lib/types";
import { EngineError } from "./errors";
import { newProgress } from "./progress";
import { sealToken } from "./token";

const STATUS: Record<ApiErrorCode, number> = {
  bad_request: 400,
  bad_token: 401,
  no_actions: 409,
  already_broken: 409,
  rate_limited: 429,
  server_error: 500,
};

/** Turns thrown errors into an ApiError response. */
export function handle(route: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      return await route(request);
    } catch (error) {
      const known = error instanceof EngineError;
      if (!known) console.error(error);
      const body: ApiError = known
        ? { error: error.code, message: error.message }
        : { error: "server_error", message: "Something went wrong. Try again." };
      return Response.json(body, { status: STATUS[body.error] });
    }
  };
}

export function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new EngineError("bad_request", "That request didn't make sense.");
  return result.data;
}

export async function parseBody<T>(schema: z.ZodType<T>, request: Request): Promise<T> {
  return parse(schema, await request.json().catch(() => null));
}

const LIMIT = 10;
const WINDOW_MS = 60_000;
const recentByIp = new Map<string, number[]>();

/** Best effort only: each server instance keeps its own count. */
export function rateLimit(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) throw new EngineError("rate_limited", "Too many cases at once. Wait a minute.");
  if (recentByIp.size > 1000) recentByIp.clear();
  recentByIp.set(ip, [...recent, now]);
}

export function caseResponse(secret: SecretCase): CaseResponse {
  const progress = newProgress();
  // The possible answers never leave the server.
  const { whatOptions, whyOptions, ...visible } = secret.public;
  void whatOptions;
  void whyOptions;
  return {
    token: sealToken({ v: 1, secret, progress }),
    case: visible,
    actionsLeft: progress.actionsLeft,
  };
}
