import { beforeAll, describe, expect, test } from "vitest";
import { POST as accuse } from "@/app/api/accuse/route";
import { POST as ask } from "@/app/api/ask/route";
import { POST as createCase } from "@/app/api/case/route";
import { POST as challenge } from "@/app/api/challenge/route";
import { GET as daily } from "@/app/api/daily/route";
import { archetypes } from "@/content/archetypes";
import type { EvidenceRef } from "@/lib/types";
import { ROOMMATE_IDS } from "./engine";
import { answerLabels } from "./judge";
import { openToken } from "./token";

beforeAll(() => {
  process.env.CASE_SECRET = "test-secret";
});

let caller = 0;
const post = async (route: (request: Request) => Promise<Response>, body: unknown, ip = `ip-${(caller += 1)}`) => {
  const response = await route(
    new Request("http://test/api", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }),
  );
  return { status: response.status, body: await response.json() };
};
const getDaily = async (date: string) => {
  const response = await daily(new Request(`http://test/api/daily?date=${date}`));
  return { status: response.status, body: await response.json() };
};

/** Nothing the browser can read before the reveal may name the answer. */
function expectNoSecrets(body: Record<string, unknown>) {
  const visible = JSON.stringify({ ...body, token: undefined });
  for (const word of ["whatOptions", "whyOptions", "brokenBy", '"stages"', '"solution"', "archetype"]) expect(visible).not.toContain(word);
}

describe.each(archetypes.map((a) => a.id))("%s through the API", (archetypeId) => {
  test("can be created, asked, challenged and accused", async () => {
    const created = await post(createCase, { recent: [], force: { archetypeId, incidentId: "pizza" } });
    expect(created.status).toBe(200);
    expectNoSecrets(created.body);
    let token: string = created.body.token;
    const { secret } = openToken(token);
    const culprit = secret.solution.who;
    const found = secret.public.clues.map((clue) => clue.id);
    let challenges = 0;

    const solved = () => openToken(token).progress.stage[culprit] === secret.stages[culprit].length - 1;
    for (let turn = 0; turn < 12 && !solved(); turn += 1) {
      const { progress } = openToken(token);
      const have = (item: EvidenceRef) =>
        item.kind === "clue" || progress.revealedClaimIds.includes(item.id);
      const lie = secret.claims.find(
        (c) => progress.revealedClaimIds.includes(c.id) && !progress.brokenClaimIds.includes(c.id) &&
          c.brokenBy?.some((list) => list.every(have)),
      );
      // Question whoever still has something new to say, culprit first.
      const speaker = [culprit, ...ROOMMATE_IDS].find((id) =>
        secret.stages[id][progress.stage[id]].claimIds.some((c) => !progress.revealedClaimIds.includes(c)),
      );
      const response = lie
        ? await post(challenge, { token, claimId: lie.id, evidence: lie.brokenBy!.find((l) => l.every(have)) })
        : await post(ask, { token, roommateId: speaker ?? culprit, question: "What happened?" });
      expect(response.status).toBe(200);
      expectNoSecrets(response.body);
      if (lie) challenges += 1;
      token = response.body.token;
    }
    expect(solved()).toBe(true);
    expect(challenges).toBeGreaterThan(0);

    const result = await post(accuse, {
      token, accusation: { who: culprit, ...answerLabels(secret), evidence: [] }, foundClueIds: found,
    });
    expect(result.status).toBe(200);
    expect(result.body.correct).toEqual({ who: true, what: true, why: true });
    expect(result.body.archetypeId).toBe(archetypeId);
  });
});

describe("errors", () => {
  test("bad input, bad token and an unplayable pair", async () => {
    expect((await post(createCase, { nope: true })).body.error).toBe("bad_request");
    expect((await post(createCase, { recent: [], force: { archetypeId: "alibi", incidentId: "x" } })).status).toBe(400);
    const bad = await post(ask, { token: "not-a-token", roommateId: "dev", question: "Hi" });
    expect([bad.status, bad.body.error]).toEqual([401, "bad_token"]);
  });

  test("a changed token is refused", async () => {
    const { body } = await post(createCase, { recent: [] });
    const changed = body.token.slice(0, -4) + (body.token.endsWith("AAAA") ? "BBBB" : "AAAA");
    expect((await post(ask, { token: changed, roommateId: "dev", question: "Hi" })).status).toBe(401);
  });

  test("the eleventh new case in a minute is limited", async () => {
    for (let i = 0; i < 10; i += 1) expect((await post(createCase, { recent: [] }, "busy")).status).toBe(200);
    expect((await post(createCase, { recent: [] }, "busy")).status).toBe(429);
  });

  test("the Daily Case is only open for today and yesterday", async () => {
    const today = await getDaily(new Date().toISOString().slice(0, 10));
    expect(today.status).toBe(200);
    expectNoSecrets(today.body);
    expect((await getDaily("2020-01-01")).status).toBe(400);
  });
});
