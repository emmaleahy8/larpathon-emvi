import { bonusSecret } from "@/content/archetypes";
import { ROOMMATES } from "@/lib/constants";
import type { CreateCaseRequest, SecretCase } from "@/lib/types";
import {
  approvedSpec, buildCase, checkedCase, dailySpec, freeDrafts, ROLES, ROOMMATE_IDS,
  type CaseIdentity, type CaseSpec,
} from "./engine";
import { plan, rules, solve } from "./mystery-math.mjs";
import { seededRandom, type Random } from "./random";
import { validateCase } from "./validate";

// Xavi owns Call A. E6 supplies one server-only transport. Never send the prompt to a client.
export type CaseWriter = (input: { system: string; prompt: string }) => Promise<unknown>;
export type WriterResult = {
  secret: SecretCase;
  detailsSource: "approved" | "generated";
};

const system = [
  "You write short, dry British comedy for Bad Roommates. Pick one draft and return JSON only.",
  "Code owns the facts. Do not change the incident, timing, solution or evidence logic.",
  "Invent fresh details that fit the slot grammar, limits, personality and confession. Paired props and their descriptions must match.",
  "Never reuse examples or avoided details. No roommate names, he/she, times in details, markup or newlines.",
  "Keep it family friendly. No cruelty, crime, sexual material, health, religion, ethnicity or body jokes.",
  "Title, intro and notes must not hint at the answer or invent clues. Preserve all intro times and the item.",
  "Return {choice,details,title,intro,objectNotes,roomNotes}. Use the draft ID and objects keyed by the supplied IDs.",
  "All values inside details, objectNotes and roomNotes are strings. When locked, return empty details.",
  "Use the private alternative lists only to avoid writing an ambiguous detail. Never print these lists.",
  "Title: 6 words. Intro: at most 45 words. Notes: at most 18 words each. Keep everything on one line per field.",
].join("\n");

const slots = (s: CaseSpec) => [...s.archetype.slots, ...(s.bonus ? bonusSecret.slots : [])];
const normal = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const avoid = (s: CaseSpec) => [...new Set([
  ...slots(s).map(slot => slot.example),
  ...(s.incident.approved[s.archetype.id] ?? []).flatMap(row => Object.values(row.details)),
])];

// Draw only graphs whose unique tuple maps to an authored, playable incident outcome.
// The numeric actor indexes address the four roommates. Action/motive indexes address
// the incident's canonical options, never the shuffled public grid.
type Draft = CaseSpec & { alternatives?: { actions: string[][]; motives: string[][] } };

export function mathematicalDraft(base: CaseSpec, seed: string): Draft {
  const { archetype, incident } = base;
  const allowed = incident.approved[archetype.id]!;
  for (let attempt = 0; attempt < 256; attempt++) {
    const graph = plan(archetype.id, seed + ":" + attempt);
    const answers = solve(graph);
    if (answers.length !== 1) continue;
    const [who, what, why] = answers[0];
    const matches = allowed.filter(row => {
      const s = incident.solutions[row.solution];
      return s.what === incident.whatOptions[what].id && s.why === incident.whyOptions[why].id;
    });
    if (!matches.length) continue;
    const selected = matches.find(row => row.details === base.details) ?? matches[0];
    // x and y are respectively first and second in a chain, or the other
    // eligible members in the anonymous intersection. The decoy in identity
    // is the liar rather than the helper.
    const [, x, y, z] = graph.actors;
    const [helper, liar] = archetype.id === "false_premise" ? [y,x] : [x,y];
    const casting = {
      culprit: ROOMMATE_IDS[who], helper: ROOMMATE_IDS[helper],
      liar: ROOMMATE_IDS[liar], witness: ROOMMATE_IDS[z],
    };
    const { a0, a1, m0, m1 } = graph.facts;
    const alternatives = {
      actions: [a0, a1].map(set => set.map((i: number) => incident.whatOptions[i].label)),
      motives: [m0, m1].map(set => set.map((i: number) => incident.whyOptions[i].label)),
    };
    return { ...base, casting, solution: selected.solution, details: selected.details, alternatives };
  }
  return base;
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown, max: number, words = max) {
  if (typeof value !== "string" || !value.trim() || value.length > max ||
      value.trim().split(/\s+/).length > words ||
      /[{}<>\p{Cc}\p{Zl}\p{Zp}]|\b(arjun|rohan|kabir|dev)\b/iu.test(value)) return "";
  return value.trim();
}

function parseDetails(spec: CaseSpec, input: unknown) {
  const data = record(input);
  const seen = new Set(avoid(spec).map(normal));
  const details: Record<string,string> = {};
  for (const slot of slots(spec)) {
    const value = text(data[slot.id],slot.maxChars);
    if (!value || /\b(he|she)\b|\d{1,2}[:.]\d\d|\b\d{1,2}\s*[ap]m\b/i.test(value) || seen.has(normal(value))) return null;
    seen.add(normal(value));
    details[slot.id] = value;
  }
  return details;
}

function decorate(secret: SecretCase, spec: CaseSpec, data: Record<string,unknown>) {
  const board = secret.public;
  const safe = (v: unknown, max: number, words: number) => {
    const s = text(v,max,words);
    return normal(s).includes(normal(spec.incident.slipKeyword)) ? "" : s;
  };
  board.title = safe(data.title,50,6) || board.title;
  const intro = safe(data.intro,350,45);
  const times = (v: string) => (v.match(/\b\d{1,2}:\d\d\b/g) ?? []).sort().join(",");
  const item = spec.incident.vars.item.replace(/^your /i,"");
  if (intro && times(intro) === times(board.intro) && normal(intro).includes(normal(item))) board.intro = intro;
  for (const key of ["roomNotes","objectNotes"] as const) {
    const notes: Record<string,string> = board[key];
    for (const id of Object.keys(notes)) notes[id] = safe(record(data[key])[id],160,18) || notes[id];
  }
}

function describe(spec: Draft, secret: SecretCase, locked: boolean) {
  const { archetype, incident, casting } = spec;
  const row = incident.solutions[spec.solution];
  return {
    alternatives: spec.alternatives,
    id: archetype.id, rule: rules[archetype.id].rule, lesson: archetype.lesson,
    title: secret.public.title, intro: secret.public.intro,
    what: incident.whatOptions.find(x=>x.id===row.what)!.label,
    why: incident.whyOptions.find(x=>x.id===row.why)!.label,
    confession: row.confession, trace: row.what_proof, motiveProof: row.why_proof,
    personas: Object.fromEntries(ROLES.map(role=>[role,ROOMMATES[casting[role]].persona])),
    slots: locked ? [] : slots(spec), avoid: avoid(spec),
    objectIds: Object.keys(secret.public.objectNotes), roomIds: Object.keys(secret.public.roomNotes),
  };
}

async function write(drafts: Draft[], identity: CaseIdentity, random: Random, writer: CaseWriter, locked: boolean): Promise<WriterResult> {
  // Replay the same layout draws for every draft and fallback.
  const state: number[] = [];
  function layout() {
    let i=0;
    return () => state[i++] ??= random();
  }
  const cases = drafts.map(spec=>checkedCase(spec,identity,layout()));
  const fallback: WriterResult = { secret: cases[0], detailsSource: "approved" };
  let data: Record<string, unknown>;
  try {
    const prompt = JSON.stringify({locked, drafts:drafts.map((s,i)=>describe(s,cases[i],locked))});
    data = record(await writer({system,prompt}));
  } catch {
    return fallback;
  }
  const index = locked ? 0 : drafts.findIndex(s=>s.archetype.id===data.choice);
  if (index < 0) return fallback;
  const spec = drafts[index];
  let secret = cases[index];
  const details = locked ? null : parseDetails(spec,data.details);
  if (details) {
    const candidate = {...spec,details};
    const built = buildCase(candidate,identity,layout());
    if (!validateCase(built,candidate).length) secret=built;
  }
  decorate(secret,spec,data);
  return {secret,detailsSource:secret===cases[index]?"approved":"generated"};
}

export function writeFreeCase(request: CreateCaseRequest, seed: string, writer: CaseWriter) {
  const random = seededRandom(seed);
  const drafts = request.force
    ? [approvedSpec(request.force.archetypeId,request.force.incidentId,random)]
    : freeDrafts(request.recent,random).map(s=>mathematicalDraft(s,seed+":"+s.archetype.id));
  return write(drafts,{caseId:seed,mode:"free",dateKey:null},random,writer,!!request.force);
}

export function writeDailyCase(dateKey: string, writer: CaseWriter) {
  const random = seededRandom("daily:"+dateKey);
  return write([dailySpec(dateKey,random)],{caseId:"daily-"+dateKey,mode:"daily",dateKey},random,writer,true);
}
