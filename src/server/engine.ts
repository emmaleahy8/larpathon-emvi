import { dressClues } from "@/lib/props";
import { personalise } from "./narrative";
import { archetypes, bonusSecret } from "@/content/archetypes";
import { incidents } from "@/content/incidents";
import { OBJECTS, ROOMMATES, ROOMS, SLOTS } from "@/lib/constants";
import type {
  ArchetypeId, ArchetypeTemplate, Casting, Claim, Clue, CreateCaseRequest, DetailSet,
  EvidenceRef, GameMode, IncidentId, IncidentTemplate, ObjectId, ObjectRef, Role, RoomId, RoommateId,
  RoommateRoute, SecretCase, Stage,
} from "@/lib/types";
import { EngineError } from "./errors";
import { pick, seededRandom, shuffle, type Random } from "./random";
import { validateCase } from "./validate";

export const ROLES: Role[] = ["culprit", "helper", "liar", "witness"];
export const ROOMMATE_IDS = Object.keys(ROOMMATES) as RoommateId[];
const SHARED_ROOMS: RoomId[] = ["bathroom", "living_room", "kitchen"];
/** 2026-12-22 is day 1 of the Daily Case. */
const DAY_ONE = Date.UTC(2026, 11, 22);

/** Everything needed to build one case. Step E6 supplies AI-written details here. */
export interface CaseSpec {
  archetype: ArchetypeTemplate;
  incident: IncidentTemplate;
  /** Index into incident.solutions. */
  solution: number;
  /** Free Play only. Evidence constraints stay server-side. */
  limits?: Record<string, { axis: "what" | "why"; options: string[]; observation: string }>;
  details: DetailSet;
  casting: Casting;
  /** Minutes after midnight. */
  startMinutes: number;
  bonus: boolean;
}

export interface CaseIdentity {
  caseId: string;
  mode: GameMode;
  dateKey: string | null;
}

/* ---------- Choosing a case ---------- */

export function findPair(archetypeId: ArchetypeId, incidentId: IncidentId) {
  const archetype = archetypes.find((item) => item.id === archetypeId);
  const incident = incidents.find((item) => item.id === incidentId);
  if (!archetype || !incident || !incident.approved[archetypeId]?.length) {
    throw new EngineError("bad_request", "That kind of case isn't available.");
  }
  return { archetype, incident };
}

/** Seeded casting, start time and bonus, with one of the incident's approved detail sets. */
export function approvedSpec(archetypeId: ArchetypeId, incidentId: IncidentId, random: Random): CaseSpec {
  const { archetype, incident } = findPair(archetypeId, incidentId);
  const approved = pick(random, incident.approved[archetypeId]!);
  const order = shuffle(random, ROOMMATE_IDS);
  return {
    archetype,
    incident,
    solution: approved.solution,
    details: approved.details,
    casting: Object.fromEntries(ROLES.map((role, i) => [role, order[i]])) as Casting,
    // 16:30 to 17:45 in 5-minute steps.
    startMinutes: 16 * 60 + 30 + 5 * Math.floor(random() * 16),
    bonus: random() < 0.5,
  };
}

function playableIncidents(archetypeId: ArchetypeId) {
  return incidents.filter((incident) => incident.approved[archetypeId]?.length);
}

/** Up to 3 drafts with different archetypes, leaving out the last two played. */
export function freeDrafts(recent: CreateCaseRequest["recent"], random: Random): CaseSpec[] {
  const skip = recent.slice(0, 2).map((item) => item.archetypeId);
  const choices = archetypes.filter((item) => !skip.includes(item.id) && playableIncidents(item.id).length);
  return shuffle(random, choices).slice(0, 3).map((archetype) => {
    const all = playableIncidents(archetype.id);
    const fresh = all.filter((incident) => incident.id !== recent[0]?.incidentId);
    return approvedSpec(archetype.id, pick(random, fresh.length ? fresh : all).id, random);
  });
}

export function dailySpec(dateKey: string, random: Random): CaseSpec {
  const day = Math.round((Date.parse(`${dateKey}T00:00:00Z`) - DAY_ONE) / 86_400_000) + 1;
  const index = (((day - 1) % archetypes.length) + archetypes.length) % archetypes.length;
  const archetypeId = archetypes[index].id;
  return approvedSpec(archetypeId, pick(random, playableIncidents(archetypeId)).id, random);
}

/* ---------- Filling placeholders ---------- */

const clockText = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

function filler({ archetype, incident, solution, details, casting, startMinutes }: CaseSpec) {
  const solved = incident.solutions[solution];
  const groups: Record<string, Record<string, string> | undefined> = {
    i: incident.vars,
    d: details,
    s: { confession: solved.confession, what_proof: solved.what_proof, why_proof: solved.why_proof },
  };

  const once = (text: string) =>
    text.replace(/{{([\w.]+)}}/g, (match, key: string) => {
      const [group, name] = key.split(".");
      let value: string | undefined;
      if (!name) value = ROOMMATES[casting[group as Role]]?.name;
      else if (group === "t") {
        value = name in archetype.times ? clockText(startMinutes + archetype.times[name]) : undefined;
      } else value = groups[group]?.[name];
      // Left in place so validateCase can report it.
      return value ?? match;
    });

  // Twice, because {{i.key}} values contain names and times.
  return (text: string) =>
    once(once(text)).replace(/(^|[.!?]\s+)([a-z])/g, (_, before: string, letter: string) => before + letter.toUpperCase());
}

/* ---------- Building a case ---------- */

/** Clue ids start with k_, claim ids with c_. */
export function toRef(id: string): EvidenceRef {
  return { kind: id.startsWith("k_") ? "clue" : "claim", id };
}

function buildRoute(id: RoommateId, random: Random): RoommateRoute {
  const rooms = [ROOMMATES[id].bedroom, ...SHARED_ROOMS];
  const first = pick(random, rooms);
  const second = pick(random, rooms.filter((room) => room !== first));
  const third = pick(random, rooms.filter((room) => room !== second));
  return [first, second, third];
}

export function buildCase(spec: CaseSpec, identity: CaseIdentity, random: Random): SecretCase {
  const { archetype, incident, casting, bonus } = spec;
  const fill = filler(spec);
  const solved = incident.solutions[spec.solution];

  const objectFor = (ref: ObjectRef): ObjectId => {
    if (typeof ref === "string") return ref;
    return "incident" in ref ? incident.objects[ref.incident] : SLOTS[casting[ref.role]][ref.slot];
  };

  const clues: Clue[] = [...archetype.clues, ...(bonus ? [bonusSecret.clue] : [])].map((clue) => ({
    id: clue.id,
    objectId: objectFor(clue.object),
    title: fill(clue.title),
    text: fill(clue.text),
  }));

  dressClues(clues);
  const claims: Claim[] = [...archetype.claims, ...(bonus ? bonusSecret.claims : [])].map((claim) => ({
    id: claim.id,
    speaker: casting[claim.role],
    quote: fill(claim.quote),
    brokenBy: claim.brokenBy?.map((list) => list.map(toRef)) ?? null,
    isSecret: claim.isSecret ?? false,
    mistaken: claim.mistaken ?? false,
  }));

  const roleStages = (role: Role): Stage[] => {
    let stages = archetype.stages[role];
    if (role === "witness" && bonus) {
      const [first] = stages;
      stages = [
        {
          ...first,
          stance: `${first.stance} ${bonusSecret.extraStance}`,
          claimIds: ["c_bonus_lie", ...first.claimIds],
          lieId: "c_bonus_lie",
        },
        bonusSecret.stage,
      ];
    }
    if (spec.limits) stages = stages.map(stage => personalise(stage, casting[role]));
    return stages.map((stage) => ({
      ...stage,
      stance: fill(stage.stance),
      breakLine: stage.breakLine === null ? null : fill(stage.breakLine),
    }));
  };

  const taken = new Set(clues.map((clue) => clue.objectId));
  const objectNotes = Object.fromEntries(
    (Object.keys(OBJECTS) as ObjectId[]).filter((id) => !taken.has(id)).map((id) => [id, OBJECTS[id].defaultNote]),
  );

  return {
    public: {
      ...identity,
      title: fill(incident.title),
      intro: fill(incident.intro),
      clues,
      objectNotes,
      roomNotes: Object.fromEntries(
        Object.entries(ROOMS).map(([id, room]) => [id, room.defaultNote]),
      ) as Record<RoomId, string>,
      whatOptions: shuffle(random, incident.whatOptions),
      whyOptions: shuffle(random, incident.whyOptions),
      routes: Object.fromEntries(
        ROOMMATE_IDS.map((id) => [id, buildRoute(id, random)]),
      ) as Record<RoommateId, RoommateRoute>,
    },
    archetypeId: archetype.id,
    incidentId: incident.id,
    archetypeName: archetype.name,
    lesson: archetype.lesson,
    claims,
    stages: Object.fromEntries(ROLES.map((role) => [casting[role], roleStages(role)])) as Record<RoommateId, Stage[]>,
    solution: { who: casting.culprit, what: solved.what, why: solved.why },
    proofs: archetype.proofs.map((list) => list.map(toRef)),
    summary: fill(archetype.summary),
    timeline: archetype.timeline.map((event) => ({ time: fill(event.time), text: fill(event.text) })),
    outcomes: {
      private_chat: fill(incident.outcomes.private_chat),
      group_chat: fill(incident.outcomes.group_chat),
      let_it_go: fill(incident.outcomes.let_it_go),
    },
  };
}

/** Builds and checks a case. Content mistakes fail loudly instead of reaching a player. */
export function checkedCase(spec: CaseSpec, identity: CaseIdentity, random: Random): SecretCase {
  const secret = buildCase(spec, identity, random);
  const problems = validateCase(secret, spec);
  if (problems.length) {
    const message = `Invalid case ${spec.archetype.id}/${spec.incident.id}: ${problems.join("; ")}`;
    console.error(message);
    throw new EngineError("server_error", "That case file is damaged. Try another.");
  }
  return secret;
}

export function createFreeCase(request: CreateCaseRequest, seed: string): SecretCase {
  const random = seededRandom(seed);
  const spec = request.force
    ? approvedSpec(request.force.archetypeId, request.force.incidentId, random)
    : freeDrafts(request.recent, random)[0];
  return checkedCase(spec, { caseId: seed, mode: "free", dateKey: null }, random);
}

export function createDailyCase(dateKey: string): SecretCase {
  const random = seededRandom(`daily:${dateKey}`);
  return checkedCase(dailySpec(dateKey, random), { caseId: `daily-${dateKey}`, mode: "daily", dateKey }, random);
}
