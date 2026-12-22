import { OBJECTS, ROOMS, SLOTS } from "@/lib/constants";
import type { ArchetypeId, Casting, ObjectId, TemplateClue } from "@/lib/types";
import { pick, seededRandom, shuffle } from "./random";

// Each branch points to an actual challenge exhibit. No gates or new evidence IDs.
const branches: Record<ArchetypeId, [string,string]> = {
  alibi:["k_door","Who could have been home? Check the door log, then compare everyone's alibis."],
  guilty_secret:["k_offence","Who claims to run a spotless household? Check the handwriting before believing them."],
  cover_up:["k_photo","Who saw the aftermath? Compare the photo with everyone's movements."],
  anonymous_evidence:["k_members","Who could have made the entry on the shared tablet? Check membership before asking around."],
  false_premise:["k_explained","Would a witness recognise the original? Check for a lookalike before trusting a sighting."],
  chain_reaction:["k_trace_a","Who went in first? Find a name and ask about the order of visits."],
};

export function location(id: ObjectId) {
  const {roomId,name} = OBJECTS[id];
  return ROOMS[roomId].name+" / "+name;
}

export function trail(seed: string, kind: ArchetypeId) {
  const rng = seededRandom(seed+":layout-trail");
  const rooms = shuffle<ObjectId>(rng,[
    pick(rng,["sink","fridge"] as const), "sofa", "laundry_basket",
    pick(rng,["your_bed","your_wardrobe","your_desk"] as const),
  ]);
  // Dialogue refers to "the {{i.place}}". A private bedroom is a follow-up only.
  // Keep the sofa free of the incident when an observer is there throughout.
  const start = rooms.findIndex(id=>!id.startsWith("your_") && !(["false_premise","guilty_secret"].includes(kind) && id==="sofa"));
  [rooms[0],rooms[start]] = [rooms[start],rooms[0]];
  const place = ROOMS[OBJECTS[rooms[0]].roomId].name.toLowerCase();
  return {place,rooms};
}

export function branch(kind: ArchetypeId, clues: TemplateClue[], casting: Casting) {
  const [id,question] = branches[kind];
  const ref = clues.find(c=>c.id===id)!.object;
  const target = typeof ref==="string" ? ref :
    "incident" in ref ? "kitchen_bin" : SLOTS[casting[ref.role]][ref.slot];
  return question+" Look around "+ROOMS[OBJECTS[target].roomId].name+".";
}
