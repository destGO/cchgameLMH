/**
 * 全部即時合成，不載入音檔。
 * 答對是連瑪玉的手搖鐘，開場是梅監務的號角，過關是簧風琴的「阿們」。
 */
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let muted = false;

function ready() {
  if (muted) return null;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setMuted(m: boolean) {
  muted = m;
  if (m && ctx) void ctx.suspend();
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = "sine", attack = 0.004, cutoff?: number) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  if (cutoff) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cutoff;
    g.connect(f).connect(out);
  } else g.connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const strike = (at: number, f: number, g: number) => {
  // 手搖鐘的非諧波泛音
  [[1, 1], [2.01, 0.55], [2.74, 0.4], [4.07, 0.22], [5.43, 0.14]].forEach(([m, a], i) => tone(f * m, at, 1.3 - i * 0.2, g * a));
};

export const sound = {
  bell() {
    if (!ready()) return;
    strike(0, 1046, 0.16);
    strike(0.13, 1046, 0.12);
  },
  wrong() {
    if (!ready()) return;
    tone(150, 0, 0.22, 0.32, "triangle");
    tone(98, 0.09, 0.34, 0.32, "triangle");
  },
  /** 電燈開關 */
  click() {
    if (!ready()) return;
    tone(2100, 0, 0.03, 0.12, "square", 0.001);
    tone(320, 0.02, 0.07, 0.2, "triangle", 0.001);
  },
  tick() {
    if (!ready()) return;
    tone(880, 0, 0.05, 0.07, "square", 0.001, 1800);
  },
  step() {
    if (!ready()) return;
    tone(520, 0, 0.09, 0.09, "triangle");
  },
  horn() {
    if (!ready()) return;
    ([[392, 0, 0.2], [523, 0.2, 0.2], [659, 0.4, 0.5]] as const).forEach(([f, at, d]) => {
      tone(f, at, d, 0.1, "sawtooth", 0.03, 1500);
      tone(f * 1.003, at, d, 0.07, "sawtooth", 0.03, 1500);
    });
  },
  organ() {
    if (!ready()) return;
    const chord = (fs: number[], at: number, d: number) => fs.forEach((f) => {
      tone(f, at, d, 0.055, "square", 0.06, 1300);
      tone(f * 1.004, at, d, 0.045, "sawtooth", 0.06, 1100);
    });
    chord([174.6, 261.6, 349.2, 440], 0, 0.95);
    chord([130.8, 261.6, 329.6, 392, 523.2], 0.9, 1.9);
  },
};
