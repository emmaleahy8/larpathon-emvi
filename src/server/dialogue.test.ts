import { afterEach, describe, expect, test, vi } from "vitest";
import { runAI } from "./ai";
import { answer, callOut, confront } from "./dialogue";
import { createFreeCase } from "./engine";
import { newProgress } from "./progress";

vi.mock("./ai", () => ({ runAI: vi.fn() }));
const ai = vi.mocked(runAI);
afterEach(() => ai.mockReset());

const secret = createFreeCase({ recent: [], force: { archetypeId: "cover_up", incidentId: "pizza" } }, "talk");
const lie = secret.claims.find((claim) => claim.id === "c_liar_lie")!;
const says = (reply: string, claimIds: string[]) =>
  ai.mockResolvedValue({ source: "gemini", data: { reply, claimIds, mood: "caught" } });

describe("AI replies", () => {
  test("are scripted when no AI answers", async () => {
    ai.mockResolvedValue(null);
    const result = await answer(secret, newProgress(), lie.speaker, "Well?");
    expect(result.reply.source).toBe("scripted");
    expect(result.reply.claims.map((claim) => claim.id)).toEqual([lie.id]);
  });

  test("can't reveal a fact the roommate isn't allowed yet", async () => {
    says("I did it all.", ["c_cul_confess", "c_liar_saw"]);
    const result = await answer(secret, newProgress(), lie.speaker, "Confess.");
    expect(result.reply.claims.map((claim) => claim.id)).toEqual([lie.id]);
    expect([result.reply.mood, result.reply.source]).toEqual(["nervous", "gemini"]);
  });

  test("are replaced if they make up a time", async () => {
    for (const reply of ["It was 03:33, actually.", "About seventeen minutes past five.", "That was zero point three hours ago."]) {
      says(reply, []);
      expect((await answer(secret, newProgress(), lie.speaker, "When?")).reply.source).toBe("scripted");
    }
  });

  test("never see locked facts in the prompt", async () => {
    says("No.", []);
    await answer(secret, newProgress(), lie.speaker, "Well?");
    const sent = JSON.stringify(ai.mock.calls[0][0]);
    expect(sent).toContain(lie.quote.slice(0, 20));
    expect(sent).not.toContain("c_liar_saw");
  });

  test("always add something new if the AI doesn't", async () => {
    says("Dunno.", []);
    const first = await answer(secret, newProgress(), lie.speaker, "Nice weather?");
    expect(first.reply.claims.map((claim) => claim.id)).toEqual([lie.id]);
    expect(first.reply.text).toContain(lie.quote);
  });

  test("calling someone out with the right clue catches them in one action", async () => {
    ai.mockResolvedValue(null);
    const result = await callOut(secret, newProgress(), lie.speaker, [{ kind: "clue", id: "k_photo" }]);
    expect([result.result, result.brokenClaimId]).toEqual(["caught", lie.id]);
    expect(result.reply.text).toContain(lie.quote);
    expect(result.progress.actionsLeft).toBe(newProgress().actionsLeft - 1);
  });

  test("never say the same thing twice in a row", async () => {
    ai.mockResolvedValue(null);
    let progress = newProgress();
    const said: string[] = [];
    for (let i = 0; i < 5; i++) {
      const result = await answer(secret, progress, lie.speaker, "Well?");
      progress = result.progress;
      said.push(result.reply.text);
    }
    expect(new Set(said.slice(0, 4)).size).toBe(4);
  });

  test("a caught lie still gives its lead if the AI forgets it", async () => {
    ai.mockResolvedValue(null);
    const asked = await answer(secret, newProgress(), lie.speaker, "Well?");
    says("Curses.", []);
    const result = await confront(secret, asked.progress, lie.id, [{ kind: "clue", id: "k_photo" }]);
    expect(result.result).toBe("caught");
    expect(result.reply.text).toContain(result.reply.claims[0].quote);
    expect(result.progress.history[lie.speaker].at(-1)?.text).toBe(result.reply.text);
  });
});
