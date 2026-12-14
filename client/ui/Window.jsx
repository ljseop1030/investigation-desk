import { startDrag } from './drag.js';
import { Glyph } from './icons.jsx';
import S from './strings.js';

// z는 부모가 배열로 들고 있는다. 창이 자기 z를 가지면 '맨 앞으로'를 계산할 수 없다.
// 위치·크기를 화면 안으로 넣는 일도 부모(screen.js)가 한다. 여기서는 끌린 만큼만 알린다.
//
// 메뉴 막대는 아직 눌림만 있고 아무것도 열지 않는다. 기능은 자리부터 잡아두고 붙인다.
export function Window({ win, frame, focused, icon, menu, status, onFocus, onClose, onMin, onMax, onDrag, onResize, children }) {
  const startMove = (e) => {
    onFocus();
    if (win.max || e.target.closest('button')) return;
    const b = { x: win.x, y: win.y };
    startDrag(e, (dx, dy) => onDrag(b.x + dx, b.y + dy));
  };

  const startResize = (e) => {
    e.stopPropagation();
    onFocus();
    const b = { w: win.w, h: win.h };
    startDrag(e, (dx, dy) => onResize(b.w + dx, b.h + dy));
  };

  if (win.min) return null;

  return (
    <div
      onMouseDown={onFocus}
      className={`win raised${focused ? ' is-focused' : ''}${win.max ? ' is-max' : ''}`}
      style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h, zIndex: win.z }}
    >
      <div
        className={`win-bar${focused ? ' is-active' : ''}`}
        onMouseDown={startMove}
        onTouchStart={startMove}
        onDoubleClick={(e) => !e.target.closest('button') && onMax?.()}
      >
        <span className="win-title">
          {icon}
          {win.title}
        </span>
        <span className="win-buttons">
          {onMin && (
            <button className="cap-btn raised" type="button" onClick={onMin} aria-label={S.window.minimize}>
              {Glyph.min}
            </button>
          )}
          {onMax && (
            <button
              className="cap-btn raised"
              type="button"
              onClick={onMax}
              aria-label={win.max ? S.window.restore : S.window.maximize}
            >
              {win.max ? Glyph.restore : Glyph.max}
            </button>
          )}
          <button className="cap-btn raised cap-close" type="button" onClick={onClose} aria-label={S.window.close}>
            {Glyph.close}
          </button>
        </span>
      </div>

      {menu && (
        <div className="win-menu" role="menubar">
          {menu.map((m) => (
            <button key={m} className="win-menu-item" type="button" role="menuitem">
              {m}
            </button>
          ))}
        </div>
      )}

      <div className="win-body sunken">{children}</div>

      {status && <div className="win-status sunken">{status}</div>}

      {!win.max && <div className="win-grip" onMouseDown={startResize} onTouchStart={startResize} aria-hidden="true" />}
    </div>
  );
}
