import type { ArchetypeTemplate } from "@/lib/types";

/** A record with no name. Two facts, two shortlists, one person on both. */
export const anonymousEvidence: ArchetypeTemplate = {
  id: "anonymous_evidence",
  name: "The Anonymous Evidence",
  lesson: "List who fits each fact. The answer is whoever is on every list.",
  times: { start: 0, act: 25, end: 60 },
  slots: [
    { id: "record", brief: "What an unnamed person typed into an app on the shared tablet. Suspicious, not a confession.", example: "Cheat meal. Tell nobody.", maxChars: 80 },
    { id: "mark", brief: "One odd, specific detail that ties that entry to the incident. Noun phrase, no 'a' or 'the'.", example: "exactly 1,100 calories", maxChars: 50 },
    { id: "app", brief: "The absurd app the entry was typed into. Noun phrase with 'a' or 'an'.", example: "a calorie tracker called GuiltTrip", maxChars: 60 },
    { id: "secret", brief: "The liar's harmless, embarrassing private hobby. Finishes 'I was...', starts with an -ing verb.", example: "rehearsing a wedding speech for a wedding I'm not invited to", maxChars: 90 },
    { id: "secret_object", brief: "Physical proof of that same hobby. Noun phrase with 'a' or 'an'.", example: "a set of cue cards titled 'To the Happy Couple'", maxChars: 80 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_record", object: "shared_tablet", title: "Unnamed app entry", text: "The shared tablet is chained to the wall. On it is {{d.app}}, members only. At {{t.act}} somebody typed: '{{d.record}} ({{d.mark}})'. No name." },
    { id: "k_what", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}} Something next to it is labelled '{{d.mark}}'.", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_members", object: { role: "helper", slot: "a" }, title: "Membership list", text: "A house membership list for {{d.app}}. {{liar}} and {{witness}} have both been crossed off.", rulesOut: ["liar", "witness"] },
    { id: "k_door", object: { incident: "hidden" }, title: "Door log printout", text: "The front door log. Out from {{t.start}} until {{t.end}}: {{helper}} and {{witness}}. Nobody else left.", rulesOut: ["helper", "witness"] },
    { id: "k_secret", object: { role: "liar", slot: "a" }, title: "Private hobby", text: "You find {{d.secret_object}}. It logs a session at home, right through {{t.act}} today, signed by {{liar}}.", rulesOut: ["liar"] },
  ],
  claims: [
    { id: "c_help_lie", role: "helper", quote: "An app on the tablet? I've never heard of it.", brokenBy: [["k_members"], ["c_wit_news"]] },
    { id: "c_help_members", role: "helper", quote: "All right, I'm a member. The only other one left is {{culprit}}.", brokenBy: null, rulesOut: ["liar", "witness"] },
    { id: "c_help_mark", role: "helper", quote: "{{culprit}} sent me a message about {{i.item}} and {{d.mark}}, then deleted it.", brokenBy: null },
    { id: "c_liar_lie", role: "liar", quote: "I was out all evening, like everyone else.", brokenBy: [["k_secret"], ["k_door"]] },
    { id: "c_liar_home", role: "liar", quote: "OK, I was in. It was only me and {{culprit}} at home.", brokenBy: null, rulesOut: ["helper", "witness"] },
    { id: "c_liar_secret", role: "liar", quote: "I was {{d.secret}}. That is why I said I was out.", brokenBy: null, isSecret: true },
    { id: "c_wit_alibi", role: "witness", quote: "I was out from {{t.start}} until {{t.end}}. I came back to this circus.", brokenBy: null },
    { id: "c_wit_quit", role: "witness", quote: "{{liar}} and I both quit that app months ago. It was judging us.", brokenBy: null, rulesOut: ["liar"] },
    { id: "c_wit_news", role: "witness", quote: "{{helper}} still forwards me the app's newsletter. Every week.", brokenBy: null },
    { id: "c_cul_lie1", role: "culprit", quote: "I don't touch that tablet. Whatever is on it, it isn't mine.", brokenBy: [["k_members", "k_door"], ["k_members", "c_liar_home"], ["c_help_members", "k_door"], ["c_help_members", "c_liar_home"]] },
    { id: "c_cul_lie2", role: "culprit", quote: "Fine, that entry is mine. It had nothing to do with {{i.item}}.", brokenBy: [["k_record", "k_what"], ["c_help_mark", "k_what"], ["c_help_mark", "k_record"]] },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    helper: [
      { stance: "You pretend you have never heard of the app on the shared tablet. You are secretly a member and find it embarrassing.", claimIds: ["c_help_lie"], lieId: "c_help_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted being a member of the app. You were out for the whole incident, so you are relaxed about the rest.", claimIds: ["c_help_members", "c_help_mark"], lieId: null, leadClaimId: "c_help_members", breakLine: "It has a very supportive community." },
    ],
    liar: [
      { stance: "You claim you were out all evening. Really you are hiding something embarrassing. It is not the incident.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted you were home. You are mortified about what you were doing and keen to point out who else was in.", claimIds: ["c_liar_home", "c_liar_secret"], lieId: null, leadClaimId: "c_liar_home", breakLine: "That was in a drawer. Under a jumper. On purpose." },
    ],
    witness: [
      { stance: "You were out for the whole incident. You have nothing to hide and strong opinions about the app on the shared tablet.", claimIds: ["c_wit_alibi", "c_wit_quit", "c_wit_news"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    culprit: [
      { stance: "You insist you never use the shared tablet. You are defensive whenever it is mentioned.", claimIds: ["c_cul_lie1"], lieId: "c_cul_lie1", leadClaimId: null, breakLine: null },
      { stance: "You have admitted the entry is yours but insist it was unrelated to the incident. You are over-explaining.", claimIds: ["c_cul_lie2"], lieId: "c_cul_lie2", leadClaimId: "c_cul_lie2", breakLine: "That app is meant to be a safe space." },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "Undone by my own admin." },
    ],
  },
  proofs: [["k_members", "k_door", "k_record"], ["k_members", "c_liar_home", "k_record"], ["c_help_members", "k_door", "k_record"], ["c_help_members", "c_liar_home", "k_record"], ["c_cul_confess"]],
  summary: "It was {{culprit}}, who then typed about it on the shared tablet at {{t.act}}. Only {{culprit}} and {{helper}} used the app, and only {{culprit}} and {{liar}} were home.",
  timeline: [
    { time: "{{t.start}}", text: "{{helper}} and {{witness}} go out." },
    { time: "{{t.act}}", text: "{{culprit}} does it, then types about it." },
    { time: "{{t.act}}", text: "{{liar}} is busy with a private hobby." },
    { time: "{{t.end}}", text: "The others come home to an argument." },
  ],
};
