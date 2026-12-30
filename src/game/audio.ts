let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function contextCtor(): (new (options?: AudioContextOptions) => AudioContext) | null {
  if (typeof window === "undefined") return null;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ?? null;
}

/** Call synchronously inside a user gesture so iOS will actually make sound. */
export function unlockAudio(): void {
  const Ctor = contextCtor();
  if (!Ctor) return;
  if (!ctx) {
    ctx = new Ctor({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function setAudioMuted(next: boolean): void {
  muted = next;
  if (ctx && master) master.gain.setTargetAtTime(next ? 0 : 1, ctx.currentTime, 0.02);
}

export function resumeAudioIfNeeded(): void {
  if (ctx && ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, when: number, dur: number, peak: number, type: OscillatorType = "sine"): void {
  if (!ctx || !master || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + dur + 0.02);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

export function playPress(turningOn: boolean): void {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const root = turningOn ? 392 : 330;
  const wobble = 1 + (Math.random() - 0.5) * 0.03;
  tone(180 * wobble, t, 0.09, 0.045, "triangle");
  tone(root * wobble, t, 0.12, 0.035, "sine");
  tone(root * 2 * wobble, t + 0.01, 0.08, 0.018, "sine");
}

export function playHint(): void {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  tone(620, t, 0.07, 0.02, "sine");
}

export function playWin(): void {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const notes = [392, 494, 587, 784];
  for (let i = 0; i < notes.length; i++) tone(notes[i], t + i * 0.07, 0.42, 0.04, "sine");
}
