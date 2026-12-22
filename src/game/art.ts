import * as Phaser from "phaser";
import { ROOMMATES } from "@/lib/constants";
import type { RoomId, RoommateId } from "@/lib/types";
import { DOOR, ROOM_IDS, ROOM_RECTS, TILE, WALLS, isOpenPlan, toWorld, type Furniture, type FurnitureKind } from "./world";

/** Warm lamplight colours, drawn with flat rectangles only. */
export const C = {
  night: 0x1f1b24, line: 0x2b1b1a, wall: 0x6e3f37, wallTop: 0x955846, cream: 0xf3e9d2, mustard: 0xe0a526,
  wood: 0xa9683f, woodDark: 0x7c472d, woodLight: 0xc98a54, steel: 0x9aa0a6, steelDark: 0x5d6268,
  white: 0xece4d6, water: 0x8fc4c0, leaf: 0x5a9e4b, leafDark: 0x3c7138, red: 0xc8321f, pink: 0xe4738a,
  screen: 0x8be0e8, skin: 0xe8b08a, hair: 0x4a2c22,
};

/** Floor, second floor shade, and the flat colour used when zoomed out. */
const FLOORS: Record<RoomId, { a: number; b: number; flat: number; tiled?: boolean }> = {
  arjun_room: { a: 0xc08457, b: 0xb5784d, flat: 0xb8694a },
  rohan_room: { a: 0x8d6a86, b: 0x84617d, flat: 0x846089 },
  bathroom: { a: 0xcfd9c8, b: 0xbccab9, flat: 0x8fab9c, tiled: true },
  living_room: { a: 0xc9925c, b: 0xbf8753, flat: 0xc08a50 },
  kabir_room: { a: 0x9b8a62, b: 0x917f59, flat: 0x5f857f },
  dev_room: { a: 0xc59a62, b: 0xbb8f59, flat: 0x7f9a55 },
  kitchen: { a: 0xead9b4, b: 0xd9b98c, flat: 0xc9a05a, tiled: true },
  your_room: { a: 0xb98560, b: 0xac7955, flat: 0xb07a52 },
};

type G = Phaser.GameObjects.Graphics;

export function box(g: G, color: number, x: number, y: number, w: number, h: number, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

/** A rectangle with a dark outline and notched corners. */
export function chunk(g: G, color: number, x: number, y: number, w: number, h: number) {
  box(g, C.line, x + 1, y, w - 2, h);
  box(g, C.line, x, y + 1, w, h - 2);
  box(g, color, x + 1, y + 1, w - 2, h - 2);
}

export function glow(g: G, x: number, y: number, size: number) {
  for (const k of [1, 0.66, 0.36]) {
    const s = size * k;
    box(g, 0xffd27a, x - s / 2, y - s / 3, s, (s * 2) / 3, 0.09);
    box(g, 0xffd27a, x - s / 3, y - s / 2, (s * 2) / 3, s, 0.09);
  }
}

export function drawFloors(g: G) {
  for (const id of ROOM_IDS) {
    const { x, y, w, h } = ROOM_RECTS[id];
    const floor = FLOORS[id];
    box(g, floor.a, x, y, w, h);
    if (floor.tiled) {
      for (let ty = 0; ty < h; ty += TILE)
        for (let tx = (ty / TILE) % 2 ? TILE : 0; tx < w; tx += TILE * 2) box(g, floor.b, x + tx, y + ty, TILE, TILE);
    } else {
      for (let ty = 0; ty < h; ty += 8) {
        box(g, floor.b, x, y + ty + 7, w, 1);
        for (let tx = (ty * 5) % 48; tx < w; tx += 48) box(g, floor.b, x + tx, y + ty, 1, 8);
      }
    }
    // Doormat shows where the door is.
    if (!isOpenPlan(id)) box(g, C.woodDark, x + DOOR.x + 2, y === 0 ? y + h - TILE - 5 : y + TILE + 1, DOOR.w - 4, 4, 0.7);
  }
  const rug = (room: RoomId, x: number, y: number, w: number, h: number, color: number) => {
    const p = toWorld(room, { x, y });
    chunk(g, color, p.x, p.y, w, h);
    box(g, C.cream, p.x + 3, p.y + 3, w - 6, 1, 0.5);
    box(g, C.cream, p.x + 3, p.y + h - 4, w - 6, 1, 0.5);
  };
  rug("living_room", 214, 30, 100, 62, 0xa9493c);
  rug("arjun_room", 70, 48, 70, 40, 0x93432f);
  rug("rohan_room", 40, 40, 90, 46, 0x4b3f7a);
  rug("kabir_room", 80, 46, 76, 46, 0x2f6a72);
  rug("dev_room", 76, 46, 84, 44, 0x4a7d40);
  rug("your_room", 76, 48, 90, 44, 0x9a6a2a);
  rug("bathroom", 30, 50, 50, 14, C.water);
}

export function drawWalls(g: G) {
  for (const w of WALLS) box(g, C.line, w.x - 1, w.y - 1, w.w + 2, w.h + 2);
  for (const w of WALLS) {
    box(g, C.wall, w.x, w.y, w.w, w.h);
    box(g, C.wallTop, w.x, w.y, w.w, Math.min(w.h, 5));
  }
}

/** Little extras with no collision: windows, posters and lamp light. */
export function drawDecor(g: G) {
  for (const id of ["arjun_room", "rohan_room", "bathroom"] as const) {
    for (const x of [46, 176]) {
      const p = toWorld(id, { x, y: 4 });
      chunk(g, 0xffc56e, p.x, p.y, 20, 10);
      box(g, C.line, p.x + 9, p.y + 1, 2, 8);
    }
  }
  const poster = (room: RoomId, x: number, color: number) => {
    const p = toWorld(room, { x, y: 3 });
    chunk(g, color, p.x, p.y, 14, 12);
    box(g, C.cream, p.x + 3, p.y + 3, 8, 2);
  };
  poster("arjun_room", 108, C.red);
  poster("rohan_room", 140, 0x6c5ce7);
  const light = (room: RoomId, x: number, y: number, size: number) => {
    const p = toWorld(room, { x, y });
    glow(g, p.x, p.y, size);
  };
  light("living_room", 317, 70, 90);
  light("arjun_room", 120, 56, 80);
  light("rohan_room", 66, 36, 60);
  light("kabir_room", 190, 30, 60);
  light("dev_room", 118, 62, 90);
  light("kitchen", 120, 66, 90);
  light("your_room", 90, 40, 70);
  light("bathroom", 120, 56, 70);
}

/** Each drawing gets its footprint, so art can rise above y. */
const PIECES: Record<FurnitureKind, (g: G, x: number, y: number, w: number, h: number, color: number) => void> = {
  bed: (g, x, y, w, h, color) => {
    chunk(g, C.woodDark, x, y - 4, w, h + 4);
    chunk(g, C.white, x + 2, y, w - 4, h - 2);
    chunk(g, C.cream, x + 5, y + 2, w - 10, 9);
    chunk(g, color, x + 2, y + 15, w - 4, h - 17);
    box(g, C.cream, x + 3, y + 18, w - 6, 3);
  },
  weights: (g, x, y, w, h) => {
    box(g, C.steel, x + 4, y + 6, w - 8, 3);
    for (const dx of [0, 6, w - 11, w - 5]) chunk(g, C.steelDark, x + dx, y, 5, h);
  },
  bench: (g, x, y, w) => {
    box(g, C.line, x + 4, y + 8, 3, 10);
    box(g, C.line, x + w - 7, y + 8, 3, 10);
    chunk(g, C.red, x, y + 2, w, 9);
  },
  gym_bag: (g, x, y, w, h) => {
    box(g, C.line, x + 8, y - 4, w - 16, 3);
    chunk(g, 0x3f5f8a, x, y - 1, w, h + 1);
    box(g, C.mustard, x + 1, y + 5, w - 2, 2);
  },
  bin: (g, x, y, w, h) => {
    chunk(g, C.steel, x, y - 2, w, h + 2);
    chunk(g, C.steelDark, x - 1, y - 4, w + 2, 4);
    box(g, C.steelDark, x + 3, y + 3, 1, h - 6);
    box(g, C.steelDark, x + w - 4, y + 3, 1, h - 6);
  },
  gaming_desk: (g, x, y, w, h) => {
    chunk(g, 0x3b3342, x, y, w, h);
    for (const dx of [8, 36]) {
      chunk(g, C.line, x + dx, y - 14, 22, 15);
      box(g, C.screen, x + dx + 2, y - 12, 18, 10);
      box(g, C.cream, x + dx + 4, y - 10, 8, 2);
    }
    box(g, C.pink, x + 20, y + 8, 22, 4);
    box(g, C.mustard, x + 4, y + 4, 3, 6);
  },
  chair: (g, x, y, w, h, color) => {
    chunk(g, color, x, y - 6, w, 9);
    chunk(g, color, x, y + 2, w, h - 2);
    box(g, C.line, x + 2, y + h, 2, 3);
    box(g, C.line, x + w - 4, y + h, 2, 3);
  },
  beanbag: (g, x, y, w, h, color) => {
    chunk(g, color, x + 3, y - 5, w - 6, h);
    chunk(g, color, x, y + 2, w, h - 2);
    box(g, C.cream, x + 7, y - 2, 6, 2, 0.6);
  },
  bath: (g, x, y, w, h) => {
    chunk(g, C.white, x, y, w, h);
    chunk(g, C.water, x + 5, y + 5, w - 10, h - 10);
    box(g, C.cream, x + 14, y + 9, 10, 2);
    box(g, C.steel, x + 3, y - 6, 3, 8);
    box(g, C.steel, x + 3, y - 6, 9, 3);
    chunk(g, C.mustard, x + w - 24, y + 9, 9, 8);
  },
  cabinet: (g, x, y, w, h) => {
    chunk(g, C.white, x, y - 8, w, h + 8);
    box(g, C.line, x + w / 2, y - 7, 1, h + 6);
    box(g, C.steelDark, x + w / 2 - 4, y + 1, 2, 4);
    box(g, C.steelDark, x + w / 2 + 3, y + 1, 2, 4);
    chunk(g, C.water, x + 4, y - 14, 6, 8);
    chunk(g, C.pink, x + 13, y - 12, 5, 6);
  },
  toilet: (g, x, y, w, h) => {
    chunk(g, C.white, x, y - 6, w, 10);
    chunk(g, C.white, x + 1, y + 3, w - 2, h - 3);
    box(g, C.water, x + 4, y + 7, w - 8, h - 11);
  },
  basket: (g, x, y, w, h) => {
    chunk(g, C.woodLight, x, y, w, h);
    for (let dx = 3; dx < w - 2; dx += 4) box(g, C.woodDark, x + dx, y + 2, 1, h - 4);
    chunk(g, C.pink, x + 2, y - 5, 9, 7);
    chunk(g, C.water, x + 8, y - 3, 8, 5);
  },
  sofa: (g, x, y, w, h) => {
    chunk(g, 0x8a3f34, x, y - 8, w, 18);
    chunk(g, 0xb4574a, x + 4, y + 6, w - 8, h - 6);
    box(g, C.line, x + w / 2, y + 7, 1, h - 8);
    chunk(g, 0x8a3f34, x - 3, y + 1, 10, h);
    chunk(g, 0x8a3f34, x + w - 7, y + 1, 10, h);
    chunk(g, C.mustard, x + 9, y + 1, 13, 10);
  },
  tv: (g, x, y, w, h) => {
    chunk(g, C.woodDark, x, y + 4, w, h - 4);
    chunk(g, C.line, x + 6, y - 2, w - 12, 12);
    box(g, C.screen, x + 9, y, w - 18, 8);
    box(g, C.cream, x + 12, y + 2, 8, 2);
  },
  table: (g, x, y, w, h, color) => {
    box(g, C.line, x + 2, y + h - 4, 3, 6);
    box(g, C.line, x + w - 5, y + h - 4, 3, 6);
    chunk(g, color || C.wood, x, y - 3, w, h);
    box(g, C.cream, x + 3, y - 1, w - 6, 1, 0.35);
    chunk(g, C.cream, x + 8, y + 2, 7, 7);
  },
  tablet: (g, x, y, w, h) => {
    chunk(g, C.woodDark, x - 2, y + 6, w + 4, h - 6);
    chunk(g, C.line, x + 4, y - 4, w - 8, 14);
    box(g, C.screen, x + 6, y - 2, w - 12, 10);
    box(g, C.cream, x + 8, y, 6, 2);
  },
  plant: (g, x, y, w, h) => {
    chunk(g, C.leafDark, x - 1, y - 10, w + 2, 12);
    chunk(g, C.leaf, x + 2, y - 15, w - 4, 10);
    chunk(g, C.leaf, x + 1, y - 6, 7, 7);
    chunk(g, 0xb4574a, x + 1, y + 1, w - 2, h - 1);
  },
  shoes: (g, x, y, w) => {
    for (let dx = 0; dx < w - 8; dx += 10) chunk(g, [C.red, C.cream, C.steelDark, C.mustard][dx / 10], x + dx, y + 3, 8, 6);
  },
  lamp: (g, x, y, w, h) => {
    box(g, C.line, x + w / 2 - 1, y - 14, 2, h + 12);
    chunk(g, C.line, x + 1, y + h - 3, w - 2, 3);
    chunk(g, 0xffd27a, x - 2, y - 22, w + 4, 11);
  },
  bookshelf: (g, x, y, w, h) => {
    chunk(g, C.woodDark, x, y - 14, w, h + 14);
    const spines = [C.red, C.mustard, C.leaf, C.water, C.cream, 0x6c5ce7];
    for (const row of [y - 11, y + 1])
      for (let i = 0; i < (w - 6) / 5; i++) box(g, spines[(i + row) % spines.length], x + 3 + i * 5, row, 4, 9);
  },
  desk: (g, x, y, w, h) => {
    chunk(g, C.wood, x, y, w, h);
    chunk(g, C.cream, x + 8, y + 3, 14, 10);
    box(g, C.line, x + 15, y + 3, 1, 10);
    chunk(g, C.mustard, x + w - 14, y - 9, 9, 7);
    box(g, C.line, x + w - 10, y - 3, 1, 7);
  },
  books: (g, x, y, w) => {
    chunk(g, C.red, x, y + 8, w, 6);
    chunk(g, C.leaf, x + 2, y + 3, w - 3, 6);
    chunk(g, C.mustard, x + 1, y - 2, w - 5, 6);
  },
  dresser: (g, x, y, w, h) => {
    // A lit mirror, then the table with drawers.
    chunk(g, C.pink, x + 9, y - 24, w - 18, 24);
    chunk(g, C.water, x + 12, y - 21, w - 24, 19);
    box(g, C.cream, x + 15, y - 18, 3, 9, 0.8);
    for (const dy of [-21, -14, -7]) for (const dx of [6, w - 10]) chunk(g, 0xffe29a, x + dx, y + dy, 4, 4);
    chunk(g, C.white, x, y, w, h);
    box(g, C.line, x + 1, y + 6, w - 2, 1);
    for (const dx of [9, w - 13]) box(g, C.pink, x + dx, y + 9, 4, 2);
  },
  airer: (g, x, y, w, h) => {
    for (const dx of [2, w - 4]) box(g, C.line, x + dx, y - 8, 2, h + 8);
    box(g, C.steel, x, y - 9, w, 2);
    box(g, C.steel, x, y - 2, w, 2);
    chunk(g, C.red, x + 4, y - 9, 9, 13);
    chunk(g, C.white, x + 15, y - 9, 7, 9);
    chunk(g, C.water, x + 24, y - 9, 11, 15);
  },
  cone: (g, x, y, w, h) => {
    chunk(g, 0xe8833a, x, y + h - 4, w, 4);
    for (let i = 0; i < 5; i++) box(g, i === 2 ? C.cream : 0xe8833a, x + 2 + i / 2, y + h - 7 - i * 3, w - 4 - i, 3);
  },
  wardrobe: (g, x, y, w, h) => {
    chunk(g, C.wood, x, y - 14, w, h + 14);
    box(g, C.line, x + w / 2, y - 13, 1, h + 12);
    box(g, C.cream, x + w / 2 - 4, y - 2, 2, 5);
    box(g, C.cream, x + w / 2 + 3, y - 2, 2, 5);
  },
  fridge: (g, x, y, w, h) => {
    chunk(g, C.white, x, y - 14, w, h + 14);
    box(g, C.line, x + 1, y - 2, w - 2, 1);
    box(g, C.steelDark, x + w - 6, y - 10, 2, 6);
    box(g, C.steelDark, x + w - 6, y + 2, 2, 8);
    chunk(g, C.mustard, x + 4, y - 10, 7, 6);
  },
  stove: (g, x, y, w, h) => {
    chunk(g, C.steel, x, y - 2, w, h + 2);
    chunk(g, C.line, x + 3, y, 8, 6);
    chunk(g, C.line, x + 15, y, 8, 6);
    box(g, C.red, x + 5, y + 2, 4, 2);
    chunk(g, C.steelDark, x + 4, y + 8, w - 8, 7);
  },
  sink: (g, x, y, w, h) => {
    chunk(g, C.woodLight, x, y, w, h);
    chunk(g, C.steel, x + 5, y + 2, w - 10, h - 5);
    box(g, C.steelDark, x + w / 2 - 1, y - 7, 3, 10);
    for (const dy of [-2, 1, 4]) chunk(g, C.white, x + 9, y + dy, 12, 4);
  },
  counter: (g, x, y, w, h) => {
    chunk(g, C.woodLight, x, y, w, h);
    box(g, C.woodDark, x + 1, y + 6, w - 2, 1);
    chunk(g, C.red, x + 8, y - 6, 9, 10);
    chunk(g, C.cream, x + 24, y - 1, 16, 6);
  },
};

export function drawPiece(g: G, item: Furniture & { x: number; y: number }) {
  box(g, C.line, item.x + 1, item.y + item.h - 1, item.w, 3, 0.25);
  PIECES[item.kind](g, item.x, item.y, item.w, item.h, item.color ? Number.parseInt(item.color.slice(1), 16) : 0);
}

/** One or two shapes per room for the zoomed-out view. */
export function drawSimpleHouse(g: G) {
  for (const id of ROOM_IDS) {
    const { x, y, w, h } = ROOM_RECTS[id];
    box(g, FLOORS[id].flat, x, y, w, h);
    if (!isOpenPlan(id)) box(g, C.cream, x + 16, y + 16, w - 32, 1, 0.25);
  }
  drawWalls(g);
  const mark = (room: RoomId, kind: FurnitureKind, x: number, y: number, w: number, h: number, color = 0) => {
    const p = toWorld(room, { x, y });
    PIECES[kind](g, p.x, p.y, w, h, color);
  };
  const color = (id: RoommateId) => Number.parseInt(ROOMMATES[id].color.slice(1), 16);
  mark("arjun_room", "bed", 24, 50, 36, 56, color("arjun"));
  mark("rohan_room", "gaming_desk", 22, 62, 66, 22);
  mark("bathroom", "bath", 22, 60, 66, 34);
  mark("living_room", "sofa", 250, 72, 80, 26);
  mark("living_room", "tv", 260, 18, 60, 18);
  mark("kabir_room", "bookshelf", 22, 90, 60, 14);
  mark("dev_room", "plant", 34, 88, 20, 18);
  mark("kitchen", "fridge", 26, 80, 32, 22);
  mark("your_room", "bed", 26, 50, 36, 56, C.mustard);
}

/** A chunky person drawn around their feet at 0,0. */
export function drawPerson(g: G, shirt: number, hair: number, style: "short" | "long" | "bun" = "short") {
  box(g, C.line, -6, -2, 12, 4, 0.3);
  chunk(g, C.line, -5, -5, 4, 5);
  chunk(g, C.line, 1, -5, 4, 5);
  chunk(g, shirt, -7, -13, 14, 10);
  box(g, C.skin, -6, -7, 2, 3);
  box(g, C.skin, 4, -7, 2, 3);
  chunk(g, C.skin, -7, -24, 14, 12);
  chunk(g, hair, -8, -26, 16, 7);
  box(g, hair, -7, -21, 3, 4);
  box(g, C.line, -3, -18, 2, 3);
  box(g, C.line, 2, -18, 2, 3);
  if (style === "long") for (const x of [-9, 6]) chunk(g, hair, x, -22, 4, 13);
  if (style === "bun") {
    chunk(g, hair, 2, -30, 7, 6);
    chunk(g, hair, -9, -22, 4, 9);
  }
}
