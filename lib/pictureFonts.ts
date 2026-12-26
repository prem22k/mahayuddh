import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * The site's typefaces for pictures drawn on the server (next/og can't read
 * woff2). "Book" is Literata for printed words, "Title" its cut for very big
 * ones, "Pen" its italic for written ones, "Sans" is Source Sans.
 */
export async function pictureFonts() {
  // Whole paths, so the deploy can see which files to take along.
  const [book, title, pen, sans] = await Promise.all([
    readFile(path.join(process.cwd(), "app/fonts/picture/literata.ttf")),
    readFile(path.join(process.cwd(), "app/fonts/picture/literata-title.ttf")),
    readFile(path.join(process.cwd(), "app/fonts/picture/literata-italic.ttf")),
    readFile(path.join(process.cwd(), "app/fonts/picture/source-sans.ttf")),
  ]);
  return [
    { name: "Sans", data: sans },
    { name: "Book", data: book },
    { name: "Title", data: title },
    { name: "Pen", data: pen },
  ];
}
