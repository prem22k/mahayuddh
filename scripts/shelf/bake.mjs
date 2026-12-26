// Puts the baked spines on their shelf: the middle (phones see only this), the two ends for wide screens, and the book that leans.
import path from "node:path";
import sharp from "sharp";
const D = path.join(import.meta.dirname, "drawn/");
const OUT = path.join(import.meta.dirname, "../../components/landing/shelf/pictures/");
const L = [214, 236, 206, 238, 222, 200, 232, 210, 240, 216, 224, 212], R = [228, 216, 238, 206, 236, 208, 230, 212, 240, 204, 226, 214];
const GAP = 226, C = 3, H = 1266, HEAD = 10;
const K = 1.2; // twice what is kept
const px = (u) => Math.round(u * K);
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);
const spine = async (id, t) => {
  const [w, h] = [px(t), px(H)];
  const b = await sharp(`${D}${id}.png`).resize(w, h, { fit: "fill" }).ensureAlpha().toBuffer();
  return sharp(b).composite([{ input: svg(w, h, `<rect width="${w}" height="${h}" rx="${px(6)}" ry="${px(4)}" fill="#fff"/>`), blend: "dest-in" }]).png().toBuffer();
};
const place = [];
let x = -GAP / 2; L.forEach((t, i) => { x -= t; place.push([`L${i}`, x, t]); x -= C; });
x = GAP / 2 + R[0] + C; R.slice(1).forEach((t, i) => { place.push([`R${i + 1}`, x, t]); x += t + C; });
async function cut(name, x0, x1, keep) {
  const [w, h] = [px(x1 - x0), px(H + HEAD)];
  const books = place.filter(([, at, t]) => at + t > x0 + 1 && at < x1 - 1);
  const dark = books.map(([, at, t]) => `<rect x="${px(at - x0) - 2}" y="${px(HEAD + 5)}" width="${px(t) + 4 + px(C)}" height="${h}" fill="#2a261f"/>`).join("");
  const layers = [{ input: svg(w, h, dark), left: 0, top: 0 }];
  if (x0 < 0 && x1 > 0) {
    const sw = px(GAP + R[0] + C), sh = px(H + 40);
    const slot = await sharp(`${D}slot.png`).resize(sw, sh, { kernel: "cubic" }).blur(0.8).extract({ left: 0, top: px(40 - HEAD), width: sw, height: h }).toBuffer();
    layers.push({ input: slot, left: px(-GAP / 2 - x0), top: 0 });
    layers.push({ input: svg(sw, px(HEAD), `<defs><linearGradient id="g" x2="0" y2="1"><stop offset=".55" stop-color="#eceae4"/><stop offset="1" stop-color="#eceae4" stop-opacity=".5"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>`), left: px(-GAP / 2 - x0), top: 0 });
  }
  for (const [id, at, t] of books) layers.push({ input: await spine(id, t), left: px(at - x0), top: px(HEAD) });
  const whole = await sharp({ create: { width: w, height: h, channels: 3, background: "#eceae4" } }).composite(layers).png().toBuffer();
  const small = sharp(whole).resize(Math.round(w * keep));
  const [a, b] = [await small.clone().avif({ quality: 46, effort: 7, chromaSubsampling: "4:4:4" }).toFile(`${OUT}${name}.avif`), await small.clone().webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(`${OUT}${name}.webp`)];
  console.log(name, x0, x1, a.width, a.height, (a.size / 1024).toFixed(1), (b.size / 1024).toFixed(1));
}
await cut("middle", -1019, 1013, 0.5);
await cut("left", -2799, -1019, 0.42);
await cut("right", 1013, 2807, 0.42);
const lean = sharp(await sharp(`${D}R0.png`).resize(Math.round(R[0] * 0.6), Math.round(H * 0.6), { fit: "fill" }).flatten({ background: "#b07f1a" }).toBuffer());
const [a, b] = [await lean.clone().avif({ quality: 48, effort: 7, chromaSubsampling: "4:4:4" }).toFile(`${OUT}lean.avif`), await lean.clone().webp({ quality: 62 }).toFile(`${OUT}lean.webp`)];
console.log("lean", a.width, a.height, (a.size / 1024).toFixed(1), (b.size / 1024).toFixed(1));
