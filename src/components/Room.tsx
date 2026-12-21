import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPE, type RefObject } from 'react';
import { assetUrl, stickerById, type RoomDef } from '../data/manifest';
import type { Action, Item, State } from '../state/store';
import { newId } from '../state/store';
import { Icons } from './Icons';

/** Fit a box of fixed aspect ratio inside its parent. */
function useFit(ref: RefObject<HTMLElement | null>, aspect: number) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const measure = () => {
      const w = Math.min(el.clientWidth, el.clientHeight * aspect);
      setSize({ w: Math.floor(w), h: Math.floor(w / aspect) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, aspect]);
  return size;
}

const SNAP = 15, SNAP_WINDOW = 4;
const snapAngle = (deg: number) => { const r = Math.round(deg / SNAP) * SNAP; return Math.abs(deg - r) < SNAP_WINDOW ? r : deg; };
const norm = (deg: number) => ((deg + 540) % 360) - 180;

interface Props { room: RoomDef; state: State; dispatch: (a: Action) => void; roomRef: RefObject<HTMLDivElement | null>; justPlaced: string | null }

export function Room({ room, state, dispatch, roomRef, justPlaced }: Props) {
  const size = useFit(roomRef, room.aspect);
  const [dragging, setDragging] = useState<string | null>(null);
  const [busy, setBusy] = useState<'rotate' | 'resize' | null>(null);
  const sel = state.items.find((i) => i.id === state.selectedId) ?? null;

  const toFrac = (e: { clientX: number; clientY: number }) => {
    const r = roomRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r };
  };

  // ---- move a placed sticker ----
  const startMove = (e: RPE, item: Item) => {
    if (e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    dispatch({ type: 'select', id: item.id });
    dispatch({ type: 'arm' });
    const p0 = toFrac(e);
    const dx = item.x - p0.x, dy = item.y - p0.y;
    setDragging(item.id);
    const move = (ev: PointerEvent) => { const p = toFrac(ev); dispatch({ type: 'move', id: item.id, x: p.x + dx, y: p.y + dy }); };
    const up = () => { setDragging(null); dispatch({ type: 'end' }); target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up); };
    target.addEventListener('pointermove', move); target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  };

  // ---- rotate / resize via handles (single pointer) ----
  const startHandle = (e: RPE, item: Item, mode: 'rotate' | 'resize') => {
    e.preventDefault(); e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    dispatch({ type: 'arm' });
    setBusy(mode);
    const r = roomRef.current!.getBoundingClientRect();
    const cx = r.left + item.x * r.width, cy = r.top + item.y * r.height;
    const d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1;
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
    const move = (ev: PointerEvent) => {
      if (mode === 'resize') {
        dispatch({ type: 'transform', id: item.id, scale: item.scale * Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0 });
      } else {
        const a = Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI;
        dispatch({ type: 'transform', id: item.id, rotation: snapAngle(norm(item.rotation + a - a0)) });
      }
    };
    const up = () => { setBusy(null); dispatch({ type: 'end' }); target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', up); target.removeEventListener('pointercancel', up); };
    target.addEventListener('pointermove', move); target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  };

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedId) { e.preventDefault(); dispatch({ type: 'remove', id: state.selectedId }); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); dispatch({ type: e.shiftKey ? 'redo' : 'undo' }); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); dispatch({ type: 'redo' }); }
      else if (e.key === 'Escape') dispatch({ type: 'select', id: null });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.selectedId, dispatch]);

  const boxStyle = (i: Item) => ({
    left: `${i.x * 100}%`, top: `${i.y * 100}%`,
    width: `${stickerById.get(i.type)!.size * i.scale * 100}cqw`,
    transform: `translate(-50%, -50%) rotate(${i.rotation}deg)`,
  });

  return (
    <div ref={roomRef} className="room" data-testid="room" style={{ width: size.w, height: size.h }}
      onPointerDown={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('room-art')) dispatch({ type: 'select', id: null }); }}>
      <img className="room-art" src={assetUrl(room.image)} alt={room.name} draggable={false} />
      <div className="room-light" />
      {state.items.length === 0 && <div className="hint" aria-hidden>Stick something here!</div>}

      {state.items.map((i) => {
        const def = stickerById.get(i.type)!;
        return (
          <div key={i.id} className={`placed ${state.selectedId === i.id ? 'is-selected' : ''}`} data-testid="placed" data-id={i.id} data-type={i.type}
            style={boxStyle(i)} onPointerDown={(e) => startMove(e, i)}>
            <img className={`sticker-img ${dragging === i.id ? 'lifted' : ''} ${justPlaced === i.id ? 'bounce' : ''}`} src={assetUrl(def.src)} alt={def.name} draggable={false} />
          </div>
        );
      })}

      {sel && (
        <div className={`selection ${busy ?? ''}`} style={boxStyle(sel)} data-testid="selection">
          <img className="sizer" src={assetUrl(stickerById.get(sel.type)!.src)} alt="" draggable={false} />
          <div className="frame" />
          <button className="handle h-delete" aria-label="Remove sticker" data-testid="delete" onPointerDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'remove', id: sel.id })}>{Icons.trash}</button>
          <button className="handle h-rotate" aria-label="Turn sticker" data-testid="rotate" onPointerDown={(e) => startHandle(e, sel, 'rotate')}>{Icons.rotate}</button>
          <button className="handle h-resize" aria-label="Make bigger or smaller" data-testid="resize" onPointerDown={(e) => startHandle(e, sel, 'resize')}>{Icons.resize}</button>
        </div>
      )}

      {sel && (
        <div className={`actionbar ${sel.y > 0.55 ? "top" : ""}`} onPointerDown={(e) => e.stopPropagation()}>
          <button aria-label="Bring forward" data-testid="forward" onClick={() => dispatch({ type: 'forward', id: sel.id })}>{Icons.forward}</button>
          <button aria-label="Send backward" data-testid="backward" onClick={() => dispatch({ type: 'backward', id: sel.id })}>{Icons.backward}</button>
          <button aria-label="Make another one" data-testid="duplicate" onClick={() => dispatch({ type: 'duplicate', id: sel.id, newId: newId() })}>{Icons.copy}</button>
        </div>
      )}
    </div>
  );
}
