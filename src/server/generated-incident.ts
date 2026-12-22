import { dressClues } from "@/lib/props";
import { mentionsRoommate } from "@/lib/cast";
import { z } from "zod";
import { bonusSecret } from "@/content/archetypes";
import { branch, location, trail } from "./trail";
import { narrative, readHistory } from "./narrative";
import type { IncidentTemplate, ObjectId, TemplateClue } from "@/lib/types";
import { buildCase, ROOMMATE_IDS, type CaseIdentity, type CaseSpec } from "./engine";
import { plan, rules, solve } from "./mystery-math.mjs";
import { seededRandom } from "./random";
import { validateCase } from "./validate";

// Models overrun limits and slip in "he" or "she". Allow some length and reword, not reject.
const neutral = (v: unknown) => typeof v === "string" ? v.replace(/\b(he|she)\b/giu, "they") : v;
const line = (max: number) => z.preprocess(neutral, z.string().trim().max(Math.ceil(max * 1.6))
  .refine(x => !mentionsRoommate(x) && !/[{}<>\p{Cc}\p{Cf}\p{Zl}\p{Zp}]|\b(he|she)\b|\d{1,2}:\d\d|\b\d{1,2}\s*[ap]m\b/iu.test(x))
  .pipe(z.string().trim().min(1)));
const key = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const four = (limit: number) => z.array(line(limit)).length(4)
  .refine(values => values.every(v => key(v).length > 1) && new Set(values.map(key)).size === 4);

const storySchema = z.strictObject({
  item: line(50), title: line(76), before: line(148), after: line(148),
  actions: four(72), motives: four(72), observations: four(170),
  props: z.array(line(42)).length(4).optional().catch(undefined),
  leads: z.array(line(200)).length(3).refine(xs=>new Set(xs.map(key)).size===3),
  revelation: line(240), confession: line(200), details: z.record(z.string(), line(220)),
  // The endings carry no logic, so a missing one gets a stock line.
  privateChat: line(200).default("You raise it quietly. You get an apology and a biscuit, in that order."),
  groupChat: line(200).default("You post it in the group chat. Everyone is suddenly very busy."),
  ignore: line(200).default("You let it go. You will bring it up again in three years."),
  slip: z.strictObject({ word: line(24), quote: line(160), proof: line(160) }).nullish(),
  decoy: z.strictObject({ sighting: line(160), correction: line(160), explanation: line(160) }).nullish(),
});
type Story = z.infer<typeof storySchema>;

export const incidentSystem = `You write one British student flat mystery. Return only JSON {choice,story}. Use drafts[0] and avoid the listed past items. Copy the draft id to choice. Code owns every fact, time, role and answer index.
Work backwards silently. Decide what absurd secret the culprit's drive would lead to. How did it begin with a believable flatmate offence? Why would someone want the truth immediately? Then build the trail. No planning text. Before returning check that the reveal explains the actual opening, each clue is at its assigned object, and the true motive can be inferred before confession.
Follow narrative.opening and narrative.violation. Show narrative.stakes happening to YOU in after. Ground the real motive in narrative.motive. For false_premise this must be a misguided favour. No missing property before a shift, ticking deadlines, rent, deposit or replacement costs. The item is a physical anchor, not necessarily stolen. No harmless rearrangements.
Use narrative.escalation. The helper's relationship should explain a choice or excuse, not become a recurring anecdote. Respect the draft rule, alibis and role constraints. Give innocents their own motives for secrecy. No new accomplices. Keep it family friendly. No slurs, sexual content or body jokes.
Write three beats: outrageous immediate problem, discovery that overturns the obvious explanation, bigger truth that makes earlier evidence funny. Avoid a generic subscription or service unless the brief asks for one.
story fields:
item: short concrete noun phrase with determiner. title: dry, specific, no spoilers.
before and after: second-person (you, your), observable past-tense sentences one hour apart in place. Code adds times, place and first search location. No theories.
actions and motives: arrays of FOUR distinct, mutually exclusive labels each. Put the true answers at the zero-based action and motive indexes.
observations: FOUR physical discoveries at the four trail locations in order a0,a1,m0,m1. Each fits exactly the corresponding shortlist indexes. Together the first pair establishes what, the second why. Each is independently findable. Players type answers with no lists. Show the twist by clue two. Plant a distinctive concrete word in an observation and repeat it in revelation with a new meaning.
props: FOUR distinct 2-4 word physical exhibit titles in observation order. Name visible things only. Include the named objects in the observations. Choose different shapes, such as a ticket, bottle, key, diary, shirt, phone, parcel or photograph.
leads: THREE short detective questions, one after each of the first three observations. Each must repeat a concrete noun from one of the two linked observations and connect a specific detail just found to something checkable at the NEXT location. Suggest the next room naturally through the physical detail. Do not give directions. No generic directions or spoilers. The next discovery must answer that question. Ask about an unknown, never reveal evidence from the next room early.
revelation: third-person payoff explaining the scheme and its absurd scale. confession: first-person action in culprit's voice. details: object with EXACTLY the keys in slots, obey each brief. Paired proof must match. motive is first-person reason.
privateChat, groupChat, ignore: three different funny second-person outcomes.
Only guilty_secret requires story.slip:{word,quote,proof}. One unusual word in both a first-person slip and its physical proof, absent from title and opening.
Only false_premise requires story.decoy:{sighting,correction,explanation}. sighting completes "I saw them ..." with a lookalike matching falseTheoryIndex. correction proves distinct identities, explanation is a first-person admission. Real act well meant.
Check silently before returning. Every listed story field required except inapplicable slip/decoy (omit those). No other keys. Single-line strings. Every details value is a plain string. No role labels, roommate names, markup or placeholders. No clock times, he, she, pizza or mug in the opening. Avoid names, times and he/she throughout. Copy exact item into before.
actions and motives 3 to 5 words each. before and after 12 words max each. observations 15 words max each. leads 12 words max each. revelation 20 words max. confession and each outcome 18 words max. Keep details below slot maxChars.`;

export function incidentDraft(base: CaseSpec, seed: string, recent: string[] = []) {
  const { archetype, bonus } = base;
  const graph = plan(archetype.id, seed);
  const answers = solve(graph);
  if (answers.length !== 1) throw Error("Non-unique mystery");
  const [who, action, motive] = answers[0];
  const [, x, y, z] = graph.actors;
  const [helper, liar] = archetype.id === "false_premise" ? [y,x] : [x,y];
  // Relabel the four actors together, preserving the graph's role relationships.
  const last = readHistory(recent)[0]?.culprit;
  const ids = [...ROOMMATE_IDS];
  if (ids[who]===last) {
    const swap = (who+1+Math.floor(seededRandom(seed+":swap")()*3))%4;
    [ids[who],ids[swap]] = [ids[swap],ids[who]];
  }
  const casting = {
    culprit: ids[who], helper: ids[helper],
    liar: ids[liar], witness: ids[z],
  };
  const slots = [...archetype.slots, ...(bonus ? bonusSecret.slots : [])];
  const { a0, a1, m0, m1 } = graph.facts;
  const premise = (action + 1) % 4;
  const {tag,brief:narrativeBrief} = narrative(casting,archetype.id,seed,recent);
  const {place,rooms} = trail(seed,archetype.id);
  const brief = {
    circumstances: {
      alibi:"Helper and witness went out together. Liar secretly stayed home. Culprit invents a different outing.",
      anonymous_evidence:"Only culprit and helper have app access. Helper and witness were out. Liar stayed home without access.",
      cover_up:"Culprit acted first. Helper later hid remains in the kitchen bin to avoid a fight. Liar arrived on an errand. Witness was away.",
      false_premise:"Helper on the sofa mistook the liar’s lookalike for the real item. Culprit acted helpfully and left a signed-off but anonymous note. Witness away.",
      chain_reaction:"Helper set up the problem, liar worsened it, culprit triggered it last. Witness was in the hallway.",
      guilty_secret:"Helper and liar did separate unrelated things. Witness was on a call. Culprit leaked a detail only the actor could know.",
    }[archetype.id],
    narrative:narrativeBrief, place, trail:rooms.map(location),
    id: archetype.id, rule: rules[archetype.id].rule, lesson: archetype.lesson,
    action, motive, shortlists: { a0, a1, m0, m1 },
    slots:slots.map(({id,brief,maxChars})=>({id,brief,maxChars})),
    falseTheoryIndex: archetype.id === "false_premise" ? premise : undefined,
  };
  return { base, brief, casting, premise, rooms, tag, slots };
}
type Draft = ReturnType<typeof incidentDraft>;

// A lexical check for planted details. It detects disconnected filler, not meaning.
function echoes(a: string, b: string) {
  const terms = (v: string) => (v.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])
    .filter(w=>!["the","and","for","was","that","this","with","from","your","you","had","its","what","were","who","how","why","where","there"].includes(w))
    .map(w=>w.replace(/s$/,""));
  const vocabulary = new Set(terms(a));
  return terms(b).some(w=>vocabulary.has(w));
}

function compatible(s: Story, draft: Draft) {
  const { slots, brief:{id} } = draft;
  const values = Object.values(s.details);
  const forbidden = new Set(slots.map(slot => key(slot.example)));
  if (values.length !== slots.length || new Set(values.map(key)).size !== values.length) return false;
  if (slots.some(slot => !s.details[slot.id] || s.details[slot.id].length > Math.ceil(slot.maxChars * 1.5) ||
      forbidden.has(key(s.details[slot.id])))) return false;
  if ([s.before,s.after,s.confession,s.details.motive].some(x=>key(x)===key(s.revelation))) return false;
  const opening = [s.title,s.before,s.after].join(" ");
  if (key(s.item).length < 3 || !key(s.before).includes(key(s.item.replace(/^(a|an|the|my|your|some)\s+/i, ""))) || /\b(pizzas?|mugs?)\b/i.test(opening)) return false;
  if (/\b(?:paid shift|before (?:my |your )?shift|deposit|replacement (?:charge|cost))\b/i.test(opening)) return false;
  if (!!s.slip !== (id === "guilty_secret") || !!s.decoy !== (id === "false_premise")) return false;
  if (s.slip) {
    const word = key(s.slip.word);
    if (word.length < 3 || key(opening).includes(word) || !key(s.slip.quote).includes(word) ||
        !key(s.slip.proof).includes(word)) return false;
  }
  return true;
}

function options(labels: string[], prefix: string) {
  return labels.map((label,i) => ({id:prefix+i,label}));
}

export function compileIncident(draft: Draft, raw: unknown, identity: CaseIdentity, recent: string[], reject: (reason:string)=>void = ()=>{}) {
  // A common slip: the four motive labels arrive under "motive".
  const story = raw && typeof raw === "object" ? { ...(raw as Record<string, unknown>) } : raw;
  if (story && typeof story === "object") {
    const fields = story as Record<string, unknown>;
    if (!fields.motives && Array.isArray(fields.motive)) { fields.motives = fields.motive; delete fields.motive; }
  }
  const parsed = storySchema.safeParse(story);
  if (!parsed.success) {
    reject("Check field types, uniqueness, lengths and forbidden text at: "+parsed.error.issues.map(i=>i.path.join(".")).join(", ").slice(0,240));
    return null;
  }
  const {observations,leads,revelation} = parsed.data;
  if (!echoes(revelation,[...observations,parsed.data.item,parsed.data.before,parsed.data.after,...Object.values(parsed.data.details)].join(" "))) {
    reject("Repeat one distinctive word from an observation in revelation so the payoff was foreshadowed.");
    return null;
  }
  const disconnected = leads.findIndex((q,i)=>!echoes(q,observations[i]+" "+observations[i+1]));
  if (disconnected!==-1) {
    reject("Each leads question must reuse a concrete word from either adjacent observation. Fix index "+disconnected+" and check all three.");
    return null;
  }
  if (!compatible(parsed.data,draft)) {
    reject("Check exact item in before, forbidden opening, unique details and slot keys/lengths, distinct payoff and required slip or decoy.");
    return null;
  }
  const s = parsed.data;
  const { base, casting, premise, brief } = draft;
  const { action, motive, place, shortlists } = brief;
  const itemId = "new_" + key(s.item).slice(0,40);
  if (recent.some(id=>id.split("~")[0]===itemId)) return null;
  const id = itemId+"~"+draft.tag;
  const whatOptions = options(s.actions,"a"), whyOptions = options(s.motives,"m");
  const [scene,second,trace,last] = draft.rooms;
  const incident: IncidentTemplate = {
    id, title:s.title, intro:"In the "+place+" at {{t.start}} — "+s.before+" At {{t.end}} — "+s.after+" Look around the "+place+" for a glint.",
    vars:{
      item:s.item, place, slip:s.slip?.quote ?? "", slip_proof:s.slip?.proof ?? "",
      premise_quote:s.decoy ? "{{liar}} did it. I saw them "+s.decoy.sighting : "",
      premise_explained:s.decoy?.correction ?? "", premise_secret:s.decoy?.explanation ?? "",
    },
    slipKeyword:s.slip?.word ?? "", premise:whatOptions[premise].id,
    objects:{scene,hidden:"kitchen_bin",trace},
    whatOptions, whyOptions, approved:{},
    solutions:[{
      archetypes:[brief.id],what:whatOptions[action].id,why:whyOptions[motive].id,
      confession:s.confession, what_proof:s.observations[0],why_proof:s.observations[2],
    }],
    outcomes:{private_chat:s.privateChat,group_chat:s.groupChat,let_it_go:s.ignore},
  };
  const clues = base.archetype.clues.map(clue=>({...clue}));
  const limits: NonNullable<CaseSpec["limits"]> = {};
  // The registered puzzle controls challenge edges. Two independently searchable
  // observations per dimension implement the generated intersections.
  const extras: ObjectId[] = [second,last];
  const rows = [
    [shortlists.a0,"what",whatOptions], [shortlists.a1,"what",whatOptions],
    [shortlists.m0,"why",whyOptions], [shortlists.m1,"why",whyOptions],
  ] as const;
  rows.forEach(([indexes,axis,labels],i)=>{
    const list = (indexes as number[]).map(index=>labels[index]);
    let clue: TemplateClue;
    if (i%2===0) {
      clue = clues.find(c=>c.proves?.includes(axis))!;
    } else {
      clue = {id:"k_extra_"+axis,object:extras[(i-1)/2],title:i===1?"A second trace":"A second hint",
        text:s.observations[i],proves:[axis]};
      clues.push(clue);
    }
    // Attach directions after the observation, leaving the proof prefix intact.
    if (i<3) clue.text += " "+s.leads[i];
    if (i===3) clue.text += " "+branch(brief.id,clues,casting);
    limits[clue.id] = {axis,options:list.map(o=>o.id), observation:s.observations[i]};
  });
  const spec: CaseSpec = {...base,incident,archetype:{...base.archetype,clues,summary:base.archetype.summary+" "+s.revelation},solution:0,
    details:s.details,casting,limits};
  const secret = buildCase(spec,identity,seededRandom(identity.caseId+":layout"));
  if(s.props && new Set(s.props.map(key)).size===4) dressClues(secret.public.clues,s.props);
  return validateCase(secret,spec).length ? null : {secret,spec};
}
