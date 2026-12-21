// App icons from the approved frog sticker. Run after assets:process.
import sharp from 'sharp';
import fs from 'node:fs';
fs.mkdirSync('public/icons', { recursive: true });
const icon = async (size: number, inner: number, radius: number, file: string) => {
  const frog = await sharp('public/assets/stickers/frog-king.webp').resize(Math.round(size * inner), Math.round(size * inner), { fit: 'inside' }).toBuffer();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#e8b86a"/></radialGradient></defs><rect width="100%" height="100%" rx="${radius}" fill="url(#g)"/></svg>`);
  await sharp(bg).composite([{ input: frog, gravity: 'center' }]).png().toFile(file);
};
await icon(192, 0.8, 40, 'public/icons/icon-192.png');
await icon(512, 0.8, 108, 'public/icons/icon-512.png');
await icon(512, 0.62, 0, 'public/icons/icon-maskable-512.png'); // full-bleed, art kept inside the safe zone
await icon(180, 0.8, 0, 'public/icons/apple-touch-icon.png');
