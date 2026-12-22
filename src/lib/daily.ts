import type { Rank } from "./types";

export interface DailyResult {
  score: number;
  rank: Rank;
  liesCaught: number;
  liesTotal: number;
  secrets: number;
  actionsLeft: number;
}

export interface DailyState {
  lastDate: string;
  streak: number;
  best: number;
  results: Record<string, DailyResult>;
}

const KEY = "br.daily.v1";
const EMPTY: DailyState = { lastDate: "", streak: 0, best: 0, results: {} };

const day = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

export const todayUtc = () => new Date().toISOString().slice(0, 10);

/** 22 December 2026 is Daily #1. */
export const dailyNumber = (date: string) => day(date) - day("2026-12-22") + 1;

export function parseDaily(raw: string | null): DailyState {
  try {
    const value = JSON.parse(raw ?? "") as DailyState;
    return value && typeof value.results === "object" ? value : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** Only the first finished result for a date counts. */
export function addResult(state: DailyState, date: string, result: DailyResult): DailyState {
  if (state.results[date]) return state;
  // Finishing yesterday's case late must not rewind the streak.
  const newer = !state.lastDate || day(date) > day(state.lastDate);
  const streak = !newer ? state.streak : day(date) - day(state.lastDate || date) === 1 ? state.streak + 1 : 1;
  return {
    lastDate: newer ? date : state.lastDate,
    streak,
    best: Math.max(state.best, streak),
    results: { ...state.results, [date]: result },
  };
}

/** A streak ends if a whole day is missed. */
export function liveStreak(state: DailyState, today: string) {
  return state.lastDate && day(today) - day(state.lastDate) <= 1 ? state.streak : 0;
}

export function readDailyRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Saves the result and returns the one that counts, which is the first. */
export function saveDaily(date: string, result: DailyResult): DailyResult {
  const next = addResult(parseDaily(readDailyRaw()), date, result);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked. The game still works without it.
  }
  return next.results[date];
}

/** Never says who did it or what kind of case it was. */
export function shareText(date: string, result: DailyResult, url: string) {
  const secrets = `${result.secrets} house secret${result.secrets === 1 ? "" : "s"}`;
  const spare = `${result.actionsLeft} question${result.actionsLeft === 1 ? "" : "s"} to spare`;
  return `Bad Roommates, Daily #${dailyNumber(date)}: rank ${result.rank} (${result.score}), ${result.liesCaught}/${result.liesTotal} lies caught, ${secrets}, ${spare}. ${url}`;
}
