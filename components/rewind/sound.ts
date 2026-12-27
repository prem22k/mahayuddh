/**
 * The rewind's music, played by the browser itself: nothing to download and
 * nothing to license. Every page has its own four bars, so a page turn is
 * always the start of a phrase, however fast you go. The tune stays on
 * S R G P D (raga Bhoopali), the scale of a school morning song.
 */
export const BEAT = 600;
export const BEATS = 16;

type Line = string; // eighth notes: a name, or "." for a rest
interface Phrase {
  chords: [string, string, string, string];
  lead: Line;
  second?: Line;
  /** How loud each part is here; missing means silent. */
  arp?: number;
  bass?: number;
  pad?: number;
  shaker?: number;
  clap?: number;
  /** Beats with a soft drum. */
  drum?: number[];
  /** Beats with a bell. */
  bell?: [number, string][];
  /** When the pen is writing: beat, length. */
  pen?: [number, number][];
  stamp?: number;
  /** How many days each week had: every week with any is a note, higher for more. */
  weeks?: number[];
  /** What to play when this one is over; the same again if it isn't given. */
  then?: string;
}

/** The year's 52 weeks as one run of notes, and the beat its name is stamped on. */
export const RUN = { from: 1, every: 1 / 8, title: 8 };
const LADDER = ["D4", "F#4", "A4", "B4", "D5", "F#5", "A5"];

export const PHRASES: Record<string, Phrase> = {
  attendance: {
    chords: ["D", "Bm", "G", "A"],
    lead: "A4 . D5 . E5 F#5 . E5 | D5 . B4 . D5 . . A4 | B4 . D5 . E5 D5 . B4 | A4 . E5 . D5 . . .",
    arp: 0.5,
    pen: [[1, 6.5], [8, 1.2], [11, 1.4]],
  },
  timetable: {
    chords: ["D", "F#m", "G", "A"],
    lead: "F#5 . F#5 E5 D5 . E5 . | D5 . B4 . A4 . . B4 | D5 . E5 . F#5 . A5 . | F#5 . E5 . E5 . . .",
    arp: 0.55,
    bass: 0.7,
    shaker: 0.45,
    pen: [[1, 6], [8, 1.2]],
  },
  marks: {
    chords: ["G", "A", "Bm", "D"],
    lead: "B4 D5 E5 . D5 E5 F#5 . | A5 . F#5 . E5 . F#5 E5 | D5 . E5 F#5 . E5 D5 . | B4 . A4 . D5 . . .",
    arp: 0.55,
    bass: 0.8,
    pad: 0.35,
    shaker: 0.6,
    clap: 0.5,
    drum: [0, 2.5, 4, 6.5, 8, 10.5, 12, 14.5],
    pen: [[1, 5.5], [8, 1.2], [12, 1.4]],
  },
  // Two bars of waiting, then it opens on the beat the question is solved.
  question: {
    chords: ["Bm", "Em", "D", "G"],
    lead: "B3 . . . F#4 . . . | E4 . . . G4 . B4 . | D5 F#5 A5 D6 . A5 . F#5 | B5 . A5 . F#5 . E5 .",
    arp: 0.3,
    pad: 0.5,
    drum: [0, 0.5, 2, 2.5, 4, 4.5, 6, 6.5, 8, 12],
    bell: [[8, "D6"], [8.5, "F#6"], [9, "A6"]],
    pen: [[1, 1], [3, 1], [8, 2.4]],
  },
  friends: {
    chords: ["G", "D", "Em", "A"],
    lead: "D5 . B4 D5 . E5 D5 . | F#5 . E5 D5 . A4 . . | B4 . D5 E5 . F#5 E5 . | E5 . F#5 . E5 . . .",
    second: "B4 . G4 B4 . B4 B4 . | A4 . A4 F#4 . F#4 . . | G4 . B4 B4 . D5 B4 . | A4 . A4 . A4 . . .",
    arp: 0.5,
    bass: 0.8,
    pad: 0.4,
    shaker: 0.6,
    clap: 0.5,
    drum: [0, 2.5, 4, 6.5, 8, 10.5, 12, 14.5],
    pen: [[1.6, 0.9], [3.35, 0.9], [5.1, 0.9], [8, 1.2]],
  },
  // Climbs to the stamp on the first beat of the last bar.
  report: {
    chords: ["Bm", "G", "A", "D"],
    lead: "F#5 . D5 . B4 . D5 . | E5 . D5 . B4 . D5 E5 | F#5 . A5 . B5 . A5 F#5 | D6 . . . A5 . D5 .",
    second: "D5 . B4 . F#4 . B4 . | B4 . B4 . G4 . B4 B4 | A4 . E5 . E5 . E5 A4 | F#5 . . . F#5 . A4 .",
    arp: 0.55,
    bass: 0.85,
    pad: 0.6,
    shaker: 0.65,
    clap: 0.55,
    drum: [0, 2.5, 4, 6.5, 8, 9, 10, 10.5, 11, 11.5],
    bell: [[12, "D6"], [12, "F#6"], [12.5, "A6"], [13, "D7"]],
    pen: [[1, 4.5], [6, 2.5], [9.5, 1]],
    stamp: 12,
    then: "next",
  },
  // Quiet while the weeks play themselves, then the title comes down on the third bar.
  cover: {
    chords: ["G", "A", "D", "D"],
    lead: ". . . . . . . . | . . . . . . . . | D6 . . A5 . F#5 A5 . | D5 . . . A4 . D5 .",
    second: ". . . . . . . . | . . . . . . . . | F#5 . . . . D5 . . | F#4 . . . . . A4 .",
    arp: 0.22,
    bass: 0.7,
    pad: 0.65,
    drum: [0, 4, 6, 7, 7.5],
    bell: [[8, "D6"], [8, "F#6"], [8.5, "A6"], [9, "D7"]],
    stamp: 8,
    then: "next",
  },
  next: {
    chords: ["D", "G", "D", "G"],
    lead: "D5 . . . A4 . . . | B4 . . . D5 . . . | F#5 . . . E5 . D5 . | B4 . . . . . . .",
    arp: 0.35,
    pad: 0.4,
  },
};

/** Low to high: bass note, then the four the harp walks up. */
const CHORDS: Record<string, [string, string, string, string, string]> = {
  D: ["D2", "D3", "A3", "D4", "F#4"],
  Bm: ["B1", "B2", "F#3", "B3", "D4"],
  G: ["G1", "G2", "D3", "G3", "B3"],
  A: ["A1", "A2", "E3", "A3", "C#4"],
  "F#m": ["F#1", "F#2", "C#3", "F#3", "A3"],
  Em: ["E2", "E3", "B3", "D4", "G4"],
};

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F#5" to hertz. */
export function hertz(note: string): number {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note)!;
  return 440 * 2 ** ((STEPS[letter] + (sharp ? 1 : 0) + (Number(octave) - 4) * 12 - 9) / 12);
}

type Voice = "kalimba" | "harp" | "bass" | "bell";
/** Each voice as [times the pitch, loudness, seconds to fade], added together. */
const VOICES: Record<Voice, { partials: [number, number, number][]; seconds: number; click: number }> = {
  kalimba: { partials: [[1, 1, 0.85], [2, 0.1, 0.4], [5.42, 0.16, 0.07], [8.9, 0.05, 0.03]], seconds: 2.4, click: 0.1 },
  harp: { partials: [[1, 1, 0.6], [2, 0.32, 0.32], [3, 0.12, 0.18], [4, 0.05, 0.1]], seconds: 1.8, click: 0.03 },
  bass: { partials: [[1, 1, 0.55], [2, 0.5, 0.32], [3, 0.2, 0.16]], seconds: 1.4, click: 0.02 },
  bell: { partials: [[1, 0.7, 1.1], [2.76, 0.22, 0.4], [5.4, 0.1, 0.16]], seconds: 2.6, click: 0.04 },
};

export interface Band {
  ctx: BaseAudioContext;
  out: GainNode;
  /** Schedules everything a phrase does between two beats, `at` being the time of its first beat. */
  play(phrase: Phrase, from: number, to: number, at: number): void;
  swish(at: number): void;
}

const steady = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Builds the instruments. Works on a live context and on an offline one, which is how the levels were checked. */
export function tune(ctx: BaseAudioContext): Band {
  const rate = ctx.sampleRate;
  const out = ctx.createGain();
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -12;
  glue.ratio.value = 6;
  glue.attack.value = 0.004;
  out.connect(glue).connect(ctx.destination);

  const hush = ctx.createBuffer(1, 2 * rate, rate);
  const h = hush.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;

  // A small wooden room: soft noise that dies away.
  const room = ctx.createConvolver();
  const echo = ctx.createBuffer(2, Math.ceil(1.3 * rate), rate);
  const fall = Math.exp(-1 / (0.34 * rate));
  for (const c of [0, 1]) {
    const d = echo.getChannelData(c);
    let soft = 0;
    let loud = 1;
    for (let i = 0; i < d.length; i++, loud *= fall) {
      soft += (Math.random() * 2 - 1 - soft) * 0.45;
      d[i] = soft * loud * Math.min(1, i / (0.012 * rate));
    }
  }
  room.buffer = echo;
  const wet = ctx.createGain();
  wet.gain.value = 0.34;
  room.connect(wet).connect(out);

  const made = new Map<string, AudioBuffer>();
  const plucked = (voice: Voice, note: string) => {
    const key = voice + note;
    let b = made.get(key);
    if (!b) {
      const f = hertz(note);
      const { partials, seconds, click } = VOICES[voice];
      // High bars ring shorter than low ones.
      const ring = Math.sqrt(440 / Math.max(110, f));
      b = ctx.createBuffer(1, Math.ceil(seconds * rate), rate);
      const d = b.getChannelData(0);
      for (const [m, loud, fade] of partials) {
        if (m * f > rate * 0.45) continue;
        // A fading sine from its own last two samples: a phone can do this without a hiccup.
        const w = (2 * Math.PI * m * f) / rate;
        const r = Math.exp(-1 / (fade * ring * rate));
        const a = 2 * r * Math.cos(w);
        let y2 = 0;
        let y1 = loud * r * Math.sin(w);
        for (let i = 1; i < d.length; i++) {
          d[i] += y1;
          const y = a * y1 - r * r * y2;
          y2 = y1;
          y1 = y;
        }
      }
      const attack = Math.round(rate * 0.0025);
      const knock = Math.round(rate * 0.012);
      const tail = Math.round(rate * 0.08);
      for (let i = 0; i < knock; i++) d[i] += (Math.random() * 2 - 1) * click * (1 - i / knock);
      for (let i = 0; i < attack; i++) d[i] *= i / attack;
      for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
      made.set(key, b);
    }
    return b;
  };

  const sample = (b: AudioBuffer, at: number, gain: number, pan = 0, send = 0.5) => {
    const src = ctx.createBufferSource();
    src.buffer = b;
    const g = ctx.createGain();
    g.gain.value = gain;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(g).connect(p);
    p.connect(out);
    if (send) {
      const g2 = ctx.createGain();
      g2.gain.value = send;
      p.connect(g2).connect(room);
    }
    src.start(Math.max(0, at));
  };

  const hiss = (at: number, seconds: number, type: BiquadFilterType, hz: number, q: number, shape: (g: AudioParam, f: AudioParam) => void, send = 0) => {
    const src = ctx.createBufferSource();
    src.buffer = hush;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    shape(g.gain, f.frequency);
    src.connect(f).connect(g).connect(out);
    if (send) {
      const g2 = ctx.createGain();
      g2.gain.value = send;
      g.connect(g2).connect(room);
    }
    src.start(Math.max(0, at), steady(at) * 1.5);
    src.stop(at + seconds);
  };

  const drum = (at: number, gain: number, high = 118, low = 54, fade = 0.17) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(high, at);
    o.frequency.exponentialRampToValueAtTime(low, at + 0.09);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + fade * 2.2);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + fade * 2.4);
  };

  const shake = (at: number, gain: number) =>
    hiss(at, 0.09, "highpass", 6200, 0.6, (g) => {
      g.setValueAtTime(0.0001, at);
      g.exponentialRampToValueAtTime(gain, at + 0.012);
      g.exponentialRampToValueAtTime(0.0001, at + 0.075);
    });

  const clap = (at: number, gain: number) =>
    hiss(
      at,
      0.2,
      "bandpass",
      1500,
      1.1,
      (g) => {
        for (const d of [0, 0.011, 0.023]) {
          g.setValueAtTime(gain, at + d);
          g.exponentialRampToValueAtTime(gain * 0.18, at + d + 0.009);
        }
        g.setValueAtTime(gain * 0.8, at + 0.032);
        g.exponentialRampToValueAtTime(0.0001, at + 0.17);
      },
      0.5
    );

  const pad = (chord: string, at: number, seconds: number, gain: number) => {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 950;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.5);
    g.gain.setValueAtTime(gain, at + seconds - 0.15);
    g.gain.linearRampToValueAtTime(0, at + seconds + 0.7);
    f.connect(g).connect(out);
    g.connect(room);
    for (const note of CHORDS[chord].slice(2))
      for (const cents of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = hertz(note);
        o.detune.value = cents;
        o.connect(f);
        o.start(at);
        o.stop(at + seconds + 0.8);
      }
  };

  /** A ballpoint on paper: short strokes, never even. */
  const pen = (at: number, seconds: number) =>
    hiss(at, seconds, "bandpass", 4200, 0.7, (g, f) => {
      let t = at;
      for (let i = 0; t < at + seconds - 0.05; i++) {
        const stroke = 0.05 + steady(at * 7 + i) * 0.07;
        g.setValueAtTime(0.0001, t);
        g.linearRampToValueAtTime(0.016 + steady(at + i * 3) * 0.014, t + stroke * 0.4);
        g.linearRampToValueAtTime(0.0001, t + stroke);
        f.setValueAtTime(3400 + steady(i * 5 + at) * 2200, t);
        t += stroke + 0.012 + steady(at + i) * 0.04;
      }
    });

  const stamp = (at: number) => {
    drum(at, 0.5, 150, 50, 0.22);
    hiss(at, 0.16, "lowpass", 1100, 0.7, (g) => {
      g.setValueAtTime(0.3, at);
      g.exponentialRampToValueAtTime(0.0001, at + 0.13);
    }, 0.6);
  };

  const beat = BEAT / 1000;
  const notes = (line: Line) => line.replaceAll("|", " ").trim().split(/\s+/);

  return {
    ctx,
    out,
    swish: (at) =>
      hiss(at, 0.6, "bandpass", 700, 0.8, (g, f) => {
        g.setValueAtTime(0.0001, at);
        g.exponentialRampToValueAtTime(0.11, at + 0.2);
        g.exponentialRampToValueAtTime(0.0001, at + 0.55);
        f.setValueAtTime(700, at);
        f.exponentialRampToValueAtTime(3000, at + 0.24);
        f.exponentialRampToValueAtTime(900, at + 0.55);
      }, 0.2),
    play(p, from, to, at) {
      const within = (b: number) => b >= from && b < to;
      const when = (b: number, seed: number) => at + b * beat + (steady(seed + b * 3.7) - 0.5) * 0.011;
      const lead = notes(p.lead);
      const second = p.second ? notes(p.second) : [];
      for (let e = 0; e < BEATS * 2; e++) {
        const b = e / 2;
        if (!within(b)) continue;
        const strong = e % 8 === 0 ? 1 : e % 2 ? 0.74 : 0.86;
        if (lead[e] && lead[e] !== ".") sample(plucked("kalimba", lead[e]), when(b, 1), 0.27 * strong, 0.12, 0.55);
        if (second[e] && second[e] !== ".") sample(plucked("kalimba", second[e]), when(b, 2) + 0.012, 0.15 * strong, -0.34, 0.6);
        const chord = CHORDS[p.chords[Math.floor(b / 4)]];
        if (p.arp) sample(plucked("harp", chord[[1, 2, 3, 4, 3, 2, 3, 2][e % 8]]), when(b, 3), 0.17 * p.arp * strong, -0.2, 0.35);
        if (p.bass && [0, 3, 4].includes(e % 8)) sample(plucked("bass", chord[0]), when(b, 4), (e % 8 === 3 ? 0.12 : 0.19) * p.bass, 0, 0);
        if (p.shaker) shake(when(b, 5), 0.055 * p.shaker * [0.7, 0.35, 1, 0.4][e % 4]);
        if (p.clap && e % 4 === 2) clap(when(b, 6), 0.12 * p.clap);
        if (p.pad && e % 8 === 0) pad(p.chords[b / 4], at + b * beat, 4 * beat, 0.034 * p.pad);
      }
      for (const b of p.drum ?? []) if (within(b)) drum(when(b, 7), 0.22 * (b % 4 === 0 ? 1 : 0.6));
      for (const [b, note] of p.bell ?? []) if (within(b)) sample(plucked("bell", note), at + b * beat, 0.09, 0.3, 0.9);
      for (const [b, long] of p.pen ?? []) if (within(b)) pen(at + b * beat, long * beat);
      p.weeks?.forEach((days, week) => {
        const b = RUN.from + week * RUN.every;
        if (days && within(b)) sample(plucked("kalimba", LADDER[days - 1]), at + b * beat, 0.15, week / 52 - 0.5, 0.6);
      });
      if (p.stamp !== undefined && within(p.stamp)) stamp(at + p.stamp * beat);
    },
  };
}

/**
 * Keeps time for the whole show. Runs with or without sound: the clock is the
 * page's own, and the music is laid on top of it.
 */
const newContext = () => {
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Context ? new Context() : null;
};
let asked: AudioContext | null = null;
/** For a notebook that opens a little after the tap: a browser allows sound only during it. */
export function askForSound() {
  asked ??= newContext();
  void asked?.resume();
}

export class Score {
  private band: Band | null = null;
  private live: AudioContext | null = null;
  /** performance.now() minus the audio clock, in ms. */
  private shift = 0;
  private phrase: Phrase | null = null;
  /** When the phrase's first beat falls, on performance.now(). */
  private start = 0;
  private done = 0; // beats of it already handed to the browser
  private timer: ReturnType<typeof setInterval> | null = null;
  private heldAt: number | null = null;
  private on = true;

  /** Must be called from a tap: browsers don't let a page make sound by itself. */
  async sound(on: boolean) {
    this.on = on;
    if (on && !this.live) {
      this.live = asked ?? newContext();
      asked = null;
      if (!this.live) return;
      this.band = tune(this.live);
      this.band.out.gain.value = 0;
      // Notes that should already have been played stay unplayed.
      if (this.phrase) this.done = Math.max(this.done, this.beatNow());
    }
    if (!this.live || !this.band) return;
    if (this.heldAt === null) await this.live.resume();
    this.align();
    this.band.out.gain.setTargetAtTime(on ? 0.85 : 0, this.live.currentTime, 0.06);
  }

  private align() {
    if (this.live) this.shift = performance.now() - this.live.currentTime * 1000;
  }
  private audioTime = (ms: number) => (ms - this.shift) / 1000;
  private beatNow = () => (performance.now() - this.start) / BEAT;

  /** Turns to a page's phrase. Returns when its first beat falls. */
  page(name: string, weeks?: number[]): number {
    const now = performance.now();
    // The first beat after the page lies flat, on the beat that is already running.
    const earliest = now + 520;
    const running = this.phrase && this.heldAt === null;
    this.start = running ? this.start + Math.ceil((earliest - this.start) / BEAT) * BEAT : earliest;
    this.phrase = { ...(PHRASES[name] ?? PHRASES.next), weeks };
    this.done = 0;
    if (this.on && this.band && this.live?.state === "running") this.band.swish(this.live.currentTime + 0.02);
    this.timer ??= setInterval(this.feed, 90);
    return this.start;
  }

  private feed = () => {
    if (!this.phrase || this.heldAt !== null) return;
    let ahead = this.beatNow() + 0.45;
    if (this.done >= BEATS) {
      // Over: go round again, or on to what follows.
      this.start += BEATS * BEAT;
      this.done -= BEATS;
      ahead -= BEATS;
      this.phrase = this.phrase.then ? PHRASES[this.phrase.then] : this.phrase;
    }
    const to = Math.min(BEATS, ahead);
    if (to <= this.done) return;
    if (this.on && this.band && this.live?.state === "running") this.band.play(this.phrase, this.done, to, this.audioTime(this.start));
    this.done = to;
  };

  /** Everything stops where it is, and later goes on from there. Returns how long it was held. */
  hold(on: boolean): number {
    if (on && this.heldAt === null) {
      this.heldAt = performance.now();
      void this.live?.suspend();
    } else if (!on && this.heldAt !== null) {
      const gone = performance.now() - this.heldAt;
      this.start += gone;
      this.heldAt = null;
      if (this.live) void this.live.resume().then(() => this.align());
      this.shift += gone;
      return gone;
    }
    return 0;
  }

  /** Back to the closed notebook: the last notes ring out and nothing follows. */
  quiet() {
    this.hold(false);
    this.phrase = null;
  }

  end() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.phrase = null;
    void this.live?.close().catch(() => {});
    this.live = this.band = null;
  }
}
