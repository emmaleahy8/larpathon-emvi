import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { APICallError, Output, generateText } from "ai";
import type { z } from "zod";
import type { AiSource } from "@/lib/types";

interface AiCall {
  system: string;
  prompt: string;
  /** Gemini's limit, then Groq's. */
  timeoutMs: number | [number, number];
  temperature: number;
  maxOutputTokens?: number;
}

const COOLDOWN_MS = 60_000;
/** After a 429 a provider is skipped for a while. Kept per server instance. */
const coolingUntil: Partial<Record<AiSource, number>> = {};

export const aiEnabled = () => process.env.AI_MODE === "on";

/**
 * Gemini first, then Groq. Null means both failed or AI is off: use the scripted fallback.
 * Without a schema the answer is any JSON value, for callers that check it themselves.
 */
export async function runAI<T = unknown>(
  call: AiCall & { schema?: z.ZodType<T> },
): Promise<{ data: T; source: AiSource } | null> {
  if (!aiEnabled()) return null;

  const [geminiMs, groqMs] = Array.isArray(call.timeoutMs) ? call.timeoutMs : [call.timeoutMs, call.timeoutMs];
  const providers = [
    {
      source: "gemini" as const,
      timeoutMs: geminiMs,
      model: google(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "minimal" } } },
    },
    {
      source: "groq" as const,
      timeoutMs: groqMs,
      model: groq(process.env.GROQ_MODEL || "openai/gpt-oss-20b"),
      providerOptions: { groq: { reasoningEffort: "low", strictJsonSchema: Boolean(call.schema) } },
    },
  ];

  for (const { source, timeoutMs, model, providerOptions } of providers) {
    if ((coolingUntil[source] ?? 0) > Date.now()) continue;
    const started = Date.now();
    try {
      const { output } = await generateText({
        model,
        providerOptions,
        system: call.system,
        prompt: call.prompt,
        temperature: call.temperature,
        maxOutputTokens: call.maxOutputTokens,
        output: call.schema ? Output.object({ schema: call.schema }) : Output.json(),
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(timeoutMs),
      });
      console.log(`ai ${source} ok ${Date.now() - started}ms`);
      return { data: output as T, source };
    } catch (error) {
      if (APICallError.isInstance(error) && error.statusCode === 429) coolingUntil[source] = Date.now() + COOLDOWN_MS;
      // The error's name only: never keys or player text.
      console.warn(`ai ${source} failed ${Date.now() - started}ms: ${error instanceof Error ? error.name : "error"} ${APICallError.isInstance(error) ? error.statusCode : ""}`);
    }
  }
  return null;
}
