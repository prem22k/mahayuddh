import { BlueBook } from "@/components/book/blue";
import { COVER, REST, THICK, type Pose } from "@/components/book/book3d";

/** The shelf picture has this much wall above the books, in the book's units. */
export const HEAD = 10;
/** Room around the gap for a book that isn't all the way in, in CSS pixels. */
const ROOM = 40;

const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const out = (t: number) => 1 - (1 - t) ** 3;
const both = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

interface Stage {
  shelf: HTMLElement;
  /** Tells the neighbour to stand up or to fall back into the gap. */
  prop: (upright: boolean) => void;
  veil: HTMLElement;
}

/** The visitor's own book: it stands in the gap, takes their name, comes out, turns, and goes back. */
export class OwnBook {
  private name = "";
  private turnOf = 0;
  private flying = false;
  here = false;

  static async make(stage: Stage): Promise<OwnBook | null> {
    const blue = await BlueBook.make();
    return blue && new OwnBook(blue, stage);
  }

  private constructor(private blue: BlueBook, private stage: Stage) {
    this.book.canvas.style.pointerEvents = "none";
    blue.stampSpine("");
  }

  private get book() {
    return this.blue.body;
  }
  private get unit() {
    return this.stage.shelf.clientHeight / (COVER.height + HEAD);
  }
  private get dense() {
    return Math.min(2, window.devicePixelRatio || 1);
  }

  /** Runs `step` every frame until `ms` have passed. A newer run of the same kind ends the older one. */
  private play(ms: number, step: (t: number) => void) {
    const mine = ++this.turnOf;
    return new Promise<void>((done) => {
      const from = performance.now();
      const next = (now: number) => {
        if (mine !== this.turnOf) return done();
        const t = Math.min(ms, Math.max(0, now - from));
        step(t);
        if (t < ms) requestAnimationFrame(next);
        else done();
      };
      requestAnimationFrame(next);
    });
  }

  /** Draws it standing in the gap, `ahead` pixels in front of its place. */
  stand(ahead = 0) {
    const { shelf } = this.stage;
    const { canvas } = this.book;
    const u = this.unit;
    const [w, h] = [THICK * u + ROOM * 2, shelf.clientHeight + ROOM * 2];
    if (canvas.parentElement !== shelf) shelf.append(canvas);
    Object.assign(canvas.style, { position: "absolute", left: `calc(50% - ${w / 2}px)`, top: `${-ROOM}px`, width: `${w}px`, height: `${h}px`, zIndex: "2" });
    this.book.fit(w, h, this.dense);
    const pose: Pose = { ...REST, x: w / 2, y: ROOM + (HEAD + COVER.height / 2) * u, z: (-COVER.width / 2) * u + ahead, scale: u, tight: 1 - Math.min(1, ahead / 90) };
    this.book.draw(pose, w, h, { x: w / 2, y: h / 2, far: 1100 });
  }

  /**
   * The screen has another size. A phone does this just as the book leaves: its keyboard closes and its address bar comes back.
   * In flight the book measures the screen by itself, and must not be put back on the shelf.
   */
  refit() {
    if (this.here && !this.flying) this.stand();
  }

  /** A new name. The first one brings the book; after that the newest letter comes down. */
  async call(name: string, still: boolean) {
    const longer = name.length > this.name.length;
    const comes = !this.here;
    this.name = name;
    if (this.flying) return;
    this.here = true;
    this.stage.prop(true);
    if (still) {
      this.blue.stampSpine(name);
      return this.stand();
    }
    const ms = comes ? 420 : 170;
    await this.play(ms, (t) => {
      this.blue.stampSpine(name, longer ? part(t, comes ? 180 : 0, ms) ** 2 : 1);
      this.stand(comes ? 90 * (1 - out(part(t, 0, 380))) : 0);
    });
  }

  /** The moment: out of the row, round from its spine to its front, open, and in. `land` puts page 1 under it. */
  async show(still: boolean, land: () => void) {
    if (this.flying) return;
    if (!this.here) await this.call(this.name, still);
    if (still) return land();
    this.flying = true;
    this.blue.stampSpine(this.name);
    this.blue.stampFront(this.name);

    const { canvas } = this.book;
    const { shelf, veil, prop } = this.stage;
    document.body.append(canvas);
    // Nothing under the book can be tapped by mistake while it is out.
    veil.style.pointerEvents = "auto";
    Object.assign(canvas.style, { position: "fixed", left: "0", top: "0", width: "100vw", height: "100dvh", zIndex: "50" });

    /** `free` is how far it has left the shelf, `round` how far it has turned to its front, `near` how close page 1 is. */
    const at = (free: number, round: number, near: number, more: Partial<Pose> = {}) => {
      const [w, h] = [window.innerWidth, window.innerHeight];
      const u = this.unit;
      const row = shelf.getBoundingClientRect();
      const half = (COVER.width / 2) * u;
      const big = Math.min((w - 12) / COVER.width, (h - 88) / COVER.height);
      // Close enough that its first page fills the screen, the fold at the left edge.
      const full = Math.max(w / 840, h / 1240) * 1.04;
      const front = mix(big, full, near);
      this.book.fit(w, h, this.dense);
      const pose: Pose = {
        ...REST,
        x: mix(row.left + row.width / 2, mix(w / 2, 420 * full - 8, near), round),
        y: mix(row.top + (HEAD + COVER.height / 2) * u, h / 2, round),
        z: mix(mix(-half, half + 10, free), (-THICK / 2) * front, round),
        scale: mix(u, front, round),
        turn: 90 * (1 - round),
        tight: 1 - free,
        shade: 0.4 * round,
        lift: 60 - 44 * round,
        glint: -0.3 * (1 - round),
        ...more,
      };
      veil.style.opacity = String(0.94 * Math.min(1, round * 1.6));
      this.book.draw(pose, w, h, { x: w / 2, y: h / 2, far: Math.max(1100, h * 1.6) });
    };

    let fell = false;
    await this.play(1800, (t) => {
      if (t > 430 && !fell) prop(!(fell = true));
      const round = both(part(t, 560, 1560));
      const tip = 10 * out(part(t, 0, 220)) * (1 - both(part(t, 480, 900)));
      // It is heavy: it turns a little too far and comes back.
      at(both(part(t, 140, 640)), round, 0, { tip, turn: 90 * (1 - round) - 3 * Math.sin(Math.PI * part(t, 1380, 1800)) });
    });

    // Long enough to read a name. A tap, a key or a scroll opens it at once.
    await new Promise<void>((done) => {
      const stop = new AbortController();
      const end = () => (stop.abort(), clearTimeout(timer), done());
      const timer = setTimeout(end, 700);
      for (const kind of ["pointerdown", "keydown", "wheel"]) window.addEventListener(kind, end, { signal: stop.signal, passive: true });
    });

    await this.play(1250, (t) => at(1, 1, both(part(t, 300, 1250)), { open: 176 * both(part(t, 0, 950)) }));
    land();
    prop(true);
    Object.assign(veil.style, { opacity: "0", pointerEvents: "none" });
    await canvas.animate({ opacity: [1, 0] }, { duration: 260, easing: "ease-out" }).finished.catch(() => {});
    this.flying = false;
    this.stand();
  }

  leave() {
    this.turnOf++;
    this.book.canvas.remove();
  }
}
