import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Station } from '../engine/salon';

/** 手指移动超过这个距离才算拖动，否则松手时当作轻点。 */
const DRAG_SLOP = 8;

export interface SalonDrag {
  customerId: number;
  stickerSrc: string;
  x: number;
  y: number;
}

/**
 * 美容台的拖动：按住客人移动即拖起，松手时落在哪个工位（`data-station`）就送到哪；
 * 没怎么移动就松手算轻点，交给 onTap（保留「先点客人再点工位」）。
 */
export function useSalonDrag({ onTap, onDrop }: { onTap: (customerId: number) => void; onDrop: (customerId: number, station: Station) => void }) {
  const [drag, setDrag] = useState<SalonDrag | null>(null);
  const handlers = useRef({ onTap, onDrop });
  handlers.current = { onTap, onDrop };

  const start = useCallback((customerId: number, stickerSrc: string, e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    const origin = { x: e.clientX, y: e.clientY };
    let moved = false;
    try { el.setPointerCapture(e.pointerId); } catch { /* 触点已失效时照常处理 */ }
    const cleanup = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      el.removeEventListener('lostpointercapture', cancel);
      setDrag(null);
    };
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - origin.x, ev.clientY - origin.y) < DRAG_SLOP) return;
      moved = true;
      setDrag({ customerId, stickerSrc, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      cleanup();
      if (!moved) return handlers.current.onTap(customerId);
      const station = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-station]')?.getAttribute('data-station');
      if (station) handlers.current.onDrop(customerId, station as Station);
    };
    const cancel = () => cleanup();
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('lostpointercapture', cancel);
  }, []);

  return { drag, start };
}
