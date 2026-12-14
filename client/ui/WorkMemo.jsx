import S from './strings.js';
import { startDrag } from './drag.js';
import { Glyph } from './icons.jsx';

// 근무 메모의 계정 줄. 앱의 private에서 읽는다. 쪽지와 메모장이 같은 것을 보여준다.
export const accountRows = (work, apps) =>
  work.accounts
    .map((id) => apps.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => ({ id: a.id, label: a.short ?? a.label, value: [a.private?.user, a.private?.pw].filter(Boolean).join(' / ') }));

export function AccountRows({ rows }) {
  return (
    <div className="memo-accounts">
      {rows.map((r) => (
        <div key={r.id} className="memo-account">
          <span>{r.label}</span>
          <span>{r.value}</span>
        </div>
      ))}
    </div>
  );
}

// 바탕화면에 붙은 근무 메모. 끌어서 옮기고, ×로 뗀다. 다시 붙이는 것은 메모장에서.
export function WorkMemo({ work, memo, rows, onDrag, onFocus, onClose, onOpen }) {
  const start = (e) => {
    if (e.target.closest('button')) return;
    onFocus();
    const b = { r: memo.r, y: memo.y };
    startDrag(e, (dx, dy) =>
      onDrag(Math.max(4, b.r - dx), Math.min(window.innerHeight - 80, Math.max(0, b.y + dy)))
    );
  };

  return (
    <div
      onMouseDown={start}
      onTouchStart={start}
      onDoubleClick={onOpen}
      className="postit"
      style={{ right: memo.r, top: memo.y, zIndex: memo.z }}
    >
      <div className="postit-bar">
        <span>{work.title}</span>
        <button type="button" className="postit-x" aria-label={S.notepad.closeMemo} title={S.notepad.closeMemo} onClick={onClose}>
          {Glyph.x}
        </button>
      </div>
      <div className="postit-body">
        <AccountRows rows={rows} />
        {memo.text.trim() && (
          <>
            <div className="memo-rule" />
            <div className="memo-lines">{memo.text}</div>
          </>
        )}
      </div>
    </div>
  );
}
