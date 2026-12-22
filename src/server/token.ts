import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { TokenPayload } from "@/lib/types";
import { EngineError } from "./errors";

const IV_BYTES = 12;
const TAG_BYTES = 16;

function key() {
  const secret = process.env.CASE_SECRET;
  if (!secret) throw new Error("CASE_SECRET is not set");
  return createHash("sha256").update(secret).digest();
}

/** Encrypts the whole case so the browser can carry it without reading it. */
export function sealToken(payload: TokenPayload): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function openToken(token: string): TokenPayload {
  const secretKey = key();
  try {
    const bytes = Buffer.from(token, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", secretKey, bytes.subarray(0, IV_BYTES), {
      authTagLength: TAG_BYTES,
    });
    decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
    const data = Buffer.concat([decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]);
    const payload = JSON.parse(data.toString("utf8")) as TokenPayload;
    if (payload.v !== 1) throw new Error("Old token");
    return payload;
  } catch {
    throw new EngineError("bad_token", "That case file has expired. Start a new case.");
  }
}
