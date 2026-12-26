// Rebuilds the icon files in public/ from the notebook mark. Run: node scripts/build-icons.mjs
// The same shapes are in components/landing/Brand.tsx; change both together.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const INK = "#1F2533", GOLD = "#F3B52F", PAPER = "#FBFAF7";
const LETTER = "M0 77.35V69.34L4.59 68.51Q6.8 68.07 7.4 67.02Q8.01 65.97 8.12 63.65L11.16 13.48Q11.33 10.99 10.64 10.06Q9.94 9.12 7.68 8.78L2.98 8.07V0H32.82L49.78 44.69L50.22 44.14L68.51 0H96.52V8.07L91.33 8.78Q89.61 9.01 88.84 9.81Q88.07 10.61 88.23 13.65L91.6 63.26Q91.77 65.86 92.35 66.93Q92.93 68.01 95.25 68.45L100 69.28V77.35H64.81V69.28L70.88 68.4Q72.54 68.12 73.23 67.18Q73.92 66.24 73.7 63.76L70.72 20.06L70.5 19.61L52.04 64.86H40.77L22.43 19.56L22.21 20L19.72 63.26Q19.61 65.47 19.94 66.74Q20.28 68.01 22.98 68.45L28.4 69.28V77.35Z";
const letter=(x,y,w,fill=INK)=>`<path transform="translate(${x} ${y}) scale(${(w/100).toFixed(4)})" d="${LETTER}" fill="${fill}"/>`;

// App tile: the cover fills it. r = corner radius of the tile (0 when the system masks it).
const tile=(r,inset=0)=>{const s=1-2*inset/64;return `<clipPath id="t"><rect width="64" height="64" rx="${r}"/></clipPath><g clip-path="url(#t)"><rect width="64" height="64" fill="${GOLD}"/>${inset?`<rect width="${inset+11*s}" height="64" fill="${INK}"/>`:`<rect width="11" height="64" fill="${INK}"/>`}<g transform="translate(${inset} ${inset}) scale(${s})"><rect x="18.5" y="13.5" width="38" height="36" rx="2.5" fill="${PAPER}"/>${letter(22.1,19.6,30.8)}</g></g>`};
const doc=(inner,vb=64)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}">${inner}</svg>`;
// 16px: drawn on the pixel grid, label and letter as large as they go.
const tiny=doc(`<clipPath id="t"><rect width="16" height="16" rx="3"/></clipPath><g clip-path="url(#t)"><rect width="16" height="16" fill="${GOLD}"/><rect width="3" height="16" fill="${INK}"/><rect x="4" y="3" width="11" height="10" fill="${PAPER}"/>${letter(4.75,4.35,9.5)}</g>`,16);
// Android badge: one colour, the label cut out.
const badge=doc(`<path fill-rule="evenodd" fill="#fff" d="M10 3H50A7 7 0 0 1 57 10V54A7 7 0 0 1 50 61H10A3 3 0 0 1 7 58V6A3 3 0 0 1 10 3ZM19 13V41H51V13Z"/>${letter(23,17,24,"#fff")}`);

const png = (svg, size) => {
  const grid = svg.includes("0 0 16 16") ? 16 : 64;
  return sharp(Buffer.from(svg), { density: (72 * size) / grid }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
};
const save = (name, data) => writeFileSync(new URL(`../public/${name}`, import.meta.url), data);

save("icon.svg", doc(tile(14)) + "\n");
save("icon-192.png", await png(doc(tile(14)), 192));
save("icon-512.png", await png(doc(tile(14)), 512));
save("apple-icon.png", await png(doc(tile(0)), 180));
save("icon-maskable-512.png", await png(doc(tile(0, 8)), 512));
save("badge.png", await png(badge, 96));

// favicon.ico: a header, one 16-byte entry per size, then the PNGs.
const parts = [[16, await png(tiny, 16)], [32, await png(doc(tile(12)), 32)], [48, await png(doc(tile(13)), 48)]];
const head = Buffer.alloc(6 + 16 * parts.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(parts.length, 4);
let offset = head.length;
parts.forEach(([size, data], i) => {
  const at = 6 + 16 * i;
  head[at] = size;
  head[at + 1] = size;
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(data.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
save("favicon.ico", Buffer.concat([head, ...parts.map(([, data]) => data)]));
