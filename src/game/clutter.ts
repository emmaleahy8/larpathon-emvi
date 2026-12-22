import type * as Phaser from "phaser";
import { C, box, chunk, glow } from "./art";
import type { RoomId } from "@/lib/types";
import { ROOM_RECTS, toWorld } from "./world";

/**
 * The lived-in details. None of it blocks you or can be searched. Positions are inside the room.
 * Internal ids: arjun = gym bro, rohan = shortcut specialist, kabir = group chat queen, dev = reluctant yes.
 */
type G = Phaser.GameObjects.Graphics;
type Draw = (g: G, x: number, y: number) => void;

const PINK = 0xf08ab0, BLUE = 0x4f7fc4, PURPLE = 0x6c5ce7, ORANGE = 0xe8833a, PASTA = 0xf0c95a;
const CARD = 0xb98a56, BLACK = 0x231a1a, GREY = 0x8d8a92;

// Small things, drawn from their top left.
const poster = (color: number, w = 14, h = 12, art = C.cream): Draw => (g, x, y) => {
  chunk(g, color, x, y, w, h);
  box(g, art, x + 3, y + 3, w - 6, 2);
  box(g, art, x + 4, y + 7, w - 8, h - 10, 0.6);
};
const photo: Draw = (g, x, y) => {
  chunk(g, C.cream, x, y, 8, 9);
  box(g, BLUE, x + 2, y + 2, 4, 4);
};
const note = (color: number): Draw => (g, x, y) => {
  box(g, color, x, y, 5, 5);
  box(g, C.line, x + 1, y + 2, 3, 1, 0.5);
};
const chart: Draw = (g, x, y) => {
  chunk(g, C.cream, x, y, 22, 12);
  [3, 5, 4, 7, 8].forEach((h, i) => box(g, C.red, x + 3 + i * 4, y + 10 - h, 2, h));
};
const calendar: Draw = (g, x, y) => {
  chunk(g, C.cream, x, y, 20, 13);
  box(g, C.red, x + 1, y + 1, 18, 3);
  for (let i = 0; i < 12; i++) box(g, i % 5 === 1 ? BLUE : i % 3 ? C.red : C.line, x + 3 + (i % 6) * 3, y + 6 + Math.floor(i / 6) * 3, 2, 2);
};
const garment = (color: number): Draw => (g, x, y) => {
  box(g, C.line, x + 1, y + 1, 13, 7, 0.25);
  box(g, color, x, y + 2, 11, 5);
  box(g, color, x + 3, y, 6, 8);
  box(g, color, x + 9, y + 4, 5, 3);
  box(g, C.cream, x + 4, y + 2, 3, 1, 0.5);
};
const pile = (...colors: number[]): Draw => (g, x, y) => {
  colors.forEach((color, i) => garment(color)(g, x + ((i * 7) % 13) - 4, y + ((i * 5) % 9) - i));
};
const sock = (color: number): Draw => (g, x, y) => {
  box(g, color, x, y, 3, 5);
  box(g, color, x, y + 4, 6, 3);
  box(g, C.red, x, y, 3, 1);
};
const paper: Draw = (g, x, y) => {
  box(g, C.line, x + 1, y + 1, 8, 10, 0.2);
  box(g, C.cream, x, y, 8, 10);
  for (let i = 2; i < 9; i += 2) box(g, C.line, x + 1, y + i, i === 8 ? 3 : 6, 1, 0.4);
};
const ball: Draw = (g, x, y) => {
  chunk(g, C.white, x, y, 5, 5);
  box(g, GREY, x + 2, y + 2, 2, 1);
};
const can = (color: number): Draw => (g, x, y) => {
  chunk(g, color, x, y, 5, 7);
  box(g, C.steel, x + 1, y + 1, 3, 1);
};
const bottle = (color: number): Draw => (g, x, y) => {
  box(g, C.line, x + 1, y - 2, 3, 3);
  chunk(g, color, x, y, 5, 10);
  box(g, C.cream, x + 1, y + 4, 3, 2);
};
const mug = (color: number): Draw => (g, x, y) => {
  chunk(g, color, x, y, 6, 6);
  box(g, color, x + 6, y + 2, 2, 2);
  box(g, C.woodDark, x + 1, y + 1, 4, 1);
};
const pizzaBox: Draw = (g, x, y) => {
  chunk(g, CARD, x, y, 18, 12);
  box(g, C.red, x + 6, y + 4, 6, 4);
  box(g, C.cream, x + 2, y + 2, 4, 1);
};
const spaghetti: Draw = (g, x, y) => {
  chunk(g, C.white, x, y, 14, 9);
  box(g, PASTA, x + 2, y + 2, 10, 5);
  box(g, PASTA, x + 11, y + 6, 2, 4);
  box(g, C.red, x + 5, y + 3, 4, 2);
  box(g, C.steel, x + 10, y - 2, 1, 7);
};
const tub: Draw = (g, x, y) => {
  chunk(g, C.water, x, y, 11, 8);
  box(g, C.leaf, x + 2, y + 2, 3, 3);
  box(g, ORANGE, x + 6, y + 3, 3, 3);
};
const protein: Draw = (g, x, y) => {
  chunk(g, BLACK, x, y, 10, 13);
  box(g, C.red, x + 1, y + 4, 8, 5);
  box(g, C.cream, x + 3, y + 6, 4, 1);
};
const dumbbell: Draw = (g, x, y) => {
  box(g, C.steel, x + 3, y + 2, 8, 2);
  chunk(g, C.steelDark, x, y, 4, 6);
  chunk(g, C.steelDark, x + 10, y, 4, 6);
};
const matt = (color: number, w: number, h: number): Draw => (g, x, y) => {
  chunk(g, color, x, y, w, h);
  for (let dx = 4; dx < w - 3; dx += 8) box(g, C.cream, x + dx, y + 2, 1, h - 4, 0.3);
};
const parcel: Draw = (g, x, y) => {
  chunk(g, CARD, x, y, 13, 11);
  box(g, C.cream, x + 5, y + 1, 3, 9);
};
const bag = (color: number): Draw => (g, x, y) => {
  box(g, C.line, x + 3, y - 3, 6, 1);
  box(g, C.line, x + 3, y - 3, 1, 4);
  box(g, C.line, x + 8, y - 3, 1, 4);
  chunk(g, color, x, y, 12, 10);
};
const heel = (color: number): Draw => (g, x, y) => {
  box(g, color, x, y + 2, 7, 3);
  box(g, color, x + 4, y, 3, 3);
  box(g, color, x, y + 5, 1, 3);
};
const magazine: Draw = (g, x, y) => {
  chunk(g, PINK, x, y, 11, 13);
  box(g, C.cream, x + 2, y + 2, 7, 2);
  box(g, C.skin, x + 3, y + 5, 5, 6);
};
const cable = (w: number): Draw => (g, x, y) => {
  for (let dx = 0; dx < w; dx += 6) box(g, C.line, x + dx, y + ((dx / 6) % 2) * 3, 7, 1);
};
const controller: Draw = (g, x, y) => {
  chunk(g, BLACK, x, y, 14, 7);
  box(g, C.red, x + 9, y + 2, 2, 2);
  box(g, C.cream, x + 3, y + 2, 2, 2);
};
const cushion = (color: number): Draw => (g, x, y) => {
  chunk(g, color, x, y, 13, 11);
  box(g, C.cream, x + 5, y + 4, 3, 3, 0.7);
};
const books: Draw = (g, x, y) => {
  chunk(g, BLUE, x, y + 4, 15, 6);
  chunk(g, C.red, x + 1, y, 13, 5);
};
const roll: Draw = (g, x, y) => {
  chunk(g, C.white, x, y, 7, 6);
  box(g, CARD, x + 2, y + 1, 3, 2);
};
const puddle: Draw = (g, x, y) => {
  box(g, C.water, x + 2, y, 14, 7, 0.7);
  box(g, C.water, x, y + 2, 20, 3, 0.7);
};
const crumbs: Draw = (g, x, y) => {
  for (const [dx, dy] of [[0, 0], [5, 3], [11, 1], [3, 7], [14, 6], [9, 9]]) box(g, C.woodDark, x + dx, y + dy, 2, 1);
};
const fairyLights = (w: number): Draw => (g, x, y) => {
  for (let dx = 0; dx <= w; dx += 8) box(g, C.line, x + dx, y + (dx % 16 ? 2 : 0), 8, 1);
};

/** Things on the floor and walls: [room, x, y, drawing]. Wall things in the open plan sit above y 0. */
const FLAT: [RoomId, number, number, Draw][] = [
  // Gym bro: tracked, portioned and framed.
  ["arjun_room", 70, 3, chart],
  ["arjun_room", 150, 2, poster(C.mustard, 18, 13, C.line)], // a framed personal best
  ["arjun_room", 126, 3, note(PASTA)],
  ["arjun_room", 134, 6, note(PINK)],
  ["arjun_room", 20, 78, matt(BLUE, 40, 26)],
  ["arjun_room", 112, 20, protein],
  ["arjun_room", 126, 22, protein],
  ["arjun_room", 52, 40, bottle(C.water)],
  ["arjun_room", 96, 96, dumbbell],
  ["arjun_room", 158, 44, tub],
  ["arjun_room", 160, 54, tub],
  ["arjun_room", 172, 48, tub],
  ["arjun_room", 156, 94, sock(C.white)],
  ["arjun_room", 196, 96, garment(C.red)],
  ["arjun_room", 108, 106, paper],

  // Shortcut specialist: laundry everywhere and a second, slightly nearer bed.
  ["rohan_room", 112, 3, note(PASTA)],
  ["rohan_room", 120, 6, note(C.water)],
  ["rohan_room", 130, 3, note(PINK)],
  ["rohan_room", 156, 17, matt(GREY, 32, 16)],
  ["rohan_room", 160, 19, garment(PURPLE)],
  ["rohan_room", 134, 82, pile(BLUE, C.red, C.white, PURPLE, C.leaf)],
  ["rohan_room", 186, 88, pile(GREY, ORANGE, BLUE, C.white)],
  ["rohan_room", 58, 96, pile(C.white, PURPLE, GREY)],
  ["rohan_room", 200, 72, garment(C.leaf)],
  ["rohan_room", 104, 92, sock(C.white)],
  ["rohan_room", 120, 100, sock(BLUE)],
  ["rohan_room", 76, 72, controller],
  ["rohan_room", 98, 38, can(C.leaf)],
  ["rohan_room", 105, 40, can(C.red)],
  ["rohan_room", 100, 48, can(C.leaf)],
  ["rohan_room", 160, 104, pizzaBox],
  ["rohan_room", 30, 40, cable(48)],
  ["rohan_room", 150, 68, pizzaBox],

  // Group chat queen: pink, photos and two guest lists.
  ["kabir_room", 20, 2, photo],
  ["kabir_room", 30, 4, photo],
  ["kabir_room", 40, 2, photo],
  ["kabir_room", 50, 5, photo],
  ["kabir_room", 60, 2, photo],
  ["kabir_room", 72, 2, paper],
  ["kabir_room", 82, 3, paper],
  ["kabir_room", 152, 2, poster(PINK, 16, 13)],
  ["kabir_room", 172, 3, poster(C.red, 13, 11)],
  ["kabir_room", 192, 2, poster(PINK, 13, 12, C.line)],
  ["kabir_room", 148, 17, fairyLights(64)],
  ["kabir_room", 58, 62, matt(PINK, 44, 24)],
  ["kabir_room", 106, 98, heel(C.red)],
  ["kabir_room", 116, 101, heel(C.red)],
  ["kabir_room", 130, 96, heel(BLACK)],
  ["kabir_room", 141, 99, heel(BLACK)],
  ["kabir_room", 160, 94, bag(PINK)],
  ["kabir_room", 176, 98, bag(C.cream)],
  ["kabir_room", 150, 68, magazine],
  ["kabir_room", 164, 74, magazine],
  ["kabir_room", 46, 36, garment(PINK)],
  ["kabir_room", 20, 44, mug(PINK)],

  // Reluctant yes: every promise written down, other people's parcels everywhere.
  ["dev_room", 22, 2, calendar],
  ["dev_room", 46, 3, calendar],
  ["dev_room", 150, 3, note(PASTA)],
  ["dev_room", 158, 7, note(PINK)],
  ["dev_room", 166, 2, note(C.water)],
  ["dev_room", 174, 6, note(PASTA)],
  ["dev_room", 186, 2, poster(C.leafDark, 15, 12)],
  ["dev_room", 62, 92, parcel],
  ["dev_room", 76, 98, parcel],
  ["dev_room", 68, 86, parcel],
  ["dev_room", 192, 62, bag(C.water)],
  ["dev_room", 206, 68, bag(ORANGE)],
  ["dev_room", 186, 96, ball],
  ["dev_room", 196, 102, ball],
  ["dev_room", 178, 106, ball],
  ["dev_room", 54, 46, matt(C.cream, 8, 6)],
  ["dev_room", 54, 54, matt(C.cream, 8, 6)],
  ["dev_room", 142, 62, paper],

  // Yours.
  ["your_room", 70, 2, poster(BLUE, 16, 13)],
  ["your_room", 92, 4, photo],
  ["your_room", 158, 2, poster(ORANGE, 14, 12)],
  ["your_room", 56, 76, bag(C.leafDark)],
  ["your_room", 148, 94, books],
  ["your_room", 172, 56, garment(BLUE)],
  ["your_room", 20, 80, sock(C.white)],
  ["your_room", 100, 100, paper],

  // Bathroom: four people, one mirror, no one buys paper.
  ["bathroom", 146, 2, matt(C.water, 26, 12)],
  ["bathroom", 90, 9, matt(C.steel, 14, 3)],
  ["bathroom", 92, 10, matt(PINK, 9, 8)],
  ["bathroom", 26, 3, note(C.water)],
  ["bathroom", 40, 66, puddle],
  ["bathroom", 116, 62, matt(PURPLE, 30, 14)],
  ["bathroom", 180, 30, roll],
  ["bathroom", 184, 38, roll],
  ["bathroom", 178, 46, roll],
  ["bathroom", 150, 96, garment(C.red)],
  ["bathroom", 196, 88, garment(C.white)],
  ["bathroom", 86, 22, bottle(PINK)],
  ["bathroom", 94, 24, bottle(C.leaf)],
  ["bathroom", 20, 92, bottle(ORANGE)],
  ["bathroom", 208, 66, sock(GREY)],

  // Living room.
  ["living_room", 26, -14, poster(C.red, 16, 13)],
  ["living_room", 48, -13, poster(BLUE, 13, 11)],
  ["living_room", 66, -15, poster(C.mustard, 18, 14, C.line)],
  ["living_room", 90, -13, photo],
  ["living_room", 160, -14, calendar],
  ["living_room", 188, -15, poster(PURPLE, 15, 14)],
  ["living_room", 210, -13, poster(C.leaf, 13, 11)],
  ["living_room", 300, -14, poster(ORANGE, 17, 13)],
  ["living_room", 322, -13, photo],
  ["living_room", 334, -15, photo],
  ["living_room", 228, 1, fairyLights(120)],
  ["living_room", 204, 62, cushion(C.leaf)],
  ["living_room", 318, 94, cushion(C.mustard)],
  ["living_room", 262, 96, controller],
  ["living_room", 280, 100, cable(36)],
  ["living_room", 216, 104, pizzaBox],
  ["living_room", 110, 66, can(C.red)],
  ["living_room", 108, 80, sock(PINK)],
  ["living_room", 352, 66, magazine],
  ["living_room", 362, 100, crumbs],
  ["living_room", 76, 100, bag(CARD)],
  ["living_room", 40, 96, can(C.leaf)],

  // Kitchen: a rota nobody reads and recycling nobody takes out.
  ["kitchen", 30, -14, calendar],
  ["kitchen", 56, -13, note(PASTA)],
  ["kitchen", 64, -10, note(PINK)],
  ["kitchen", 152, -15, poster(C.leafDark, 18, 14)],
  ["kitchen", 176, -13, paper],
  ["kitchen", 198, 34, bottle(C.leaf)],
  ["kitchen", 205, 36, bottle(C.water)],
  ["kitchen", 212, 33, bottle(C.leafDark)],
  ["kitchen", 196, 50, parcel],
  ["kitchen", 210, 54, can(C.red)],
  ["kitchen", 204, 62, can(C.steelDark)],
  ["kitchen", 118, 34, crumbs],
  ["kitchen", 74, 30, puddle],
  ["kitchen", 20, 96, bag(GREY)],
  ["kitchen", 196, 100, pizzaBox],
];

/** Things sitting on furniture. `base` is that furniture's bottom edge, so they layer with it. */
const TOPS: { room: RoomId; base: number; x: number; y: number; draw: Draw }[] = [
  { room: "rohan_room", base: 60, x: 150, y: 41, draw: spaghetti },
  { room: "rohan_room", base: 60, x: 170, y: 42, draw: can(C.leaf) },
  { room: "kabir_room", base: 110, x: 59, y: 93, draw: bottle(PINK) },
  { room: "kabir_room", base: 110, x: 68, y: 96, draw: bottle(PURPLE) },
  { room: "kabir_room", base: 110, x: 86, y: 97, draw: mug(C.cream) },
  { room: "dev_room", base: 92, x: 180, y: 74, draw: paper },
  { room: "dev_room", base: 92, x: 190, y: 76, draw: mug(C.leaf) },
  { room: "living_room", base: 50, x: 249, y: 34, draw: pizzaBox },
  { room: "living_room", base: 50, x: 270, y: 35, draw: can(C.red) },
  { room: "living_room", base: 78, x: 62, y: 52, draw: books },
  { room: "living_room", base: 78, x: 80, y: 56, draw: mug(BLUE) },
  { room: "living_room", base: 90, x: 272, y: 61, draw: garment(PURPLE) },
  { room: "living_room", base: 78, x: 398, y: 50, draw: tub },
  { room: "living_room", base: 78, x: 424, y: 56, draw: mug(PINK) },
  { room: "kitchen", base: 24, x: 30, y: 6, draw: note(C.water) },
  { room: "kitchen", base: 24, x: 37, y: 13, draw: note(PINK) },
  { room: "kitchen", base: 24, x: 58, y: 4, draw: (g, x, y) => { chunk(g, C.steelDark, x, y, 13, 8); box(g, C.red, x + 2, y + 1, 9, 2); box(g, C.line, x + 12, y + 3, 6, 2); } },
  { room: "kitchen", base: 24, x: 176, y: 4, draw: (g, x, y) => { for (let i = 0; i < 4; i++) chunk(g, C.white, x, y + 9 - i * 3, 15, 5); box(g, C.red, x + 3, y + 1, 5, 2); } },
  { room: "kitchen", base: 24, x: 194, y: 6, draw: bottle(C.white) },
  { room: "kitchen", base: 88, x: 112, y: 65, draw: spaghetti },
  { room: "kitchen", base: 88, x: 132, y: 68, draw: mug(C.red) },
  { room: "kitchen", base: 88, x: 142, y: 62, draw: bottle(ORANGE) },
];

export function drawClutter(g: G) {
  for (const [room, x, y, draw] of FLAT) {
    const p = toWorld(room, { x, y });
    draw(g, p.x, p.y);
  }
  // Extra pools of light: fairy lights and the dresser mirror.
  glow(g, ROOM_RECTS.kabir_room.x + 70, ROOM_RECTS.kabir_room.y + 90, 50);
}

export const tops = TOPS.map(({ room, base, x, y, draw }) => {
  const p = toWorld(room, { x, y });
  return { depth: ROOM_RECTS[room].y + base + 0.5, draw: (g: G) => draw(g, p.x, p.y) };
});

const bulbs = (room: RoomId, x: number, y: number, w: number) => (g: G, tick: number) => {
  const p = toWorld(room, { x, y });
  for (let i = 0; i * 8 <= w; i++) box(g, [PASTA, PINK, C.water][i % 3], p.x + i * 8 + 3, p.y + (i % 2 ? 3 : 1), 3, 3, (i + tick) % 3 ? 1 : 0.35);
};
const steam = (room: RoomId, x: number, y: number) => (g: G, tick: number) => {
  const p = toWorld(room, { x, y });
  for (let i = 0; i < 3; i++) box(g, C.white, p.x + ((tick + i) % 2) * 3, p.y - i * 4 - (tick % 2), 2, 3, 0.55 - i * 0.15);
};
const screen = (room: RoomId, x: number, y: number, w: number) => (g: G, tick: number) => {
  const p = toWorld(room, { x, y });
  const color = [BLUE, C.leaf, ORANGE, PURPLE][Math.floor(tick / 3) % 4];
  box(g, color, p.x, p.y, w, 8, 0.45);
  box(g, C.cream, p.x + ((tick * 3) % (w - 4)), p.y + 3 + (tick % 2) * 2, 4, 2);
};

/** Small movements that make the flat feel occupied. `tick` goes up a few times a second. */
export const ambient: { depth: number; draw: (g: G, tick: number) => void }[] = [
  { depth: -0.5, draw: bulbs("living_room", 228, 1, 120) },
  { depth: ROOM_RECTS.kabir_room.y + 18, draw: bulbs("kabir_room", 148, 17, 64) },
  { depth: ROOM_RECTS.living_room.y + 18.6, draw: screen("living_room", 247, 4, 34) },
  { depth: ROOM_RECTS.rohan_room.y + 36.6, draw: screen("rohan_room", 44, 6, 18) },
  { depth: ROOM_RECTS.kitchen.y + 24.8, draw: steam("kitchen", 63, 1) },
  { depth: ROOM_RECTS.living_room.y + 78.8, draw: steam("living_room", 82, 52) },
];
