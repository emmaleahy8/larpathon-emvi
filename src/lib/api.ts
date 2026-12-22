import { ApiRequestError } from "./api-error";
import { mockApi } from "./mock-api";
import type {
  AccuseRequest, AccuseResponse, ApiError, AskRequest, AskResponse, CaseResponse,
  ChallengeRequest, ChallengeResponse, CreateCaseRequest,
} from "./types";

export interface Api {
  createCase(body: CreateCaseRequest): Promise<CaseResponse>;
  getDaily(date: string): Promise<CaseResponse>;
  ask(body: AskRequest): Promise<AskResponse>;
  challenge(body: ChallengeRequest): Promise<ChallengeResponse>;
  accuse(body: AccuseRequest): Promise<AccuseResponse>;
}

async function request<T>(url: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new ApiRequestError("server_error", "Couldn't reach the server. Try again.");
  }
  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as ApiError | null;
    throw new ApiRequestError(error?.error ?? "server_error", error?.message ?? "Something went wrong. Try again.");
  }
  return (await response.json()) as T;
}

const httpApi: Api = {
  createCase: (body) => request("/api/case", body),
  getDaily: (date) => request(`/api/daily?date=${encodeURIComponent(date)}`),
  ask: (body) => request("/api/ask", body),
  challenge: (body) => request("/api/challenge", body),
  accuse: (body) => request("/api/accuse", body),
};

/** Mocks are on unless NEXT_PUBLIC_USE_MOCKS is "0". */
export const api: Api = process.env.NEXT_PUBLIC_USE_MOCKS === "0" ? httpApi : mockApi;
