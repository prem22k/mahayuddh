import { canvasOf, loadPhoto } from "@/components/cards/photo";
import { MARKS } from "@/components/cover/marks";
import { loadLetters, paintPlate } from "@/components/cover/paint";
import { layPlate } from "@/components/cover/plate";
import { Book3D, COVER, REST, THICK } from "./book3d";
import { paintSpine } from "./spine";
import avif from "./cloth.avif";
import webp from "./cloth.webp";

/** "How I Learned to Code", the blue cloth book everyone starts with, and the two plates its name is stamped from. */
export class BlueBook {
  private spine = canvasOf(180, Math.round((180 * COVER.height) / THICK));
  private front = canvasOf(816, 1208);

  /** Nothing where the browser can't draw it. */
  static async make(): Promise<BlueBook | null> {
    const face = getComputedStyle(document.documentElement).getPropertyValue("--font-display");
    const [photo] = await Promise.all([loadPhoto(avif.src).catch(() => loadPhoto(webp.src)), loadLetters(face)]);
    const body = Book3D.make();
    if (!body) return null;
    body.wear(photo);
    body.dye({ cloth: "blue", foil: "gold" });
    body.canvas.setAttribute("aria-hidden", "true");
    return new BlueBook(body, face);
  }

  private constructor(readonly body: Book3D, private face: string) {}

  /** `landed` says how far down the last letter is, 0 to 1. */
  stampSpine(name: string, landed = 1) {
    paintSpine(this.spine, name, THICK, this.face, landed);
    this.body.stamp({ spine: this.spine });
  }

  stampFront(name: string) {
    paintPlate(this.front, layPlate({ title: "How I Learned to Code", ...(name && { name }) }, [], MARKS.nib, "book"), "book", this.face);
    this.body.stamp({ front: this.front });
  }
}

/** The book standing still in `place`, turned enough to show its spine and its front. Gives back what puts a name on it. */
export async function portrait(place: HTMLElement): Promise<(name: string) => void> {
  const book = await BlueBook.make();
  if (!book) return () => {};
  const { canvas } = book.body;
  Object.assign(canvas.style, { width: "100%", height: "100%" });
  place.append(canvas);
  const draw = () => {
    const [w, h] = [place.clientWidth, place.clientHeight];
    if (!w || !h) return;
    book.body.fit(w, h, Math.min(3, window.devicePixelRatio || 1));
    book.body.draw({ ...REST, x: w / 2, y: h / 2 - 3, scale: (h * 0.87) / COVER.height, turn: 25, lift: 9, shade: 0.32 }, w, h, { x: w / 2, y: h / 2, far: h * 7 });
  };
  // Its place can get its size later than the book is ready, or another one when the window changes.
  new ResizeObserver(draw).observe(place);
  return (name) => {
    book.stampSpine(name);
    book.stampFront(name);
    draw();
  };
}
