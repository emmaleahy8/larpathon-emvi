import { cast, names } from "./cast";
import type { ObjectId, RoomId, RoommateId } from "./types";

export const ACTIONS_TOTAL = 12;
export const MINUTES_PER_ACTION = 10;
export const MAX_QUESTION_LENGTH = 200;
export const MAX_ANSWER_LENGTH = 200;

export const ROOMMATES: Record<RoommateId, {
  name: string; tagline: string; color: string; bedroom: RoomId;
  persona: string; opener: string; deflections: readonly [string, string, string];
  wrongAccusedLine: string;
}> = {
  arjun: {
    ...cast.arjun, name: names.arjun, color: "#d9583b", bedroom: "arjun_room",
    wrongAccusedLine: names.arjun + " " + cast.arjun.wrong,
  },
  rohan: {
    ...cast.rohan, name: names.rohan, color: "#6c5ce7", bedroom: "rohan_room",
    wrongAccusedLine: names.rohan + " " + cast.rohan.wrong,
  },
  kabir: {
    ...cast.kabir, name: names.kabir, color: "#2f7f8f", bedroom: "kabir_room",
    wrongAccusedLine: names.kabir + " " + cast.kabir.wrong,
  },
  dev: {
    ...cast.dev, name: names.dev, color: "#5a9e4b", bedroom: "dev_room",
    wrongAccusedLine: names.dev + " " + cast.dev.wrong,
  },
};

export const ROOMS: Record<RoomId, { name: string; defaultNote: string }> = {
  arjun_room: { name: names.arjun + "'s Room", defaultNote: cast.arjun.room },
  rohan_room: { name: names.rohan + "'s Room", defaultNote: cast.rohan.room },
  bathroom: { name: "Bathroom", defaultNote: "Five toothbrushes. Nobody is sure about the fifth." },
  living_room: { name: "Living Room", defaultNote: "The scene of many arguments about the remote." },
  kabir_room: { name: names.kabir + "'s Room", defaultNote: cast.kabir.room },
  dev_room: { name: names.dev + "'s Room", defaultNote: cast.dev.room },
  kitchen: { name: "Kitchen", defaultNote: "A place of hope, and then of dishes." },
  your_room: { name: "Your Room", defaultNote: "Yours. Or so you thought." },
};

export const OBJECTS: Record<ObjectId, { name: string; roomId: RoomId; defaultNote: string }> = {
  arjun_gym_bag: { name: "Gym bag", roomId: "arjun_room", defaultNote: "One towel. It has seen things." },
  arjun_bin: { name: names.arjun + "'s bin", roomId: "arjun_room", defaultNote: "Mostly empty protein bar wrappers." },
  rohan_desk: { name: "Gaming desk", roomId: "rohan_room", defaultNote: "Three energy drinks, all half finished." },
  rohan_bin: { name: names.rohan + "'s bin", roomId: "rohan_room", defaultNote: "Full. It has been full since October." },
  kabir_bookshelf: { name: "Bookshelf", roomId: "kabir_room", defaultNote: "Yearbooks with removable friendship tabs." },
  kabir_desk: { name: names.kabir + "'s desk", roomId: "kabir_room", defaultNote: "A ring light and a list of people who owe her a secret." },
  dev_bed: { name: names.dev + "'s bed", roomId: "dev_room", defaultNote: "Three borrowed duvets. None of them hers." },
  dev_plant: { name: names.dev + "'s plant", roomId: "dev_room", defaultNote: "She agreed to plant-sit in October. It is now a tree." },
  bathroom_cabinet: { name: "Bathroom cabinet", roomId: "bathroom", defaultNote: "Eleven shampoos and no plasters." },
  laundry_basket: { name: "Laundry basket", roomId: "bathroom", defaultNote: "Nobody claims the damp sock." },
  sofa: { name: "Sofa", roomId: "living_room", defaultNote: "You find a coin and a crisp. You keep the coin." },
  shared_tablet: { name: "Shared tablet", roomId: "living_room", defaultNote: "Forty-one tabs open. Best not to look." },
  fridge: { name: "Fridge", roomId: "kitchen", defaultNote: "Everything is labelled. Nobody respects the labels." },
  sink: { name: "Sink", roomId: "kitchen", defaultNote: "The dishes are load-bearing now." },
  kitchen_bin: { name: "Kitchen bin", roomId: "kitchen", defaultNote: "Whoever balances the next item loses." },
  your_desk: { name: "Your desk", roomId: "your_room", defaultNote: "Exactly as you left it. You think." },
  your_wardrobe: { name: "Your wardrobe", roomId: "your_room", defaultNote: "All your clothes, none of them folded." },
  your_bed: { name: "Your bed", roomId: "your_room", defaultNote: "Unmade, but unmade by you." },
};

/** Bedroom objects used by { role, slot } references. */
export const SLOTS: Record<RoommateId, { a: ObjectId; b: ObjectId }> = {
  arjun: { a: "arjun_gym_bag", b: "arjun_bin" },
  rohan: { a: "rohan_desk", b: "rohan_bin" },
  kabir: { a: "kabir_bookshelf", b: "kabir_desk" },
  dev: { a: "dev_bed", b: "dev_plant" },
};

/** 12 left is "19:00"; 0 left is "21:00". */
export function clockLabel(actionsLeft: number): string {
  const minutes = 19 * 60 + (ACTIONS_TOTAL - actionsLeft) * MINUTES_PER_ACTION;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}
