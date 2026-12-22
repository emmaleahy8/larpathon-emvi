import { connection } from "./investigation";
import { create } from "zustand";
import { api } from "./api";
import { ApiRequestError } from "./api-error";
import { ACTIONS_TOTAL, MAX_QUESTION_LENGTH, ROOMMATES, clockLabel } from "./constants";
import type { ChatMessage, GameState, GameStore, Mark } from "./store-types";
import type {
  ArchetypeId, CreateCaseRequest, EvidenceRef, IncidentId, RevealedClaim, RoomId, RoommateId,
} from "./types";

const ROOMMATE_IDS = Object.keys(ROOMMATES) as RoommateId[];
const NEXT_MARK: Record<Mark, Mark> = { blank: "maybe", maybe: "no", no: "yes", yes: "blank" };
const RECENT_KEY = "br.recent.v1";

type Recent = CreateCaseRequest["recent"];

function readRecent(): Recent {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(value) ? (value as Recent).slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecent(archetypeId: ArchetypeId, incidentId: IncidentId) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([{ archetypeId, incidentId }, ...readRecent()].slice(0, 5)));
  } catch {
    // Storage can be blocked. The game still works without it.
  }
}

function perRoommate<T>(value: (id: RoommateId) => T): Record<RoommateId, T> {
  return Object.fromEntries(ROOMMATE_IDS.map((id) => [id, value(id)])) as Record<RoommateId, T>;
}

function initialState(): GameState {
  return {
    phase: "loading",
    error: null,
    mode: "free",
    case: null,
    token: null,
    actionsLeft: ACTIONS_TOTAL,
    busy: false,
    inputLocked: false,
    camera: { view: "house" },
    playerRoom: "living_room",
    visitedRooms: [],
    roommateRooms: perRoommate<RoomId>((id) => ROOMMATES[id].bedroom),
    nearby: null,
    panel: { kind: "explore" },
    links: [], linkMessage: "",
    foundClueIds: [],
    quotes: [],
    brokenClaimIds: [],
    chats: perRoommate<ChatMessage[]>(() => []),
    moods: perRoommate(() => "normal" as const),
    marks: {},
    pinned: [],
    selectedEvidence: [],
    caughtCount: 0,
    lastStamp: null,
    missCount: 0,
    reveal: null,
    handleChoice: null,
  };
}

const sameRef = (a: EvidenceRef, b: EvidenceRef) => a.kind === b.kind && a.id === b.id;

function mergeQuotes(quotes: RevealedClaim[], claims: RevealedClaim[]) {
  const added = claims.filter((claim) => !quotes.some((quote) => quote.id === claim.id));
  return added.length ? [...quotes, ...added] : quotes;
}

/** Roommates follow their route after 4 and 8 actions, but never while you can see them. */
function movedRoommates(state: GameState): Record<RoommateId, RoomId> {
  if (!state.case) return state.roommateRooms;
  const used = ACTIONS_TOTAL - state.actionsLeft;
  const step = used >= 8 ? 2 : used >= 4 ? 1 : 0;
  const visible = state.camera.view === "room" ? state.camera.roomId : null;
  const talking = state.panel.kind === "talk" ? state.panel.roommateId : null;
  const routes = state.case.routes;
  return perRoommate((id) => {
    const from = state.roommateRooms[id];
    const to = routes[id][step];
    return id === talking || from === visible || to === visible ? from : to;
  });
}

let messageCount = 0;
function message(from: ChatMessage["from"], text: string, actionsLeft: number, claims: RevealedClaim[] = []): ChatMessage {
  messageCount += 1;
  return { id: `m${messageCount}`, from, text, time: clockLabel(actionsLeft), claims };
}

/** Goes up with every new case, so late responses from an old one are dropped. */
let caseRun = 0;

export const useGameStore = create<GameStore>()((set, get) => {
  const addMessage = (id: RoommateId, entry: ChatMessage) =>
    set((state) => ({ chats: { ...state.chats, [id]: [...state.chats[id], entry] } }));

  /** Shared handling for a failed ask or challenge. Nothing is spent. */
  const actionFailed = (id: RoommateId, error: unknown) => {
    const code = error instanceof ApiRequestError ? error.code : "server_error";
    const text = error instanceof ApiRequestError ? error.message : "Something went wrong. Try again.";
    if (code === "bad_token") {
      set({ busy: false, phase: "error", error: text, inputLocked: false });
      return;
    }
    addMessage(id, message("system", text, get().actionsLeft));
    set({ busy: false, ...(code === "no_actions" ? { actionsLeft: 0 } : {}) });
  };

  const canAct = () => {
    const state = get();
    if (state.busy || state.phase !== "investigating" || state.panel.kind !== "talk") return null;
    if (!state.token || state.actionsLeft <= 0) return null;
    return { state, token: state.token, roommateId: state.panel.roommateId };
  };

  return {
    ...initialState(),

    async startCase(mode, force) {
      const run = ++caseRun;
      set({ ...initialState(), mode });
      try {
        const response =
          mode === "daily"
            ? await api.getDaily(new Date().toISOString().slice(0, 10))
            : await api.createCase({ recent: readRecent(), force });
        if (run !== caseRun) return;
        set({
          phase: "intro",
          case: response.case,
          token: response.token,
          actionsLeft: response.actionsLeft,
          roommateRooms: perRoommate((id) => response.case.routes[id][0]),
        });
      } catch (error) {
        if (run !== caseRun) return;
        set({ phase: "error", error: error instanceof Error ? error.message : "Couldn't start a case." });
      }
    },

    beginInvestigation() {
      if (get().phase === "intro") set({ phase: "investigating" });
    },

    enterRoom(roomId) {
      set((state) => ({
        camera: { view: "room", roomId },
        playerRoom: roomId,
        visitedRooms: state.visitedRooms.includes(roomId) ? state.visitedRooms : [...state.visitedRooms, roomId],
        panel: { kind: "explore" },
        inputLocked: false,
        nearby: null,
      }));
      set({ roommateRooms: movedRoommates(get()) });
    },

    setNearby(target) {
      const current = get().nearby;
      if (current?.kind === target?.kind && current?.id === target?.id) return;
      set({ nearby: target });
    },

    interact(target) {
      const state = get();
      if (state.phase !== "investigating") return;
      if (target.kind === "roommate") {
        set({ panel: { kind: "talk", roommateId: target.id }, inputLocked: true });
        return;
      }
      const clue = state.case?.clues.find((item) => item.objectId === target.id) ?? null;
      const isNew = clue !== null && !state.foundClueIds.includes(clue.id);
      set({
        linkMessage: "",
        panel: { kind: "inspect", objectId: target.id, clue, isNew },
        foundClueIds: isNew ? [...state.foundClueIds, clue.id] : state.foundClueIds,
        inputLocked: false,
      });
    },

    toggleHouseView() {
      const state = get();
      set({
        camera: state.camera.view === "house" ? { view: "room", roomId: state.playerRoom } : { view: "house" },
        panel: { kind: "explore" },
        inputLocked: false,
        nearby: null,
      });
    },

    setInputLocked(locked) {
      set({ inputLocked: locked });
    },

    closePanel() {
      set({ panel: { kind: "explore" }, inputLocked: false });
      set({ roommateRooms: movedRoommates(get()) });
    },

    async ask(question) {
      const ready = canAct();
      const text = question.trim().slice(0, MAX_QUESTION_LENGTH);
      if (!ready || !text) return;
      const { token, roommateId } = ready;
      const run = caseRun;
      addMessage(roommateId, message("player", text, ready.state.actionsLeft));
      set({ busy: true });
      try {
        const response = await api.ask({ token, roommateId, question: text });
        if (run !== caseRun) return;
        const { reply } = response;
        addMessage(roommateId, message("roommate", reply.text, response.actionsLeft, reply.claims));
        set((state) => ({
          busy: false,
          token: response.token,
          actionsLeft: response.actionsLeft,
          quotes: mergeQuotes(state.quotes, reply.claims),
          moods: { ...state.moods, [roommateId]: reply.mood },
        }));
        set({ roommateRooms: movedRoommates(get()) });
      } catch (error) {
        if (run === caseRun) actionFailed(roommateId, error);
      }
    },

    connectClues() {
      const state = get();
      const ids = state.selectedEvidence.filter(r=>r.kind==="clue" && state.foundClueIds.includes(r.id)).map(r=>r.id);
      const pair = connection(state.case?.clues??[],ids);
      if (!pair) return set({linkMessage:"No direct link. Try another pair or use these in a challenge."});
      const key=pair[0]+"+"+pair[1];
      set({links:state.links.includes(key)?state.links:[...state.links,key],
        linkMessage:"CONNECTION FOUND · "+pair[3], selectedEvidence:[]});
    },

    toggleEvidence(ref) {
      set((state) => ({
        linkMessage: "",
        selectedEvidence: state.selectedEvidence.some((item) => sameRef(item, ref))
          ? state.selectedEvidence.filter((item) => !sameRef(item, ref))
          : [...state.selectedEvidence, ref].slice(-2),
      }));
    },

    async challenge(claimId) {
      const ready = canAct();
      if (!ready) return;
      const { state, token, roommateId } = ready;
      const claim = state.quotes.find((quote) => quote.id === claimId);
      const evidence = state.selectedEvidence;
      if (claim?.speaker !== roommateId || !evidence.length || state.brokenClaimIds.includes(claimId)) return;
      const run = caseRun;
      addMessage(roommateId, message("player", `Challenged: "${claim.quote}"`, state.actionsLeft));
      set({ busy: true });
      try {
        const response = await api.challenge({ token, claimId, evidence });
        if (run !== caseRun) return;
        const { reply, result } = response;
        const caught = result === "caught";
        addMessage(roommateId, message("roommate", reply.text, response.actionsLeft, reply.claims));
        set((current) => ({
          busy: false,
          token: response.token,
          actionsLeft: response.actionsLeft,
          quotes: mergeQuotes(current.quotes, reply.claims),
          moods: { ...current.moods, [roommateId]: reply.mood },
          brokenClaimIds: caught ? [...current.brokenClaimIds, claimId] : current.brokenClaimIds,
          caughtCount: current.caughtCount + (caught ? 1 : 0),
          lastStamp: caught ? response.stamp : current.lastStamp,
          missCount: current.missCount + (caught ? 0 : 1),
          selectedEvidence: result === "partial" ? current.selectedEvidence : [],
        }));
        set({ roommateRooms: movedRoommates(get()) });
      } catch (error) {
        if (run === caseRun) actionFailed(roommateId, error);
      }
    },

    async callOut() {
      const ready = canAct();
      if (!ready) return;
      const { state, token, roommateId } = ready;
      const evidence = state.selectedEvidence;
      const titles = evidence.flatMap((ref) =>
        ref.kind === "clue" ? (state.case?.clues.filter((clue) => clue.id === ref.id).map((clue) => clue.title) ?? []) : []);
      if (!titles.length) return;
      const run = caseRun;
      addMessage(roommateId, message("player", `Called out: ${titles.join(" and ")}`, state.actionsLeft));
      set({ busy: true });
      try {
        const response = await api.challenge({ token, roommateId, evidence });
        if (run !== caseRun) return;
        const { reply, result, brokenClaimId } = response;
        const caught = result === "caught";
        addMessage(roommateId, message("roommate", reply.text, response.actionsLeft, reply.claims));
        set((current) => ({
          busy: false,
          token: response.token,
          actionsLeft: response.actionsLeft,
          quotes: mergeQuotes(current.quotes, reply.claims),
          moods: { ...current.moods, [roommateId]: reply.mood },
          brokenClaimIds: brokenClaimId ? [...current.brokenClaimIds, brokenClaimId] : current.brokenClaimIds,
          caughtCount: current.caughtCount + (caught ? 1 : 0),
          lastStamp: caught ? response.stamp : current.lastStamp,
          selectedEvidence: result === "partial" ? current.selectedEvidence : [],
        }));
        set({ roommateRooms: movedRoommates(get()) });
      } catch (error) {
        if (run === caseRun) actionFailed(roommateId, error);
      }
    },

    cycleMark(key) {
      set((state) => ({ marks: { ...state.marks, [key]: NEXT_MARK[state.marks[key] ?? "blank"] } }));
    },

    togglePin(ref) {
      set((state) => ({
        pinned: state.pinned.some((item) => sameRef(item, ref))
          ? state.pinned.filter((item) => !sameRef(item, ref))
          : [...state.pinned, ref],
      }));
    },

    openAccusation() {
      if (get().phase !== "investigating") return;
      set({ phase: "accusing", panel: { kind: "explore" }, inputLocked: false, error: null });
    },

    cancelAccusation() {
      if (get().phase === "accusing" && !get().busy) set({ phase: "investigating", error: null });
    },

    async accuse(accusation) {
      const { phase, busy, token, foundClueIds } = get();
      if (phase !== "accusing" || busy || !token) return;
      const run = caseRun;
      set({ busy: true, error: null });
      try {
        const reveal = await api.accuse({
          token,
          accusation: { ...accusation, evidence: accusation.evidence.slice(0, 3) },
          foundClueIds,
        });
        if (run !== caseRun) return;
        saveRecent(reveal.archetypeId, reveal.incidentId);
        set({ busy: false, phase: "reveal", reveal });
      } catch (error) {
        if (run !== caseRun) return;
        const expired = error instanceof ApiRequestError && error.code === "bad_token";
        set({
          busy: false,
          phase: expired ? "error" : "accusing",
          error: error instanceof Error ? error.message : "Something went wrong. Try again.",
        });
      }
    },

    chooseHandling(choice) {
      set({ handleChoice: choice });
    },
  };
});
