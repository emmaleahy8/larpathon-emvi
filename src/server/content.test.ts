import { describe, expect, test } from "vitest";
import { archetypes, bonusSecret } from "@/content/archetypes";
import { incidents } from "@/content/incidents";
import type { Casting } from "@/lib/types";
import { ROLES, ROOMMATE_IDS, buildCase, type CaseSpec } from "./engine";
import { seededRandom } from "./random";
import { shortestSolution } from "./solver";
import { validateCase } from "./validate";

const orders = <T>(items: T[]): T[][] =>
  items.length < 2 ? [items] : items.flatMap((x, i) => orders(items.toSpliced(i, 1)).map((rest) => [x, ...rest]));
const castings = orders(ROOMMATE_IDS).map((o) => Object.fromEntries(ROLES.map((r, i) => [r, o[i]])) as Casting);
const identity = { caseId: "test", mode: "free", dateKey: null } as const;

test("there are six archetypes and every one has a playable incident", () => {
  expect(archetypes).toHaveLength(6);
  for (const archetype of archetypes) {
    expect(incidents.some((incident) => incident.approved[archetype.id]?.length)).toBe(true);
  }
});

for (const incident of incidents) {
  for (const archetype of archetypes) {
    (incident.approved[archetype.id] ?? []).forEach((approved, set) => {
      describe(`${incident.id} / ${archetype.id} / set ${set}`, () => {
        const spec = (casting: Casting, bonus: boolean): CaseSpec => ({
          archetype, incident, casting, bonus,
          solution: approved.solution, details: approved.details, startMinutes: 17 * 60 + 40,
        });

        test("details fill every slot within its limit", () => {
          for (const slot of [...archetype.slots, ...bonusSecret.slots]) {
            expect(approved.details[slot.id], slot.id).toBeTruthy();
            expect(approved.details[slot.id].length, slot.id).toBeLessThanOrEqual(slot.maxChars);
          }
        });

        test("passes every rule for all 24 castings, with and without the bonus secret", () => {
          for (const casting of castings) {
            for (const bonus of [false, true]) {
              const built = spec(casting, bonus);
              expect(validateCase(buildCase(built, identity, seededRandom("x")), built)).toEqual([]);
            }
          }
        });

        // Solving doesn't depend on who is cast, so one casting is enough.
        test.each([false, true])("is solvable by playing it (bonus %s)", (bonus) => {
          const secret = buildCase(spec(castings[0], bonus), identity, seededRandom("x"));
          const best = shortestSolution(secret);
          const missing = secret.public.clues.map((clue) => shortestSolution(secret, clue.id));
          console.log(`${archetype.id} bonus=${bonus}: best ${best}, worst with a clue missed ${Math.max(...missing.map(Number))}`);
          expect(best).toBeGreaterThanOrEqual(3);
          expect(best).toBeLessThanOrEqual(9);
          expect(missing).not.toContain(null);
        }, 30_000);
      });
    });
  }
}
