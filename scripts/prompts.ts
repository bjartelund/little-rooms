// Prompts for development-time asset generation. Not part of the game runtime.
export const STYLE = `Whimsical hand-illustrated children's storybook style: soft gouache and watercolor washes with visible paper grain, warm cheerful palette (honey yellow, strawberry red, moss green, dusty teal, plum, cream), slightly wobbly confident hand-drawn ink outlines in warm dark brown, gentle painterly shading with soft warm light from the upper left, expressive friendly faces, chunky rounded proportions, moderate detail. Looks like a page from a beloved vintage picture book. No text, no letters, no watermark.`;

export const ROOM_PROMPT = `${STYLE}
Illustrate the empty interior of a cozy cottage carved inside a giant mushroom, drawn as a full-page storybook scene, landscape 4:3. Gentle front-facing view with slight perspective: curved warm honey-wood walls that bow outward like the inside of a barrel, visible curved ceiling beams meeting under the mushroom cap's gills at the very top, a large round window with a wooden frame on the back wall showing a soft green forest with a pale sky, golden sunbeams falling diagonally across the room, a wide wooden plank floor taking the lower third with warm light patches, a small arched wooden door set into the back wall at the far left, tiny colorful mushrooms and ferns sprouting in unexpected places (a few in the corners, along the baseboard, one growing from a beam), a little moss and ivy, a few glowing dust motes. The room is COMPLETELY EMPTY of furniture, rugs, lamps, characters, pictures and objects: lots of open wall and open floor space to place stickers. Rich but uncluttered, cohesive, full-bleed to the edges, no frame, no border.`;

export const STYLE_BOARD_PROMPT = `${STYLE}
Create a small art-direction style board on a plain warm cream paper background: show 4 simple sample objects painted in this exact style, arranged in a 2x2 grid with space between them: a red teapot, a sleeping fox curled up, a glowing toadstool, and a yellow rubber boat. Each is outlined in warm brown ink with watercolor fill and paper grain. No text.`;

const KEY = 'a perfectly flat solid pure magenta (#FF00FF) background with nothing else on it';
export const stickerPrompt = (subject: string) => `${STYLE}
Make a single die-cut paper STICKER of: ${subject}.
Requirements: exactly one subject, shown completely (nothing cropped), centered with generous margin, front or three-quarter view. The subject is surrounded by a clean, thick, smooth, uniform white die-cut sticker border (about 4% of the image width) that follows its silhouette with soft rounded corners. Outside the white border: ${KEY}. No drop shadow, no cast shadow, no ground, no text. Use the attached image only as a STYLE reference (line quality, colors, texture); do not copy its objects.`;

export interface AssetDef { id: string; kind: 'room' | 'sticker' | 'style'; name: string; category?: string; subject?: string }

export const PHASE_A: AssetDef[] = [
  { id: 'style-board', kind: 'style', name: 'Style board' },
  { id: 'mushroom-cottage', kind: 'room', name: 'The Mushroom Cottage' },
  { id: 'strawberry-bed', kind: 'sticker', name: 'Strawberry Bed', category: 'furniture', subject: 'a giant plump red strawberry turned into a cozy bed, with green leafy cap as the headboard, white quilt with seed-dot pattern, and a fluffy cream pillow' },
  { id: 'tiny-dragon', kind: 'sticker', name: 'Tiny Dragon', category: 'creatures', subject: 'a tiny friendly teal dragon with small round wings, a big happy smile, rosy cheeks, and a little puff of smoke, sitting up' },
  { id: 'frog-king', kind: 'sticker', name: 'Frog King', category: 'creatures', subject: 'a cheerful round green frog wearing a small golden crown, with big shiny eyes and a pale belly, sitting' },
  { id: 'mushroom-lamp', kind: 'sticker', name: 'Mushroom Lamp', category: 'decorations', subject: 'a glowing mushroom-shaped lamp with a warm yellow-orange glowing spotted cap on a short cream stem with a small round wooden base' },
  { id: 'cat-butterfly', kind: 'sticker', name: 'Butterfly Cat', category: 'creatures', subject: 'a fluffy ginger cat with a content smile and large colorful butterfly wings in pink, purple and teal on its back, sitting' },
  { id: 'banana-phone', kind: 'sticker', name: 'Banana Telephone', category: 'silly', subject: 'a bright yellow banana used as a retro telephone: a curved banana with a rotary dial in the middle and the receiver handle resting on top, on a little round base' },
];

const S = (id: string, name: string, category: string, subject: string): AssetDef => ({ id, kind: 'sticker', name, category, subject });
export const PHASE_B: AssetDef[] = [
  S('mushroom-armchair', 'Mushroom Armchair', 'furniture', 'a cozy armchair shaped like a red spotted mushroom cap, with a plump cream cushion seat and a stubby stem base'),
  S('tiny-table', 'Tiny Table', 'furniture', 'a tiny round wooden table with three crooked legs, a little lace doily and a small teapot-shaped vase with one daisy'),
  S('floating-bookshelf', 'Floating Bookshelf', 'furniture', 'a small wooden bookshelf with three shelves of colorful books and a tiny plant, floating in the air with a few little sparkles and small cloud puffs under it'),
  S('cloud-sofa', 'Cloud Sofa', 'furniture', 'a fluffy white and pale blue cloud shaped like a comfy two-seat sofa with armrests and a rosy sleepy smile'),
  S('teapot-bath', 'Teapot Bathtub', 'furniture', 'a huge blue-and-white china teapot used as a bathtub, with soap bubbles overflowing the top, a rubber-duck-free bath, and the spout as a faucet with a drip'),
  S('sleepy-moon', 'Sleepy Moon', 'creatures', 'a pale golden crescent moon with a sleepy smiling face, closed eyes, a tiny nightcap and a few twinkling stars'),
  S('wizard-mouse', 'Wizard Mouse', 'creatures', 'a tiny grey mouse wearing a tall indigo wizard hat with gold stars, holding a little sparkling wand, standing'),
  S('smiling-ghost', 'Smiling Ghost', 'creatures', 'a friendly round white-and-pale-lavender ghost with a big sweet smile, rosy cheeks and little stubby arms waving'),
  S('owl-professor', 'Professor Owl', 'creatures', 'a plump brown owl wearing round golden spectacles and a tiny bow tie, holding a small book'),
  S('star-pillow', 'Star Pillow', 'decorations', 'a plump yellow star-shaped pillow with a stitched smile, rosy cheeks and little tassels'),
  S('rainbow-rug', 'Rainbow Rug', 'decorations', 'an oval woven rainbow rug seen from a slanted top-down angle, with soft fringe tassels at both ends, seen as a flat oval lying on the floor'),
  S('magic-mirror', 'Magic Mirror', 'decorations', 'a tall oval magical mirror with an ornate golden frame decorated with stars and curls, with shimmering purple-pink swirls in the glass'),
  S('carnivorous-plant', 'Carnivorous Plant', 'decorations', 'a cheerful potted carnivorous plant with a big green open mouth with tiny teeth and a red tongue, in a terracotta pot, looks goofy not scary'),
  S('floating-candles', 'Floating Candles', 'decorations', 'three cream candles of different heights floating together in the air, with warm little flames and drips of wax, and tiny sparkles'),
  S('enchanted-clock', 'Enchanted Clock', 'decorations', 'a round wooden wall clock with a friendly face, two small wings, and golden stars instead of numbers, hands pointing at a time'),
  S('treasure-chest', 'Treasure Chest', 'decorations', 'a tiny wooden treasure chest with golden bands, slightly open with glowing gold coins and a gem sparkling inside'),
  S('jellyfish-lantern', 'Jellyfish Lantern', 'decorations', 'a glowing pink-and-violet jellyfish floating like a lantern with a soft glow, long curly tentacles and a happy face'),
  S('sunflower-vase', 'Sunflower Vase', 'decorations', 'a little round blue ceramic vase holding three bright sunflowers with leaves'),
  S('rocket-chair', 'Rocket Chair', 'silly', 'a comfy red armchair strapped to a small rocket engine with orange flames and a puff of smoke, little fins on the sides'),
  S('giant-cupcake', 'Giant Cupcake', 'silly', 'a giant cupcake with swirly pink frosting, rainbow sprinkles, a cherry on top and a striped paper wrapper, with a cozy little door and round window on the cake'),
  S('flying-fish', 'Flying Fish', 'silly', 'a chubby orange-and-turquoise fish with big feathery bird wings, flying happily with a goofy grin'),
  S('teacup-spaceship', 'Teacup Spaceship', 'silly', 'a pink floral china teacup that is a flying saucer spaceship with a glass bubble dome, tiny round portholes and a small flame underneath'),
  S('mini-volcano', 'Mini Volcano', 'silly', 'a small friendly volcano with a brown-and-green body erupting a gentle fountain of sparkly orange lava and a little smoke puff, with a cute sleepy face'),
  S('rubber-duck', 'Snorkel Duck', 'silly', 'a big yellow rubber duck wearing a snorkel mask and a tiny red lifebuoy ring'),
];
export const ALL_STICKERS: AssetDef[] = [...PHASE_A.filter((d) => d.kind === 'sticker'), ...PHASE_B];
