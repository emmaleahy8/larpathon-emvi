import type { ArchetypeTemplate } from "@/lib/types";

/** Everyone says where they were. Who could actually have done it? */
export const alibi: ArchetypeTemplate = {
  id: "alibi",
  name: "The Alibi",
  lesson: "Work out who was home before you work out who is guilty.",
  times: { start: 0, act: 25, end: 60 },
  slots: [
    { id: "outing", brief: "What the helper and witness did together while out. Finishes 'We were...', starts with an -ing verb.", example: "losing a pub quiz about cheese", maxChars: 80 },
    { id: "outing_proof", brief: "Proof of that same outing for two people. Noun phrase with 'a' or 'an'.", example: "a score sheet for two, ranked last, in Gouda We Trust", maxChars: 80 },
    { id: "fake_outing", brief: "Where the culprit falsely claims to have been. Finishes 'I was out...', starts with an -ing verb.", example: "jogging, competitively, against a stranger", maxChars: 80 },
    { id: "secret", brief: "The liar's harmless, embarrassing private hobby. Finishes 'I was...', starts with an -ing verb.", example: "rehearsing a wedding speech for a wedding I'm not invited to", maxChars: 90 },
    { id: "secret_object", brief: "Physical proof of that same hobby. Noun phrase with 'a' or 'an'.", example: "a set of cue cards titled 'To the Happy Couple'", maxChars: 80 },
    { id: "dropped", brief: "A distinctive object the culprit owns and left at the scene. Noun phrase with 'a' or 'an'.", example: "a neon sweatband that says CHAMPION", maxChars: 60 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_what", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}} It happened at {{t.act}}. Left beside it: {{d.dropped}}.", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_door", object: "shared_tablet", title: "Front door log", text: "The door app shows exactly two people going out at {{t.start}} and the same two coming back at {{t.end}}. No names." },
    { id: "k_outing", object: { role: "helper", slot: "a" }, title: "Proof of an outing", text: "You find {{d.outing_proof}}. Names: {{helper}} and {{witness}}. From {{t.start}} until {{t.end}}.", rulesOut: ["helper", "witness"] },
    { id: "k_secret", object: { role: "liar", slot: "a" }, title: "Private hobby", text: "You find {{d.secret_object}}. It logs a session at home, right through {{t.act}} today, signed by {{liar}}.", rulesOut: ["liar"] },
  ],
  claims: [
    { id: "c_wit_out", role: "witness", quote: "{{helper}} and I went out at {{t.start}} and got back at {{t.end}}. We were {{d.outing}}.", brokenBy: null, rulesOut: ["helper"] },
    { id: "c_wit_owner", role: "witness", quote: "That sounds like {{culprit}}'s. {{culprit}} had {{d.dropped}} when we left.", brokenBy: null },
    { id: "c_help_out", role: "helper", quote: "I was out with {{witness}} from {{t.start}} until {{t.end}}. Please don't ask how it went.", brokenBy: null, rulesOut: ["witness"] },
    { id: "c_help_two", role: "helper", quote: "Only the two of us went. Nobody else wanted to come, and now I see why.", brokenBy: null },
    { id: "c_liar_lie", role: "liar", quote: "I was out all evening. I only got back at {{t.end}}.", brokenBy: [["k_secret"], ["k_door", "c_wit_out"], ["k_door", "c_help_out"], ["k_door", "k_outing"]] },
    { id: "c_liar_secret", role: "liar", quote: "Fine, I was home. I was {{d.secret}}. I didn't want anyone to know.", brokenBy: null, isSecret: true },
    { id: "c_liar_heard", role: "liar", quote: "I wasn't alone. I heard {{culprit}} humming in the hallway at {{t.act}}.", brokenBy: null },
    { id: "c_liar_steps", role: "liar", quote: "Then the humming went into the {{i.place}}, and stopped.", brokenBy: null },
    { id: "c_cul_lie1", role: "culprit", quote: "I was out from {{t.start}} until {{t.end}}, {{d.fake_outing}}.", brokenBy: [["c_liar_heard"], ["k_door", "c_wit_out"], ["k_door", "c_help_out"], ["k_door", "k_outing"]] },
    { id: "c_cul_lie2", role: "culprit", quote: "Fine, I was home. But I never set foot in the {{i.place}}.", brokenBy: [["k_what", "c_wit_owner"], ["c_liar_steps"]] },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    witness: [
      { stance: "You were out with a roommate for the whole incident. It was a bad evening and you enjoy describing it.", claimIds: ["c_wit_out", "c_wit_owner"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    helper: [
      { stance: "You were out with a roommate for the whole incident. You are embarrassed by how badly the outing went, but it is all true.", claimIds: ["c_help_out", "c_help_two"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    liar: [
      { stance: "You claim you were out all evening. Really you are hiding something embarrassing. It is not the incident. You are vague about where you went.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "You have admitted you were home with your embarrassing hobby. You are mortified and keen to talk about what you heard instead.", claimIds: ["c_liar_secret", "c_liar_heard", "c_liar_steps"], lieId: null, leadClaimId: "c_liar_secret", breakLine: "I'd like to withdraw my previous evening." },
    ],
    culprit: [
      { stance: "You claim you were out for the whole incident. You add too much detail about your outing.", claimIds: ["c_cul_lie1"], lieId: "c_cul_lie1", leadClaimId: null, breakLine: null },
      { stance: "You have admitted you were home, but insist you never went into the room where it happened. You are irritated.", claimIds: ["c_cul_lie2"], lieId: "c_cul_lie2", leadClaimId: "c_cul_lie2", breakLine: "All right. The outing was more of an intention." },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "Never trust an alibi with cardio in it." },
    ],
  },
  proofs: [["k_door", "c_wit_out", "k_secret"], ["k_door", "c_help_out", "k_secret"], ["k_outing", "k_secret"], ["k_what", "c_wit_owner"], ["c_liar_steps"], ["c_cul_confess"]],
  summary: "It was {{culprit}}, at {{t.act}}. {{helper}} and {{witness}} were out together. {{liar}} was home, but busy with something embarrassing.",
  timeline: [
    { time: "{{t.start}}", text: "{{helper}} and {{witness}} go out." },
    { time: "{{t.act}}", text: "{{culprit}} does it. {{liar}} hears humming." },
    { time: "{{t.end}}", text: "The others come home. Four alibis begin." },
  ],
};
