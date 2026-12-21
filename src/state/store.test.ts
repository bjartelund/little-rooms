import { describe, expect, it } from 'vitest';
import { initialState, reducer, parseSaved, serialize, EDGE, MAX_SCALE, MIN_SCALE, type Action, type State } from './store';

const run = (s: State, ...as: Action[]) => as.reduce(reducer, s);
const add = (id: string, t = 'frog-king', x = 0.5, y = 0.5): Action => ({ type: 'add', id, sticker: t, x, y });

describe('sticker state', () => {
  it('places stickers, including many copies of one type', () => {
    const s = run(initialState(), add('a'), add('b'), add('c'));
    expect(s.items.map((i) => i.type)).toEqual(['frog-king', 'frog-king', 'frog-king']);
    expect(new Set(s.items.map((i) => i.id)).size).toBe(3);
  });
  it('moves, scales and rotates, clamped to stay reachable', () => {
    let s = run(initialState(), add('a'), { type: 'move', id: 'a', x: 5, y: -3 });
    expect(s.items[0].x).toBe(1 - EDGE); expect(s.items[0].y).toBe(EDGE);
    s = run(s, { type: 'transform', id: 'a', scale: 99, rotation: 40 });
    expect(s.items[0]).toMatchObject({ scale: MAX_SCALE, rotation: 40 });
    s = run(s, { type: 'transform', id: 'a', scale: 0 });
    expect(s.items[0].scale).toBe(MIN_SCALE);
  });
  it('deletes only the chosen sticker', () => {
    const s = run(initialState(), add('a'), add('b'), { type: 'remove', id: 'a' });
    expect(s.items.map((i) => i.id)).toEqual(['b']);
  });
  it('layers forward and backward and stops at the ends', () => {
    let s = run(initialState(), add('a'), add('b'), add('c'), { type: 'forward', id: 'a' });
    expect(s.items.map((i) => i.id)).toEqual(['b', 'a', 'c']);
    s = run(s, { type: 'backward', id: 'c' }, { type: 'backward', id: 'b' }); // b already at the back
    expect(s.items.map((i) => i.id)).toEqual(['b', 'c', 'a']);
    s = run(s, { type: 'forward', id: 'a' });
    expect(s.items.map((i) => i.id)).toEqual(['b', 'c', 'a']);
  });
  it('a whole drag is one undo step', () => {
    let s = run(initialState(), add('a'), { type: 'arm' }, { type: 'move', id: 'a', x: 0.2, y: 0.2 }, { type: 'move', id: 'a', x: 0.3, y: 0.3 }, { type: 'end' });
    expect(s.past).toHaveLength(2);
    s = run(s, { type: 'undo' });
    expect(s.items[0].x).toBe(0.5);
    s = run(s, { type: 'redo' });
    expect(s.items[0].x).toBe(0.3);
  });
  it('a tap without moving records no history', () => {
    const s = run(initialState(), add('a'), { type: 'arm' }, { type: 'end' });
    expect(s.past).toHaveLength(1);
  });
  it('duplicates and resets', () => {
    let s = run(initialState(), add('a'), { type: 'duplicate', id: 'a', newId: 'b' });
    expect(s.items).toHaveLength(2);
    s = run(s, { type: 'reset' });
    expect(s.items).toHaveLength(0);
    expect(run(s, { type: 'undo' }).items).toHaveLength(2); // reset is undoable
  });
  it('survives a save/load round trip and rejects junk', () => {
    const s = run(initialState(), add('a', 'tiny-dragon', 0.25, 0.75), { type: 'transform', id: 'a', scale: 1.5, rotation: 33 });
    expect(parseSaved(serialize(s.items))).toEqual(s.items);
    expect(parseSaved('not json')).toEqual([]);
    expect(parseSaved(serialize([{ id: 'x', type: 'no-such', x: 0, y: 0, scale: 1, rotation: 0 }]))).toEqual([]);
    expect(parseSaved(null)).toEqual([]);
  });
});
