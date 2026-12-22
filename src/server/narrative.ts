import { cast } from "@/lib/cast";
import type { ArchetypeId, Casting, RoommateId, Stage } from "@/lib/types";
import { pick, seededRandom } from "./random";

// Independent of the six deduction graphs. Keep these keys stable for reveal history.
export const premises = {
  rabbitHole: "A small violation exposes an absurd hidden operation. Show its scale through one customer's very specific complaint.",
  snowball: "A small mistake prompts two increasingly laborious fixes. Leave traces of both.",
  doubleLife: "An audience knows a second version of the culprit. Show what keeping up the act costs the house.",
  coldWar: "A tiny slight sparks an escalating feud. A countermeasure reveals what started it.",
  crossedWires: "Two people took the same promise differently. The second interpretation explains the absurd outcome.",
  takeover: "One person quietly repurposed a shared space. Show how far the new rules already reach.",
  goodIntentions: "One unsolicited favour has catastrophic consequences. Show the wildly wrong assumption behind it.",
  alliance: "Two incompatible needs mesh perfectly at your expense. One party may be an unwitting beneficiary.",
};

// A family specifies the violation and possible kinds of harm, never a fixed story.
export const stakes = [
  "loss of privacy", "public humiliation", "friends turning against you", "being blamed for someone else's behaviour",
  "loss of access to your own home comforts", "unwanted obligations", "loss of control over your identity", "having to live with an intolerable mess",
];
export const families: [string, number[]][] = [
  ["invasion of privacy", [0,1,6]], ["social sabotage", [1,2,3]],
  ["unauthorised business at home", [0,4,5]], ["weaponised incompetence", [3,5,7]],
  ["food tampering or a communal meal gone wrong", [2,3,7]], ["domestic turf war", [2,4,7]],
  ["impersonation", [1,5,6]], ["hygiene disaster", [3,4,7]],
  ["uninvited guests", [0,4,5]], ["reputation management", [1,2,6]],
  ["damage to the flat", [3,4,7]], ["household politics", [2,3,5]],
  ["monopolising a shared resource", [4,5,7]], ["interfering with a date", [0,1,2]],
  ["extreme cost cutting", [3,4,7]],
];

type Premise = keyof typeof premises;
const favourite: Record<RoommateId, Premise[]> = {
  arjun: ["takeover","goodIntentions","doubleLife","coldWar","rabbitHole"],
  rohan: ["snowball","rabbitHole","alliance","takeover","goodIntentions"],
  kabir: ["coldWar","doubleLife","crossedWires","alliance","rabbitHole"],
  dev: ["crossedWires","snowball","alliance","goodIntentions","doubleLife"],
};

// Vary the inciting event as well as the eventual explanation. A crowd arriving
// at the door should not become the new missing-property deadline.
const openings = [
  "Only you are present. A physical change shows how badly a boundary was crossed.",
  "A message intended for someone else makes a normal household object alarming.",
  "One familiar person treats you very differently without explaining why.",
  "Something ordinary now does the opposite of what you need. Show the consequence.",
  "An outsider behaves as though an outrageous arrangement is perfectly normal.",
];
const motives: Record<RoommateId,string[]> = {
  arjun:["preserve a streak", "hide a lapse", "optimise the whole flat", "prove a ridiculous fitness theory"],
  rohan:["outsource a chore", "avoid getting up", "automate an awkward conversation", "avoid repeating one tiny task"],
  kabir:["control an invitation", "protect a source", "win a social rivalry", "decide which rumour survives"],
  dev:["avoid retracting a promise", "please two rivals", "avoid turning down a favour", "spare someone embarrassment"],
};

// This suffix travels only in the existing post-game incidentId, never on the board.
const plots = Object.keys(premises) as Premise[];
export function readHistory(ids: string[]) {
  return ids.flatMap(id => {
    const match = /^new_[\p{L}\p{N}]{1,40}~([0-9a-e])([0-7])([0-3])([0-7])([0-4])([0-3])$/u.exec(id);
    if (!match) return [];
    const [,f,p,c,h,o,m] = match;
    return [{family:parseInt(f,36), premise:plots[+p], culprit:Object.keys(cast)[+c], harm:+h, opening:+o, motive:+m}];
  });
}

// One shared memory per pair. The pair can occupy any roles in a new round.
const history: [RoommateId,RoommateId,string][] = [
  ["arjun","rohan","The gym bet ended when the shortcut specialist attached a step counter to the tumble dryer."],
  ["arjun","kabir","The gossip columnist still has the gym bro's unedited motivational video, including the bit where his mum tells him to tidy up."],
  ["arjun","dev","The gym bro once asked for a spot. The reluctant yes has since covered eleven unpaid shifts at his boot camp."],
  ["rohan","kabir","He built her an anonymous campus confession box. She kept the original submissions. Neither trusts the other with admin access."],
  ["rohan","dev","He put her down as his permanent substitute on the cleaning rota. She sent a thumbs-up while trying to mute the chat."],
  ["kabir","dev","The gossip queen made her the face of a party uninvitation service. She apologised to every guest and invited them all back."],
];

export function narrative(casting: Casting, kind: ArchetypeId, seed: string, recent: string[] = []) {
  const random = seededRandom(seed+":plot");
  const {culprit,helper} = casting;
  const past = readHistory(recent);
  const relationship = history.find(([a,b]) =>
    (a===culprit && b===helper) || (b===culprit && a===helper))![2];
  const available = favourite[culprit].filter(x => kind!=="false_premise" || !["coldWar","doubleLife","takeover"].includes(x));
  const fresh = available.filter(x=>!past.slice(0,2).some(h=>h.premise===x));
  const premise = pick(random,fresh.length ? fresh : available.filter(x=>x!==past[0]?.premise));
  const family = pick(random,families.map((_,i)=>i).filter(i=>!past.some(h=>h.family===i)));
  const [violation,harms] = families[family];
  const harm = pick(random,harms.filter(i=>!past.slice(0,2).some(h=>h.harm===i)));
  const opening = pick(random,openings.map((_,i)=>i).filter(i=>!past.slice(0,3).some(h=>h.opening===i)));
  const lastMotive = past.find(h=>h.culprit===culprit)?.motive;
  const motive = pick(random,motives[culprit].map((_,i)=>i).filter(i=>i!==lastMotive));
  const tag = family.toString(36)+plots.indexOf(premise)+Object.keys(cast).indexOf(culprit)+harm+opening+motive;
  const role = (id: RoommateId) => {
    const {drive,tell} = cast[id];
    return {drive,tell};
  };
  return {tag, brief:{
    violation, opening:openings[opening], motive:motives[culprit][motive], stakes:stakes[harm], premise, escalation:premises[premise], relationship,
    culprit:role(culprit), helper:role(helper), liar:role(casting.liar), witness:role(casting.witness),
  }};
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
