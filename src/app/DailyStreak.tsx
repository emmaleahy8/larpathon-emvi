"use client";

import { useSyncExternalStore } from "react";
import { liveStreak, parseDaily, readDailyRaw, todayUtc } from "@/lib/daily";

const subscribe = () => () => {};

/** The streak lives in this browser, so it can only be drawn on the client. */
export function DailyStreak() {
  const raw = useSyncExternalStore(subscribe, readDailyRaw, () => null);
  const state = parseDaily(raw);
  if (!state.best) return <p className="text-xl text-paper/60">No streak yet. Start one with today&apos;s case.</p>;

  const today = todayUtc();
  return (
    <p className="text-xl">
      Streak <span className="text-2xl text-mustard">{liveStreak(state, today)}</span> · Best{" "}
      <span className="text-2xl text-mustard">{state.best}</span>
      {state.results[today] && <span className="text-paper/60"> · today&apos;s case is closed</span>}
    </p>
  );
}
