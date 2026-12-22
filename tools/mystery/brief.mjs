import { plan, rules, solve } from "../../src/server/mystery-math.mjs";
import incidents from "./incidents.json" with { type: "json" };

const [kind, seed, hook, ...avoid] = process.argv.slice(2);
if (!Object.hasOwn(rules, kind) || !seed || !hook) {
  throw Error("Usage: node tools/mystery/brief.mjs ARCHETYPE SEED INCIDENT [RECENT MOTIFS...]");
}
const puzzle = plan(kind, seed);
const [answer] = solve(puzzle);
console.log(JSON.stringify({
  puzzle, answer, rule: rules[kind].rule, avoid,
  hook: incidents.find(i => i.id === hook)?.intro ?? hook,
  instructions: [
    "Write a private authoring draft. Keep the constraints and indices fixed. Invent a new context for every observation. Avoid the recent motifs.",
    "Use four actors numbered 0 to 3. The answer triple indexes actor, action and motive. Use distinct, mutually exclusive actions and motives.",
    "u0/u1 establish identity. Pair, eligible, later, before and after refer to actors. Index availability and signatures by actor. Handlers are [item code, actor]. Give abstract codes concrete meanings.",
    "For a0/a1 and m0/m1 supply observations compatible with precisely the listed action or motive indices. Explain how the player learns each one.",
    "Provide an adapted incident, timeline, physical clues, independently motivated cover stories, break evidence, and a proof eliminating each alternative. Do not reveal the answer in the introduction.",
    "Flag incompatible hooks rather than altering facts. Human review and conversion to IncidentTemplate are required before play."
  ]
}, null, 2));
