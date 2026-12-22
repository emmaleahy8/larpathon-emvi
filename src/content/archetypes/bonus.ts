import type { BonusSecret } from "@/lib/types";

/** Works with every archetype. Has nothing to do with the case, which is the joke. */
export const bonusSecret: BonusSecret = {
  slots: [
    { id: "bonus", brief: "The witness's petty long-running secret, unrelated to the incident. Finishes 'I've been...', starts with an -ing verb.", example: "charging everyone an extra 17p on every shared shop for eight months", maxChars: 100 },
    { id: "bonus_object", brief: "Physical proof of that same secret. Noun phrase with 'a' or 'an'.", example: "a jar of coins labelled 'Rounding'", maxChars: 80 },
  ],
  clue: { id: "k_bonus", object: { role: "witness", slot: "a" }, title: "Something odd", text: "You find {{d.bonus_object}}. It raises questions." },
  claims: [
    { id: "c_bonus_lie", role: "witness", quote: "Me? I have no secrets. I'm the only honest person in this house.", brokenBy: [["k_bonus"]] },
    { id: "c_bonus_secret", role: "witness", quote: "Yes. I've been {{d.bonus}}. This changes nothing.", brokenBy: null, isSecret: true },
  ],
  extraStance: "You also have a petty secret of your own, unrelated to the case, and you claim to be completely honest.",
  stage: { stance: "Your own petty secret is out. You are unrepentant and still happy to talk about the others.", claimIds: ["c_bonus_secret"], lieId: null, leadClaimId: "c_bonus_secret", breakLine: "I see. We're searching everyone now, are we." },
};
