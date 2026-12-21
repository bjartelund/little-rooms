import { assetUrl, stickerById, type RoomDef } from './data/manifest';
import type { Item } from './state/store';

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const img = new Image();
  img.onload = () => res(img); img.onerror = () => rej(new Error(`could not load ${src}`));
  img.src = src;
});

/** Paint the room and its stickers (rotation, size, layering, soft shadows) onto a canvas. */
export async function renderRoom(room: RoomDef, items: Item[], width = 1600): Promise<HTMLCanvasElement> {
  const height = Math.round(width / room.aspect);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(await load(assetUrl(room.image)), 0, 0, width, height);
  const imgs = new Map(await Promise.all([...new Set(items.map((i) => i.type))].map(async (t) => [t, await load(assetUrl(stickerById.get(t)!.src))] as const)));
  for (const i of items) {
    const img = imgs.get(i.type)!;
    const w = stickerById.get(i.type)!.size * i.scale * width;
    const h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.translate(i.x * width, i.y * height);
    ctx.rotate(i.rotation * Math.PI / 180);
    ctx.shadowColor = 'rgba(50, 28, 14, .4)'; ctx.shadowBlur = width * 0.006; ctx.shadowOffsetY = width * 0.003;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  return canvas;
}

export async function savePicture(room: RoomDef, items: Item[]) {
  const canvas = await renderRoom(room, items);
  const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('export failed'))), 'image/png'));
  const file = new File([blob], `${room.id}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: room.name }); return; }
    catch (e) { if ((e as Error).name === 'AbortError') return; /* otherwise fall back to download */ }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
