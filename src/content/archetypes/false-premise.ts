import type { ArchetypeTemplate } from "@/lib/types";

/** The obvious explanation is wrong. */
export const falsePremise: ArchetypeTemplate = {
  id: "false_premise",
  name: "The False Premise",
  lesson: "Check that the crime happened before you look for the criminal.",
  times: { start: 0, act: 25, end: 60 },
  slots: [
    { id: "ink", brief: "The culprit's unmistakable, ridiculous writing equipment. Noun phrase with 'a' or 'an'.", example: "a glitter pen shaped like a flamingo", maxChars: 60 },
    { id: "note", brief: "A short, cheerful, unsigned note implying the matter was handled. No details of what was done.", example: "All sorted. You're welcome.", maxChars: 70 },
    { id: "watching", brief: "What the helper was doing on the sofa while spying on the liar. Finishes 'pretending to be...', starts with an -ing verb.", example: "reading a magazine upside down", maxChars: 70 },
    { id: "motive", brief: "The culprit explains why, in the first person. One or two sentences that match the given motive.", example: "I honestly thought it was mine. I feel terrible. Mostly.", maxChars: 140 },
  ],
  clues: [
    { id: "k_what", object: { incident: "scene" }, title: "The scene", text: "{{s.what_proof}}", proves: ["what"] },
    { id: "k_why", object: { incident: "trace" }, title: "Another detail", text: "{{s.why_proof}}", proves: ["why"] },
    { id: "k_explained", object: { role: "liar", slot: "a" }, title: "An innocent explanation", text: "{{i.premise_explained}}", rulesOut: ["liar"] },
    { id: "k_note", object: { incident: "hidden" }, title: "Unsigned note", text: "A note timed {{t.act}}, written with {{d.ink}}: '{{d.note}}' It's about {{i.item}}. No signature." },
    { id: "k_alibi", object: { role: "witness", slot: "b" }, title: "Cinema ticket", text: "{{witness}}'s cinema ticket. In at {{t.start}}, out at {{t.end}}. One seat. Large popcorn.", rulesOut: ["witness"] },
  ],
  claims: [
    { id: "c_help_wrong", role: "helper", quote: "{{i.premise_quote}}", brokenBy: [["k_explained"], ["c_liar_secret"]], mistaken: true },
    { id: "c_help_last", role: "helper", quote: "Then I got it wrong. The last person I saw with {{i.item}} was {{culprit}}, at about {{t.act}}.", brokenBy: null },
    { id: "c_liar_lie", role: "liar", quote: "I have nothing to explain. Whatever anyone says they saw, they didn't.", brokenBy: [["k_explained"]] },
    { id: "c_liar_secret", role: "liar", quote: "{{i.premise_secret}}", brokenBy: null, isSecret: true },
    { id: "c_liar_help", role: "liar", quote: "{{helper}} was on the sofa the whole time, pretending to be {{d.watching}} and staring at me.", brokenBy: null, rulesOut: ["helper"] },
    { id: "c_liar_saw", role: "liar", quote: "While I was busy, {{culprit}} walked past, muttering about having to sort out {{i.item}}.", brokenBy: null },
    { id: "c_wit_ink", role: "witness", quote: "{{culprit}} is the only person I know who owns {{d.ink}}.", brokenBy: null },
    { id: "c_wit_alibi", role: "witness", quote: "I was at the cinema from {{t.start}} until {{t.end}}. Alone. By choice.", brokenBy: null },
    { id: "c_cul_lie", role: "culprit", quote: "I had nothing to do with {{i.item}} today. Isn't it obvious who did it?", brokenBy: [["k_note", "c_wit_ink"], ["c_help_last"], ["c_liar_saw"]] },
    { id: "c_cul_confess", role: "culprit", quote: "{{s.confession}}", brokenBy: null, rulesOut: ["helper", "liar", "witness"], proves: ["what"] },
    { id: "c_cul_why", role: "culprit", quote: "{{d.motive}}", brokenBy: null, proves: ["why"] },
  ],
  stages: {
    helper: [
      { stance: "You are completely sure you know who did it, because of what you saw. You honestly believe it. You are not lying.", claimIds: ["c_help_wrong"], lieId: "c_help_wrong", leadClaimId: null, breakLine: null },
      { stance: "You have realised that what you saw meant something else. You are embarrassed and trying to remember properly.", claimIds: ["c_help_last"], lieId: null, leadClaimId: "c_help_last", breakLine: "Oh. Oh no. I've been telling everybody." },
    ],
    liar: [
      { stance: "You are being blamed for something you didn't do. You refuse to explain what you were really doing because it is embarrassing.", claimIds: ["c_liar_lie"], lieId: "c_liar_lie", leadClaimId: null, breakLine: null },
      { stance: "Your embarrassing but innocent explanation is out. You are relieved, and annoyed about being watched.", claimIds: ["c_liar_secret", "c_liar_help", "c_liar_saw"], lieId: null, leadClaimId: "c_liar_secret", breakLine: "Fine. But this stays between us and the bin." },
    ],
    witness: [
      { stance: "You were out for the whole incident. You have nothing to hide and you notice everybody's belongings.", claimIds: ["c_wit_ink", "c_wit_alibi"], lieId: null, leadClaimId: null, breakLine: null },
    ],
    culprit: [
      { stance: "You deny having anything to do with it and are happy to let everyone believe the obvious explanation. You know the obvious explanation is wrong, but you don't say so.", claimIds: ["c_cul_lie"], lieId: "c_cul_lie", leadClaimId: null, breakLine: null },
      { stance: "You have confessed. You are dramatic, ashamed and willing to explain why if asked.", claimIds: ["c_cul_confess", "c_cul_why"], lieId: null, leadClaimId: "c_cul_confess", breakLine: "I was trying to be helpful. That's the worst part." },
    ],
  },
  proofs: [["k_note", "c_wit_ink"], ["c_help_last"], ["c_liar_saw", "k_note"], ["c_cul_confess"]],
  summary: "Nothing was what it looked like. {{culprit}} was behind it, at {{t.act}}. {{helper}} blamed {{liar}}, who only had something embarrassing to hide.",
  timeline: [
    { time: "{{t.start}}", text: "{{witness}} is at the cinema. Everything is still fine." },
    { time: "{{t.act}}", text: "{{culprit}} does something well meant." },
    { time: "{{t.act}}", text: "{{helper}} sees {{liar}} and jumps to a conclusion." },
    { time: "{{t.end}}", text: "You find out. The obvious explanation is wrong." },
  ],
};
