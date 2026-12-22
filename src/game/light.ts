import type * as Phaser from "phaser";
import { C, box, chunk, glow } from "./art";
import type { RoomId } from "@/lib/types";
import { ROOM_RECTS } from "./world";

/**
 * Windows, the sun coming through them, and the one room that keeps it out.
 * Windows only go in outer walls: the top of the upper rooms, the bottom of the lower ones and the two ends
 * of the open plan.
 */
type G = Phaser.GameObjects.Graphics;
type Side = "top" | "bottom" | "left" | "right";

const WINDOWS: { room: RoomId; side: Side; at: number; size: number; curtain: number }[] = [
  { room: "arjun_room", side: "top", at: 40, size: 28, curtain: 0xd9583b },
  { room: "arjun_room", side: "top", at: 176, size: 28, curtain: 0xd9583b },
  { room: "bathroom", side: "top", at: 40, size: 28, curtain: 0x8fc4c0 },
  { room: "bathroom", side: "top", at: 176, size: 28, curtain: 0x8fc4c0 },
  { room: "kabir_room", side: "bottom", at: 118, size: 44, curtain: 0xf08ab0 },
  { room: "dev_room", side: "bottom", at: 92, size: 44, curtain: 0x5a9e4b },
  { room: "your_room", side: "bottom", at: 98, size: 44, curtain: 0xe0a526 },
  { room: "living_room", side: "left", at: 36, size: 52, curtain: 0xa9493c },
  { room: "kitchen", side: "right", at: 40, size: 48, curtain: 0xe0a526 },
];

const SKY = 0xbfe6f2, SKY_LOW = 0xfff0c2, SUN = 0xffe3a0;

/** The window's rectangle in world pixels, inside its 16px wall. */
function frame({ room, side, at, size }: (typeof WINDOWS)[number]) {
  const r = ROOM_RECTS[room];
  if (side === "top") return { x: r.x + at, y: r.y + 2, w: size, h: 12 };
  if (side === "bottom") return { x: r.x + at, y: r.y + r.h - 13, w: size, h: 11 };
  return { x: side === "left" ? r.x + 3 : r.x + r.w - 13, y: r.y + at, w: 10, h: size };
}

export function drawWindows(g: G) {
  for (const window of WINDOWS) {
    const { x, y, w, h } = frame(window);
    const wide = w > h;
    chunk(g, C.cream, x - 1, y - 1, w + 2, h + 2);
    box(g, SKY, x + 1, y + 1, w - 2, h - 2);
    if (wide) {
      box(g, SKY_LOW, x + 1, y + h - 5, w - 2, 4);
      box(g, C.leaf, x + 3, y + h - 4, 7, 3);
      box(g, C.cream, x + w / 2 - 1, y + 1, 2, h - 2);
      box(g, 0xffffff, x + 4, y + 2, 2, 5, 0.8);
      for (const cx of [x - 4, x + w - 1]) {
        chunk(g, window.curtain, cx, y - 2, 5, h + 4);
        box(g, C.line, cx + 2, y, 1, h, 0.3);
      }
      box(g, C.woodLight, x - 2, y + h, w + 4, 2);
    } else {
      box(g, C.cream, x + 1, y + h / 2 - 1, w - 2, 2);
      box(g, 0xffffff, x + 2, y + 4, 5, 2, 0.8);
      for (const cy of [y - 5, y + h - 1]) chunk(g, window.curtain, x - 2, cy, w + 4, 6);
    }
  }
  // Ben's blinds are down and staying down.
  for (const at of [40, 176]) {
    const p = ROOM_RECTS.rohan_room;
    chunk(g, 0x2a2533, p.x + at, p.y + 2, 28, 12);
    for (let dy = 4; dy < 13; dy += 3) box(g, 0x46405a, p.x + at + 2, p.y + dy, 24, 1);
  }
}

/** Two soft beams per window, with the shadow of the middle bar between them. */
export function drawSunlight(g: G) {
  for (const window of WINDOWS) {
    const { x, y, w, h } = frame(window);
    const { side } = window;
    const wide = side === "top" || side === "bottom";
    const reach = side === "top" ? 66 : side === "bottom" ? -58 : side === "left" ? 72 : -72;
    for (const [inset, alpha] of [[0, 0.09], [3, 0.09], [6, 0.07]]) {
      for (const half of [0, 1]) {
        const length = (wide ? w : h) / 2;
        const a = (wide ? x : y) + half * length + 1 + inset / 2;
        const b = a + length - 2 - inset;
        const far = reach * (1 - inset / 20);
        const slant = 22;
        const edge = side === "top" ? y + h + 2 : side === "bottom" ? y - 1 : side === "left" ? x + w + 3 : x - 3;
        g.fillStyle(SUN, alpha);
        if (wide) {
          g.fillTriangle(a, edge, b, edge, b + slant, edge + far);
          g.fillTriangle(a, edge, b + slant, edge + far, a + slant, edge + far);
        } else {
          g.fillTriangle(edge, a, edge, b, edge + far, b + slant);
          g.fillTriangle(edge, a, edge + far, b + slant, edge + far, a + slant);
        }
      }
    }
  }
}

/** Drawn over everything in Ben's room: the dark, then what his screens light up. */
export function drawDark(g: G) {
  const r = ROOM_RECTS.rohan_room;
  box(g, 0x0d0a24, r.x + 16, r.y, r.w - 32, r.h - 16, 0.46);
  for (const [color, alpha, spread] of [[0x66d9ff, 0.07, 26], [0x66d9ff, 0.08, 14], [0x9a7bff, 0.1, 4]]) {
    box(g, color, r.x + 42 - spread, r.y + 6, 46 + spread * 2, 30 + spread, alpha);
  }
  // An LED strip along the top of the wall, because of course.
  for (let x = 18; x < 222; x += 4) box(g, x % 8 ? 0x9a7bff : 0x66d9ff, r.x + x, r.y + 15, 3, 1, 0.9);
  glow(g, r.x + 66, r.y + 24, 34);
}

/** Dust floating in the sunbeams. */
export const motes = WINDOWS.map((window, n) => {
  const { x, y, w, h } = frame(window);
  const { side } = window;
  return {
    depth: 900,
    draw: (g: G, tick: number) => {
      for (let i = 0; i < 4; i++) {
        const drift = (tick + i * 9 + n * 5) % 36;
        const along = ((i * 13 + n * 7) % 24) + drift / 3;
        const into = 8 + drift;
        const px = side === "left" ? x + w + into : side === "right" ? x - into : x + along + into / 3;
        const py = side === "top" ? y + h + into : side === "bottom" ? y - into : y + along + into / 3;
        box(g, 0xfff6d8, Math.round(px), Math.round(py), 1, 1, drift < 6 || drift > 30 ? 0.3 : 0.8);
      }
    },
  };
});
