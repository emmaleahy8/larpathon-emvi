import { describe, expect, test } from "vitest";
import { archetypes } from "@/content/archetypes";
import type { Accusation, CaseProgress, SecretCase } from "@/lib/types";
import { createDailyCase, createFreeCase } from "./engine";
import { answerWithScript, challenge, newProgress } from "./progress";
import { rankFor, scoreAccusation } from "./scoring";

const allRight = { what: true, why: true };

const coverUp = () =>
  createFreeCase({ recent: [], force: { archetypeId: "cover_up", incidentId: "pizza" } }, "seed-1");

function askUntil(secret: SecretCase, progress: CaseProgress, claimId: string): CaseProgress {
  const speaker = secret.claims.find((claim) => claim.id === claimId)!.speaker;
  while (!progress.revealedClaimIds.includes(claimId)) {
    progress = answerWithScript(secret, progress, speaker, "?").progress;
  }
  return progress;
}

const clue = (id: string) => ({ kind: "clue" as const, id });
const quote = (id: string) => ({ kind: "claim" as const, id });

describe("choosing cases", () => {
  test("the Daily Case is the same every time and rotates archetypes", () => {
    expect(createDailyCase("2026-12-22")).toEqual(createDailyCase("2026-12-22"));
    const week = [22, 23, 24, 25, 26, 27, 28].map((day) => createDailyCase(`2026-12-${day}`).archetypeId);
    expect(week).toEqual([...archetypes.map((a) => a.id), archetypes[0].id]);
    expect(createDailyCase("2026-12-21").archetypeId).toBe("anonymous_evidence");
  });

  test("Free Play never repeats either of the last two archetypes", () => {
    const recent = [
      { archetypeId: "alibi" as const, incidentId: "pizza" },
      { archetypeId: "cover_up" as const, incidentId: "pizza" },
    ];
    for (let i = 0; i < 50; i += 1) {
      expect(["alibi", "cover_up"]).not.toContain(createFreeCase({ recent }, `s${i}`).archetypeId);
    }
  });

  test("the public case gives nothing away", () => {
    const text = JSON.stringify(coverUp().public);
    for (const word of ["brokenBy", "stages", "solution", "archetype", "cover_up", "c_cul"]) {
      expect(text).not.toContain(word);
    }
  });
});

describe("playing a Cover-Up", () => {
  const secret = coverUp();
  const atLie = askUntil(secret, newProgress(), "c_liar_lie");

  test("wrong evidence is a miss and costs an action", () => {
    const result = challenge(secret, atLie, "c_liar_lie", [clue("k_alibi")]);
    expect(result.result).toBe("no_match");
    expect(result.progress.actionsLeft).toBe(atLie.actionsLeft - 1);
  });

  test("the right clue catches the lie and gives a lead", () => {
    const result = challenge(secret, atLie, "c_liar_lie", [clue("k_photo")]);
    expect([result.result, result.stamp]).toEqual(["caught", "lying"]);
    expect(result.reply.claims.map((c) => c.id)).toEqual(["c_liar_saw"]);
    expect(() => challenge(secret, result.progress, "c_liar_lie", [clue("k_photo")])).toThrow("Already caught");
  });

  test("half of a two-part proof is partial", () => {
    let progress = askUntil(secret, atLie, "c_wit_owner");
    progress = askUntil(secret, progress, "c_cul_lie");
    expect(challenge(secret, progress, "c_cul_lie", [clue("k_mark")]).result).toBe("partial");
    const both = challenge(secret, progress, "c_cul_lie", [clue("k_mark"), quote("c_wit_owner")]);
    expect(both.result).toBe("caught");
  });

  test("unheard quotes and repeated evidence are refused", () => {
    expect(() => challenge(secret, newProgress(), "c_liar_lie", [clue("k_photo")])).toThrow();
    expect(() => challenge(secret, atLie, "c_liar_lie", [clue("k_photo"), clue("k_photo")])).toThrow();
    expect(() => challenge(secret, atLie, "c_liar_lie", [quote("c_cul_confess")])).toThrow();
  });

  test("nothing happens at 0 actions", () => {
    const empty = { ...atLie, actionsLeft: 0 };
    expect(() => answerWithScript(secret, empty, secret.solution.who, "?")).toThrow("No questions left");
  });
});

describe("scoring", () => {
  const secret = coverUp();
  const progress = askUntil(secret, newProgress(), "c_wit_owner");
  const right: Accusation = { ...secret.solution, evidence: [clue("k_mark"), quote("c_wit_owner")] };

  test("a perfect accusation", () => {
    const reveal = scoreAccusation(secret, progress, right, secret.public.clues.map((c) => c.id), allRight);
    const efficiency = Math.min(10, progress.actionsLeft * 2);
    expect(reveal.score).toEqual({ who: 40, what: 20, why: 20, evidence: 10, efficiency, total: 90 + efficiency });
    expect([reveal.rank, reveal.missedClueIds, reveal.wrongAccusedLine]).toEqual(["S", [], null]);
  });

  test("the wrong person loses evidence and efficiency points", () => {
    const who = secret.claims.find((c) => c.id === "c_wit_owner")!.speaker;
    const reveal = scoreAccusation(secret, progress, { ...right, who }, [], allRight);
    expect(reveal.score.total).toBe(40);
    expect(reveal.wrongAccusedLine).toBeTruthy();
  });

  test("rank boundaries", () => {
    expect([90, 89, 75, 55, 35, 34].map(rankFor)).toEqual(["S", "A", "A", "B", "C", "D"]);
  });
});
