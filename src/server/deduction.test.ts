import { expect, test } from "vitest";
import { candidates } from "./deduction";
import { approvedSpec, buildCase } from "./engine";
import { seededRandom } from "./random";
import { validateCase } from "./validate";

function setup() {
  const random = seededRandom("deduction");
  const spec = approvedSpec("anonymous_evidence", "pizza", random);
  const secret = buildCase(spec, {caseId:"test",mode:"free",dateKey:null}, random);
  return {spec,secret};
}

test("anonymous intersection requires both identity constraints and both physical proofs", () => {
  const {spec,secret} = setup();
  const filter = (...ids:string[]) => candidates(spec, secret.public, new Set(ids));
  expect(filter()).toHaveLength(64);
  const facts = ["k_members","k_door","k_what","k_why"];
  expect(filter(...facts)).toEqual([secret.solution]);
  for (const id of facts) expect(filter(...facts.filter(x=>x!==id)).length).toBeGreaterThan(1);
});

test("reject an ambiguous physical proof even if confession is reachable", () => {
  const {spec,secret} = setup();
  const incident = structuredClone(spec.incident);
  const actual = incident.solutions[spec.solution];
  incident.solutions.push({...actual, why:"revenge"});
  expect(validateCase(secret,{...spec,incident})).toContain("pre-confession evidence must admit exactly one answer");
});

test("reject a wrong scoring key even when every answer is on the grid", () => {
  const {spec,secret} = setup();
  secret.solution.who=spec.casting.helper;
  expect(validateCase(secret,spec)).toContain("evidence contradicts the scoring key");
});
