import { mentionsRoommate } from "@/lib/cast";
import { z } from "zod";
import { bonusSecret } from "@/content/archetypes";
import { narrative } from "./narrative";
import type { IncidentTemplate, ObjectId, TemplateClue } from "@/lib/types";
import { buildCase, ROOMMATE_IDS, type CaseIdentity, type CaseSpec } from "./engine";
import { plan, rules, solve } from "./mystery-math.mjs";
import { seededRandom } from "./random";
import { validateCase } from "./validate";

const line = (max: number) => z.string().max(max)
  .refine(x => !mentionsRoommate(x) && !/[{}<>\p{Cc}\p{Cf}\p{Zl}\p{Zp}]|\b(he|she)\b|\d{1,2}:\d\d|\b\d{1,2}\s*[ap]m\b/iu.test(x))
  .pipe(z.string().trim().min(1));
const key = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const four = (limit: number) => z.array(line(limit)).length(4)
  .refine(values => values.every(v => key(v).length > 1) && new Set(values.map(key)).size === 4);

const storySchema = z.strictObject({
  item: line(40), title: line(50), before: line(90), after: line(90),
  actions: four(42), motives: four(42), observations: four(110),
  revelation: line(150), confession: line(130), details: z.record(z.string(), line(160)),
  privateChat: line(130), groupChat: line(130), ignore: line(130),
  slip: z.strictObject({ word: line(24), quote: line(110), proof: line(110) }).optional(),
  decoy: z.strictObject({ sighting: line(100), correction: line(110), explanation: line(110) }).optional(),
});
type Story = z.infer<typeof storySchema>;

export const incidentSystem = [
  "Write ONE completely new, funny, family-friendly shared dorm mystery. Return only JSON {choice,story}. Set choice to the exact id of one draft.",
  "Invent a different everyday incident each game. Do not use pizza, mugs, prior items, example slot values or named characters. Keep it British, specific and plausible.",
  "Never include clock times, markup, placeholders, pronouns he/she or any roommate name. Sharp social satire is welcome. Avoid slurs, sexual material and attacks on bodies or protected traits.",
  "Start with a realistic violation of the player’s trust. Use the assigned stakes verbatim as context. Code appends them. Choose an item that makes those stakes credible. A harmless rearrangement or a mess without consequences fails.",
  "The culprit’s drive must cause the central act. The helper shares a past incident with them. Let that relationship explain a decision, excuse or cover story without inventing participation or contradicting the alibis. Do not retell the same past incident.",
  "Build to the supplied escalation. A credible personal loss should uncover an outrageous scheme. Give one specific prop, document or line of evidence a funny implication that clicks into place later. Let the liar hide a separate embarrassing secret consistent with their own drive.",
  "revelation (150) is the final discovery. Explain the absurd scale, who benefited and how the shared history played into it. Add a fresh concrete detail the confession leaves out. Put the cause in details.motive and write the confession in the culprit’s voice. No names or role labels.",
  "story is an object. Adapt the grievance to the place and personal cost. Prioritise the cost if they conflict. Follow narrative.stakes, narrative.escalation and the role profiles. Use these required fields, all single-line strings except the arrays and objects below. Limits are characters.",
  "item (40) is a concrete noun phrase with determiner, including its possessive. title (50) is funny but gives nothing away.",
  "before and after (90 each) are observable full sentences, past tense, no theories. Include the exact item in at least one. Code supplies place and times.",
  "actions and motives are each arrays of FOUR distinct, mutually exclusive short labels (42 each), numbered 0..3. Place the actual action and motive at the supplied answer indexes.",
  "observations is an array of FOUR short, independent physical clues (110 each), in order a0,a1,m0,m1. Each supports precisely the action (a) or motive (m) alternatives at the listed indexes, without naming the answer. The second and fourth are notes or photos. The third is a note on the fridge. Players type their answers. Make the observations sufficient to deduce the truth without seeing any lists.",
  "confession (130) is first person, admitting the actual action. details is a string dictionary keyed by every requested slot, obeying each brief. Make paired proofs match. The motive slot explains the true motive in first person.",
  "privateChat, groupChat, ignore (130 each) give practical, comic second-person outcomes for handling this problem.",
  "Only for guilty_secret add slip:{word,quote,proof}. A rare hidden word (24) must appear in both an accidental first-person disclosure and its physical proof (110 each), nowhere in the opening.",
  "Only for false_premise add decoy:{sighting,correction,explanation}. A witness saw the innocent person with a lookalike. sighting (100) completes 'I saw them ...'. correction (110) is physical proof and explanation (110) a first-person admission. The real act is well meant. Make the falseTheoryIndex action match the sighting.",
  "No other fields. Do not invent logic, answer IDs, evidence links or times.",
].join("\n");

export function incidentDraft(base: CaseSpec, seed: string) {
  const { archetype, bonus } = base;
  const graph = plan(archetype.id, seed);
  const answers = solve(graph);
  if (answers.length !== 1) throw Error("Non-unique mystery");
  const [who, action, motive] = answers[0];
  const [, x, y, z] = graph.actors;
  const [helper, liar] = archetype.id === "false_premise" ? [y,x] : [x,y];
  const casting = {
    culprit: ROOMMATE_IDS[who], helper: ROOMMATE_IDS[helper],
    liar: ROOMMATE_IDS[liar], witness: ROOMMATE_IDS[z],
  };
  const slots = [...archetype.slots, ...(bonus ? bonusSecret.slots : [])];
  const { a0, a1, m0, m1 } = graph.facts;
  const premise = (action + 1) % 4;
  const grievances = ["used up a supply you paid for","damaged something entrusted to you","gave strangers access to your things","left you to pay a shared bill","dumped a shared chore on you","passed off your possessions as communal","hid a disaster until you got blamed","gave your stuff away without asking"];
  const brief = {
    narrative: narrative(casting,archetype.id,seed),
    grievance: grievances[Math.floor(seededRandom(seed+":grievance")()*grievances.length)],
    id: archetype.id, rule: rules[archetype.id].rule, lesson: archetype.lesson,
    place: seededRandom(seed+":place")() < 0.5 ? "bathroom" : "kitchen",
    action, motive, shortlists: { a0, a1, m0, m1 }, slots,
    falseTheoryIndex: archetype.id === "false_premise" ? premise : undefined,
  };
  return { base, brief, casting, premise };
}
type Draft = ReturnType<typeof incidentDraft>;

function compatible(s: Story, draft: Draft) {
  const { slots, id } = draft.brief;
  const values = Object.values(s.details);
  const forbidden = new Set(slots.map(slot => key(slot.example)));
  if (values.length !== slots.length || new Set(values.map(key)).size !== values.length) return false;
  if (slots.some(slot => !s.details[slot.id] || s.details[slot.id].length > slot.maxChars ||
      forbidden.has(key(s.details[slot.id])))) return false;
  if ([s.before,s.after,s.confession,s.details.motive].some(x=>key(x)===key(s.revelation))) return false;
  const opening = [s.title,s.before,s.after].join(" ");
  if (key(s.item).length < 3 || !key(s.before+s.after).includes(key(s.item)) || /\b(pizzas?|mugs?)\b/i.test(opening)) return false;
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

export function compileIncident(draft: Draft, raw: unknown, identity: CaseIdentity, recent: string[]) {
  const parsed = storySchema.safeParse(raw);
  if (!parsed.success || !compatible(parsed.data,draft)) return null;
  const s = parsed.data;
  const { base, casting, premise, brief } = draft;
  const { action, motive, place, shortlists } = brief;
  const id = "new_" + key(s.item).slice(0,40);
  if (recent.includes(id)) return null;
  const whatOptions = options(s.actions,"a"), whyOptions = options(s.motives,"m");
  const bath = place === "bathroom";
  const incident: IncidentTemplate = {
    id, title:s.title, intro:"In the "+place+" at {{t.start}} — "+s.before+" At {{t.end}} — "+s.after+" "+brief.narrative.stakes,
    vars:{
      item:s.item, place, slip:s.slip?.quote ?? "", slip_proof:s.slip?.proof ?? "",
      premise_quote:s.decoy ? "{{liar}} did it. I saw them "+s.decoy.sighting : "",
      premise_explained:s.decoy?.correction ?? "", premise_secret:s.decoy?.explanation ?? "",
    },
    slipKeyword:s.slip?.word ?? "", premise:whatOptions[premise].id,
    objects:{scene:bath?"laundry_basket":"sink",hidden:"kitchen_bin",trace:"fridge"},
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
  const extras: ObjectId[] = ["sofa",bath?"sink":"laundry_basket"];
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
    limits[clue.id] = {axis,options:list.map(o=>o.id), observation:s.observations[i]};
  });
  const spec: CaseSpec = {...base,incident,archetype:{...base.archetype,clues,summary:base.archetype.summary+" "+s.revelation},solution:0,
    details:s.details,casting,limits};
  const secret = buildCase(spec,identity,seededRandom(identity.caseId+":layout"));
  return validateCase(secret,spec).length ? null : {secret,spec};
}
