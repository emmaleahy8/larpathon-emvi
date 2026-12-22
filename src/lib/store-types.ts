import type {
  Accusation, ArchetypeId, ClientCase, Clue, EvidenceRef, GameMode, HandleChoice, IncidentId, Mood, ObjectId, 
  Reveal, RevealedClaim, RoomId, RoommateId,
} from "./types";

export type Phase = "loading" | "intro" | "investigating" | "accusing" | "reveal" | "error";
export type CameraView = { view: "house" } | { view: "room"; roomId: RoomId };
export type Target =
  | { kind: "object"; id: ObjectId }
  | { kind: "roommate"; id: RoommateId };
export type Panel =
  | { kind: "explore" }
  | { kind: "inspect"; objectId: ObjectId; clue: Clue | null; isNew: boolean }
  | { kind: "talk"; roommateId: RoommateId };
export type Mark = "blank" | "maybe" | "no" | "yes";
export type MarkKey = `${"who" | "what" | "why"}:${string}`;

export interface ChatMessage {
  id: string;
  from: "player" | "roommate" | "system";
  text: string;
  time: string;
  claims: RevealedClaim[];
}

export interface GameState {
  phase: Phase;
  error: string | null;
  mode: GameMode;
  case: ClientCase | null;
  token: string | null;
  actionsLeft: number;
  /** A request is in flight. Disable send, challenge and accuse. */
  busy: boolean;
  /** Phaser must ignore the keyboard. */
  inputLocked: boolean;

  camera: CameraView;
  /** The room the player is standing in, even in House View. */
  playerRoom: RoomId;
  visitedRooms: RoomId[];
  roommateRooms: Record<RoommateId, RoomId>;
  nearby: Target | null;
  panel: Panel;

  links: string[];
  linkMessage: string;
  foundClueIds: string[];
  quotes: RevealedClaim[];
  brokenClaimIds: string[];
  chats: Record<RoommateId, ChatMessage[]>;
  moods: Record<RoommateId, Mood>;
  marks: Partial<Record<MarkKey, Mark>>;
  pinned: EvidenceRef[];
  /** At most 2. */
  selectedEvidence: EvidenceRef[];
  /** Goes up by 1 on each caught lie. Drives the stamp and sound. */
  caughtCount: number;
  /** Which stamp to show for the latest catch. */
  lastStamp: "lying" | "mistaken" | null;
  /** Goes up by 1 on each partial or failed challenge. */
  missCount: number;

  reveal: Reveal | null;
  handleChoice: HandleChoice | null;
}

export interface GameActions {
  startCase(mode: GameMode, force?: { archetypeId: ArchetypeId; incidentId: IncidentId }): Promise<void>;
  beginInvestigation(): void;

  /* Called by Phaser */
  enterRoom(roomId: RoomId): void;
  setNearby(target: Target | null): void;
  interact(target: Target): void;
  toggleHouseView(): void;

  /* Called by React */
  setInputLocked(locked: boolean): void;
  closePanel(): void;
  ask(question: string): Promise<void>;
  /** Adds or removes. Adding a third replaces the oldest. */
  connectClues(): void;
  toggleEvidence(ref: EvidenceRef): void;
  challenge(claimId: string): Promise<void>;
  /** Show the picked clues to whoever you're talking to. */
  callOut(): Promise<void>;
  cycleMark(key: MarkKey): void;
  togglePin(ref: EvidenceRef): void;
  openAccusation(): void;
  cancelAccusation(): void;
  accuse(accusation: Accusation): Promise<void>;
  chooseHandling(choice: HandleChoice): void;
}

export type GameStore = GameState & GameActions;
