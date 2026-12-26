"use client";
// Draws every spine on the shelf once, for bake.mjs to put together. See README.md.
import { useEffect } from "react";
import { canvasOf, loadPhoto } from "@/components/cards/photo";
import { loadLetters, paintPlate } from "@/components/cover/paint";
import { layPlate } from "@/components/cover/plate";
import photo from "@/components/cover/book.jpg";
import { Book3D, COVER, REST } from "@/components/book/book3d";
import { LEFT, RIGHT, type Friend } from "./shelf";
import { paintSpine } from "@/components/book/spine";

async function spineOf({ name, look, thick }: Friend, k: number): Promise<string> {
  const face = getComputedStyle(document.documentElement).getPropertyValue("--font-display");
  const whole = await loadPhoto(photo.src);
  await loadLetters(face);
  const cloth = canvasOf(877, 1267);
  // A different part of the cloth for every book.
  const shift = (name.length * 97 + thick * 13) % 380;
  const ctx = cloth.getContext("2d")!;
  ctx.drawImage(whole, 103, 333, 877, 1267, 0, 0, 877, 1267);
  ctx.drawImage(whole, 180 + shift, 345, 260, 1240, 255, 0, 260, 1267);
  const book = Book3D.make(thick)!;
  book.wear(cloth);
  book.dye(look);
  const spine = canvasOf(thick * 2, COVER.height * 2);
  paintSpine(spine, name, thick, face);
  const front = canvasOf(408, 604);
  paintPlate(front, layPlate({ title: "x" }, [], "M0 0", "book"), "book", face);
  book.stamp({ front, spine });
  const [w, h] = [thick, COVER.height];
  book.fit(w, h, k);
  book.draw({ ...REST, x: w / 2, y: h / 2, z: -COVER.width / 2, scale: 1, tight: 1 }, w, h, { x: w / 2, y: h / 2, far: 9000 });
  const out = canvasOf(book.canvas.width, book.canvas.height);
  out.getContext("2d")!.drawImage(book.canvas, 0, 0);
  book.canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")?.loseContext();
  return out.toDataURL("image/png");
}

export function Bake() {
  useEffect(() => {
    Object.assign(window, { bakeSpine: async (side: "L" | "R", i: number, k: number) => spineOf((side === "L" ? LEFT : RIGHT)[i], k), bakeRow: () => ({ LEFT, RIGHT }) });
  }, []);
  return <p>ready</p>;
}
