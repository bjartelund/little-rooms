import { stickerById } from '../data/manifest';

export interface Item {
  id: string;
  type: string;
  /** centre, as a fraction of room width / height */
  x: number;
  y: number;
  /** multiplier on the sticker's default size */
  scale: number;
  /** degrees */
  rotation: number;
}
export interface State {
  items: Item[]; // array order == layer order (last is on top)
  selectedId: string | null;
  past: Item[][];
  future: Item[][];
  gesture: 'none' | 'armed' | 'dirty';
}
export type Action =
  | { type: 'add'; id: string; sticker: string; x: number; y: number; rotation?: number }
  | { type: 'arm' } | { type: 'end' }
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'transform'; id: string; scale?: number; rotation?: number }
  | { type: 'remove'; id: string }
  | { type: 'duplicate'; id: string; newId: string }
  | { type: 'forward'; id: string } | { type: 'backward'; id: string }
  | { type: 'select'; id: string | null }
  | { type: 'undo' } | { type: 'redo' } | { type: 'reset' };

export const MIN_SCALE = 0.35, MAX_SCALE = 3.5, EDGE = 0.03, HISTORY = 100;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clampPos = (v: number) => clamp(v, EDGE, 1 - EDGE);

export const initialState = (items: Item[] = []): State => ({ items, selectedId: null, past: [], future: [], gesture: 'none' });

/** push a history snapshot and clear redo */
const commit = (s: State, items: Item[]): State => ({ ...s, items, past: [...s.past, s.items].slice(-HISTORY), future: [] });

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'add':
      return { ...commit(s, [...s.items, { id: a.id, type: a.sticker, x: clampPos(a.x), y: clampPos(a.y), scale: 1, rotation: a.rotation ?? 0 }]), selectedId: a.id };
    case 'arm': return { ...s, gesture: 'armed' };
    case 'end': return { ...s, gesture: 'none' };
    case 'move': case 'transform': {
      if (!s.items.some((i) => i.id === a.id)) return s;
      const items = s.items.map((i) => i.id !== a.id ? i : a.type === 'move'
        ? { ...i, x: clampPos(a.x), y: clampPos(a.y) }
        : { ...i, scale: a.scale === undefined ? i.scale : clamp(a.scale, MIN_SCALE, MAX_SCALE), rotation: a.rotation === undefined ? i.rotation : a.rotation });
      // first change in a gesture records one undo step
      if (s.gesture === 'armed') return { ...commit(s, items), gesture: 'dirty' };
      return { ...s, items };
    }
    case 'remove':
      return { ...commit(s, s.items.filter((i) => i.id !== a.id)), selectedId: s.selectedId === a.id ? null : s.selectedId };
    case 'duplicate': {
      const src = s.items.find((i) => i.id === a.id);
      if (!src) return s;
      return { ...commit(s, [...s.items, { ...src, id: a.newId, x: clampPos(src.x + 0.04), y: clampPos(src.y + 0.05) }]), selectedId: a.newId };
    }
    case 'forward': case 'backward': {
      const idx = s.items.findIndex((i) => i.id === a.id);
      const to = a.type === 'forward' ? idx + 1 : idx - 1;
      if (idx < 0 || to < 0 || to >= s.items.length) return s;
      const items = [...s.items];
      [items[idx], items[to]] = [items[to], items[idx]];
      return commit(s, items);
    }
    case 'select': return { ...s, selectedId: a.id };
    case 'undo': {
      if (!s.past.length) return s;
      const items = s.past[s.past.length - 1];
      return { ...s, items, past: s.past.slice(0, -1), future: [s.items, ...s.future], selectedId: items.some((i) => i.id === s.selectedId) ? s.selectedId : null, gesture: 'none' };
    }
    case 'redo': {
      if (!s.future.length) return s;
      const [items, ...future] = s.future;
      return { ...s, items, future, past: [...s.past, s.items], selectedId: items.some((i) => i.id === s.selectedId) ? s.selectedId : null, gesture: 'none' };
    }
    case 'reset':
      return s.items.length ? { ...commit(s, []), selectedId: null } : s;
  }
}

// ---- persistence ----
export const storageKey = (roomId: string) => `little-rooms:v1:${roomId}`;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function parseSaved(raw: string | null): Item[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data?.items)) return [];
    return data.items
      .filter((i: any) => i && typeof i.id === 'string' && stickerById.has(i.type) && isNum(i.x) && isNum(i.y) && isNum(i.scale) && isNum(i.rotation))
      .map((i: Item) => ({ id: i.id, type: i.type, x: clampPos(i.x), y: clampPos(i.y), scale: clamp(i.scale, MIN_SCALE, MAX_SCALE), rotation: i.rotation }));
  } catch { return []; }
}
export const serialize = (items: Item[]) => JSON.stringify({ version: 1, items });
export const newId = () => (globalThis.crypto?.randomUUID?.() ?? `s-${Date.now()}-${Math.random().toString(36).slice(2)}`);
