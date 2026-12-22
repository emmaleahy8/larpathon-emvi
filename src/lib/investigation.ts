import { OBJECTS, ROOMS } from "./constants";
import type { Clue } from "./types";

// Public observations only. No scoring tuple, hidden claim text or secret cast.
type Pair = [string, string, string, string];
const paths: Pair[] = [
  ["k_record","k_members","Who had access to the anonymous account?","Cross the active members with the door log. Who was home?"],
  ["k_order","k_trace_a","Which visit came first?","Ask who came next. The first visitor may only have set things in motion."],
  ["k_hidden","k_wrap","Who hid the evidence?","Compare the wrapping with the photo. Did someone arrive after the damage?"],
  ["k_note","k_explained","Did the witness see the original?","Check the two identities. Ask who recognises the writing tool."],
  ["k_dropped","k_offence","Which secret explains the scene?","Separate the unrelated offence from the dropped object. Ask who owns it."],
  ["k_door","k_outing","Whose outing can you verify?","Compare the names with the departure times. Who else claims to have left?"],
];
export const purposes: Record<string,string> = {
  k_secret:"Check this activity against a claim of absence or sleep.",
  k_bonus:"Does the owner claim to have nothing to hide?",
  k_door:"Compare the door record with claims about leaving.",
  k_trace_b:"Who handled things after the first visitor?",
  k_call:"Check whose whereabouts the call confirms.",
  k_photo:"Check who claims to have stayed in their room.",
  k_belonging:"Compare the shape with the mark at the scene.",
  k_alibi:"Who was away when this happened?",
  k_why:"What would someone gain from this?",
  k_extra_why:"Does this explain the earlier motive clue?",
  k_extra_what:"What does this change about your first impression?",
  k_what:"What changed here, and who would recognise the trace?",
  k_mark:"Which object could leave a mark like this?",
};

export function investigation(clues: Clue[]) {
  const has = (id:string)=>clues.some(c=>c.id===id);
  const scene = has("k_mark") ? "k_mark" : "k_what";
  const route = paths.find(([a,b])=>has(a)&&has(b));
  if (!route || !has(scene) || !has("k_why")) return [];
  const pairs: Pair[] = [
    [scene,has("k_extra_what")?"k_extra_what":"k_why","What happened here?","Read the two traces together. What action accounts for both?"],
    route,
  ];
  if (has("k_extra_why")) pairs.push(["k_why","k_extra_why","Why go to all this trouble?","Look for the benefit both clues point to. Who would want it?"]);
  // Additional corroboration lets early finds open independent lines of inquiry.
  for (const [id,other] of [["k_secret","k_door"],["k_trace_b","k_trace_a"],["k_call","k_order"],
    ["k_photo","k_hidden"],["k_belonging","k_mark"],["k_alibi",scene],["k_door","k_members"],["k_secret","k_offence"],["k_dropped",scene]]) {
    if (has(id)&&has(other)) pairs.push([id,other,purposes[id]??route[2],purposes[id]??route[3]]);
  }
  return pairs;
}

export function where(c:Clue) {
  const object=OBJECTS[c.objectId];
  return ROOMS[object.roomId].name+" · "+(c.prop?.name??object.name);
}

export function connection(clues:Clue[],ids:string[]) {
  if(ids.length!==2) return;
  return investigation(clues).find(([a,b])=>ids.includes(a)&&ids.includes(b));
}

export function progress(clues:Clue[],links:string[],broken:string[]) {
  const pairs=investigation(clues);
  const done=([a,b]:Pair)=>links.includes(a+"+"+b);
  return [
    !!pairs[0] && done(pairs[0]),
    !!pairs[1] && done(pairs[1]),
    !!pairs[1] && pairs.slice(0,clues.some(c=>c.id==="k_extra_why")?3:2).every(done)
      && broken.some(id=>id!=="c_bonus_lie"),
  ];
}
