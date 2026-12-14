import { useEffect, useState } from 'react';
import S from './strings.js';
import { Glyph } from './icons.jsx';

// 작업표시줄 왼쪽 시작 버튼. groups는 구분선으로 나뉜 항목 묶음이다.
// 항목: { label, run? }. run이 없는 것은 눌리면 메뉴만 닫히고 아무것도 열지 않는다.
//
// 처음부터는 여기 없다. 세이브를 지우는 길은 랜딩 하나로 둔다. 시스템 종료는
// 저장하고 나가는 것이라 지워지는 것이 없지만, 그래도 run 쪽에서 한 번 되묻는다.
export function StartMenu({ banner, groups }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Esc로 닫는다. 메뉴가 열린 채 잊히면 클릭이 먹통처럼 느껴진다.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {open && <div className="start-backdrop" onMouseDown={close} />}

      <div className="start-wrap">
        {open && (
          <div className="start-menu raised" role="menu" aria-label={S.desktop.start}>
            <div className="start-banner" aria-hidden="true">
              <span>{banner}</span>
            </div>
            <div className="start-items">
              {groups.map((g, gi) => (
                <div key={gi} className="start-group">
                  {gi > 0 && <div className="start-sep" role="separator" />}
                  {g.map((it) => (
                    <button
                      key={it.label}
                      className="start-item"
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        close();
                        it.run?.();
                      }}
                    >
                      {it.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          className={`tb-start ${open ? 'pressed' : 'raised'}`}
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-expanded={open}
        >
          {Glyph.start}
          {S.desktop.start}
        </button>
      </div>
    </>
  );
}
