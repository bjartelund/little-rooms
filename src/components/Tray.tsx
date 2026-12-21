import { useRef, useState } from 'react';
import { assetUrl, categories, stickers, type CategoryId, type StickerDef } from '../data/manifest';

interface Props {
  onAdd: (stickerId: string, clientX: number | null, clientY: number | null) => void;
  /** rectangle (client coords) of the room: drops outside it just cancel */
  getRoomRect: () => DOMRect | null;
}

export function Tray({ onAdd, getRoomRect }: Props) {
  const [cat, setCat] = useState<CategoryId>('furniture');
  const [ghost, setGhost] = useState<{ def: StickerDef; x: number; y: number } | null>(null);
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const list = stickers.filter((s) => s.category === cat && !missing.has(s.id)); // skip any image that failed to load

  const onDown = (e: React.PointerEvent<HTMLButtonElement>, def: StickerDef) => {
    if (e.button > 0) return;
    const el = e.currentTarget;
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    const sx = e.clientX, sy = e.clientY;
    let dragging = false;
    let timer: number | undefined;
    const block = (ev: TouchEvent) => { if (dragging) ev.preventDefault(); };
    const start = () => { dragging = true; navigator.vibrate?.(8); setGhost({ def, x: sx, y: sy }); };
    // touch: hold briefly to pick up (a quick swipe scrolls the tray); mouse: drag at once
    if (isTouch) timer = window.setTimeout(start, 220);
    const move = (ev: PointerEvent) => {
      if (!dragging) {
        if (!isTouch && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 4) start();
        else if (isTouch && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) { clearTimeout(timer); cleanup(); }
        return;
      }
      setGhost({ def, x: ev.clientX, y: ev.clientY });
    };
    const finish = (ev: PointerEvent, cancelled: boolean) => {
      clearTimeout(timer);
      const wasDragging = dragging;
      cleanup();
      setGhost(null);
      if (cancelled) return;
      if (!wasDragging) { onAdd(def.id, null, null); return; } // tap: put it in the room
      const r = getRoomRect();
      if (r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) onAdd(def.id, ev.clientX, ev.clientY);
    };
    const up = (ev: PointerEvent) => finish(ev, false);
    const cancel = (ev: PointerEvent) => finish(ev, true);
    function cleanup() {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('touchmove', block);
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    window.addEventListener('touchmove', block, { passive: false });
    el.setPointerCapture?.(e.pointerId);
    el.releasePointerCapture?.(e.pointerId); // keep events flowing to window, not the button
  };

  return (
    <aside className="tray" aria-label="Sticker sheet">
      <nav className="tabs">
        {categories.map((c) => (
          <button key={c.id} className={`tab ${cat === c.id ? 'on' : ''}`} style={{ ['--tab' as string]: c.color }} onClick={() => setCat(c.id)} data-testid={`tab-${c.id}`}>
            <span>{c.label}</span>
          </button>
        ))}
      </nav>
      <div className="sheet" key={cat}>
        <div className="sheet-grid">
          {list.map((def, n) => (
            <button key={def.id} className="slot" data-testid="tray-sticker" data-id={def.id} aria-label={def.name} title={def.name}
              style={{ ['--n' as string]: n }} onPointerDown={(e) => onDown(e, def)} onContextMenu={(e) => e.preventDefault()}>
              <img className="peel" src={assetUrl(def.src)} alt="" draggable={false} aria-hidden />
              <img className="face" src={assetUrl(def.src)} alt={def.name} draggable={false} loading="lazy" onError={() => setMissing((m) => new Set(m).add(def.id))} />
            </button>
          ))}
        </div>
      </div>
      {ghost && (
        <img className="ghost" src={assetUrl(ghost.def.src)} alt="" draggable={false}
          style={{ left: ghost.x, top: ghost.y, width: `min(${ghost.def.size * 100}vw, 34vh)` }} />
      )}
    </aside>
  );
}
