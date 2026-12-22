import { expect, test } from "vitest";
import { createFreeCase } from "./engine";
import { answerLabels, judgeAnswers, looselyMatches } from "./judge";

test("the no-AI marker accepts rewording and rejects other answers", () => {
  expect(looselyMatches("someone ate the pizza", "Someone ate it")).toBe(true);
  expect(looselyMatches("It was eaten", "Someone ate it")).toBe(true);
  expect(looselyMatches("honest mixup, a mix-up", "An honest mix-up")).toBe(true);
  expect(looselyMatches("It was given to a guest", "Someone ate it")).toBe(false);
  expect(looselyMatches("revenge", "An honest mix-up")).toBe(false);
  expect(looselyMatches("no idea", "A clumsy accident")).toBe(false);
});

test("with AI off, typing the true answer scores", async () => {
  const secret = createFreeCase({ recent: [] }, "seed-judge");
  expect(await judgeAnswers(secret, answerLabels(secret))).toEqual({ what: true, why: true });
});
