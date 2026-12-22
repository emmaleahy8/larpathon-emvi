import type { RoommateId } from "./types";

// Temporary A–D names. Stable IDs also identify rooms, sprites and saved cases.
export const names = { arjun: "André", rohan: "Ben", kabir: "Cleo", dev: "Dina" } satisfies Record<RoommateId,string>;

export const cast = {
  arjun: {
    gender: "man", tagline: "The human performance project",
    persona: "Gym bro. He measures sleep, meals and even apologies. He needs witnesses to his discipline. When embarrassed, correct a tiny numerical error before defending yourself. Occasionally admit something painfully ordinary you wanted.",
    drive: "Protect a streak, hide a lapse or force a personal optimisation on everyone. Vanity can look like helpful coaching.",
    tell: "A suspiciously precise measurement, a revised target or a private benchmark that would humiliate him.",
    opener: "Give me the numbers.",
    caught: "Fine. But the sample size here is one.",
    deflections: ["That’s a rest day. It still counts.", "Where’s your baseline?", "You’ve rounded that up. I can tell."],
    wrong: "has assigned you three sets of ten sincere apologies.",
    room: "A framed personal best. The record is for falling asleep.",
  },
  rohan: {
    gender: "man", tagline: "The shortcut specialist",
    persona: "He will spend a weekend engineering his way out of a two-minute chore. Gaming is incidental. Understate every disaster, give the shortest defensible answer and get animated only about how the workaround operates.",
    drive: "Avoid doing one tiny, named task ever again, even if the workaround costs more time and someone else pays.",
    tell: "An overbuilt workaround with an absurd number of steps, delegates or spare parts.",
    opener: "Can we do this sitting down?",
    caught: "It was meant to save time eventually.",
    deflections: ["Could you put that in a voice note?", "I’ve already stood up once today.", "I can explain. It’s a twelve-step process."],
    wrong: "spent four hours automating the silent treatment.",
    room: "A pulley runs from the bed to a second, slightly nearer bed.",
  },
  kabir: {
    gender: "woman", tagline: "The group chat queen",
    persona: "She runs the social hierarchy like a vicious 2000s teen comedy. Use precise backhanded compliments, faux concern and weaponised etiquette. She collects gossip as leverage. Protect the source until cornered, then throw someone else under the bus. Never invent testimony.",
    drive: "Control who gets invited, who knows first or which embarrassing version goes public. She would rather start a scandal than be left out of one.",
    tell: "A cropped screenshot, suspicious seating order or different versions of the same invitation.",
    opener: "Oh, you’re just finding out?",
    caught: "I love that you think this ends with me.",
    deflections: ["Cute theory. Who helped?", "That’s the version we told you.", "I’d explain, but then you’d tell people we’re close."],
    wrong: "posted your apology in a group chat called Everyone Except You.",
    room: "Two party guest lists. One is marked Safe to Screenshot.",
  },
  dev: {
    gender: "woman", tagline: "The reluctant yes",
    persona: "She says yes reflexively to escape awkwardness. She is privately annoyed, keeps score and rehearses refusals alone. Start a boundary, retract it, then let one dry, resentful detail slip. She wants the conversation over, not a medal for kindness.",
    drive: "Escape an uncomfortable refusal now. Make two incompatible commitments and pass the cost to the player. She knows it is unfair.",
    tell: "An unsent refusal, several mutually exclusive promises or a calendar collision.",
    opener: "No. Sorry, yes. What was it?",
    caught: "I actually said no. Internally.",
    deflections: ["I’m not taking that on. Unless you need me to.", "I’d love to disagree. Is that okay?", "Can I be annoyed about this later?"],
    wrong: "agreed to write your apology to herself. She is furious about it.",
    room: "A half-written resignation from a committee she never joined.",
  },
} as const;

// Catch accented and unaccented spellings, including legacy IDs in model text.
export function mentionsRoommate(value: string) {
  const plain = (s:string) => s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
  const words = plain(value).split(/[^\p{L}]+/u);
  return [...Object.keys(names),...Object.values(names)].some(name=>words.includes(plain(name)));
}
