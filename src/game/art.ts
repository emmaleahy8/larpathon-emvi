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

/** A rectangle with a dark outline and notched corners, lit from the top left. */
export function chunk(g: G, color: number, x: number, y: number, w: number, h: number) {
  box(g, C.line, x + 1, y, w - 2, h);
  box(g, C.line, x, y + 1, w, h - 2);
  box(g, color, x + 1, y + 1, w - 2, h - 2);
  if (w < 6 || h < 6) return;
  box(g, 0xffffff, x + 1, y + 1, w - 2, 1, 0.38);
  box(g, 0xffffff, x + 1, y + 2, 1, h - 4, 0.2);
  box(g, 0x1a0f14, x + 1, y + h - 3, w - 2, 2, 0.26);
  box(g, 0x1a0f14, x + w - 2, y + 2, 1, h - 5, 0.2);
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
    const chance = (a: number, b: number) => ((a * 73 + b * 151 + x * 7 + y * 13) % 97) / 97;
    if (floor.tiled) {
      for (let ty = 0; ty < h; ty += TILE)
        for (let tx = 0; tx < w; tx += TILE) {
          if (((tx + ty) / TILE) % 2) box(g, floor.b, x + tx, y + ty, TILE, TILE);
          box(g, 0xffffff, x + tx, y + ty, TILE - 1, 1, 0.28);
          box(g, 0xffffff, x + tx, y + ty, 1, TILE - 1, 0.18);
          box(g, C.line, x + tx + TILE - 1, y + ty, 1, TILE, 0.14);
          box(g, C.line, x + tx, y + ty + TILE - 1, TILE, 1, 0.14);
          if (chance(tx, ty) > 0.7) box(g, C.line, x + tx + 4 + (tx % 7), y + ty + 5 + (ty % 5), 2, 1, 0.2);
        }
    } else {
      for (let ty = 0; ty < h; ty += 8) {
        const offset = (ty * 5) % 48;
        for (let tx = offset - 48; tx < w; tx += 48) {
          const left = Math.max(tx, 0), width = Math.min(tx + 48, w) - left;
          if (width <= 0) continue;
          const tone = chance(tx, ty);
          box(g, tone > 0.5 ? 0xffffff : C.line, x + left, y + ty, width, 7, Math.abs(tone - 0.5) * 0.14);
          box(g, 0xffffff, x + left, y + ty, width, 1, 0.1);
          if (tone > 0.3 && width > 24) box(g, C.line, x + left + 6 + (tx % 11 + 11) % 11, y + ty + 3, 10, 1, 0.14);
          if (tone > 0.82 && width > 30) box(g, C.line, x + left + 24, y + ty + 4, 3, 2, 0.25);
          if (tx >= 0) box(g, C.line, x + tx, y + ty, 1, 8, 0.22);
        }
        box(g, C.line, x, y + ty + 7, w, 1, 0.2);
      }
    }
    const top = isOpenPlan(id) ? y : y + TILE;
    [0.22, 0.13, 0.07].forEach((alpha, i) => {
      box(g, 0x1a0f14, x, top + i * 3, w, 3, alpha);
      if (!isOpenPlan(id)) {
        box(g, 0x1a0f14, x + TILE + i * 2, y, 2, h, alpha);
        box(g, 0x1a0f14, x + w - TILE - 2 - i * 2, y, 2, h, alpha);
      }
    });
    // Doormat shows where the door is.
    if (!isOpenPlan(id)) box(g, C.woodDark, x + DOOR.x + 2, y === 0 ? y + h - TILE - 5 : y + TILE + 1, DOOR.w - 4, 4, 0.7);
  }
  const rug = (room: RoomId, x: number, y: number, w: number, h: number, color: number) => {
    const p = toWorld(room, { x, y });
    chunk(g, color, p.x, p.y, w, h);
    for (const inset of [3, 7]) {
      const alpha = inset === 3 ? 0.55 : 0.28;
      for (const dy of [inset, h - inset - 1]) box(g, C.cream, p.x + inset, p.y + dy, w - inset * 2, 1, alpha);
      for (const dx of [inset, w - inset - 1]) box(g, C.cream, p.x + dx, p.y + inset, 1, h - inset * 2, alpha);
    }
    for (let dx = 14; dx < w - 14; dx += 12) {
      box(g, C.cream, p.x + dx, p.y + h / 2 - 2, 4, 4, 0.22);
      box(g, C.line, p.x + dx + 1, p.y + h / 2 - 1, 2, 2, 0.25);
    }
    for (let dy = 3; dy < h - 3; dy += 4) for (const dx of [-3, w]) box(g, C.cream, p.x + dx, p.y + dy, 3, 2, 0.8);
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
    box(g, 0xffffff, w.x, w.y, w.w, 1, 0.2);
    box(g, 0x1a0f14, w.x, w.y + w.h - 2, w.w, 2, 0.3);
  }
}

const PAPER: Record<RoomId, { base: number; trim: number; pattern: "stripes" | "dots" | "tiles" | "bricks" }> = {
  arjun_room: { base: 0xa8543f, trim: 0xc0705a, pattern: "stripes" },
  rohan_room: { base: 0x3a3358, trim: 0x4b4372, pattern: "bricks" },
  bathroom: { base: 0x7fb0ac, trim: 0xb8dbd4, pattern: "tiles" },
  living_room: { base: 0x4f6f6a, trim: 0x628580, pattern: "stripes" },
  kitchen: { base: 0xd8c59a, trim: 0xf3e9d2, pattern: "tiles" },
  kabir_room: { base: 0xb0617f, trim: 0xe39ab3, pattern: "dots" },
  dev_room: { base: 0x6f8a4e, trim: 0x8ba866, pattern: "dots" },
  your_room: { base: 0xb98a3a, trim: 0xd5a957, pattern: "stripes" },
};

/** Paints the face of every wall that looks down into a room, with a skirting board. */
export function drawWallpaper(g: G) {
  for (const id of ROOM_IDS) {
    const r = ROOM_RECTS[id];
    const { base, trim, pattern } = PAPER[id];
    // The open plan's back wall belongs to the rooms above, just outside its own rectangle.
    const y = isOpenPlan(id) ? r.y - TILE : r.y;
    const from = id === "living_room" ? TILE : isOpenPlan(id) ? 0 : TILE;
    const to = id === "kitchen" ? r.w - TILE : id === "living_room" ? r.w : r.w - TILE;
    for (let dx = from; dx < to; dx++) {
      const px = r.x + dx;
      // Leave the doorways open.
      if (!WALLS.some((w) => px >= w.x && px < w.x + w.w && y + 8 >= w.y && y + 8 < w.y + w.h)) continue;
      box(g, base, px, y, 1, TILE);
      if (pattern === "stripes" && px % 10 < 3) box(g, trim, px, y + 2, 1, TILE - 5);
      if (pattern === "dots" && px % 8 < 2) box(g, trim, px, y + (px % 16 < 8 ? 4 : 9), 1, 2);
      if (pattern === "tiles") {
        if (px % 9 === 0) box(g, trim, px, y, 1, TILE - 3);
        box(g, trim, px, y + 6, 1, 1);
      }
      if (pattern === "bricks") {
        box(g, trim, px, y + 5, 1, 1);
        box(g, trim, px, y + 10, 1, 1);
        if ((px + (px % 24 < 12 ? 0 : 6)) % 12 === 0) box(g, trim, px, y + 6, 1, 4);
      }
      box(g, 0xffffff, px, y, 1, 1, 0.3);
      box(g, C.woodDark, px, y + TILE - 3, 1, 3);
      box(g, C.woodLight, px, y + TILE - 3, 1, 1);
    }
  }
}

/** Little extras with no collision: windows, posters and lamp light. */
export function drawDecor(g: G) {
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
    for (const dx of [2, w - 4]) box(g, C.line, x + dx, y + h, 2, 3);
    chunk(g, color, x, y - 4, w, h);
    chunk(g, color, x - 1, y + 3, w + 2, h - 1);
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
    chunk(g, 0xb4574a, x + 3, y - 8, w - 6, 18);
    box(g, C.line, x + w / 2, y - 7, 1, 14);
    chunk(g, C.mustard, x + 9, y - 6, 13, 10);
    chunk(g, 0x8a3f34, x, y + 6, w, h - 4);
    chunk(g, 0x8a3f34, x - 3, y - 4, 10, h + 6);
    chunk(g, 0x8a3f34, x + w - 7, y - 4, 10, h + 6);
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
    chunk(g, C.pink, x + 4, y - 24, w - 8, 24);
    chunk(g, C.water, x + 7, y - 21, w - 14, 19);
    box(g, C.cream, x + 9, y - 18, 2, 9, 0.8);
    for (const dy of [-21, -14, -7]) for (const dx of [2, w - 6]) chunk(g, 0xffe29a, x + dx, y + dy, 4, 4);
    chunk(g, C.white, x, y, w, h);
    box(g, C.line, x + 1, y + 6, w - 2, 1);
    for (const dx of [5, w - 9]) box(g, C.pink, x + dx, y + 9, 4, 2);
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

/** The small touches that tell one thing from another. */
const DETAILS: Partial<Record<FurnitureKind, (g: G, x: number, y: number, w: number, h: number, color: number) => void>> = {
  bed: (g, x, y, w, h) => {
    for (const dx of [1, w - 4]) chunk(g, C.woodLight, x + dx, y - 7, 3, 6);
    box(g, C.line, x + 9, y + 7, w - 18, 1, 0.25);
    for (let dy = 25; dy < h - 6; dy += 8) for (let dx = 6; dx < w - 6; dx += 8) box(g, 0xffffff, x + dx, y + dy, 2, 2, 0.35);
    box(g, C.line, x + 4, y + h - 9, w - 12, 1, 0.3);
  },
  sofa: (g, x, y, w, h) => {
    // Seams and buttons on the back of it, which is what faces you.
    for (const dx of [w / 3, (w * 2) / 3]) box(g, C.line, x + dx, y + 8, 1, h - 7, 0.45);
    for (let dx = 12; dx < w - 10; dx += 9) box(g, 0xffffff, x + dx, y + 12, 1, 1, 0.4);
    chunk(g, C.water, x + w - 22, y - 6, 12, 10);
    for (const dx of [-1, w - 3]) box(g, C.line, x + dx, y + h + 2, 4, 2);
  },
  table: (g, x, y, w, h) => {
    for (let dx = 5; dx < w - 12; dx += 17) box(g, C.line, x + dx + 8, y + h - 9, 9, 1, 0.25);
    box(g, C.line, x + 2, y + h - 6, w - 4, 1, 0.35);
  },
  desk: (g, x, y, w, h) => {
    box(g, C.line, x + 25, y + 6, 8, 1);
    box(g, C.red, x + 25, y + 5, 3, 1);
    for (const dx of [3, w - 11]) box(g, C.cream, x + dx, y + h - 5, 6, 1, 0.6);
  },
  gaming_desk: (g, x, y) => {
    for (let dx = 0; dx < 20; dx += 3) for (const dy of [9, 12]) box(g, C.cream, x + 21 + dx, y + dy, 2, 1, 0.9);
    chunk(g, C.cream, x + 45, y + 8, 6, 6);
    chunk(g, 0x1f1b24, x + 62 - 8, y - 9, 8, 18);
    for (const dy of [-6, -2, 2]) box(g, dy === -2 ? C.pink : C.screen, x + 57, y + dy, 2, 2);
  },
  bin: (g, x, y, w) => {
    box(g, C.white, x + 2, y - 7, w - 6, 3);
    box(g, 0xffffff, x + 2, y + 1, 1, 8, 0.5);
  },
  fridge: (g, x, y, w) => {
    box(g, 0xffffff, x + 2, y - 12, 2, 9, 0.7);
    chunk(g, C.cream, x + 6, y + 2, 9, 10);
    box(g, C.red, x + 9, y + 1, 3, 3);
    box(g, C.line, x + 8, y + 6, 5, 1, 0.5);
    for (const [dx, color] of [[14, C.leaf], [18, C.pink]]) box(g, color, x + Math.min(dx, w - 9), y - 8, 3, 3);
  },
  stove: (g, x, y, w) => {
    for (const dx of [5, 11, w - 9]) box(g, C.cream, x + dx, y + 6, 2, 2);
    box(g, 0xffb24a, x + 7, y + 11, w - 14, 2, 0.8);
  },
  sink: (g, x, y, w, h) => {
    box(g, C.water, x + 7, y + h - 7, w - 14, 2);
    box(g, 0xffffff, x + 6, y + 3, 3, 1, 0.8);
    box(g, C.steelDark, x + w / 2 - 1, y - 7, 8, 2);
    chunk(g, C.leaf, x + w - 8, y - 4, 5, 8);
  },
  counter: (g, x, y, w, h) => {
    for (let dx = 4; dx < w - 8; dx += 14) {
      box(g, C.line, x + dx, y + 8, 11, 1, 0.4);
      box(g, C.steel, x + dx + 4, y + h - 5, 4, 1);
    }
  },
  wardrobe: (g, x, y, w, h) => {
    for (const dx of [3, w / 2 + 3]) for (const [dy, tall] of [[-10, 8], [3, h - 7]]) {
      box(g, C.line, x + dx, y + dy, w / 2 - 6, 1, 0.45);
      box(g, 0xffffff, x + dx, y + dy + tall, w / 2 - 6, 1, 0.25);
    }
  },
  bookshelf: (g, x, y, w) => {
    for (const row of [y - 2, y + 10]) box(g, C.woodLight, x + 2, row, w - 4, 2);
    for (let i = 0; i < (w - 6) / 5; i++) box(g, C.cream, x + 4 + i * 5, y - 8 + (i % 3) * 2, 2, 1, 0.8);
  },
  cabinet: (g, x, y, w) => {
    for (const dx of [3, w / 2 + 3]) {
      box(g, C.water, x + dx, y - 5, w / 2 - 7, 9);
      box(g, 0xffffff, x + dx + 2, y - 4, 1, 6, 0.8);
    }
  },
  bath: (g, x, y, w, h) => {
    for (const [dx, dy, size] of [[28, 8, 4], [33, 11, 3], [38, 7, 5], [44, 12, 3]]) box(g, 0xffffff, x + dx, y + dy, size, size, 0.75);
    for (const dx of [3, w - 7]) chunk(g, C.mustard, x + dx, y + h - 1, 4, 4);
  },
  toilet: (g, x, y, w) => {
    box(g, C.steel, x + w - 5, y - 4, 3, 2);
    box(g, 0xffffff, x + 3, y + 5, 2, 4, 0.8);
  },
  tv: (g, x, y, w, h) => {
    for (const dx of [4, w - 12]) box(g, C.line, x + dx, y + h - 6, 8, 1, 0.5);
    box(g, 0xffffff, x + 11, y + 1, 2, 5, 0.6);
    box(g, C.red, x + w / 2, y + h - 3, 2, 1);
  },
  plant: (g, x, y, w) => {
    for (const [dx, dy] of [[-2, -12], [w - 3, -13], [3, -17], [w - 5, -5], [0, -3]]) {
      box(g, C.line, x + dx - 1, y + dy - 1, 6, 5);
      box(g, C.leaf, x + dx, y + dy, 4, 3);
      box(g, 0xffffff, x + dx, y + dy, 2, 1, 0.45);
    }
    box(g, C.cream, x + 2, y + 4, w - 4, 1, 0.6);
  },
  lamp: (g, x, y, w) => {
    box(g, C.line, x - 2, y - 12, w + 4, 1);
    box(g, 0xffffff, x + 1, y - 20, 2, 6, 0.6);
    glow(g, x + w / 2, y - 8, 26);
  },
  weights: (g, x, y, w) => {
    for (const dx of [1, 7, w - 10, w - 4]) box(g, 0xffffff, x + dx, y + 2, 1, 6, 0.55);
    box(g, 0xffffff, x + 12, y + 6, w - 24, 1, 0.6);
  },
  bench: (g, x, y, w) => {
    for (let dx = 8; dx < w - 4; dx += 10) box(g, C.line, x + dx, y + 4, 1, 5, 0.3);
    box(g, C.cream, x + 3, y + 1, 9, 6);
  },
  gym_bag: (g, x, y, w) => {
    box(g, C.cream, x + w / 2 - 3, y + 7, 6, 3);
    box(g, C.line, x + 3, y + 1, w - 6, 1, 0.5);
    box(g, C.steel, x + w - 7, y, 2, 3);
  },
  chair: (g, x, y, w, h) => {
    for (let dx = 4; dx < w - 3; dx += 4) box(g, C.line, x + dx, y + 5, 1, h - 6, 0.35);
  },
  basket: (g, x, y, w, h) => {
    for (const dy of [4, 9]) box(g, C.woodDark, x + 1, y + Math.min(dy, h - 3), w - 2, 1);
  },
};

export function drawPiece(g: G, item: Furniture & { x: number; y: number }) {
  box(g, 0x1a0f14, item.x - 1, item.y + item.h - 2, item.w + 5, 5, 0.16);
  box(g, 0x1a0f14, item.x + 1, item.y + item.h - 1, item.w, 3, 0.2);
  const color = item.color ? Number.parseInt(item.color.slice(1), 16) : 0;
  PIECES[item.kind](g, item.x, item.y, item.w, item.h, color);
  DETAILS[item.kind]?.(g, item.x, item.y, item.w, item.h, color);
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

export type Who = RoommateId | "you";

/** The same people as the portraits: skin, hair and what makes each one easy to spot. */
const PEOPLE: Record<Who, { skin: number; hair: number; shine: number }> = {
  you: { skin: 0xe8b08a, hair: 0x4a2c22, shine: 0x7a4b35 },
  arjun: { skin: 0xd9a074, hair: 0x4a2c22, shine: 0x7a4b35 },
  rohan: { skin: 0xecc3a0, hair: 0x3b2a24, shine: 0x6a4d40 },
  kabir: { skin: 0xc98d66, hair: 0x231a1a, shine: 0x4d3a44 },
  dev: { skin: 0xe8b08a, hair: 0x8a5a2b, shine: 0xbd8444 },
};

/** A small person drawn around their feet at 0,0. */
export function drawPerson(g: G, who: Who, shirt: number) {
  const { skin, hair, shine } = PEOPLE[who];
  box(g, 0x1a0f14, -8, -2, 16, 4, 0.22);
  box(g, 0x1a0f14, -6, -3, 12, 6, 0.16);
  if (who === "kabir") chunk(g, hair, -9, -24, 18, 17);
  // Legs and shoes.
  for (const x of [-5, 1]) {
    chunk(g, 0x3b3a55, x, -7, 4, 6);
    box(g, C.line, x - 1, -2, 6, 2);
  }
  // Body and arms.
  chunk(g, shirt, -6, -15, 12, 10);
  for (const x of [-8, 5]) {
    chunk(g, who === "arjun" ? skin : shirt, x, -14, 3, 8);
    box(g, skin, x + 1, -8, 1, 2);
  }
  if (who === "arjun") box(g, 0xfff8ec, -3, -11, 6, 1);
  if (who === "rohan") for (const x of [-2, 1]) box(g, 0xfff8ec, x, -13, 1, 4);
  if (who === "kabir") box(g, 0xffd05c, -1, -12, 2, 2);
  if (who === "dev") box(g, 0xfff8ec, -2, -14, 4, 8);
  if (who === "you") box(g, C.woodDark, -5, -9, 10, 1);
  // Head.
  chunk(g, skin, -7, -26, 14, 12);
  for (const x of [-4, 2]) {
    box(g, 0xfff8ec, x, -20, 2, 3);
    box(g, C.line, x, -19, 2, 2);
  }
  box(g, 0xa95f4c, -2, -16, 4, 1);
  // Hair and accessories.
  chunk(g, hair, -8, -29, 16, 7);
  box(g, shine, -5, -28, 6, 1);
  if (who === "you" || who === "rohan") box(g, hair, -7, -23, 4, 3);
  if (who === "arjun") {
    box(g, shirt, -7, -24, 14, 2);
    box(g, 0xfff8ec, -7, -23, 14, 1);
  }
  if (who === "rohan") {
    box(g, C.line, -7, -31, 14, 2);
    for (const x of [-10, 7]) chunk(g, shirt, x, -24, 3, 8);
  }
  if (who === "kabir") {
    box(g, hair, -7, -23, 7, 2);
    for (const x of [-9, 7]) box(g, 0xffd05c, x, -17, 2, 3);
  }
  if (who === "dev") {
    chunk(g, hair, 2, -34, 8, 7);
    box(g, 0xec9b95, 3, -29, 6, 1);
    for (const x of [-7, 5]) box(g, hair, x, -23, 2, 7);
    for (const x of [-5, 1]) {
      box(g, 0x3b3342, x, -21, 4, 1);
      box(g, 0x3b3342, x, -17, 4, 1);
    }
    box(g, 0x3b3342, -1, -19, 2, 1);
  }
}
