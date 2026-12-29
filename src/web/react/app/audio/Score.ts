import { gameAudio } from "./GameAudio";

const chords = [
  [38, 45, 53, 57],
  [34, 41, 50, 53],
  [36, 43, 52, 55],
  [33, 40, 49, 52],
  [38, 45, 53, 57],
  [41, 48, 57, 60],
  [36, 43, 52, 55],
  [38, 45, 53, 57],
];
const tune = [
  [69, 0, 72, 74, 0, 72, 69, 65],
  [65, 0, 62, 0, 65, 67, 69, 0],
  [67, 0, 64, 67, 72, 0, 71, 67],
  [64, 0, 61, 64, 69, 0, 0, 0],
  [62, 65, 69, 0, 74, 0, 76, 77],
  [76, 72, 0, 69, 72, 0, 69, 65],
  [67, 0, 64, 67, 72, 0, 67, 64],
  [65, 64, 62, 0, 0, 0, 0, 0],
];

function play(ctx: AudioContext, combat: () => boolean, speaking: () => boolean) {
  const bus = ctx.createGain();
  bus.gain.value = 0.085;
  let quiet = false;
  bus.connect(ctx.destination);
  let next = ctx.currentTime + 0.04,
    step = 0;
  const voices = new Set<OscillatorNode>();
  function note(pitch: number, volume: number, duration: number, drum = false) {
    const osc = ctx.createOscillator(),
      envelope = ctx.createGain();
    const hz = 440 * Math.pow(2, (pitch - 69) / 12);
    osc.type = drum || pitch < 48 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(hz, next);
    if (drum) osc.frequency.exponentialRampToValueAtTime(43, next + 0.16);
    envelope.gain.setValueAtTime(0.0001, next);
    envelope.gain.linearRampToValueAtTime(
      volume,
      next + (drum ? 0.003 : 0.014),
    );
    envelope.gain.exponentialRampToValueAtTime(0.0001, next + duration);
    osc.connect(envelope).connect(bus);
    voices.add(osc);
    osc.onended = () => {
      voices.delete(osc);
      osc.disconnect();
      envelope.disconnect();
    };
    osc.start(next);
    osc.stop(next + duration + 0.01);
  }
  function schedule() {
    if (ctx.state !== "running") return;
    const scene = speaking();
    if (quiet !== scene) {
      quiet = scene;
      bus.gain.setTargetAtTime(scene ? 0.031 : 0.085, ctx.currentTime, 0.14);
    }
    next = Math.max(next, ctx.currentTime);
    while (next < ctx.currentTime + 0.35) {
      const intense = combat();
      const i = step % 8,
        bar = Math.floor(step / 8) % 8;
      const chord = chords[bar];
      if (i === 0 || i === 4) note(chord[0] + (i === 4 ? 7 : 0), 0.44, 2.1);
      if (intense && [0, 2, 3, 6].includes(i))
        note(49, i === 0 ? 0.73 : 0.45, 0.35, true);
      const arp = chord[[0, 2, 1, 3, 2, 1, 3, 2][i]];
      if (i || intense) note(arp, 0.17, 0.97);
      const pitch = tune[bar][i];
      if (pitch && (step < 64 || i % 2 === 0 || intense)) {
        note(pitch - (intense ? 12 : 0), 0.26, 1.52);
        note(pitch + 12, 0.055, 0.46);
      }
      step = (step + 1) % 128;
      next += intense ? 0.204 : 0.323;
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 145);
  return () => {
    window.clearInterval(timer);
    bus.disconnect();
    for (const osc of voices) osc.stop();
  };
}

export function followScore(combat: () => boolean, speaking: () => boolean) {
  let stop: (() => void) | undefined;
  let context: AudioContext | null = null;
  function sync() {
    if (document.hidden || gameAudio.isMuted || context?.state === "closed") {
      stop?.();
      stop = undefined;
      context?.removeEventListener("statechange", sync);
      context = null;
      return;
    }
    if (stop) return;
    context = gameAudio.musicContext();
    if (context) {
      context.addEventListener("statechange", sync);
      stop = play(context, combat, speaking);
    }
  }
  if (navigator.userActivation?.hasBeenActive) sync();
  window.addEventListener("pointerdown", sync);
  window.addEventListener("keydown", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    window.removeEventListener("pointerdown", sync);
    window.removeEventListener("keydown", sync);
    document.removeEventListener("visibilitychange", sync);
    context?.removeEventListener("statechange", sync);
    stop?.();
  };
}
