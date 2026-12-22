export type RoommateId = "arjun" | "rohan" | "kabir" | "dev";

export type RoomId =
  | "arjun_room" | "rohan_room" | "bathroom" | "living_room"
  | "kabir_room" | "dev_room" | "kitchen" | "your_room";

export type ObjectId =
  | "arjun_gym_bag" | "arjun_bin"
  | "rohan_desk" | "rohan_bin"
  | "kabir_bookshelf" | "kabir_desk"
  | "dev_bed" | "dev_plant"
  | "bathroom_cabinet" | "laundry_basket"
  | "sofa" | "shared_tablet"
  | "fridge" | "sink" | "kitchen_bin"
  | "your_desk" | "your_wardrobe" | "your_bed";

export type ArchetypeId = "alibi" | "guilty_secret" | "chain_reaction" | "cover_up" | "false_premise" | "anonymous_evidence";
/** File name in src/content/incidents, e.g. "pizza". */
export type IncidentId = string;

export type GameMode = "daily" | "free";
export type Mood = "normal" | "nervous" | "caught";
export type AiSource = "gemini" | "groq" | "scripted";

/* ---------- Public: safe to send to the browser ---------- */

export interface Clue {
  prop?: {name:string; sprite:string};
  id: string;
  objectId: ObjectId;
  title: string;
  text: string;
}

export interface Option {
  id: string;
  label: string;
}

/** A quote the player has heard. Never says whether it is a lie. */
export interface RevealedClaim {
  id: string;
  speaker: RoommateId;
  quote: string;
}

export type EvidenceRef =
  | { kind: "clue"; id: string }
  | { kind: "claim"; id: string };

/** Rooms from 0, 4 and 8 used actions. */
export type RoommateRoute = [RoomId, RoomId, RoomId];

export interface PublicCase {
  caseId: string;
  mode: GameMode;
  /** UTC date, YYYY-MM-DD. Null in Free Play. */
  dateKey: string | null;
  title: string;
  intro: string;
  clues: Clue[];
  /** Text for objects without a clue. Objects with a clue are absent. */
  objectNotes: Partial<Record<ObjectId, string>>;
  roomNotes: Record<RoomId, string>;
  whatOptions: Option[];
  whyOptions: Option[];
  routes: Record<RoommateId, RoommateRoute>;
}

export interface Reply {
  text: string;
  mood: Mood;
  /** Claims stated in this reply. The client ignores ones it already has. */
  claims: RevealedClaim[];
  source: AiSource;
}

export type HandleChoice = "private_chat" | "group_chat" | "let_it_go";

export interface Accusation {
  who: RoommateId;
  /** Typed by the player. */
  what: string;
  why: string;
  evidence: EvidenceRef[];
}

export interface ScoreBreakdown {
  who: number;
  what: number;
  why: number;
  evidence: number;
  efficiency: number;
  total: number;
}

export type Rank = "S" | "A" | "B" | "C" | "D";

export interface TimelineEvent {
  time: string;
  text: string;
}

export interface Reveal {
  correct: { who: boolean; what: boolean; why: boolean };
  score: ScoreBreakdown;
  rank: Rank;
  /** what and why are the true answers in words. */
  solution: { who: RoommateId; what: string; why: string };
  summary: string;
  timeline: TimelineEvent[];
  missedClueIds: string[];
  liesCaught: number;
  liesTotal: number;
  /** Unrelated confessions the player uncovered. Not scored. */
  secretsFound: RevealedClaim[];
  secretsTotal: number;
  /** Never sent before this point. */
  archetypeId: ArchetypeId;
  archetypeName: string;
  lesson: string;
  incidentId: IncidentId;
  /** Line from the innocent roommate. Null if the culprit was right. */
  wrongAccusedLine: string | null;
  outcomes: Record<HandleChoice, string>;
}

/* ---------- API ---------- */

export interface CreateCaseRequest {
  /** Finished cases, newest first, at most 5. */
  recent: { archetypeId: ArchetypeId; incidentId: IncidentId }[];
  /** Forces the case type and uses approved details. For the demo and testing. */
  force?: { archetypeId: ArchetypeId; incidentId: IncidentId };
}

/** What the browser gets: the list of possible answers stays on the server. */
export type ClientCase = Omit<PublicCase, "whatOptions" | "whyOptions">;

export interface CaseResponse {
  token: string;
  case: ClientCase;
  actionsLeft: number;
}

export interface AskRequest {
  token: string;
  roommateId: RoommateId;
  question: string;
}

export interface AskResponse {
  token: string;
  reply: Reply;
  actionsLeft: number;
}

export interface ChallengeRequest {
  token: string;
  /** The quote being challenged. Leave out, with roommateId, to show them evidence directly. */
  claimId?: string;
  roommateId?: RoommateId;
  /** 1 or 2 different items. */
  evidence: EvidenceRef[];
}

export interface ChallengeResponse {
  token: string;
  /** "partial": right evidence, but it needs a second piece. */
  result: "caught" | "partial" | "no_match";
  /** Which stamp to show. Null unless caught. */
  stamp: "lying" | "mistaken" | null;
  reply: Reply;
  /** The quote that was broken, when calling someone out. */
  brokenClaimId?: string;
  actionsLeft: number;
}

export interface AccuseRequest {
  token: string;
  accusation: Accusation;
  foundClueIds: string[];
}

export type AccuseResponse = Reveal;

export type ApiErrorCode =
  | "bad_request" | "bad_token" | "no_actions" | "already_broken"
  | "rate_limited" | "server_error";

export interface ApiError {
  error: ApiErrorCode;
  message: string;
}

/* ---------- Secret: server only ---------- */

export interface Claim {
  id: string;
  speaker: RoommateId;
  quote: string;
  /**
   * Null means the claim is true. Otherwise a list of alternatives:
   * the lie breaks if ANY inner list is fully presented (max 2 items each).
   */
  brokenBy: EvidenceRef[][] | null;
  /** True for a confession to something unrelated to the case. */
  isSecret: boolean;
  /** An honest mistake, not a lie. Breaks the same way; the stamp says MISTAKEN. */
  mistaken: boolean;
}

export interface Stage {
  /** Told to the AI. Must not contain anything from a later stage. */
  stance: string;
  /** In the order scripted replies reveal them. A lie comes first. */
  claimIds: string[];
  /** The breakable lie in this stage. Null in a final stage. */
  lieId: string | null;
  /** Said automatically on entering this stage. Null in stage 0. */
  leadClaimId: string | null;
  /** Scripted reaction on entering this stage. Null in stage 0. */
  breakLine: string | null;
  /** A true detail let slip that contradicts this stage's lie. Not in claimIds. */
  slipId?: string;
}

export interface SecretCase {
  public: PublicCase;
  archetypeId: ArchetypeId;
  incidentId: IncidentId;
  archetypeName: string;
  lesson: string;
  claims: Claim[];
  stages: Record<RoommateId, Stage[]>;
  solution: { who: RoommateId; what: string; why: string };
  /** Any one full list proves the case. Max 3 items each. */
  proofs: EvidenceRef[][];
  summary: string;
  timeline: TimelineEvent[];
  outcomes: Record<HandleChoice, string>;
}

export interface CaseProgress {
  actionsLeft: number;
  stage: Record<RoommateId, number>;
  /** Questions asked in the current stage. Reset when the stage changes. */
  asked: Record<RoommateId, number>;
  /** Did the last question to this roommate reveal a new claim? */
  lastAskWasNew: Record<RoommateId, boolean>;
  revealedClaimIds: string[];
  brokenClaimIds: string[];
  history: Record<RoommateId, { from: "player" | "roommate"; text: string }[]>;
}

export interface TokenPayload {
  v: 1;
  secret: SecretCase;
  progress: CaseProgress;
}

/* ---------- Case content: written by Xavi ---------- */

export type Role = "culprit" | "helper" | "liar" | "witness";
export type Casting = Record<Role, RoommateId>;

/** A fixed object, a bedroom slot of whoever plays a role, or one the incident picks. */
export type ObjectRef =
  | ObjectId
  | { role: Role; slot: "a" | "b" }
  | { incident: "scene" | "hidden" | "trace" };

/** A gap the AI fills with a comic detail. Used as {{d.id}}. */
export interface SlotSpec {
  id: string;
  brief: string;
  example: string;
  maxChars: number;
}

/** One value per slot. */
export type DetailSet = Record<string, string>;

/** What a clue or true quote establishes. Used by the uniqueness test, never sent anywhere. */
export interface Establishes {
  /** Roles this shows could not have done it. */
  rulesOut?: ("helper" | "liar" | "witness")[];
  /** Rules out every other What or Why option. */
  proves?: ("what" | "why")[];
}

export interface TemplateClue extends Establishes {
  id: string;
  object: ObjectRef;
  title: string;
  text: string;
}

export interface TemplateClaim extends Establishes {
  id: string;
  role: Role;
  quote: string;
  /** Clue ids start with k_, claim ids with c_. */
  brokenBy: string[][] | null;
  isSecret?: true;
  mistaken?: true;
}

/** HOW a case is solved. Knows nothing about pizza. */
export interface ArchetypeTemplate {
  id: ArchetypeId;
  /** Shown only on the reveal screen. */
  name: string;
  /** One-line detective tip, shown only on the reveal screen. */
  lesson: string;
  /** Minutes after the case's start time. Must include start (0), act and end. */
  times: Record<string, number>;
  slots: SlotSpec[];
  clues: TemplateClue[];
  claims: TemplateClaim[];
  stages: Record<Role, Stage[]>;
  proofs: string[][];
  summary: string;
  timeline: { time: string; text: string }[];
}

/** An optional unrelated secret for the witness. Added to about half of all cases. */
export interface BonusSecret {
  slots: SlotSpec[];
  clue: TemplateClue;
  claims: TemplateClaim[];
  /** Added to the witness's own stage 0. */
  extraStance: string;
  /** Becomes the witness's stage 1. */
  stage: Stage;
}

/** WHAT happened. Knows nothing about who lies or how to prove it. */
export interface IncidentTemplate {
  id: IncidentId;
  title: string;
  intro: string;
  /** Used as {{i.key}}. Values may contain role names and times. */
  vars: {
    item: string;
    place: string;
    /** Guilty Secret: a detail only the culprit would know, and the text that confirms it. */
    slip: string;
    slip_proof: string;
    /** False Premise: the wrong accusation, what clears the liar, and the liar's admission. */
    premise_quote: string;
    premise_explained: string;
    premise_secret: string;
  };
  /** A word from the slip that must never appear in an intro. */
  slipKeyword: string;
  /** The What option everyone assumes at first. False Premise solutions must differ from it. */
  premise: string;
  objects: { scene: ObjectId; hidden: ObjectId; trace: ObjectId };
  whatOptions: Option[];
  whyOptions: Option[];
  solutions: {
    what: string;
    why: string;
    archetypes: ArchetypeId[];
    confession: string;
    /** Physical evidence that fits only this What. */
    what_proof: string;
    /** Physical evidence that fits only this Why. Never names anyone. */
    why_proof: string;
  }[];
  outcomes: Record<HandleChoice, string>;
  /** Human-approved details. Missing key means the pair is not playable. */
  approved: Partial<Record<ArchetypeId, ApprovedDetails[]>>;
}

export interface ApprovedDetails {
  /** Index into solutions. */
  solution: number;
  details: DetailSet;
}
