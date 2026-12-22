import type { ArchetypeTemplate } from "@/lib/types";

/** Three people touched it. Only the last one ruined it. */
export const chainReaction: ArchetypeTemplate = {
  id: "chain_reaction",
  name: "The Chain Reaction",
  lesson: "Put the events in order. The last push matters more than the first.",
  times: { start: 0, a: 10, b: 20, call: 25, act: 35, end: 60 },
  slots: [
    { id: "step_a", brief: "The helper's innocent first action that set things up. Finishes 'I...', starts with a past-tense verb.", example: "moved it to make room for eleven yoghurts", maxChars: 90 },
    { id: "trace_a", brief: "Something left behind by that first action. Noun phrase with 'a' or 'an'.", example: "a receipt for eleven yoghurts", maxChars: 80 },
    { id: "step_b", brief: "The liar's innocent second action that made things worse. Finishes 'I...', starts with a past-tense verb.", example: "balanced a wok on top of it", maxChars: 90 },
    { id: "trace_b", brief: "Something left behind by that second action. Noun phrase with 'a' or 'an'.", example: "a wok with a sticky note saying 'temporary'", maxChars: 80 },
    { id: "dropped", brief: "A distinctive object the culprit owns and left at the scene. Noun phrase with 'a' or 'an'.", example: "a neon sweatband that says CHAMPION", maxChars: 60 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_what", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}} Right in the middle of it: {{d.dropped}}.", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_trace_a", object: { incident: "hidden" }, title: "First trace", text: "You find {{d.trace_a}}. {{helper}}'s name is on it." },
    { id: "k_trace_b", object: { role: "liar", slot: "a" }, title: "Second trace", text: "You find {{d.trace_b}}. It was in the {{i.place}} this morning." },
    { id: "k_order", object: "shared_tablet", title: "Motion sensor", text: "Three visits to the {{i.place}}: {{t.a}}, {{t.b}} and {{t.act}}. A loud noise is logged during one of them. The log doesn't say which." },
    { id: "k_call", object: { role: "witness", slot: "b" }, title: "Video call", text: "A recorded video call. {{witness}} is on camera in the hallway from {{t.call}} until {{t.end}}, complaining.", rulesOut: ["witness"] },
  ],
  claims: [
    { id: "c_help_lie", role: "helper", quote: "I didn't go into the {{i.place}} this evening.", brokenBy: [["k_trace_a"], ["c_wit_first"]] },
    { id: "c_help_did", role: "helper", quote: "I was there at {{t.a}}. I {{d.step_a}}. It was perfectly fine when I left.", brokenBy: null },
    { id: "c_help_next", role: "helper", quote: "{{liar}} was going in as I came out.", brokenBy: null },
    { id: "c_liar_lie", role: "liar", quote: "I haven't been near the {{i.place}}. This has nothing to do with me.", brokenBy: [["k_trace_b"], ["c_help_next"]] },
    { id: "c_liar_did", role: "liar", quote: "OK, at {{t.b}} I {{d.step_b}}. But nothing had gone wrong when I left.", brokenBy: null, rulesOut: ["helper"] },
    { id: "c_liar_next", role: "liar", quote: "{{culprit}} went in after me.", brokenBy: null },
    { id: "c_wit_first", role: "witness", quote: "{{helper}} was in the {{i.place}} first, at {{t.a}}. I remember the sighing.", brokenBy: null },
    { id: "c_wit_after", role: "witness", quote: "I looked in just after {{t.b}}, once {{liar}} had gone. Everything was still in one piece.", brokenBy: null, rulesOut: ["helper", "liar"] },
    { id: "c_wit_owner", role: "witness", quote: "{{culprit}} never goes anywhere without {{d.dropped}}.", brokenBy: null },
    { id: "c_cul_lie1", role: "culprit", quote: "I popped into the {{i.place}} before any of the others. It was fine when I left.", brokenBy: [["c_liar_next"], ["k_order", "c_help_did"], ["k_order", "c_wit_first"]] },
    { id: "c_cul_lie2", role: "culprit", quote: "Fine, I was the last one in. I looked, I touched nothing, I left.", brokenBy: [["k_what", "c_wit_owner"], ["k_order", "c_liar_did"], ["k_order", "c_wit_after"]] },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    helper: [
      { stance: "You claim you never went into the room where it happened. You are worried that something small you did made it worse.", claimIds: ["c_help_lie"], lieId: "c_help_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted your small part in it. You insist everything was fine when you left, which is true.", claimIds: ["c_help_did", "c_help_next"], lieId: null, leadClaimId: "c_help_did", breakLine: "It was one small thing. Small!" },
    ],
    liar: [
      { stance: "You claim you had nothing to do with it. You are worried that something you did made it worse.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted your part in it. You insist nothing had gone wrong when you left, which is true.", claimIds: ["c_liar_did", "c_liar_next"], lieId: null, leadClaimId: "c_liar_did", breakLine: "In my defence, it looked stable." },
    ],
    witness: [
      { stance: "You were on a video call in the hallway and saw people come and go. You did nothing wrong and have been keeping score.", claimIds: ["c_wit_first", "c_wit_after", "c_wit_owner"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    culprit: [
      { stance: "You admit a quick visit but insist you were there before anybody else. You are breezy about it.", claimIds: ["c_cul_lie1"], lieId: "c_cul_lie1", leadClaimId: null, breakLine: null },
      { stance: "You have admitted being the last one in, but insist you touched nothing. You are getting louder.", claimIds: ["c_cul_lie2"], lieId: "c_cul_lie2", leadClaimId: "c_cul_lie2", breakLine: "First, last, it's all relative." },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "It was only a small push. Cosmically speaking." },
    ],
  },
  proofs: [["c_liar_next", "c_wit_after"], ["k_what", "c_wit_owner"], ["k_order", "c_wit_after", "c_liar_next"], ["c_cul_confess"]],
  summary: "{{helper}} {{d.step_a}}. {{liar}} {{d.step_b}}. Then, at {{t.act}}, {{culprit}} finished the job.",
  timeline: [
    { time: "{{t.a}}", text: "{{helper}} {{d.step_a}}." },
    { time: "{{t.b}}", text: "{{liar}} {{d.step_b}}." },
    { time: "{{t.act}}", text: "{{culprit}} goes in last. There is a loud noise." },
    { time: "{{t.end}}", text: "You find out. Everyone says it was fine when they left." },
  ],
};
