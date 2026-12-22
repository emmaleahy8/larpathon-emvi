import { ROOMS } from "@/lib/constants";
import type { ObjectId, RoomId, RoommateId } from "@/lib/types";

/** Everything here is in world pixels. No Phaser, so it can be tested. */
export interface Point { x: number; y: number }
export interface Rect extends Point { w: number; h: number }

export const TILE = 16;
export const WORLD = { w: 45 * TILE, h: 24 * TILE };
export const INTERACT_RANGE = 24;
export const PLAYER_SPEED = 96;

const SMALL = { w: 15 * TILE, h: 8 * TILE };
export const DOOR = { x: 7 * TILE, w: 2 * TILE };

export const ROOM_RECTS: Record<RoomId, Rect> = {
  arjun_room: { x: 0, y: 0, ...SMALL },
  rohan_room: { x: 240, y: 0, ...SMALL },
  bathroom: { x: 480, y: 0, ...SMALL },
  living_room: { x: 0, y: 128, w: 480, h: SMALL.h },
  kabir_room: { x: 0, y: 256, ...SMALL },
  dev_room: { x: 240, y: 256, ...SMALL },
  kitchen: { x: 480, y: 128, ...SMALL },
  your_room: { x: 480, y: 256, ...SMALL },
};

/** The kitchen and living room are one open-plan space with no wall between them. */
export const OPEN_PLAN: Rect = { x: 0, y: 128, w: WORLD.w, h: SMALL.h };
export const isOpenPlan = (id: RoomId) => id === "living_room" || id === "kitchen";
export const ROOM_IDS = Object.keys(ROOMS) as RoomId[];

export type FurnitureKind =
  | "bed" | "weights" | "bench" | "gym_bag" | "bin" | "gaming_desk" | "chair" | "beanbag" | "bath" | "cabinet"
  | "toilet" | "basket" | "sofa" | "tv" | "table" | "tablet" | "plant" | "shoes" | "lamp" | "bookshelf"
  | "desk" | "books" | "dresser" | "airer" | "cone" | "wardrobe" | "fridge" | "stove" | "sink" | "counter";

/** `x` and `y` are inside the room. The rectangle is the solid footprint; art may rise above it. */
export interface Furniture extends Rect {
  kind: FurnitureKind;
  id?: ObjectId;
  color?: string;
}

export const FURNITURE: Record<RoomId, Furniture[]> = {
  arjun_room: [
    { kind: "bed", x: 18, y: 20, w: 30, h: 48, color: "#d9583b" },
    { kind: "weights", x: 62, y: 18, w: 44, h: 14 },
    { kind: "gym_bag", id: "arjun_gym_bag", x: 150, y: 22, w: 28, h: 14 },
    { kind: "bin", id: "arjun_bin", x: 206, y: 22, w: 12, h: 14 },
    { kind: "bench", x: 176, y: 68, w: 38, h: 18 },
  ],
  rohan_room: [
    { kind: "gaming_desk", id: "rohan_desk", x: 34, y: 18, w: 62, h: 18 },
    { kind: "chair", x: 57, y: 44, w: 16, h: 12, color: "#6c5ce7" },
    { kind: "bin", id: "rohan_bin", x: 112, y: 20, w: 12, h: 14 },
    { kind: "bed", x: 192, y: 20, w: 30, h: 48, color: "#6c5ce7" },
    { kind: "beanbag", x: 24, y: 84, w: 26, h: 18, color: "#c8586b" },
    { kind: "table", x: 146, y: 44, w: 36, h: 16 },
  ],
  bathroom: [
    { kind: "bath", x: 20, y: 20, w: 62, h: 26 },
    { kind: "cabinet", id: "bathroom_cabinet", x: 106, y: 18, w: 30, h: 14 },
    { kind: "toilet", x: 162, y: 20, w: 16, h: 20 },
    { kind: "basket", id: "laundry_basket", x: 198, y: 24, w: 18, h: 16 },
  ],
  living_room: [
    { kind: "plant", x: 22, y: 8, w: 14, h: 12 },
    { kind: "table", x: 38, y: 52, w: 60, h: 26, color: "#4f8a5b" },
    { kind: "shoes", x: 160, y: 4, w: 36, h: 10 },
    { kind: "tv", x: 238, y: 4, w: 52, h: 14 },
    { kind: "table", x: 246, y: 38, w: 36, h: 12 },
    { kind: "sofa", id: "sofa", x: 230, y: 68, w: 68, h: 22 },
    { kind: "lamp", x: 312, y: 74, w: 10, h: 10 },
    { kind: "tablet", id: "shared_tablet", x: 438, y: 4, w: 24, h: 14 },
    { kind: "table", x: 390, y: 50, w: 60, h: 28 },
    { kind: "beanbag", x: 180, y: 90, w: 26, h: 18, color: "#e0a526" },
    { kind: "plant", x: 414, y: 8, w: 14, h: 12 },
    { kind: "airer", x: 122, y: 100, w: 40, h: 10 },
    { kind: "cone", x: 334, y: 98, w: 12, h: 10 },
  ],
  kabir_room: [
    { kind: "bookshelf", id: "kabir_bookshelf", x: 20, y: 18, w: 62, h: 12 },
    { kind: "desk", id: "kabir_desk", x: 164, y: 18, w: 52, h: 18 },
    { kind: "chair", x: 182, y: 42, w: 16, h: 12, color: "#2f7f8f" },
    { kind: "bed", x: 192, y: 62, w: 30, h: 46, color: "#2f7f8f" },
    { kind: "books", x: 24, y: 90, w: 18, h: 14 },
    { kind: "dresser", x: 56, y: 96, w: 44, h: 14 },
  ],
  dev_room: [
    { kind: "bed", id: "dev_bed", x: 20, y: 20, w: 30, h: 48, color: "#5a9e4b" },
    { kind: "wardrobe", x: 66, y: 18, w: 32, h: 12 },
    { kind: "plant", id: "dev_plant", x: 198, y: 22, w: 16, h: 14 },
    { kind: "table", x: 164, y: 76, w: 36, h: 16 },
  ],
  your_room: [
    { kind: "bed", id: "your_bed", x: 18, y: 20, w: 30, h: 48, color: "#e0a526" },
    { kind: "desk", id: "your_desk", x: 64, y: 18, w: 46, h: 18 },
    { kind: "wardrobe", id: "your_wardrobe", x: 186, y: 18, w: 32, h: 12 },
    { kind: "plant", x: 208, y: 92, w: 14, h: 12 },
  ],
  kitchen: [
    { kind: "fridge", id: "fridge", x: 20, y: 8, w: 26, h: 16 },
    { kind: "stove", x: 46, y: 8, w: 26, h: 16 },
    { kind: "sink", id: "sink", x: 72, y: 8, w: 34, h: 16 },
    { kind: "counter", x: 150, y: 8, w: 48, h: 16 },
    { kind: "bin", id: "kitchen_bin", x: 206, y: 10, w: 12, h: 14 },
    { kind: "table", x: 90, y: 66, w: 60, h: 22 },
  ],
};

/** Where roommates stand, inside the room. Shared rooms have one spot per roommate. */
const SPOTS: Record<RoomId, Point[]> = {
  arjun_room: [{ x: 128, y: 62 }],
  rohan_room: [{ x: 96, y: 66 }],
  kabir_room: [{ x: 120, y: 74 }],
  dev_room: [{ x: 116, y: 72 }],
  bathroom: [{ x: 50, y: 72 }, { x: 98, y: 58 }, { x: 170, y: 66 }, { x: 60, y: 104 }],
  living_room: [{ x: 124, y: 88 }, { x: 212, y: 60 }, { x: 340, y: 56 }, { x: 462, y: 64 }],
  your_room: [{ x: 128, y: 70 }],
  kitchen: [{ x: 58, y: 60 }, { x: 172, y: 58 }, { x: 180, y: 102 }, { x: 56, y: 104 }],
};

const ROOMMATE_ORDER: RoommateId[] = ["arjun", "rohan", "kabir", "dev"];

export const toWorld = (roomId: RoomId, point: Point): Point => ({
  x: ROOM_RECTS[roomId].x + point.x,
  y: ROOM_RECTS[roomId].y + point.y,
});

export function roommateSpot(id: RoommateId, roomId: RoomId): Point {
  const spots = SPOTS[roomId];
  return toWorld(roomId, spots[ROOMMATE_ORDER.indexOf(id) % spots.length]);
}

/** Just inside the door. The living room has six doors, so it uses its middle. */
export function entryPoint(roomId: RoomId): Point {
  if (roomId === "living_room") return toWorld(roomId, { x: 368, y: 64 });
  if (roomId === "kitchen") return toWorld(roomId, { x: 128, y: 104 });
  return toWorld(roomId, { x: 128, y: ROOM_RECTS[roomId].y === 0 ? 106 : 30 });
}

const contains = (r: Rect, p: Point) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;

export function roomAt(point: Point): RoomId | null {
  return ROOM_IDS.find((id) => contains(ROOM_RECTS[id], point)) ?? null;
}

export const OBJECT_RECTS = Object.fromEntries(
  ROOM_IDS.flatMap((roomId) =>
    FURNITURE[roomId].flatMap((item) =>
      item.id ? [[item.id, { ...toWorld(roomId, item), w: item.w, h: item.h }] as const] : [],
    ),
  ),
) as Record<ObjectId, Rect>;

/** Side walls, a solid outer wall and a wall with a doorway facing the middle. */
function bedroomWalls({ x, y, w, h }: Rect): Rect[] {
  const sides = [{ x, y, w: TILE, h }, { x: x + w - TILE, y, w: TILE, h }];
  const doorY = y === 0 ? y + h - TILE : y;
  const solidY = y === 0 ? y : y + h - TILE;
  const doorEnd = DOOR.x + DOOR.w;
  return [
    ...sides,
    { x, y: solidY, w, h: TILE },
    { x, y: doorY, w: DOOR.x, h: TILE },
    { x: x + doorEnd, y: doorY, w: w - doorEnd, h: TILE },
  ];
}

export const WALLS: Rect[] = [
  // The open plan only has its two outer ends.
  { x: OPEN_PLAN.x, y: OPEN_PLAN.y, w: TILE, h: OPEN_PLAN.h },
  { x: OPEN_PLAN.w - TILE, y: OPEN_PLAN.y, w: TILE, h: OPEN_PLAN.h },
  ...ROOM_IDS.filter((id) => !isOpenPlan(id)).flatMap((id) => bedroomWalls(ROOM_RECTS[id])),
];

const SOLIDS: Rect[] = [
  ...WALLS,
  ...ROOM_IDS.flatMap((id) => FURNITURE[id].map((item) => ({ ...toWorld(id, item), w: item.w, h: item.h }))),
];

/** `feet` is the bottom middle of a character, who is 10 wide and 6 deep on the floor. */
export function isBlocked(feet: Point): boolean {
  const left = feet.x - 5;
  const top = feet.y - 6;
  if (left < 0 || top < 0 || left + 10 > WORLD.w || feet.y > WORLD.h) return true;
  return SOLIDS.some((s) => left < s.x + s.w && left + 10 > s.x && top < s.y + s.h && feet.y > s.y);
}

/** Moves one axis at a time, so you slide along walls. */
export function walk(from: Point, dx: number, dy: number): Point {
  const x = isBlocked({ x: from.x + dx, y: from.y }) ? from.x : from.x + dx;
  const y = isBlocked({ x, y: from.y + dy }) ? from.y : from.y + dy;
  return { x, y };
}

export function distanceToRect(p: Point, r: Rect): number {
  const dx = Math.max(r.x - p.x, 0, p.x - (r.x + r.w));
  const dy = Math.max(r.y - p.y, 0, p.y - (r.y + r.h));
  return Math.hypot(dx, dy);
}
