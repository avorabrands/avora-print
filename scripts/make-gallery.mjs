// Generates close-up detail crops for product galleries from the brand mockups.
// Output: public/images/detail/<name>-1.webp (left/centre detail) and -2.webp (right detail).
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const src = path.resolve("public/images");
const out = path.join(src, "detail");
fs.mkdirSync(out, { recursive: true });
const names = process.argv.slice(2);
const crops = [
  { suffix: "1", x: 0.08, y: 0.18, w: 0.55, h: 0.62 },
  { suffix: "2", x: 0.4, y: 0.25, w: 0.55, h: 0.62 },
];
let made = 0;
for (const n of names) {
  const file = path.join(src, `${n}.webp`);
  if (!fs.existsSync(file)) { console.warn("missing", n); continue; }
  const meta = await sharp(file).metadata();
  for (const c of crops) {
    const target = path.join(out, `${n}-${c.suffix}.webp`);
    if (fs.existsSync(target)) continue;
    const left = Math.round(meta.width * c.x), top = Math.round(meta.height * c.y);
    const width = Math.min(Math.round(meta.width * c.w), meta.width - left);
    const height = Math.min(Math.round(meta.height * c.h), meta.height - top);
    await sharp(file).extract({ left, top, width, height }).resize(1200, 900, { fit: "cover" }).sharpen({ sigma: 0.6 }).webp({ quality: 82 }).toFile(target);
    made++;
  }
}
console.log(`detail crops created: ${made}`);
