import { useState } from 'react';
import S from './strings.js';
import { fmt } from './format.js';
import { useDialog } from './Dialog.jsx';
import { AccountRows } from './WorkMemo.jsx';

// 메모장. 왼쪽은 메모 목록, 오른쪽은 고르는 메모의 본문.
// 첫째는 늘 근무 메모다. 계정 줄은 읽기만 되고 아래 메모 줄은 고칠 수 있다.
// 근무 메모는 지울 수 없고 바탕화면에 붙였다 뗄 수 있다.
//
// 메모의 제목은 따로 없다. 본문 첫 줄이 제목이다(그 시절 메모장이 그랬다).
const titleOf = (m, work) =>
  m.id === work.id ? work.title : m.text.split('\n').find((l) => l.trim())?.trim() || S.notepad.untitled;

export function Notepad({ work, rows, screen: sc }) {
  const ask = useDialog();
  const [sel, setSel] = useState(work.id);
  const memo = sc.memos.find((m) => m.id === sel) ?? sc.memos[0];
  const isWork = memo.id === work.id;

  const add = () => setSel(sc.addMemo());

  const remove = async () => {
    if (isWork) return;
    const ok = await ask({
      title: S.notepad.title,
      message: fmt(S.notepad.deleteConfirm, { title: titleOf(memo, work) }),
      ok: S.notepad.delete,
      tone: 'warn',
    });
    if (!ok) return;
    const i = sc.memos.findIndex((m) => m.id === memo.id);
    sc.deleteMemo(memo.id);
    setSel(sc.memos[i - 1]?.id ?? work.id);
  };

  return (
    <div className="pad">
      <div className="pad-tools">
        <button type="button" className="btn" onClick={add}>
          {S.notepad.newMemo}
        </button>
        <button type="button" className="btn" onClick={remove} disabled={isWork}>
          {S.notepad.delete}
        </button>
        {isWork && (
          <button type="button" className="btn" onClick={() => sc.pinMemo(work.id, !memo.pinned)}>
            {memo.pinned ? S.notepad.unpin : S.notepad.pin}
          </button>
        )}
      </div>

      <div className="pad-main">
        <div className="pad-list sunken" role="listbox" aria-label={S.notepad.title}>
          {sc.memos.map((m) => (
            <button
              key={m.id}
              type="button"
              role="option"
              aria-selected={m.id === memo.id}
              className={`pad-item${m.id === memo.id ? ' is-sel' : ''}`}
              onClick={() => setSel(m.id)}
            >
              {titleOf(m, work)}
            </button>
          ))}
        </div>

        <div className="pad-doc sunken">
          {isWork && (
            <div className="pad-fixed" title={S.notepad.readOnly}>
              <AccountRows rows={rows} />
            </div>
          )}
          <textarea
            className="pad-text"
            value={memo.text}
            spellCheck={false}
            aria-label={titleOf(memo, work)}
            placeholder={isWork ? '' : S.notepad.placeholder}
            onChange={(e) => sc.editMemo(memo.id, e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
