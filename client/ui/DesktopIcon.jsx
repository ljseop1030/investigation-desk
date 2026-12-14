import { useRef } from 'react';
import { startDrag } from './drag.js';

// 아이콘은 한 번 누르면 선택, 두 번 누르면 실행. 끌면 옮긴다.
// 끌어서 놓은 것은 클릭이 아니다(3px 임계값, drag.js).
export function DesktopIcon({ app, pos, selected, onSelect, onOpen, onMove }) {
  const last = useRef(0);

  const start = (e) => {
    onSelect();
    const b = { x: pos.x, y: pos.y };
    startDrag(
      e,
      (dx, dy) => onMove(Math.max(0, b.x + dx), Math.max(0, b.y + dy)),
      (moved) => {
        if (moved) return;
        const t = Date.now();
        if (t - last.current < 450) onOpen?.();
        last.current = t;
      }
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onMouseDown={start}
      onTouchStart={start}
      onKeyDown={(e) => e.key === 'Enter' && onOpen?.()}
      className={`icon${selected ? ' is-sel' : ''}`}
      style={{ left: pos.x, top: pos.y }}
    >
      {app.icon}
      <span className="icon-label">{app.label}</span>
    </div>
  );
}
