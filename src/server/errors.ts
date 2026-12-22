import type { ApiErrorCode } from "@/lib/types";

export class EngineError extends Error {
  constructor(readonly code: ApiErrorCode, message: string) {
    super(message);
  }
}
