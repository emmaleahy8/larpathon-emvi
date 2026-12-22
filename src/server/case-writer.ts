import { mentionsRoommate } from "@/lib/cast";
import type { CreateCaseRequest, SecretCase } from "@/lib/types";
import { approvedSpec, checkedCase, dailySpec, freeDrafts, type CaseSpec } from "./engine";
import { compileIncident, incidentDraft, incidentSystem } from "./generated-incident";
import { seededRandom } from "./random";

// Xavi owns Call A. E6 supplies one server-only transport. Never send the prompt to a client.
export type CaseWriter = (input: { system: string; prompt: string; repairMs?: number }) => Promise<unknown>;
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
  // Commit to one seeded graph before calling the writer. No competing briefs or
  // chance for the model to favour whichever pattern is easiest to describe.
  const base = freeDrafts(request.recent,random)[0];
  const recent = request.recent.map(r=>r.incidentId);
  const draft = incidentDraft(base,seed+":"+base.archetype.id,recent);
  const avoid = recent.map(id=>id.split("~")[0]).filter(id=>/^new_[a-z0-9]{1,40}$/.test(id)).map(id=>id.slice(4));
  const input = {drafts:[draft.brief],avoid};
  const started = Date.now();
  try {
    let prompt = JSON.stringify(input);
    let repairMs: number | undefined;
    for (let attempt=0;attempt<2;attempt++) {
      const data = record(await writer({system:incidentSystem,prompt,repairMs}));
      if (data.choice!==draft.brief.id || !data.story) break;
      let issue = "";
      // Some writers put the pattern-specific block beside story. Move only
      // that expected block, never merge arbitrary model fields into a case.
      const block = draft.brief.id==="false_premise" ? "decoy" : draft.brief.id==="guilty_secret" ? "slip" : undefined;
      const story = {...record(data.story)};
      if (block && !story[block] && data[block]) story[block] = data[block];
      const result = compileIncident(draft,story,identity,recent,reason=>{issue=reason;});
      if (result) return {secret:result.secret,detailsSource:"generated"};
      // Only retry fixable writer errors. Transport exhaustion, repeats and
      // graph validation failures go directly to the matching approved case.
      if (attempt || !issue) break;
      repairMs = Math.min(12_000,25_000-(Date.now()-started));
      if (repairMs<5_000) break;
      prompt = JSON.stringify({...input,repair:"Return corrected full JSON. Keep the story. "+issue,previous:story});
      if (prompt.length>18_000) break;
    }
  } catch {
    // The transport already tries both providers. Never mix partial stories.
  }
  return {secret:checkedCase(base,identity,random),detailsSource:"approved"};
}

export function writeDailyCase(dateKey: string, writer: CaseWriter) {
  const random = seededRandom("daily:"+dateKey);
  const spec = dailySpec(dateKey,random);
  return locked(spec,checkedCase(spec,{caseId:"daily-"+dateKey,mode:"daily",dateKey},random),writer);
}
