import assert from "node:assert/strict";
import { plan, rules, solve } from "../../src/server/mystery-math.mjs";

for (const kind of Object.keys(rules)) {
  for (let i = 0; i < 100; i++) {
    const p = plan(kind, i);
    const facts = Object.keys(p.facts);
    const answer = solve(p);
    assert.equal(answer.length, 1);
    assert.equal(solve(p, []).length, 64);
    for (const fact of facts) {
      assert(solve(p, facts.filter(x => x !== fact)).length > 1, kind + " redundant " + fact);
    }
    for (let mask = 0; mask < 64; mask++) {
      const known = facts.filter((_, n) => mask & (1 << n));
      assert(solve(p, known).some(x => String(x) === String(answer[0])));
    }
  }
  console.log(kind, "100 seeds passed");
}
