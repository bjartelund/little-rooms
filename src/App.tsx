import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { rooms, stickerById } from './data/manifest';
import { initialState, newId, parseSaved, reducer, serialize, storageKey } from './state/store';
import { Room } from './components/Room';
import { Tray } from './components/Tray';
import { Icons } from './components/Icons';
import { savePicture } from './export';

const room = rooms[0];

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(parseSaved(localStorage.getItem(storageKey(room.id)))));
  const roomRef = useRef<HTMLDivElement>(null);
  const [justPlaced, setJustPlaced] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [flash, setFlash] = useState(false);
  const snap = async () => {
    setFlash(true); window.setTimeout(() => setFlash(false), 450);
    try { await savePicture(room, state.items); } catch (e) { console.error(e); }
  };

  // autosave
  useEffect(() => {
    const t = window.setTimeout(() => localStorage.setItem(storageKey(room.id), serialize(state.items)), 150);
    return () => clearTimeout(t);
  }, [state.items]);
  const itemsRef = useRef(state.items);
  itemsRef.current = state.items;
  useEffect(() => {
    const flush = () => localStorage.setItem(storageKey(room.id), serialize(itemsRef.current));
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  const add = useCallback((stickerId: string, cx: number | null, cy: number | null) => {
    const r = roomRef.current?.getBoundingClientRect();
    if (!r || !stickerById.has(stickerId)) return;
    const id = newId();
    const jitter = () => (Math.random() - 0.5) * 0.12;
    const x = cx === null ? 0.5 + jitter() : (cx - r.left) / r.width;
    const y = cy === null ? 0.58 + jitter() : (cy - r.top) / r.height;
    dispatch({ type: 'add', id, sticker: stickerId, x, y, rotation: cx === null ? Math.round((Math.random() - 0.5) * 12) : 0 });
    setJustPlaced(id);
    window.setTimeout(() => setJustPlaced((p) => (p === id ? null : p)), 600);
  }, []);

  return (
    <main className="desk">
      <div className="book">
        <section className="page page-room">
          <div className="room-mat">
            <Room room={room} state={state} dispatch={dispatch} roomRef={roomRef} justPlaced={justPlaced} />
          </div>
          {flash && <div className="flash" aria-hidden />}
          <div className="corner-tools">
            <button aria-label="Save as picture" data-testid="save-picture" onClick={snap}>{Icons.camera}</button>
            <button aria-label="Undo" data-testid="undo" disabled={!state.past.length} onClick={() => dispatch({ type: 'undo' })}>{Icons.undo}</button>
            <button aria-label="Redo" data-testid="redo" disabled={!state.future.length} onClick={() => dispatch({ type: 'redo' })}>{Icons.redo}</button>
            <button aria-label="Start a fresh page" data-testid="reset" disabled={!state.items.length} onClick={() => setConfirmReset(true)}>{Icons.fresh}</button>
          </div>
        </section>
        <div className="spine" aria-hidden />
        <section className="page page-stickers">
          <Tray onAdd={add} getRoomRect={() => roomRef.current?.getBoundingClientRect() ?? null} />
        </section>
      </div>

      {confirmReset && (
        <div className="scrim" role="dialog" aria-modal onPointerDown={() => setConfirmReset(false)}>
          <div className="dialog" onPointerDown={(e) => e.stopPropagation()}>
            <h2>Start a fresh page?</h2>
            <p>All the stickers will come off the page.</p>
            <div className="dialog-buttons">
              <button className="keep" data-testid="reset-cancel" onClick={() => setConfirmReset(false)}>Keep my room</button>
              <button className="clear" data-testid="reset-confirm" onClick={() => { dispatch({ type: 'reset' }); setConfirmReset(false); }}>Clear it</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
