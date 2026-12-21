// Turns raw model output into game assets, validates them, and builds review sheets.
//   npm run assets:process -- [--force]
// Never overwrites existing files in public/assets unless --force.
import sharp from 'sharp';
import fs from 'node:fs';
import { ALL_STICKERS } from './prompts.ts';

const force = process.argv.includes('--force');
const RAW = 'assets-work/raw', OUT_S = 'public/assets/stickers', OUT_R = 'public/assets/rooms', PREV = 'assets-work/previews';
for (const d of [OUT_S, OUT_R, PREV]) fs.mkdirSync(d, { recursive: true });
const SIZE = 640;

async function keyOut(file: string): Promise<Buffer> {
  const { data: src, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const data = Buffer.alloc(w * h * 4);
  for (let p = 0; p < w * h; p++) { data[p * 4] = src[p * 3]; data[p * 4 + 1] = src[p * 3 + 1]; data[p * 4 + 2] = src[p * 3 + 2]; data[p * 4 + 3] = 255; }
  const mag = (i: number) => Math.min(data[i], data[i + 2]) - data[i + 1];
  const bg = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (x: number, y: number, thr: number) => { const p = y * w + x; if (!bg[p] && mag(p * 4) > thr) { bg[p] = 1; stack.push(p); } };
  for (let x = 0; x < w; x++) { push(x, 0, 70); push(x, h - 1, 70); }
  for (let y = 0; y < h; y++) { push(0, y, 70); push(w - 1, y, 70); }
  while (stack.length) { const p = stack.pop()!; const x = p % w, y = (p / w) | 0; if (x > 0) push(x - 1, y, 70); if (x < w - 1) push(x + 1, y, 70); if (y > 0) push(x, y - 1, 70); if (y < h - 1) push(x, y + 1, 70); }
  // enclosed holes of the die-cut (not reachable from the edge): drop large, strongly magenta regions
  const seen = new Uint8Array(w * h);
  for (let s0 = 0; s0 < w * h; s0++) {
    if (bg[s0] || seen[s0] || mag(s0 * 4) <= 110) continue;
    const comp: number[] = [s0], q = [s0]; seen[s0] = 1;
    while (q.length) { const p = q.pop()!; const x = p % w, y = (p / w) | 0;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = ny * w + nx; if (!seen[n] && !bg[n] && mag(n * 4) > 110) { seen[n] = 1; comp.push(n); q.push(n); } } }
    if (comp.length > 400) for (const p of comp) bg[p] = 1;
  }
  // grow into pinkish fringe pixels (JPEG blend of white + magenta)
  for (let it = 0; it < 3; it++) {
    const add: number[] = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; if (!bg[p] && mag(p * 4) > 22 && (bg[p - 1] || bg[p + 1] || bg[p - w] || bg[p + w])) add.push(p); }
    for (const p of add) bg[p] = 1;
  }
  const alpha = Buffer.alloc(w * h);
  for (let p = 0; p < w * h; p++) alpha[p] = bg[p] ? 0 : 255;
  const sm = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } }).blur(0.8).raw().toBuffer({ resolveWithObject: true });
  const soft = sm.info.channels === 1 ? sm.data : Buffer.from(Array.from({ length: w * h }, (_, p) => sm.data[p * sm.info.channels]));
  const out = Buffer.from(data);
  for (let p = 0; p < w * h; p++) { out[p * 4 + 3] = soft[p] < 128 ? Math.round(soft[p] * 0.6) : Math.min(255, soft[p] * 1.2); }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

const report: string[] = [];
const stickers = ALL_STICKERS.filter((d) => fs.existsSync(`${RAW}/${d.id}.jpg`)); // only what has been generated so far
for (const d of stickers) {
  const dest = `${OUT_S}/${d.id}.webp`;
  if (fs.existsSync(dest) && !force) { report.push(`skip ${d.id}`); continue; }
  const keyed = await keyOut(`${RAW}/${d.id}.jpg`);
  const k = await sharp(keyed).raw().toBuffer({ resolveWithObject: true });
  let x0 = k.info.width, y0 = k.info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < k.info.height; y++) for (let x = 0; x < k.info.width; x++) if (k.data[(y * k.info.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  await sharp(keyed).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize(SIZE, SIZE, { fit: 'inside' }).extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(dest);
}
if (!fs.existsSync(`${OUT_R}/mushroom-cottage.webp`) || force)
  await sharp(`${RAW}/mushroom-cottage.jpg`).resize(1600, 1200).webp({ quality: 86, effort: 6 }).toFile(`${OUT_R}/mushroom-cottage.webp`);

// ---- validation ----
let bad = 0;
for (const d of stickers) {
  const f = `${OUT_S}/${d.id}.webp`;
  const m = await sharp(f).metadata();
  const { data, info } = await sharp(f).raw().toBuffer({ resolveWithObject: true });
  let vis = 0, edge = 0, magentaLeft = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4, a = data[i + 3];
    if (a > 128) { vis++; if (x < 3 || y < 3 || x > info.width - 4 || y > info.height - 4) edge++; if (Math.min(data[i], data[i + 2]) - data[i + 1] > 90 && data[i] > 200) magentaLeft++; }
  }
  const cover = vis / (info.width * info.height);
  const probs = [m.format !== 'webp' && 'not webp', !m.hasAlpha && 'no alpha', cover < 0.15 && 'too little content', cover > 0.9 && 'no transparency', edge > 0 && 'touches edge (cropped?)'].filter(Boolean);
  if (magentaLeft > vis * 0.002) probs.push(`magenta residue ${magentaLeft}px`);
  if (probs.length) bad++;
  report.push(`${probs.length ? 'FAIL' : 'ok  '} ${d.id} ${info.width}x${info.height} cover=${(cover * 100).toFixed(0)}% ${probs.join(', ')}`);
}
console.log(report.join('\n'));

// ---- contact sheet ----
const cell = 300, cols = 6, rows = Math.ceil(stickers.length / cols);
const tiles = await Promise.all(stickers.map(async (d, i) => ({ input: await sharp(`${OUT_S}/${d.id}.webp`).resize(cell - 20, cell - 20, { fit: 'inside' }).toBuffer(), left: (i % cols) * cell + 10, top: Math.floor(i / cols) * cell + 10 })));
await sharp({ create: { width: cols * cell, height: rows * cell, channels: 4, background: '#efe3cc' } }).composite(tiles).png().toFile(`${PREV}/contact-sheet.png`);

// ---- placement preview in the cottage ----
const room = sharp(`${OUT_R}/mushroom-cottage.webp`);
const place: Record<string, [number, number, number, number]> = { // id: [cx, cy, width, rotDeg] as fractions of room
  'strawberry-bed': [0.30, 0.72, 0.34, -3], 'mushroom-lamp': [0.50, 0.50, 0.11, 0], 'frog-king': [0.72, 0.78, 0.18, 6],
  'tiny-dragon': [0.88, 0.64, 0.13, -8], 'cat-butterfly': [0.62, 0.90, 0.17, 4], 'banana-phone': [0.10, 0.88, 0.13, -10] };
const comps = [];
for (const [id, [cx, cy, wf, rot]] of Object.entries(place)) {
  const w = Math.round(wf * 1600);
  const buf = await sharp(`${OUT_S}/${id}.webp`).resize(w).rotate(rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const m = await sharp(buf).metadata();
  const shadow = await sharp(buf).tint('#3a2a1a').modulate({ brightness: 0.2 }).blur(6).ensureAlpha(0.35).toBuffer();
  const left = Math.round(cx * 1600 - m.width! / 2), top = Math.round(cy * 1200 - m.height! / 2);
  comps.push({ input: shadow, left: left + 4, top: top + 9 }, { input: buf, left, top });
}
await sharp(await room.toBuffer()).composite(comps).png().toFile(`${PREV}/cottage-preview.png`);
if (bad) { console.error(`${bad} asset(s) failed validation`); process.exit(1); }
