# Little Rooms

A magical sticker book for decorating a room inside a giant mushroom. No scores, no goals — just stickers.

```
npm install
npm run dev        # play at http://localhost:5173
npm run build      # static build in dist/ (no cloud calls at runtime)
npm test           # reducer/persistence unit tests
npx playwright test  # mouse + touch end-to-end tests (desktop, tablet landscape/portrait)
```

## How it works
- `src/data/manifest.ts` — rooms, categories and stickers (id, name, path, category, default size). Add content here.
- `src/state/store.ts` — pure reducer: placement, move/scale/rotate, layering, undo/redo, localStorage persistence.
- Positions are stored as fractions of the room, so a creation looks the same at any size.
- Saved automatically to `localStorage` (`little-rooms:v1:<room>`).

## Art pipeline (development only)
Artwork is generated with Vertex AI (`gemini-nano-banana-3`, Application Default Credentials) and committed to `public/assets`. The game never calls Vertex AI.

```
gcloud auth application-default login
npm run assets:generate            # raw output -> assets-work/raw (skips existing; --force, --only id,id)
npm run assets:process             # key out background, trim, validate, contact sheet, cottage preview
```
Prompts and metadata for every image are in `scripts/prompts.ts` and `scripts/metadata/`.
