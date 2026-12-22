import type { ArchetypeTemplate } from "@/lib/types";

/** The person hiding the evidence is not the person who did it. */
export const coverUp: ArchetypeTemplate = {
  id: "cover_up",
  name: "The Cover-Up",
  lesson: "Whoever hid the evidence isn't always the one who made it.",
  times: { start: 0, act: 25, hide: 35, end: 60 },
  slots: [
    { id: "remains", brief: "The physical remains of the incident, matching what happened. Noun phrase with 'a' or 'an'.", example: "an empty pizza box", maxChars: 70 },
    { id: "wrapping", brief: "The absurd material used to hide it. Noun phrase, no 'a' or 'the'.", example: "dinosaur wrapping paper", maxChars: 60 },
    { id: "belonging", brief: "A distinctive object the culprit always carries, that could leave a mark. Noun phrase with 'a' or 'an'.", example: "a dented protein shaker", maxChars: 60 },
    { id: "errand", brief: "The liar's embarrassing reason for being there. Finishes 'I was only...', starts with an -ing verb.", example: "warming up my slippers in the microwave", maxChars: 90 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_mark", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}} Beside it is a fresh mark. Its shape would fit {{d.belonging}}.", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_hidden", object: { incident: "hidden" }, title: "Hidden evidence", text: "Pushed right to the bottom: {{d.remains}}, wrapped in layer after layer of {{d.wrapping}}. Somebody hid this." },
    { id: "k_photo", object: "shared_tablet", title: "Accidental photo", text: "The tablet took a photo by itself at {{t.hide}}. {{liar}} is walking into the {{i.place}}." },
    { id: "k_wrap", object: { role: "helper", slot: "a" }, title: "Leftover material", text: "Tucked out of sight: more {{d.wrapping}}." },
    { id: "k_belonging", object: "bathroom_cabinet", title: "Hastily washed", text: "Still wet: {{d.belonging}}, with a fresh scrape on the bottom. No name on it." },
    { id: "k_alibi", object: { role: "witness", slot: "b" }, title: "Library slip", text: "{{witness}}'s library slip. In at {{t.start}}, out at {{t.end}}.", rulesOut: ["witness"] },
  ],
  claims: [
    { id: "c_liar_lie", role: "liar", quote: "I haven't left my room since {{t.start}}.", brokenBy: [["k_photo"]] },
    { id: "c_liar_saw", role: "liar", quote: "OK, I was in the {{i.place}} at {{t.hide}}. So was {{helper}}, hiding something and looking guilty.", brokenBy: null },
    { id: "c_liar_owner", role: "liar", quote: "{{culprit}} had {{d.belonging}} at about {{t.start}}. I nearly tripped over it.", brokenBy: null },
    { id: "c_liar_with", role: "liar", quote: "{{helper}} was in the living room with me until just before {{t.hide}}.", brokenBy: null, rulesOut: ["helper"] },
    { id: "c_liar_errand", role: "liar", quote: "I was only {{d.errand}}. Can we leave it there?", brokenBy: null, isSecret: true },
    { id: "c_help_lie", role: "helper", quote: "I didn't go near the {{i.place}} this evening.", brokenBy: [["c_liar_saw"], ["k_hidden", "k_wrap"]] },
    { id: "c_help_found", role: "helper", quote: "It had already happened when I got there. I hid it so nobody would fight. {{d.belonging}} was right next to it.", brokenBy: null },
    { id: "c_help_after", role: "helper", quote: "{{liar}} was with me until just before {{t.hide}}. It was already done by then.", brokenBy: null, rulesOut: ["liar"] },
    { id: "c_wit_owner", role: "witness", quote: "{{culprit}} takes {{d.belonging}} everywhere. It's practically a fifth roommate.", brokenBy: null },
    { id: "c_wit_alibi", role: "witness", quote: "I was at the library from {{t.start}} until {{t.end}}.", brokenBy: null },
    { id: "c_cul_lie", role: "culprit", quote: "I wasn't in the {{i.place}} at all this evening. Ask anybody.", brokenBy: [["k_mark", "c_wit_owner"], ["k_mark", "c_liar_owner"], ["c_help_found", "c_wit_owner"], ["c_help_found", "c_liar_owner"]] },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    liar: [
      { stance: "You claim you never left your room. You are nervous about that, because the real reason you left is embarrassing. You are not involved in the incident.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted leaving your room. You are eager to talk about what you saw and not about why you were there.", claimIds: ["c_liar_saw", "c_liar_owner", "c_liar_with", "c_liar_errand"], lieId: null, leadClaimId: "c_liar_saw", breakLine: "That is not my good side." },
    ],
    helper: [
      { stance: "You claim you stayed away from where it happened. You hate conflict and get flustered if anyone mentions hiding things.", claimIds: ["c_help_lie"], lieId: "c_help_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted hiding the evidence to keep the peace. You did not see who did it and you refuse to guess.", claimIds: ["c_help_found", "c_help_after"], lieId: null, leadClaimId: "c_help_found", breakLine: "I only wanted everybody to get along." },
    ],
    witness: [
      { stance: "You were out for the whole incident. You have nothing to hide and you notice everybody's belongings.", claimIds: ["c_wit_owner", "c_wit_alibi"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    culprit: [
      { stance: "You insist you were never where it happened. You are confident because you think nothing connects you to it.", claimIds: ["c_cul_lie"], lieId: "c_cul_lie", leadClaimId: null, breakLine: null },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "Betrayed by my own belongings." },
    ],
  },
  proofs: [["k_mark", "c_wit_owner"], ["k_mark", "c_liar_owner"], ["c_help_found", "c_wit_owner"], ["c_help_found", "c_liar_owner"], ["c_cul_confess"]],
  summary: "It was {{culprit}}, at {{t.act}}. {{helper}} found the aftermath and hid it to avoid a fight. {{liar}} saw that, and lied about being there.",
  timeline: [
    { time: "{{t.start}}", text: "{{witness}} is at the library. Everything is still fine." },
    { time: "{{t.act}}", text: "{{culprit}} does it, and leaves a mark." },
    { time: "{{t.hide}}", text: "{{helper}} hides the evidence. {{liar}} walks in." },
    { time: "{{t.end}}", text: "You find out. Nobody knows anything." },
  ],
};
