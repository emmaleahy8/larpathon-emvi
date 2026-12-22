import type { ObjectId, RoomId, RoommateId } from "./types";

export const ACTIONS_TOTAL = 12;
export const MINUTES_PER_ACTION = 10;
export const MAX_QUESTION_LENGTH = 200;
export const MAX_ANSWER_LENGTH = 200;

export const ROOMMATES: Record<RoommateId, {
  name: string; tagline: string; color: string; bedroom: RoomId;
  persona: string; opener: string; deflections: [string, string, string];
  wrongAccusedLine: string;
}> = {
  arjun: {
    name: "Arjun", tagline: "Gym enthusiast", color: "#d9583b", bedroom: "arjun_room",
    persona: "A gym enthusiast. Confident, impulsive and defensive. Turns everything into protein, reps or discipline. Takes questions as personal attacks.",
    opener: "Bro, seriously?",
    deflections: [
      "That proves nothing except that you skipped leg day.",
      "Is that meant to scare me? I deadlift.",
      "Wrong. Next question, I'm between sets.",
    ],
    wrongAccusedLine: "Arjun has stopped spotting you at the gym. You now bench alone.",
  },
  rohan: {
    name: "Rohan", tagline: "Gamer", color: "#6c5ce7", bedroom: "rohan_room",
    persona: "A gamer. Distracted, forgetful and accidentally revealing. Half listening because a match is always loading. Speaks in gaming slang.",
    opener: "Wait, I'm mid-match.",
    deflections: [
      "Huh? That doesn't even hit me. Zero damage.",
      "I think you've got the wrong lobby.",
      "Not seeing it, sorry. Also I just died because of you.",
    ],
    wrongAccusedLine: "Rohan has changed the Wi-Fi password to 'itwasntme'. Nobody will tell you the capital letters.",
  },
  kabir: {
    name: "Kabir", tagline: "Argumentative intellectual", color: "#2f7f8f", bedroom: "kabir_room",
    persona: "An argumentative intellectual. Calculated and evasive. Corrects your wording, answers questions with questions and treats this as a debate he is winning.",
    opener: "Define your terms first.",
    deflections: [
      "Correlation. Not causation. Do keep up.",
      "A bold conclusion from a very small sample.",
      "I reject the premise, and also the evidence.",
    ],
    wrongAccusedLine: "Kabir has written a 4,000-word rebuttal and taped it to your door. There is a sequel.",
  },
  dev: {
    name: "Dev", tagline: "Overly friendly roommate", color: "#5a9e4b", bedroom: "dev_room",
    persona: "An overly friendly roommate. Warm, cooperative and terrified of conflict. Offers tea, defends everyone and gets flustered when he has to say something negative.",
    opener: "Oh! Of course, happy to help.",
    deflections: [
      "Oh, I don't think that's quite right, but great effort!",
      "Hmm, no, but I love how involved you are.",
      "I don't see how that fits. Shall I make tea?",
    ],
    wrongAccusedLine: "Dev has forgiven you out loud, in front of everyone, eleven times.",
  },
};

export const ROOMS: Record<RoomId, { name: string; defaultNote: string }> = {
  arjun_room: { name: "Arjun's Room", defaultNote: "It smells of protein powder and determination." },
  rohan_room: { name: "Rohan's Room", defaultNote: "Lit entirely by monitors. The curtains have given up." },
  bathroom: { name: "Bathroom", defaultNote: "Five toothbrushes. Nobody is sure about the fifth." },
  living_room: { name: "Living Room", defaultNote: "The scene of many arguments about the remote." },
  kabir_room: { name: "Kabir's Room", defaultNote: "Books stacked by how much they impress visitors." },
  dev_room: { name: "Dev's Room", defaultNote: "Suspiciously tidy. There is a welcome mat." },
  kitchen: { name: "Kitchen", defaultNote: "A place of hope, and then of dishes." },
  your_room: { name: "Your Room", defaultNote: "Yours. Or so you thought." },
};

export const OBJECTS: Record<ObjectId, { name: string; roomId: RoomId; defaultNote: string }> = {
  arjun_gym_bag: { name: "Gym bag", roomId: "arjun_room", defaultNote: "One towel. It has seen things." },
  arjun_bin: { name: "Arjun's bin", roomId: "arjun_room", defaultNote: "Mostly empty protein bar wrappers." },
  rohan_desk: { name: "Gaming desk", roomId: "rohan_room", defaultNote: "Three energy drinks, all half finished." },
  rohan_bin: { name: "Rohan's bin", roomId: "rohan_room", defaultNote: "Full. It has been full since October." },
  kabir_bookshelf: { name: "Bookshelf", roomId: "kabir_room", defaultNote: "Alphabetical, by author he disagrees with." },
  kabir_desk: { name: "Kabir's desk", roomId: "kabir_room", defaultNote: "A notebook titled 'Rebuttals, Volume 3'." },
  dev_bed: { name: "Dev's bed", roomId: "dev_room", defaultNote: "Perfectly made. Slightly unsettling." },
  dev_plant: { name: "Dev's plant", roomId: "dev_room", defaultNote: "Its name is Susan. There is a label." },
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
