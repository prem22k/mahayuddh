import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "How I Learned to Code: a shelf of cloth books, one for each friend, with a gap for yours.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

/** The link preview for the site: the shelf from the front page, as a finished photo of it. */
export default async function WelcomeOpengraphImage() {
  const photo = await readFile(path.join(process.cwd(), "components/landing/preview.jpg"));
  return new Response(new Uint8Array(photo), { headers: { "content-type": contentType } });
}
