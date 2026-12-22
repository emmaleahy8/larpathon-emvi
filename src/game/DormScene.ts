import {drawExhibit, exhibits} from "./exhibits";
import * as Phaser from "phaser";
import { OBJECTS, ROOMMATES, ROOMS } from "@/lib/constants";
import { useGameStore } from "@/lib/store";
import type { Target } from "@/lib/store-types";
import type { ObjectId, RoomId, RoommateId } from "@/lib/types";
import { ambient, drawClutter, tops } from "./clutter";
import { drawDark, drawSunlight, drawWindows, motes } from "./light";
import { C, drawDecor, drawFloors, drawPerson, drawPiece, drawSimpleHouse, drawWallpaper, drawWalls } from "./art";
import {
  FURNITURE, INTERACT_RANGE, OBJECT_RECTS, OPEN_PLAN, PLAYER_SPEED, ROOM_IDS, ROOM_RECTS, WORLD, distanceToRect, entryPoint, isOpenPlan, roomAt, roommateSpot, toWorld, walk, type Point,
} from "./world";

const ROOMMATE_IDS = Object.keys(ROOMMATES) as RoommateId[];
const ENTER_MS = 400;
const PAN_MS = 300;

/** What the camera frames for a room. The open plan counts as one room. */
const viewRect = (id: RoomId) => (isOpenPlan(id) ? OPEN_PLAN : ROOM_RECTS[id]);
const viewName = (id: RoomId) => (isOpenPlan(id) ? "open_plan" : id);

/** `detail` is 0 for the simple House View and 1 for Room View. */
interface Shot { x: number; y: number; zoom: number; detail: number }

/** Things that move every few frames. */
const moving = [...ambient, ...motes];

export class DormScene extends Phaser.Scene {
  private font: string;
  private feet: Point = entryPoint("living_room");
  private keys!: Record<"W" | "A" | "S" | "D" | "UP" | "LEFT" | "DOWN" | "RIGHT", Phaser.Input.Keyboard.Key>;
  private captured = true;
  private detail!: Phaser.GameObjects.Layer;
  private simple!: Phaser.GameObjects.Layer;
  private player!: Phaser.GameObjects.Graphics;
  private outline!: Phaser.GameObjects.Graphics;
  private hover!: Phaser.GameObjects.Graphics;
  private shade!: Phaser.GameObjects.Graphics;
  private prompt!: Phaser.GameObjects.Text;
  private roomLabels: Phaser.GameObjects.Text[] = [];
  private people = {} as Record<RoommateId, { body: Phaser.GameObjects.Graphics; name: Phaser.GameObjects.Text; marker: Phaser.GameObjects.Text }>;
  private you!: Phaser.GameObjects.Text;
  private shot: Shot = { x: WORLD.w / 2, y: WORLD.h / 2, zoom: 1, detail: 0 };
  private from: Shot = this.shot;
  private viewKey = "house";
  private tweenAt = 0;
  private tweenMs = 0;
  private exhibits:ReturnType<typeof exhibits>=new Map();
  private evidence!:Phaser.GameObjects.Graphics;
  private foundRef?:string[];
  private caseRef: unknown = null;
  private moving: Phaser.GameObjects.Graphics[] = [];
  private tick = -1;

  constructor(font: string) {
    super("dorm");
    this.font = font;
  }

  create() {
    this.cameras.main.setBackgroundColor(C.night);
    this.simple = this.add.layer().setDepth(1);
    this.detail = this.add.layer().setDepth(2);

    const floor = this.add.graphics().setDepth(-3);
    drawFloors(floor);
    const walls = this.add.graphics().setDepth(-2);
    drawWalls(walls);
    drawWallpaper(walls);
    drawWindows(walls);
    drawDecor(walls);
    const clutter = this.add.graphics().setDepth(-1);
    drawClutter(clutter);
    this.detail.add([floor, walls, clutter]);
    for (const top of tops) {
      const g = this.add.graphics().setDepth(top.depth);
      top.draw(g);
      this.detail.add(g);
    }
    const sun = this.add.graphics().setDepth(-0.8);
    drawSunlight(sun);
    const dark = this.add.graphics().setDepth(1000);
    drawDark(dark);
    this.detail.add([sun, dark]);
    this.moving = moving.map(({ depth }) => this.add.graphics().setDepth(depth));
    this.detail.add(this.moving);
    this.animate(0);
    for (const roomId of ROOM_IDS) {
      for (const item of FURNITURE[roomId]) {
        // Depth follows the bottom edge, so you can stand behind things.
        const p = toWorld(roomId, item);
        const g = this.add.graphics().setDepth(p.y + item.h);
        drawPiece(g, { ...item, ...p });
        this.detail.add(g);
      }
    }

    const house = this.add.graphics();
    drawSimpleHouse(house);
    drawWindows(house);
    this.simple.add(house);

    this.evidence=this.add.graphics().setDepth(1001);
    this.detail.add(this.evidence);
    this.caseRef=null;
    this.player = this.add.graphics();
    drawPerson(this.player, "you", C.mustard);
    this.detail.add(this.player);

    for (const id of ROOMMATE_IDS) {
      const color = ROOMMATES[id].color;
      const body = this.add.graphics();
      drawPerson(body, id, Number.parseInt(color.slice(1), 16));
      const name = this.label(ROOMMATES[id].name, 20, color).setDepth(2000);
      this.detail.add([body, name]);
      const marker = this.label(ROOMMATES[id].name, 22, color).setDepth(5);
      this.simple.add(marker);
      this.people[id] = { body, name, marker };
    }

    for (const id of ROOM_IDS) {
      const r = ROOM_RECTS[id];
      const label = this.label(ROOMS[id].name.toUpperCase(), 24, "#2b1b1a", "#f3e9d2")
        .setPosition(r.x + r.w / 2 - (id === "living_room" ? 100 : 0), r.y + 28)
        .setDepth(4);
      this.roomLabels.push(label);
      this.simple.add(label);
    }
    this.you = this.label("▼ YOU", 22, "#2b1b1a", "#e0a526").setDepth(6);
    this.simple.add(this.you);

    this.shade = this.add.graphics().setDepth(3);
    this.hover = this.add.graphics().setDepth(4);
    this.outline = this.add.graphics().setDepth(5);
    this.prompt = this.label("", 22, "#2b1b1a", "#e0a526").setDepth(6).setVisible(false);

    const keyboard = this.input.keyboard!;
    this.keys = keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT") as DormScene["keys"];
    keyboard.addCapture("E,M");
    keyboard.on("keydown-E", (event: KeyboardEvent) => {
      const state = useGameStore.getState();
      if (!event.repeat && this.canControl() && state.camera.view === "room" && state.nearby) state.interact(state.nearby);
    });
    keyboard.on("keydown-M", (event: KeyboardEvent) => {
      if (!event.repeat && this.canControl()) useGameStore.getState().toggleHouseView();
    });
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => this.clickRoom(pointer));
  }

  private label(text: string, size: number, color: string, background?: string) {
    return this.add
      .text(0, 0, text, {
        fontFamily: this.font,
        fontSize: `${size}px`,
        color: background ? color : "#f3e9d2",
        backgroundColor: background ?? color,
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);
  }

  private canControl() {
    const state = useGameStore.getState();
    const typing = document.activeElement?.matches("input, textarea, [contenteditable]");
    return state.phase === "investigating" && !state.inputLocked && !typing;
  }

  private pointedRoom(pointer: Phaser.Input.Pointer): RoomId | null {
    const p = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    return roomAt({ x: p.x, y: p.y });
  }

  private clickRoom(pointer: Phaser.Input.Pointer) {
    const state = useGameStore.getState();
    if (state.phase !== "investigating" || state.camera.view !== "house") return;
    const roomId = this.pointedRoom(pointer);
    if (!roomId) return;
    this.feet = entryPoint(roomId);
    state.enterRoom(roomId);
  }

  update(time: number, delta: number) {
    const state = useGameStore.getState();
    if (state.case !== this.caseRef) {
      this.caseRef = state.case;
      this.exhibits=state.case?exhibits(state.case):new Map();
      this.foundRef=undefined;
      this.feet = entryPoint("living_room");
    }

    if(state.foundClueIds!==this.foundRef){
      this.foundRef=state.foundClueIds;
      this.evidence.clear();
      for(const clue of state.case?.clues??[]){
        const r=this.exhibits.get(clue.objectId);
        if(r && clue.prop)drawExhibit(this.evidence,r,clue.prop.sprite,this.foundRef.includes(clue.id));
      }
    }

    // While something else has the keyboard, let W, A, S, D, E and M be typed.
    const keyboard = this.input.keyboard!;
    const free = this.canControl();
    if (free !== this.captured) {
      this.captured = free;
      if (free) keyboard.addCapture("W,A,S,D,E,M,UP,LEFT,DOWN,RIGHT");
      else keyboard.clearCaptures();
      keyboard.resetKeys();
    }

    const inRoom = state.camera.view === "room";
    let moving = false;
    if (free && inRoom) {
      const k = this.keys;
      const dx = Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown);
      const dy = Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown);
      if (dx || dy) {
        const step = (PLAYER_SPEED * Math.min(delta, 50)) / 1000 / Math.hypot(dx, dy);
        const next = walk(this.feet, dx * step, dy * step);
        moving = next.x !== this.feet.x || next.y !== this.feet.y;
        this.feet = next;
        const room = roomAt(next);
        if (room && room !== state.playerRoom) state.enterRoom(room);
      }
    }

    this.moveCamera(time);
    this.animate(time);
    this.placePeople(time, moving);
    this.updateNearby();
    this.drawHover();
  }

  private targetShot(): Shot {
    const { camera } = useGameStore.getState();
    const { width, height } = this.scale;
    if (camera.view === "house") {
      return { x: WORLD.w / 2, y: WORLD.h / 2, zoom: Math.min(width / WORLD.w, height / WORLD.h) * 0.96, detail: 0 };
    }
    const r = viewRect(camera.roomId);
    // A bit more than one room, so you can see the doorway and what's beyond it.
    const zoom = Math.min(width / 320, height / 176);
    let x = r.x + r.w / 2;
    if (isOpenPlan(camera.roomId)) {
      const half = width / zoom / 2;
      x = half * 2 >= WORLD.w ? x : Phaser.Math.Clamp(this.feet.x, half, WORLD.w - half);
    }
    return { x, y: r.y + r.h / 2, zoom, detail: 1 };
  }

  private moveCamera(time: number) {
    const { camera } = useGameStore.getState();
    const key = camera.view === "house" ? "house" : viewName(camera.roomId);
    if (key !== this.viewKey) {
      this.tweenMs = key === "house" || this.viewKey === "house" ? ENTER_MS : PAN_MS;
      this.tweenAt = time;
      this.from = this.shot;
      this.viewKey = key;
    }
    const to = this.targetShot();
    const t = this.tweenMs ? Math.min(1, (time - this.tweenAt) / this.tweenMs) : 1;
    const e = t * t * (3 - 2 * t);
    const mix = (a: number, b: number) => a + (b - a) * e;
    this.shot = {
      x: mix(this.from.x, to.x),
      y: mix(this.from.y, to.y),
      zoom: mix(this.from.zoom, to.zoom),
      detail: mix(this.from.detail, to.detail),
    };
    if (t === 1) this.tweenMs = 0;
    this.cameras.main.setZoom(this.shot.zoom).centerOn(this.shot.x, this.shot.y);
    this.detail.setAlpha(this.shot.detail);
    this.simple.setAlpha(1 - this.shot.detail);
    this.detail.setVisible(this.shot.detail > 0);
    this.simple.setVisible(this.shot.detail < 1);

    // Dim the neighbouring rooms so the one you're in stands out.
    this.shade.clear();
    if (camera.view === "room") {
      const r = viewRect(camera.roomId);
      this.shade.fillStyle(C.night, 0.4 * this.shot.detail);
      this.shade.fillRect(-WORLD.w, -WORLD.h, WORLD.w * 3, WORLD.h + r.y);
      this.shade.fillRect(-WORLD.w, r.y + r.h, WORLD.w * 3, WORLD.h * 2);
      this.shade.fillRect(-WORLD.w, r.y, WORLD.w + r.x, r.h);
      this.shade.fillRect(r.x + r.w, r.y, WORLD.w * 2, r.h);
    }
  }

  /** Twinkling lights, steam and screens. Redrawn only when the tick changes. */
  private animate(time: number) {
    const tick = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.floor(time / 350);
    if (tick === this.tick) return;
    this.tick = tick;
    moving.forEach((item, i) => item.draw(this.moving[i].clear(), tick));
  }

  private placePeople(time: number, moving: boolean) {
    const state = useGameStore.getState();
    const zoom = this.shot.zoom;
    const bob = moving && Math.floor(time / 110) % 2 ? -1 : 0;
    this.player.setPosition(Math.round(this.feet.x), Math.round(this.feet.y) + bob).setDepth(this.feet.y);
    // Labels keep the same size on screen at any zoom.
    for (const label of [...this.roomLabels, this.you, this.prompt]) label.setScale(1 / zoom);
    // Below you in the bottom rooms, so it doesn't cover their names.
    const low = this.feet.y >= ROOM_RECTS.your_room.y;
    this.you.setText(low ? "▲ YOU" : "▼ YOU").setPosition(this.feet.x, this.feet.y + (low ? 18 : -26) / zoom);

    for (const id of ROOMMATE_IDS) {
      const room = state.roommateRooms[id];
      const spot = roommateSpot(id, room);
      const { body, name, marker } = this.people[id];
      const idle = Math.floor(time / 600 + ROOMMATE_IDS.indexOf(id)) % 2 ? -1 : 0;
      body.setPosition(spot.x, spot.y + idle).setDepth(spot.y);
      name.setScale(1 / zoom).setPosition(spot.x, spot.y - 34);
      // In House View, spread the markers so they never overlap.
      const r = ROOM_RECTS[room];
      const i = ROOMMATE_IDS.indexOf(id);
      if (room === "living_room") marker.setPosition(r.x + 60 + i * 70, r.y + 108);
      else marker.setPosition(r.x + 150 + (i % 2) * 36, r.y + 58 + i * 14);
      marker.setScale(1 / zoom);
    }
  }

  private updateNearby() {
    const state = useGameStore.getState();
    this.outline.clear();
    let best: { target: Target; distance: number; x: number; y: number; text: string } | null = null;
    if (state.camera.view === "room" && state.phase === "investigating" && this.shot.detail === 1) {
      const room = state.playerRoom;
      const consider = (target: Target, distance: number, x: number, y: number, text: string) => {
        if (distance <= INTERACT_RANGE && (!best || distance < best.distance)) best = { target, distance, x, y, text };
      };
      const here = ROOM_IDS.filter((id) => viewName(id) === viewName(room));
      for (const item of here.flatMap((id) => FURNITURE[id])) {
        if (!item.id) continue;
        const r = this.exhibits.get(item.id)??OBJECT_RECTS[item.id as ObjectId];
        consider({ kind: "object", id: item.id }, distanceToRect(this.feet, r), r.x + r.w / 2, r.y - 16, state.case?.clues.find(c=>c.objectId===item.id)?.prop?.name??OBJECTS[item.id].name);
      }
      for (const id of ROOMMATE_IDS) {
        const at = state.roommateRooms[id];
        if (!here.includes(at)) continue;
        const spot = roommateSpot(id, at);
        const distance = Math.hypot(spot.x - this.feet.x, spot.y - this.feet.y);
        consider({ kind: "roommate", id }, distance, spot.x, spot.y - 46, `Talk to ${ROOMMATES[id].name}`);
      }
    }
    const found = best as { target: Target; x: number; y: number; text: string } | null;
    state.setNearby(found?.target ?? null);
    this.prompt.setVisible(found !== null);
    if (!found) return;
    this.prompt.setText(`E · ${found.text}`).setPosition(found.x, Math.max(found.y, ROOM_RECTS[state.playerRoom].y + 8));
    if (found.target.kind === "object") {
      const r = this.exhibits.get(found.target.id)??OBJECT_RECTS[found.target.id];
      this.outline.lineStyle(1, C.mustard, 1).strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
    }
  }

  private drawHover() {
    const state = useGameStore.getState();
    this.hover.clear();
    const room =
      state.camera.view === "house" && state.phase === "investigating" ? this.pointedRoom(this.input.activePointer) : null;
    this.input.setDefaultCursor(room ? "pointer" : "default");
    if (!room) return;
    const r = viewRect(room);
    this.hover.fillStyle(C.cream, 0.14).fillRect(r.x, r.y, r.w, r.h);
    this.hover.lineStyle(3, C.mustard, 1).strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  }
}
