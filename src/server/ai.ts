import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { Output, generateText } from "ai";
import type { z } from "zod";
import type { AiSource } from "@/lib/types";

interface AiCall<T> {
  schema: z.ZodType<T>;
  system: string;
  prompt: string;
  timeoutMs: number;
  temperature: number;
}

/** Gemini first, then Groq. Null means both failed or AI is off: use the scripted fallback. */
export async function runAI<T>(call: AiCall<T>): Promise<{ data: T; source: AiSource } | null> {
  if (process.env.AI_MODE !== "on") return null;

  const providers = [
    {
      source: "gemini" as const,
      model: google(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"),
      providerOptions: { google: { thinkingConfig: { thinkingLevel: "minimal" } } },
    },
    {
      source: "groq" as const,
      model: groq(process.env.GROQ_MODEL || "openai/gpt-oss-20b"),
      providerOptions: { groq: { reasoningEffort: "low", strictJsonSchema: true } },
    },
  ];

  for (const { source, model, providerOptions } of providers) {
    const started = Date.now();
    try {
      const { output } = await generateText({
        model,
        providerOptions,
        system: call.system,
        prompt: call.prompt,
        temperature: call.temperature,
        output: Output.object({ schema: call.schema }),
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(call.timeoutMs),
      });
      console.log(`ai ${source} ok ${Date.now() - started}ms`);
      return { data: output as T, source };
    } catch (error) {
      // The message only: never keys or player text.
      console.warn(`ai ${source} failed ${Date.now() - started}ms: ${error instanceof Error ? error.name : "error"}`);
    }
  }
  return null;
}
