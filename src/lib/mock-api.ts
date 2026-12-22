import {dressClues} from "./props";
import accuse from "@/fixtures/accuse.json";
import ask from "@/fixtures/ask.json";
import caught from "@/fixtures/challenge-caught.json";
import miss from "@/fixtures/challenge-miss.json";
import partial from "@/fixtures/challenge-partial.json";
import publicCase from "@/fixtures/public-case.json";
import type { Api } from "./api";
import { ApiRequestError } from "./api-error";
import { ACTIONS_TOTAL, ROOMMATES } from "./constants";
import type { AskResponse, CaseResponse, ChallengeResponse, Reply, Reveal, RoommateId } from "./types";

const sample = structuredClone(publicCase as unknown as CaseResponse);
dressClues(sample.case.clues);
const DELAY_MS = 400;
let actionsLeft = ACTIONS_TOTAL;

/** A fresh copy after a short delay, so callers can't change the fixtures. */
async function later<T>(value: T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  return structuredClone(value);
}

function spendAction(): number {
  if (actionsLeft <= 0) throw new ApiRequestError("no_actions", "No questions left. Time to accuse.");
  actionsLeft -= 1;
  return actionsLeft;
}

function deflection(id: RoommateId): Reply {
  return { text: ROOMMATES[id].deflections[1], mood: "normal", claims: [], source: "scripted" };
}

/** The fixtures only give Ben something to say, so the mock remembers who was asked. */
const speakerOf: Record<string, RoommateId> = { c_liar_lie: "rohan", c_liar_saw: "rohan" };

export const mockApi: Api = {
  async createCase() {
    actionsLeft = ACTIONS_TOTAL;
    return later(sample);
  },

  async getDaily(date) {
    actionsLeft = ACTIONS_TOTAL;
    const response = structuredClone(sample);
    response.case.mode = "daily";
    response.case.dateKey = date;
    return later(response);
  },

  async ask({ roommateId }) {
    const left = spendAction();
    const response = ask as AskResponse;
    const reply = roommateId === "rohan" ? response.reply : deflection(roommateId);
    return later({ ...response, reply, actionsLeft: left });
  },

  async challenge({ claimId, evidence }) {
    const left = spendAction();
    const uses = (id: string) => evidence.some((item) => item.id === id);
    let response = miss as ChallengeResponse;
    if (claimId === "c_liar_lie" && uses("k_photo")) response = caught as ChallengeResponse;
    else if (uses("k_mark")) response = partial as ChallengeResponse;

    const speaker = speakerOf[claimId ?? ""];
    const reply =
      response.result === "no_match" && speaker ? deflection(speaker) : response.reply;
    return later({ ...response, reply, actionsLeft: left });
  },

  async accuse() {
    return later(accuse as Reveal);
  },
};
