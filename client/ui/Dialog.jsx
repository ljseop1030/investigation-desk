import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import S from './strings.js';
import { Glyph } from './icons.jsx';

// 단말이 되묻는 대화상자. window.confirm은 이 화면에서 유일하게 진짜 운영체제의
// 물건이라 쓰지 않는다. 단말 안에서 벌어지는 일은 단말 안에서 보여야 한다.
//
// ask()가 Promise<boolean>을 돌려준다. 확인이면 true, 취소·Esc·닫기면 false.
//   if (await ask({ title, message, ok: '제출' })) submit();

const Ctx = createContext(null);
export const useDialog = () => useContext(Ctx);

export function DialogHost({ children }) {
  const [box, setBox] = useState(null);
  const resolver = useRef(null);

  const ask = useCallback(
    (opts) =>
      new Promise((resolve) => {
        resolver.current?.(false);   // 이미 떠 있던 것은 취소로 닫는다
        resolver.current = resolve;
        setBox({ kind: 'ask', ...opts });
      }),
    []
  );

  const finish = (v) => {
    resolver.current?.(v);
    resolver.current = null;
    setBox(null);
  };

  return (
    <Ctx.Provider value={ask}>
      {children}
      {box && <Dialog {...box} onDone={finish} />}
    </Ctx.Provider>
  );
}

function Dialog({ title, message, ok, cancel, tone = 'ask', onDone }) {
  const okRef = useRef(null);

  useEffect(() => {
    okRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onDone(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  return (
    // 뒤를 막는다. 대화상자가 떠 있는 동안 다른 창을 만지면 무엇을 확인했는지 흐려진다.
    <div className="modal-veil" onMouseDown={(e) => e.stopPropagation()}>
      <div className="dialog raised" role="alertdialog" aria-modal="true" aria-label={title}>
        <div className="win-bar is-active">
          <span className="win-title">{title}</span>
          <span className="win-buttons">
            <button className="cap-btn raised" type="button" aria-label={S.window.close} onClick={() => onDone(false)}>
              {Glyph.close}
            </button>
          </span>
        </div>
        <div className="dialog-body">
          <span className="dialog-icon">{tone === 'warn' ? Glyph.warn : Glyph.ask}</span>
          <div className="dialog-text">{message}</div>
        </div>
        <div className="dialog-foot">
          <button ref={okRef} className="btn btn-default" type="button" onClick={() => onDone(true)}>
            {ok ?? S.common.confirm}
          </button>
          <button className="btn" type="button" onClick={() => onDone(false)}>
            {cancel ?? S.common.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
