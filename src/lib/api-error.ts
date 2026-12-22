import type { ApiErrorCode } from "./types";

export class ApiRequestError extends Error {
  constructor(readonly code: ApiErrorCode, message: string) {
    super(message);
  }
}
