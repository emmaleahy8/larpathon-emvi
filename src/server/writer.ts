import { runAI } from "./ai";
import type { CaseWriter } from "./case-writer";

/** The server-only transport behind Xavi's case writer. It catches the throw and falls back. */
export const caseWriter: CaseWriter = async ({ system, prompt, repairMs }) => {
  const result = await runAI({
    system, prompt, timeoutMs: repairMs ? [Math.ceil(repairMs*0.6), Math.floor(repairMs*0.4)] : [12_000, 10_000],
    temperature: repairMs ? 0.25 : 1, maxOutputTokens: 5000,
  });
  if (!result) throw new Error("No case writer available");
  return result.data;
};
