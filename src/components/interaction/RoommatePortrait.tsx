import { ROOMMATES } from "@/lib/constants";
import type { Mood, RoommateId } from "@/lib/types";

const LINE = "#2b1b1a";

/** Skin, its shadow, hair and hair shine. */
const LOOKS: Record<RoommateId, { skin: string; shade: string; hair: string; shine: string; lips: string }> = {
  arjun: { skin: "#d9a074", shade: "#bd8259", hair: "#4a2c22", shine: "#7a4b35", lips: "#a95f4c" },
  rohan: { skin: "#ecc3a0", shade: "#d3a27f", hair: "#3b2a24", shine: "#6a4d40", lips: "#b06d60" },
  kabir: { skin: "#c98d66", shade: "#ab704c", hair: "#231a1a", shine: "#4d3a44", lips: "#c23b5e" },
  dev: { skin: "#e8b08a", shade: "#cc8e69", hair: "#8a5a2b", shine: "#bd8444", lips: "#b5605a" },
};

/** Stepped movements, so it stays pixel art. Still when the player asks for less motion. */
const STYLE = `
.br-face g { animation-timing-function: steps(1, end); }
.br-blink { opacity: 0; animation: br-blink 4.2s infinite; }
.br-glance { animation: br-glance 6s infinite; }
.br-dart { animation: br-dart 1.3s infinite; }
.br-sweat { animation: br-sweat 1.6s steps(6, end) infinite; }
.br-breathe { animation: br-breathe 2.8s infinite; }
.br-talk { opacity: 0; animation: br-talk 0.26s steps(1, end) infinite; }
.br-jolt { animation: br-jolt 0.5s steps(8, end) 2 0.15s; }
.br-shock { animation: br-gone 0s 1.5s forwards; }
.br-after { opacity: 0; animation: br-show 0s 1.5s forwards; }
@keyframes br-blink { 0%, 93% { opacity: 0 } 94%, 97% { opacity: 1 } 98% { opacity: 0 } }
@keyframes br-glance { 0%, 60% { transform: translateX(0) } 64%, 74% { transform: translateX(1px) } 78% { transform: translateX(0) } }
@keyframes br-dart { 0% { transform: translateX(-1px) } 35% { transform: translateX(1px) } 70% { transform: translateX(0) } }
@keyframes br-sweat { 0% { transform: translateY(0); opacity: 1 } 80% { opacity: 1 } 100% { transform: translateY(8px); opacity: 0 } }
@keyframes br-breathe { 0%, 55% { transform: translateY(0) } 56%, 100% { transform: translateY(0.5px) } }
@keyframes br-talk { 0%, 50% { opacity: 1 } 51%, 100% { opacity: 0 } }
@keyframes br-jolt { 0%, 100% { transform: translateX(0) } 25% { transform: translateX(-1.5px) } 75% { transform: translateX(1.5px) } }
@keyframes br-gone { to { opacity: 0 } }
@keyframes br-show { to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) {
  .br-face g { animation: none !important; }
  .br-face .br-shock, .br-face .br-blink, .br-face .br-talk { opacity: 0; }
  .br-face .br-after { opacity: 1; }
}
`;

type Rects = [x: number, y: number, w: number, h: number, fill: string][];
const draw = (rects: Rects) => rects.map(([x, y, w, h, fill], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />);

/** Both eyes: white, lid line and a pupil that can move on its own. */
function eyes(pupils: "glance" | "dart" | "still" | "aside", wide = false) {
  const top = wide ? 13 : 14;
  const tall = wide ? 5 : 3;
  const size = wide ? 1 : 2;
  const move = pupils === "glance" ? "br-glance" : pupils === "dart" ? "br-dart" : undefined;
  return [11, 18].map((x) => (
    <g key={x}>
      {draw([[x, top - 1, 3, 1, LINE], [x - 1, top, 5, tall, LINE], [x, top, 3, tall, "#fff8ec"]])}
      <g className={move}>{draw([[x + (pupils === "aside" ? 2 : wide ? 1 : 1), top + (wide ? 2 : 1), pupils === "aside" ? 1 : size, size, LINE]])}</g>
    </g>
  ));
}

const brows = (hair: string, kind: "flat" | "worried" | "raised"): Rects =>
  kind === "flat"
    ? [[10, 11, 5, 1, hair], [17, 11, 5, 1, hair]]
    : kind === "worried"
      ? [[10, 12, 2, 1, hair], [12, 11, 3, 1, hair], [17, 11, 3, 1, hair], [20, 12, 2, 1, hair]]
      : [[10, 9, 5, 1, hair], [17, 9, 5, 1, hair]];

/** A pixel face on a 32×32 grid. `speech` is the latest line, and moves the mouth when it changes. */
export function RoommatePortrait({ id, mood, size, speech }: { id: RoommateId; mood: Mood; size: number; speech?: string }) {
  const { name, color } = ROOMMATES[id];
  const { skin, shade, hair, shine, lips } = LOOKS[id];
  const caught = mood === "caught";
  const talkFor = speech ? Math.min(12, Math.ceil(speech.length / 9)) : 0;

  const smile: Rects =
    id === "arjun" ? [[13, 21, 6, 2, LINE], [14, 21, 4, 1, "#fff8ec"]]
    : id === "rohan" ? [[13, 22, 5, 1, LINE], [18, 21, 1, 1, LINE]]
    : id === "kabir" ? [[13, 21, 6, 1, lips], [14, 22, 4, 1, lips], [19, 20, 1, 1, lips]]
    : [[13, 21, 1, 1, LINE], [14, 22, 4, 1, LINE], [18, 21, 1, 1, LINE]];
  const wobble: Rects = [[12, 22, 2, 1, LINE], [14, 21, 2, 1, LINE], [16, 22, 2, 1, LINE], [18, 21, 2, 1, LINE]];
  const gasp: Rects = [[14, 20, 4, 1, LINE], [13, 21, 6, 3, LINE], [14, 24, 4, 1, LINE], [15, 22, 2, 2, "#7a2630"]];
  const blush: Rects = [[9, 18, 3, 2, "#e0655f"], [20, 18, 3, 2, "#e0655f"]];
  const sweat = (x: number, y: number) => (
    <g className="br-sweat">{draw([[x + 1, y, 1, 1, LINE], [x, y + 1, 3, 3, "#8be0e8"], [x, y + 2, 1, 1, "#fff8ec"]])}</g>
  );

  return (
    <svg className="br-face" role="img" aria-label={`${name}, ${mood}`} width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges">
      <style>{STYLE}</style>
      {draw([[0, 0, 32, 32, caught ? "#c8321f" : "#f3e9d2"], [0, 22, 32, 10, caught ? "#a52a1b" : "#e6d8ba"]])}
      {/* Keyed on mood, so each reaction plays from the start. */}
      <g key={mood} className={caught ? "br-jolt" : "br-breathe"}>
        {/* Hair behind the head. */}
        {id === "kabir" && draw([[5, 7, 22, 20, LINE], [6, 8, 20, 18, hair], [7, 10, 2, 14, shine]])}
        {id === "dev" && draw([[18, 0, 10, 8, LINE], [19, 1, 8, 6, hair], [20, 2, 3, 2, shine], [6, 8, 20, 14, LINE], [7, 9, 18, 12, hair]])}

        {/* Shoulders, neck and clothes. */}
        {draw([[3, 27, 26, 5, LINE], [4, 28, 24, 4, color], [4, 28, 24, 1, "#ffffff55"], [13, 23, 6, 6, shade]])}
        {id === "arjun" && draw([[4, 28, 4, 4, skin], [24, 28, 4, 4, skin], [13, 28, 6, 1, skin], [11, 30, 10, 1, "#fff8ec"]])}
        {id === "rohan" && draw([[10, 27, 12, 2, "#8d80f0"], [13, 29, 1, 3, "#fff8ec"], [18, 29, 1, 3, "#fff8ec"]])}
        {id === "kabir" && draw([[11, 27, 4, 2, "#fff8ec"], [17, 27, 4, 2, "#fff8ec"], [15, 30, 2, 2, "#ffd05c"]])}
        {id === "dev" && draw([[13, 28, 6, 4, "#fff8ec"], [12, 28, 1, 4, LINE], [19, 28, 1, 4, LINE], [15, 30, 2, 1, LINE]])}

        {/* Head and ears, lit from the left. */}
        {draw([
          [6, 13, 3, 6, LINE], [23, 13, 3, 6, LINE], [7, 14, 2, 4, skin], [23, 14, 2, 4, shade],
          [9, 5, 14, 1, LINE], [8, 6, 16, 18, LINE], [9, 24, 14, 1, LINE], [11, 25, 10, 1, LINE],
          [9, 6, 14, 18, skin], [11, 24, 10, 1, skin], [21, 9, 2, 15, shade], [11, 23, 10, 1, shade],
          [15, 18, 2, 2, shade], [16, 16, 1, 2, shade],
        ])}

        {/* Hair in front. */}
        {id === "arjun" && draw([
          [8, 3, 16, 5, LINE], [9, 4, 14, 4, hair], [11, 4, 6, 1, shine],
          [8, 7, 16, 3, color], [8, 8, 16, 1, "#fff8ec"], [11, 24, 1, 1, shade], [14, 23, 1, 1, hair], [18, 23, 1, 1, hair],
        ])}
        {id === "rohan" && draw([
          [7, 4, 18, 6, LINE], [8, 5, 16, 4, hair], [8, 9, 3, 3, hair], [13, 9, 4, 2, hair], [20, 9, 4, 3, hair],
          [11, 5, 5, 1, shine], [10, 17, 4, 1, shade], [19, 17, 4, 1, shade],
          [8, 2, 16, 3, LINE], [9, 3, 14, 1, "#8a8494"], [4, 11, 4, 9, LINE], [24, 11, 4, 9, LINE],
          [5, 12, 2, 7, color], [25, 12, 2, 7, color], [6, 20, 1, 4, LINE], [7, 23, 5, 1, LINE], [11, 22, 2, 2, "#3b3342"],
        ])}
        {id === "kabir" && draw([
          [8, 3, 16, 4, LINE], [9, 4, 14, 4, hair], [7, 6, 4, 8, hair], [21, 6, 4, 6, hair], [9, 8, 8, 2, hair],
          [9, 10, 3, 1, hair], [11, 5, 7, 1, shine], [6, 19, 2, 3, "#ffd05c"], [24, 19, 2, 3, "#ffd05c"],
        ])}
        {id === "dev" && draw([
          [8, 3, 16, 4, LINE], [9, 4, 14, 4, hair], [8, 7, 3, 10, hair], [21, 7, 3, 7, hair], [11, 8, 4, 2, hair],
          [12, 5, 6, 1, shine], [19, 3, 5, 2, "#ec9b95"],
        ])}

        {/* The face. */}
        {!caught && (
          <g>
            {draw(brows(hair, mood === "nervous" ? "worried" : "flat"))}
            {eyes(mood === "nervous" ? "dart" : "glance")}
            <g className="br-blink">
              {draw([[10, 14, 5, 3, skin], [17, 14, 5, 3, skin], [11, 15, 3, 1, LINE], [18, 15, 3, 1, LINE]])}
            </g>
            {draw(mood === "nervous" ? wobble : smile)}
            {mood === "nervous" && sweat(23, 7)}
          </g>
        )}
        {caught && (
          <>
            <g className="br-shock">
              {draw(brows(hair, "raised"))}
              {eyes("still", true)}
              {draw(gasp)}
              {sweat(24, 6)}
              {draw([[3, 4, 2, 4, "#fff8ec"], [3, 9, 2, 2, "#fff8ec"], [28, 3, 2, 4, "#fff8ec"], [28, 8, 2, 2, "#fff8ec"]])}
            </g>
            {/* Then the sheepish part. */}
            <g className="br-after">
              {draw(blush)}
              {draw(brows(hair, "worried"))}
              {eyes("aside")}
              {draw([[13, 22, 6, 1, LINE], [12, 21, 1, 1, LINE], [19, 21, 1, 1, LINE]])}
              {sweat(23, 7)}
            </g>
          </>
        )}
        {id === "dev" && draw([
          [10, 13, 5, 1, "#3b3342"], [10, 17, 5, 1, "#3b3342"], [10, 14, 1, 3, "#3b3342"], [14, 14, 1, 3, "#3b3342"],
          [17, 13, 5, 1, "#3b3342"], [17, 17, 5, 1, "#3b3342"], [17, 14, 1, 3, "#3b3342"], [21, 14, 1, 3, "#3b3342"],
          [15, 14, 2, 1, "#3b3342"],
        ])}
        {id === "kabir" && !caught && draw([[9, 13, 1, 1, LINE], [22, 13, 1, 1, LINE]])}

        {!caught && talkFor > 0 && (
          <g key={speech} className="br-talk" style={{ animationIterationCount: talkFor }}>
            {draw([[12, 21, 8, 2, skin], [14, 20, 4, 1, LINE], [13, 21, 6, 2, LINE], [14, 23, 4, 1, LINE], [15, 22, 2, 1, "#b2414c"]])}
          </g>
        )}
      </g>
    </svg>
  );
}
