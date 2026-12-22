import type { ArchetypeTemplate } from "@/lib/types";

/** Everyone is hiding something. Which secret matters? */
export const guiltySecret: ArchetypeTemplate = {
  id: "guilty_secret",
  name: "The Guilty Secret",
  lesson: "Everyone lies. Ask which lie the evidence actually needs.",
  times: { start: 0, act: 25, end: 60 },
  slots: [
    { id: "dropped", brief: "A distinctive object the culprit owns and left at the scene. Noun phrase with 'a' or 'an'.", example: "a neon sweatband that says CHAMPION", maxChars: 60 },
    { id: "secret", brief: "The liar's harmless, embarrassing private hobby. Finishes 'I was...', starts with an -ing verb.", example: "rehearsing a wedding speech for a wedding I'm not invited to", maxChars: 90 },
    { id: "secret_object", brief: "Physical proof of that same hobby. Noun phrase with 'a' or 'an'.", example: "a set of cue cards titled 'To the Happy Couple'", maxChars: 80 },
    { id: "offence", brief: "The helper's petty household offence, unrelated to the incident. Finishes 'I've been...', starts with an -ing verb.", example: "adding 17p to everyone's share of the shopping", maxChars: 90 },
    { id: "offence_object", brief: "Written proof of that same offence. Noun phrase with 'a' or 'an'.", example: "a spreadsheet titled 'Rounding (Mine)'", maxChars: 80 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_what", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}} {{i.slip_proof}}", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_dropped", object: { incident: "hidden" }, title: "Something dropped", text: "Dropped in a hurry on the way out of the {{i.place}}: {{d.dropped}}." },
    { id: "k_secret", object: { role: "liar", slot: "a" }, title: "Private hobby", text: "You find {{d.secret_object}}. It logs a session at home, right through {{t.act}} today, signed by {{liar}}.", rulesOut: ["liar"] },
    { id: "k_offence", object: { role: "helper", slot: "a" }, title: "Household offence", text: "You find {{d.offence_object}}, in {{helper}}'s handwriting. It was being updated, at length, at {{t.act}} today.", rulesOut: ["helper"] },
  ],
  claims: [
    { id: "c_liar_lie", role: "liar", quote: "I was asleep from {{t.start}} until {{t.end}}. I saw nothing and heard nothing.", brokenBy: [["k_secret"]] },
    { id: "c_liar_secret", role: "liar", quote: "Fine, I was awake. I was {{d.secret}}. That's all it was.", brokenBy: null, isSecret: true },
    { id: "c_liar_heard", role: "liar", quote: "I did hear {{culprit}} go into the {{i.place}} at about {{t.act}}.", brokenBy: null },
    { id: "c_help_lie", role: "helper", quote: "I have nothing to hide. I have never done anything wrong in this house.", brokenBy: [["k_offence"]] },
    { id: "c_help_secret", role: "helper", quote: "All right. I've been {{d.offence}}. It has nothing to do with {{i.item}}.", brokenBy: null, isSecret: true },
    { id: "c_help_saw", role: "helper", quote: "I saw {{culprit}} coming out of the {{i.place}} just after {{t.act}}, looking shifty.", brokenBy: null },
    { id: "c_help_phone", role: "helper", quote: "{{witness}} was on the phone next to me the whole time. Loudly.", brokenBy: null, rulesOut: ["witness"] },
    { id: "c_wit_owner", role: "witness", quote: "{{culprit}} had {{d.dropped}} earlier today. It's hard to miss.", brokenBy: null },
    { id: "c_wit_awake", role: "witness", quote: "I was on the phone in the living room for the whole thing. Nobody has asked who won the argument.", brokenBy: null },
    { id: "c_cul_lie", role: "culprit", quote: "I never left my room this evening. All I know about {{i.item}} is what you've told me.", brokenBy: [["c_liar_heard"], ["c_help_saw"], ["k_dropped", "c_wit_owner"], ["c_cul_slip", "k_what"]] },
    { id: "c_cul_slip", role: "culprit", quote: "{{i.slip}}", brokenBy: null },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    liar: [
      { stance: "You claim you slept through the whole thing. You are hiding something embarrassing about what you were really doing. It is not the incident. You are jumpy about it.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "Your embarrassing hobby is out. You are mortified, but happy to talk about anything else, including what you heard.", claimIds: ["c_liar_secret", "c_liar_heard"], lieId: null, leadClaimId: "c_liar_secret", breakLine: "You went through my things? Please don't tell the others." },
    ],
    helper: [
      { stance: "You claim to be a perfect roommate. You are hiding a petty household offence and are far too keen to seem innocent.", claimIds: ["c_help_lie"], lieId: "c_help_lie", leadClaimId: null, breakLine: null },
      { stance: "Your petty offence is out. You insist it is unrelated and want to prove you are useful by saying what you saw.", claimIds: ["c_help_secret", "c_help_saw", "c_help_phone"], lieId: null, leadClaimId: "c_help_secret", breakLine: "That is taken completely out of context." },
    ],
    witness: [
      { stance: "You were on a long phone call and had nothing to do with the incident. You notice everything and enjoy being asked about the others.", claimIds: ["c_wit_owner", "c_wit_awake"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    culprit: [
      { stance: "You insist you never left your room and know nothing beyond what the player tells you. You are a little too calm.", claimIds: ["c_cul_lie"], lieId: "c_cul_lie", leadClaimId: null, breakLine: null, slipId: "c_cul_slip" },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "I'd like it noted that I nearly got away with it." },
    ],
  },
  proofs: [["k_dropped", "c_wit_owner"], ["c_liar_heard"], ["c_help_saw"], ["c_cul_slip", "k_what"], ["c_cul_confess"]],
  summary: "It was {{culprit}}, at {{t.act}}. {{liar}} and {{helper}} were both lying, but only about their own embarrassing secrets.",
  timeline: [
    { time: "{{t.start}}", text: "Everything is still fine." },
    { time: "{{t.act}}", text: "{{culprit}} strikes in the {{i.place}}, and leaves something behind." },
    { time: "{{t.act}}", text: "{{liar}} and {{helper}} are each busy with something they'd rather not discuss." },
    { time: "{{t.end}}", text: "You find out. Everybody has an excuse." },
  ],
};
