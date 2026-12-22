export type SfxName = "click" | "clue" | "caught" | "miss" | "win" | "lose";

/** One note: start and end pitch in Hz, when it starts and how long it lasts in seconds. */
interface Note { from: number; to?: number; at: number; for: number; type?: OscillatorType; volume?: number }

const SOUNDS: Record<SfxName, Note[]> = {
  click: [{ from: 660, at: 0, for: 0.05, volume: 0.04 }],
  clue: [{ from: 660, at: 0, for: 0.09 }, { from: 990, at: 0.09, for: 0.16 }],
  // A stamp's thump, then a rising sting.
  caught: [
    { from: 180, to: 40, at: 0, for: 0.28, type: "sine", volume: 0.5 },
    { from: 392, at: 0.12, for: 0.1 },
    { from: 523, at: 0.22, for: 0.1 },
    { from: 784, at: 0.32, for: 0.35 },
  ],
  miss: [{ from: 220, to: 180, at: 0, for: 0.16 }, { from: 165, to: 110, at: 0.18, for: 0.3 }],
  win: [523, 659, 784, 1047].map((from, i) => ({ from, at: i * 0.12, for: i === 3 ? 0.5 : 0.14 })),
  lose: [392, 330, 262, 196].map((from, i) => ({ from, at: i * 0.18, for: i === 3 ? 0.6 : 0.2 })),
};

const MUTE_KEY = "br.muted";
let context: AudioContext | undefined;

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Storage can be blocked. Sound then stays on.
  }
}

/** Synthesised with WebAudio, so there are no sound files. */
export function playSfx(name: SfxName): void {
  if (typeof AudioContext === "undefined" || isMuted()) return;
  context ??= new AudioContext();
  // Browsers only allow sound after a click or key press.
  void context.resume();
  const start = context.currentTime;
  for (const note of SOUNDS[name]) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = start + note.at;
    oscillator.type = note.type ?? "square";
    oscillator.frequency.setValueAtTime(note.from, at);
    if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to, at + note.for);
    gain.gain.setValueAtTime(note.volume ?? 0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + note.for);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + note.for);
  }
}
