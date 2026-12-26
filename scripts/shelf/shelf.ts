import type { Look } from "@/components/cover/scene";
import { THICK } from "@/components/book/book3d";

export interface Friend {
  name: string;
  look: Look;
  thick: number;
}
const by = (name: string, cloth: Look["cloth"], thick: number): Friend => ({ name, thick, look: { cloth, foil: cloth === "gold" || cloth === "white" ? "ink" : cloth === "black" ? "silver" : "gold" } });

/**
 * The shelf, in the book's own units, with the middle of the gap at 0 and the
 * board at the books' feet. Names are examples, and the page says so.
 */
export const GAP = THICK;
/** From the gap outward. */
export const LEFT = [
  by("Arjun", "red", 214), by("Priya", "green", 236), by("Zoya", "black", 206), by("Karthik", "gold", 238),
  by("Divya", "red", 222), by("Imran", "blue", 200), by("Sneha", "white", 232), by("Aditya", "green", 210), by("Fatima", "black", 240), by("Rahul", "red", 216), by("Tenzin", "gold", 224), by("Harini", "blue", 212),
];
/** The first one leans into the gap. */
export const RIGHT = [
  by("Meera", "gold", 228), by("Kiran", "black", 216), by("Sana", "green", 238), by("Rohan", "red", 206),
  by("Ananya", "blue", 236), by("Vikram", "white", 208), by("Lakshmi", "black", 230), by("Joseph", "green", 212), by("Nisha", "gold", 240), by("Harsha", "red", 204), by("Ishaan", "blue", 226), by("Pooja", "green", 214),
];
/** Books stand this close. */
export const CREVICE = 3;
/** Degrees the first book on the right leans, until something holds it up. */
export const LEAN = (-Math.asin((GAP - 4) / 1266) * 180) / Math.PI;
