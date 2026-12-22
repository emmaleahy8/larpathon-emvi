import type { IncidentTemplate } from "@/lib/types";

const bonus = {
  bonus: "submitting my own name for the house kindness award",
  bonus_object: "sixteen nomination slips in identical handwriting",
};
const hobby = {
  secret: "recording dramatic readings of washing instructions",
  secret_object: "a recording log for 'Do Not Tumble Dry, Act III'",
};
const bell = "I needed a bell for my radio play. That was the most expensive sound effect in it.";

export const mug: IncidentTemplate = {
  id: "mug",
  title: "The Great Mugging",
  intro: "At {{t.start}} your signed mug was on the kitchen counter. By {{t.end}} only a broken handle remained. Who caused it to disappear?",
  vars: {
    item: "your mug", place: "kitchen",
    slip: "That tiny walrus inside the base was a nice touch.",
    slip_proof: "A maker's photo confirms a tiny walrus hidden inside the base.",
    premise_quote: "{{liar}} broke it. I saw {{liar}} carrying a cracked mug at {{t.act}}.",
    premise_explained: "A cracked mug engraved with {{liar}}'s name. Unlike yours, it has no signature.",
    premise_secret: "I broke my own mug trying to juggle. I've told people I can do five.",
  },
  slipKeyword: "walrus",
  premise: "smashed",
  objects: { scene: "sink", hidden: "kitchen_bin", trace: "fridge" },
  whatOptions: [
    { id: "smashed", label: "Struck it with a spoon" },
    { id: "fell", label: "Knocked it off the counter" },
    { id: "repair", label: "Sent it away for repair" },
    { id: "sold", label: "Sold it" },
  ],
  whyOptions: [
    { id: "radio", label: "Record a sound effect" },
    { id: "accident", label: "An accidental spill" },
    { id: "kindness", label: "Arrange a surprise restoration" },
    { id: "profit", label: "Make some money" },
  ],
  solutions: [
    {
      what: "smashed", why: "radio", archetypes: ["guilty_secret", "alibi", "cover_up", "anonymous_evidence"],
      confession: "I rang your mug with a spoon. On take 43 the handle flew off. I swept up the rest.",
      what_proof: "Steel from a teaspoon is embedded in the impact chip on the signed shards.",
      why_proof: "A sound cue sheet reads 'Radio drama, bell, take 43. Stop recording. Find glue.'",
    },
    {
      what: "fell", why: "accident", archetypes: ["chain_reaction", "alibi"],
      confession: "I pulled the towel to mop up my spill. The mug went over the edge. I swept up what I could.",
      what_proof: "The signed base shattered on the tiles below a dangling tea towel. No tool marks.",
      why_proof: "A damp apology note reads 'I only meant to mop up the spill. So sorry.'",
    },
    {
      what: "repair", why: "kindness", archetypes: ["false_premise"],
      confession: "I sent it to a restorer to fix that old chip. The broken handle was from a different mug.",
      what_proof: "A collection receipt for your signed mug. Both body and handle intact. One old rim chip.",
      why_proof: "The gift invoice says 'Surprise restoration. Please return before their birthday.'",
    },
  ],
  outcomes: {
    private_chat: "You agree with {{culprit}} on a repair budget. The mug gets its own shelf.",
    group_chat: "The house adopts a borrow-first policy. You ask them to change it to ask-first.",
    let_it_go: "You switch to a steel travel cup. Nobody can afford to damage that.",
  },
  approved: {
    guilty_secret: [{ solution: 0, details: {
      ...bonus, ...hobby, dropped: "a single velvet glove with a gold thumb",
      offence: "auctioning the best sofa seat by the hour",
      offence_object: "a seating ledger titled 'Premium Cushions'", motive: bell,
    }}],
    alibi: [{ solution: 1, details: {
      ...bonus, ...hobby, outing: "coming last at a silent disco",
      outing_proof: "two signed attendance records from a silent disco",
      fake_outing: "auditioning for a human statue festival",
      dropped: "a tiny enamel pigeon pin", motive: "I was wiping up lemonade. I never meant to send the mug flying.",
    }}],
    chain_reaction: [{ solution: 1, details: {
      ...bonus, step_a: "spread a tea towel across the counter edge",
      trace_a: "a labelled tea towel hanging over the edge",
      step_b: "put the mug on the loose end of the towel",
      trace_b: "a fresh circular tea stain on the towel edge",
      dropped: "a tiny enamel pigeon pin", motive: "I was trying to mop up a spill. I had no idea it was on the towel.",
    }}],
    cover_up: [{ solution: 0, details: {
      ...bonus, remains: "a handful of ceramic fragments", wrapping: "sheet music",
      belonging: "a brass tuning fork", errand: "counting the teaspoons", motive: bell,
    }}],
    anonymous_evidence: [{ solution: 0, details: {
      ...bonus, ...hobby, record: "Ceramic bell. Last usable take before breakage.",
      mark: "sound cue 43B", app: "a members-only sound archive called Clang", motive: bell,
    }}],
    false_premise: [{ solution: 2, details: {
      ...bonus, ink: "a fountain pen with green ink", note: "Back in time for the big day!",
      watching: "pretending to solve a crossword", motive: "I wanted to surprise you with a repair for your birthday.",
    }}],
  },
};
