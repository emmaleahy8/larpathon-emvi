import { ROOMMATES } from "@/lib/constants";
import type { Mood, RoommateId } from "@/lib/types";

const HAIR: Record<RoommateId, string> = { arjun: "#4a2c22", rohan: "#4a2c22", kabir: "#231a1a", dev: "#8a5a2b" };

/** A pixel face on a 16×16 grid. Step X6 can add more detail. */
export function RoommatePortrait({ id, mood, size }: { id: RoommateId; mood: Mood; size: number }) {
  const { name, color } = ROOMMATES[id];
  const line = "#2b1b1a";
  const px = (x: number, y: number, w: number, h: number, fill: string) => (
    <rect key={`${x}-${y}-${w}-${h}`} x={x} y={y} width={w} height={h} fill={fill} />
  );
  return (
    <svg role="img" aria-label={`${name}, ${mood}`} width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      {px(0, 0, 16, 16, mood === "caught" ? "#c8321f" : "#f3e9d2")}
      {px(2, 13, 12, 3, color)}
      {px(3, 3, 10, 10, "#e8b08a")}
      {px(2, 1, 12, 3, HAIR[id])}
      {px(3, 4, 2, 2, HAIR[id])}
      {mood === "caught" ? (
        <>
          {px(5, 6, 2, 3, "#ffffff")}
          {px(9, 6, 2, 3, "#ffffff")}
          {px(6, 7, 1, 1, line)}
          {px(9, 7, 1, 1, line)}
          {px(6, 10, 4, 2, line)}
        </>
      ) : (
        <>
          {px(5, 7, 1, 2, line)}
          {px(10, 7, 1, 2, line)}
          {mood === "nervous" ? (
            <>
              {px(5, 11, 2, 1, line)}
              {px(7, 10, 2, 1, line)}
              {px(9, 11, 2, 1, line)}
              {px(12, 5, 1, 2, "#8be0e8")}
            </>
          ) : (
            px(6, 11, 4, 1, line)
          )}
        </>
      )}
    </svg>
  );
}
