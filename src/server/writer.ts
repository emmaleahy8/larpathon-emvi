import { runAI } from "./ai";
import type { CaseWriter } from "./case-writer";

/** The server-only transport behind Xavi's case writer. It catches the throw and falls back. */
export const caseWriter: CaseWriter = async ({ system, prompt }) => {
  const result = await runAI({
    system, prompt, timeoutMs: [12_000, 10_000], temperature: 1, maxOutputTokens: 5000,
  });
  if (!result) throw new Error("No case writer available");
  return result.data;
};
