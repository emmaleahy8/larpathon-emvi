import { mentionsRoommate } from "@/lib/cast";
import type { CreateCaseRequest, SecretCase } from "@/lib/types";
import { approvedSpec, checkedCase, dailySpec, freeDrafts, type CaseSpec } from "./engine";
import { compileIncident, incidentDraft, incidentSystem } from "./generated-incident";
import { seededRandom } from "./random";

// Xavi owns Call A. E6 supplies one server-only transport. Never send the prompt to a client.
export type CaseWriter = (input: { system: string; prompt: string }) => Promise<unknown>;
export type WriterResult = {
  secret: SecretCase;
  detailsSource: "approved" | "generated";
};

const normal = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown, max: number, words = max) {
  if (typeof value !== "string" || !value.trim() || value.length > max ||
      value.trim().split(/\s+/).length > words ||
      /[{}<>\p{Cc}\p{Zl}\p{Zp}]/iu.test(value) || mentionsRoommate(value)) return "";
  return value.trim();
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

// Locked cases accept cosmetic changes only. No generated facts or alternate solutions.
async function locked(spec: CaseSpec, secret: SecretCase, writer: CaseWriter): Promise<WriterResult> {
  const board = secret.public;
  const system = "Return JSON {title,intro,objectNotes,roomNotes}. Give this dorm case a dry comic title (6 words max) and retell only the given intro (45 words max). Preserve both times and the exact item. No names, theories or new evidence. Write ordinary notes of up to 18 words per supplied object and room, keyed by ID.";
  const prompt = JSON.stringify({title:board.title,intro:board.intro,
    objectIds:Object.keys(board.objectNotes),roomIds:Object.keys(board.roomNotes)});
  try {
    decorate(secret,spec,record(await writer({system,prompt})));
  } catch {
    // Keep the seeded version on transport failure.
  }
  return {secret,detailsSource:"approved"};
}

export async function writeFreeCase(request: CreateCaseRequest, seed: string, writer: CaseWriter): Promise<WriterResult> {
  const random = seededRandom(seed);
  const identity = {caseId:seed,mode:"free",dateKey:null} as const;
  if (request.force) {
    const spec = approvedSpec(request.force.archetypeId,request.force.incidentId,random);
    return locked(spec,checkedCase(spec,identity,random),writer);
  }
  const backups = freeDrafts(request.recent,random);
  const drafts = backups.map(base => incidentDraft(base,seed+":"+base.archetype.id));
  const recent = request.recent.map(r=>r.incidentId);
  const avoid = recent.filter(id=>/^new_[a-z0-9]{1,40}$/.test(id)).map(id=>id.slice(4));
  const prompt = JSON.stringify({drafts:drafts.map(d=>d.brief),avoid});
  let data;
  try {
    data = record(await writer({system:incidentSystem,prompt}));
  } catch {
    data = {};
  }
  const selected = drafts.find(d=>d.brief.id===data.choice);
  if (selected) {
    const result = compileIncident(selected,data.story,identity,recent);
    if (result) return {secret:result.secret,detailsSource:"generated"};
  }
  // Never combine the failed story with an approved case.
  return {secret:checkedCase(selected?.base ?? backups[0],identity,random),detailsSource:"approved"};
}

export function writeDailyCase(dateKey: string, writer: CaseWriter) {
  const random = seededRandom("daily:"+dateKey);
  const spec = dailySpec(dateKey,random);
  return locked(spec,checkedCase(spec,{caseId:"daily-"+dateKey,mode:"daily",dateKey},random),writer);
}
