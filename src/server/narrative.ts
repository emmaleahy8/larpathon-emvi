import { cast } from "@/lib/cast";
import type { ArchetypeId, Casting, RoommateId, Stage } from "@/lib/types";
import { pick, seededRandom } from "./random";

// Each premise is a way a small trespass can grow, independent of the proof graph.
export const premises = {
  enterprise: "A favour has become an unofficial service. Reveal the scale through a ridiculous customer request.",
  conspiracy: "A whole network of unwitting beneficiaries follows a rule the player never agreed to. One person set it up.",
  obsession: "A private ritual has swallowed a shared resource. Reveal the bizarre metric used to declare success.",
  shortcut: "Avoiding one minute of work has grown into a wildly expensive workaround. Account for the wasted effort.",
  revenge: "A tiny slight has earned a wildly disproportionate, carefully documented response.",
  doubleLife: "A secret audience thinks the culprit leads a life paid for with the player's belongings.",
  status: "An attempt to impress one person has grown into a public performance at the player's expense.",
  experiment: "The player has unknowingly been enrolled in a ludicrous experiment. Reveal the result nobody asked for.",
  bureaucracy: "An invented household rule has acquired enforcement, exceptions and a queue of people using it.",
  lie: "One little fib required a second, then physical infrastructure. Show the moment backing down became cheaper.",
};

type Premise = keyof typeof premises;
const favourite: Record<RoommateId, Premise[]> = {
  arjun: ["obsession","experiment","status","bureaucracy","doubleLife"],
  rohan: ["shortcut","enterprise","conspiracy","bureaucracy","lie"],
  kabir: ["revenge","status","doubleLife","conspiracy","enterprise"],
  dev: ["lie","conspiracy","shortcut","enterprise","status"],
};

// One shared memory per pair. The pair can occupy any roles in a new round.
const history: [RoommateId,RoommateId,string][] = [
  ["arjun","rohan","The gym bet ended when the shortcut specialist attached a step counter to the tumble dryer."],
  ["arjun","kabir","The gossip columnist still has the gym bro's unedited motivational video, including the bit where his mum tells him to tidy up."],
  ["arjun","dev","The gym bro once asked for a spot. The reluctant yes has since covered eleven unpaid shifts at his boot camp."],
  ["rohan","kabir","He built her an anonymous campus confession box. She kept the original submissions. Neither trusts the other with admin access."],
  ["rohan","dev","He put her down as his permanent substitute on the cleaning rota. She sent a thumbs-up while trying to mute the chat."],
  ["kabir","dev","The gossip queen made her the face of a party uninvitation service. She apologised to every guest and invited them all back."],
];

export const stakes = [
  "Your landlord has given you until tonight to put this right or pay for it.",
  "You need it for a paid shift that starts in an hour.",
  "You saved for weeks to buy it. You cannot afford a replacement.",
  "You borrowed it from a friend who is already on the way to collect it.",
  "The entire replacement charge has landed on your share of the rent.",
  "You have just been blamed in the building chat. Your neighbours want an apology.",
  "You paid for a week's supply. It has lasted one afternoon.",
  "You have to hand it back tomorrow to get your deposit back.",
];

export function narrative(casting: Casting, kind: ArchetypeId, seed: string) {
  const random = seededRandom(seed+":plot");
  const {culprit,helper} = casting;
  const relationship = history.find(([a,b]) =>
    (a===culprit && b===helper) || (b===culprit && a===helper))![2];
  const available = favourite[culprit].filter(x => kind!=="false_premise" || !["revenge","doubleLife"].includes(x));
  const premise = pick(random,available);
  const role = (id: RoommateId) => {
    const {gender,persona,drive,tell} = cast[id];
    return {gender,persona,drive,tell};
  };
  return {
    stakes: pick(random,stakes),
    premise, escalation:premises[premise], relationship,
    culprit:role(culprit), helper:role(helper), liar:role(casting.liar), witness:role(casting.witness),
  };
}

// Order only unlocked facts. A lie, a slip or the final confession never moves stages.
const leads: Record<RoommateId,string[]> = {
  arjun:["c_help_out","c_liar_did","c_help_did","c_liar_home","c_liar_with","c_help_phone"],
  rohan:["c_help_secret","c_liar_secret","c_liar_errand","c_help_members","c_liar_did","c_help_did"],
  kabir:["c_help_saw","c_liar_heard","c_liar_saw","c_help_next","c_liar_next","c_help_mark","c_help_after"],
  dev:["c_help_phone","c_liar_help","c_liar_with","c_help_after","c_liar_home","c_help_did","c_liar_secret"],
};

export function personalise(stage: Stage, id: RoommateId): Stage {
  if (!stage.leadClaimId) return stage;
  const leadClaimId = stage.lieId ?? leads[id].find(key=>stage.claimIds.includes(key)) ?? stage.leadClaimId;
  return {...stage,leadClaimId,breakLine:cast[id].caught};
}
