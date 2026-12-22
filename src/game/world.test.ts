import {exhibits} from "./exhibits";
import {createFreeCase} from "@/server/engine";
import {investigation,progress,connection} from "@/lib/investigation";
import { describe, expect, it } from "vitest";
import { OBJECTS, ROOMMATES } from "@/lib/constants";
import type { ObjectId, RoommateId } from "@/lib/types";
import {
  FURNITURE, INTERACT_RANGE, OBJECT_RECTS, ROOM_IDS, ROOM_RECTS, WORLD, distanceToRect, entryPoint, isBlocked,
  roomAt, roommateSpot, walk, type Point,
} from "./world";

const STEP = 2;
const key = (p: Point) => `${p.x},${p.y}`;

/** Every point you can walk to from the start. */
function explore() {
  const start = entryPoint("living_room");
  const seen = new Map<string, Point>([[key(start), start]]);
  const queue = [start];
  for (let next = queue.pop(); next; next = queue.pop()) {
    for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]]) {
      const to = walk(next, dx, dy);
      if (!seen.has(key(to))) {
        seen.set(key(to), to);
        queue.push(to);
      }
    }
  }
  return [...seen.values()];
}
const reachable = explore();

describe("dorm map", () => {
  it("has rooms that tile the whole world", () => {
    const area = ROOM_IDS.reduce((sum, id) => sum + ROOM_RECTS[id].w * ROOM_RECTS[id].h, 0);
    expect(area).toBe(WORLD.w * WORLD.h);
  });

  it("has no wall between the living room and the kitchen", () => {
    for (let x = 400; x <= 560; x += 2) expect(isBlocked({ x, y: 232 }), String(x)).toBe(false);
  });

  it("puts every object in the room the contract says", () => {
    for (const id of Object.keys(OBJECTS) as ObjectId[]) {
      expect(FURNITURE[OBJECTS[id].roomId].filter((item) => item.id === id), id).toHaveLength(1);
    }
    expect(Object.keys(OBJECT_RECTS)).toHaveLength(Object.keys(OBJECTS).length);
  });

  it.each(ROOM_IDS)("lets you walk into %s", (id) => {
    expect(isBlocked(entryPoint(id))).toBe(false);
    expect(roomAt(entryPoint(id))).toBe(id);
    expect(reachable.some((p) => p.x === entryPoint(id).x && p.y === entryPoint(id).y)).toBe(true);
  });

  it.each(Object.keys(OBJECTS) as ObjectId[])("lets you reach %s from its own room", (id) => {
    const inRoom = reachable.filter((p) => roomAt(p) === OBJECTS[id].roomId);
    expect(inRoom.some((p) => distanceToRect(p, OBJECT_RECTS[id]) <= INTERACT_RANGE)).toBe(true);
  });

  it("gives roommates free, separate places to stand", () => {
    const ids = Object.keys(ROOMMATES) as RoommateId[];
    for (const room of ["living_room", "bathroom", "kitchen"] as const) {
      const spots = ids.map((id) => roommateSpot(id, room));
      expect(new Set(spots.map(key)).size).toBe(4);
      for (const spot of spots) expect(isBlocked(spot), `${room} ${key(spot)}`).toBe(false);
    }
    for (const id of ids) expect(isBlocked(roommateSpot(id, ROOMMATES[id].bedroom)), id).toBe(false);
  });
});

it("places real evidence on reachable floor and connects finds in either order",()=>{
  const shapes=new Set<string>(),positions=new Set<string>();
  for(let i=0;i<45;i++){
    const board=createFreeCase({recent:[]},"evidence-"+i).public;
    const placed=exhibits(board);
    expect(placed.size).toBe(2);
    for(const [id,r] of placed){
      const c=board.clues.find(c=>c.objectId===id)!;
      shapes.add(c.prop!.sprite);
      positions.add(key(r));
      expect(reachable.some(p=>roomAt(p)===OBJECTS[id].roomId && distanceToRect(p,r)<5)).toBe(true);
    }
    const links=investigation(board.clues).map(([a,b])=>{
      expect(connection(board.clues,[b,a])).toEqual(connection(board.clues,[a,b]));
      return a+"+"+b;
    });
    expect(progress(board.clues,links,["c_bonus_lie"])).toEqual([true,true,false]);
    expect(progress(board.clues,links,["c_liar_lie"])).toEqual([true,true,true]);
  }
  expect(shapes.size).toBeGreaterThan(2);
  expect(positions.size).toBeGreaterThan(10);
});
