// Small hand-inked UI glyphs (interface only; all stickers are illustrated assets).
import type { ReactNode } from 'react';
const P = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);
export const Icons = {
  rotate: <P><path d="M25 14a9.5 9.5 0 1 0-1.6 8.2" /><path d="M26 6v8h-8" /></P>,
  resize: <P><path d="M8 24 24 8" /><path d="M14 8h10v10" /><path d="M18 24H8V14" /></P>,
  trash: <P><path d="M7 9h18" /><path d="M13 9V6h6v3" /><path d="M9 9l1 17h12l1-17" /><path d="M14 14v8M18 14v8" /></P>,
  forward: <P><rect x="10" y="6" width="15" height="15" rx="3" fill="currentColor" fillOpacity=".25" /><rect x="5" y="12" width="15" height="15" rx="3" /><path d="M12.5 22v-6M9.5 19l3-3 3 3" /></P>,
  backward: <P><rect x="5" y="12" width="15" height="15" rx="3" fill="currentColor" fillOpacity=".25" /><rect x="10" y="6" width="15" height="15" rx="3" /><path d="M17.5 11v6M14.5 14l3 3 3-3" /></P>,
  copy: <P><rect x="11" y="11" width="15" height="15" rx="3" /><path d="M21 7a2 2 0 0 0-2-2H8a3 3 0 0 0-3 3v11a2 2 0 0 0 2 2" /><path d="M18.5 15v7M15 18.5h7" /></P>,
  undo: <P><path d="M12 8 6 14l6 6" /><path d="M6 14h13a6 6 0 0 1 0 12h-5" /></P>,
  redo: <P><path d="m20 8 6 6-6 6" /><path d="M26 14H13a6 6 0 0 0 0 12h5" /></P>,
  camera: <P><path d="M5 11h4l2-3h10l2 3h4v15H5z" /><circle cx="16" cy="18" r="5" /></P>,
  fresh: <P><path d="M8 5h12l5 5v17H8z" /><path d="M20 5v5h5" /><path d="M16 14l1.4 3 3.1.4-2.3 2.1.6 3.1-2.8-1.6-2.8 1.6.6-3.1-2.3-2.1 3.1-.4z" /></P>,
};
