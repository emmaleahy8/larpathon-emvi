import { ROOMMATES } from "@/lib/constants";
import type { Mood, RoommateId } from "@/lib/types";

/** Stub. Step X6 draws a face for each mood. */
export function RoommatePortrait({ id, mood, size }: { id: RoommateId; mood: Mood; size: number }) {
  const { name, color } = ROOMMATES[id];
  return (
    <div
      role="img"
      aria-label={`${name}, ${mood}`}
      className="flex items-center justify-center rounded-full font-heading text-paper"
      style={{ width: size, height: size, background: color, fontSize: size / 2 }}
    >
      {name[0]}
    </div>
  );
}
