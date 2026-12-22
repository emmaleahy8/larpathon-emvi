import { expect, test } from "vitest";
import { addResult, dailyNumber, liveStreak, parseDaily, shareText } from "./daily";

const result = { score: 76, rank: "A" as const, liesCaught: 3, liesTotal: 3, secrets: 1, actionsLeft: 3 };
const empty = parseDaily(null);

test("the streak grows on consecutive days and only the first result counts", () => {
  const one = addResult(empty, "2026-12-22", result);
  expect(one.streak).toBe(1);
  expect(addResult(one, "2026-12-22", { ...result, score: 100 })).toBe(one);
  const two = addResult(one, "2026-12-23", result);
  expect([two.streak, two.best]).toEqual([2, 2]);
  expect(addResult(two, "2026-12-26", result).streak).toBe(1);
  expect([liveStreak(two, "2026-12-24"), liveStreak(two, "2026-12-25")]).toEqual([2, 0]);
});

test("finishing an older case doesn't change the streak", () => {
  const later = addResult(empty, "2026-12-23", result);
  expect(addResult(later, "2026-12-22", result)).toMatchObject({ streak: 1, lastDate: "2026-12-23" });
});

test("share text matches the plan and gives nothing away", () => {
  expect(dailyNumber("2026-12-22")).toBe(1);
  expect(shareText("2026-12-22", result, "https://badroommates.app")).toBe(
    "Bad Roommates, Daily #1: rank A (76), 3/3 lies caught, 1 house secret, 3 questions to spare. https://badroommates.app",
  );
});

test("broken storage starts fresh", () => {
  expect(parseDaily("not json")).toEqual(empty);
});
