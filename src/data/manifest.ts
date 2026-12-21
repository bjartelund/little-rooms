// Data-driven content: add rooms or stickers here (and drop the image in public/assets).
export type CategoryId = 'furniture' | 'creatures' | 'decorations' | 'silly';

export interface StickerDef {
  id: string;
  name: string;
  src: string;
  category: CategoryId;
  /** default width as a fraction of the room's width */
  size: number;
}
export interface RoomDef { id: string; name: string; image: string; aspect: number }
export interface CategoryDef { id: CategoryId; label: string; color: string }

const sticker = (id: string, name: string, category: CategoryId, size: number): StickerDef => ({
  id, name, category, size, src: `assets/stickers/${id}.webp`,
});

export const categories: CategoryDef[] = [
  { id: 'furniture', label: 'Furniture', color: '#e2725b' },
  { id: 'creatures', label: 'Creatures', color: '#6aa56b' },
  { id: 'decorations', label: 'Decorations', color: '#9b72b8' },
  { id: 'silly', label: 'Silly things', color: '#e8b13c' },
];

export const rooms: RoomDef[] = [
  { id: 'mushroom-cottage', name: 'The Mushroom Cottage', image: 'assets/rooms/mushroom-cottage.webp', aspect: 4 / 3 },
];

export const stickers: StickerDef[] = [
  sticker('strawberry-bed', 'Strawberry Bed', 'furniture', 0.3),
  sticker('mushroom-armchair', 'Mushroom Armchair', 'furniture', 0.17),
  sticker('tiny-table', 'Tiny Table', 'furniture', 0.15),
  sticker('floating-bookshelf', 'Floating Bookshelf', 'furniture', 0.17),
  sticker('cloud-sofa', 'Cloud Sofa', 'furniture', 0.22),
  sticker('teapot-bath', 'Teapot Bathtub', 'furniture', 0.22),

  sticker('tiny-dragon', 'Tiny Dragon', 'creatures', 0.13),
  sticker('frog-king', 'Frog King', 'creatures', 0.14),
  sticker('cat-butterfly', 'Butterfly Cat', 'creatures', 0.14),
  sticker('sleepy-moon', 'Sleepy Moon', 'creatures', 0.11),
  sticker('wizard-mouse', 'Wizard Mouse', 'creatures', 0.09),
  sticker('smiling-ghost', 'Smiling Ghost', 'creatures', 0.11),
  sticker('owl-professor', 'Professor Owl', 'creatures', 0.1),

  sticker('mushroom-lamp', 'Mushroom Lamp', 'decorations', 0.1),
  sticker('star-pillow', 'Star Pillow', 'decorations', 0.09),
  sticker('rainbow-rug', 'Rainbow Rug', 'decorations', 0.22),
  sticker('magic-mirror', 'Magic Mirror', 'decorations', 0.12),
  sticker('carnivorous-plant', 'Carnivorous Plant', 'decorations', 0.11),
  sticker('floating-candles', 'Floating Candles', 'decorations', 0.1),
  sticker('enchanted-clock', 'Enchanted Clock', 'decorations', 0.1),
  sticker('treasure-chest', 'Treasure Chest', 'decorations', 0.1),
  sticker('jellyfish-lantern', 'Jellyfish Lantern', 'decorations', 0.1),
  sticker('sunflower-vase', 'Sunflower Vase', 'decorations', 0.09),

  sticker('banana-phone', 'Banana Telephone', 'silly', 0.13),
  sticker('rocket-chair', 'Rocket Chair', 'silly', 0.15),
  sticker('giant-cupcake', 'Giant Cupcake', 'silly', 0.17),
  sticker('flying-fish', 'Flying Fish', 'silly', 0.11),
  sticker('teacup-spaceship', 'Teacup Spaceship', 'silly', 0.15),
  sticker('mini-volcano', 'Miniature Volcano', 'silly', 0.14),
  sticker('rubber-duck', 'Snorkel Duck', 'silly', 0.12),
];

export const stickerById = new Map(stickers.map((s) => [s.id, s]));
export const assetUrl = (p: string) => `${import.meta.env.BASE_URL}${p}`;
