import { useEffect, useState } from 'react';
import S from './strings.js';
import { Glyph } from './icons.jsx';
import { useTypewriter } from './typewriter.js';

// 시작 화면. 이름을 적어야 메뉴가 열린다.
// 게임 기록·프로필 변경·설정은 아직 기능이 없는 자리다. 눌리기만 한다.
export function Landing({ terminal, name, setName, hasSave, onContinue, onNew }) {
  const [line, setLine] = useState(0);
  const [info, setInfo] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setLine((n) => (n + 1) % terminal.setupLines.length), 2600);
    return () => clearInterval(t);
  }, [terminal.setupLines.length]);

  // 이름 없이는 아무 데도 못 간다. 단말이 사용자를 특정하지 못한 상태다.
  const ready = name.trim().length > 0;

  // 이름을 고치면 확인 상태가 풀린다. 다른 마음을 먹은 것으로 친다.
  useEffect(() => setArmed(false), [name]);

  const warning = useTypewriter(S.desktop.resetConfirm, armed);

  // 지울 것이 없으면 그냥 시작한다. 있으면 한 번 더 누르게 한다.
  const newGame = () => {
    if (!hasSave) return onNew();
    if (!armed) return setArmed(true);
    onNew();
  };

  const item = (label, on, enabled = true, note) => (
    <button key={label} type="button" className="landing-item" onClick={enabled ? on : undefined} disabled={!enabled}>
      <span className="landing-caret">{Glyph.play}</span>
      <span>{label}</span>
      {note && <span className="landing-note">{note}</span>}
    </button>
  );

  return (
    <div className="landing">
      <div className="landing-box">
        <h1 className="landing-title">{S.landing.title}</h1>

        {info ? (
          <div className="landing-panel">
            <div className="landing-intro">
              {terminal.intro}
              {'\n\n'}
              {/* 앞은 세계관 고지, 뒤는 게임이 자기 자신에 대해 하는 말. 출처가 다르다. */}
              <span className="landing-footnote">
                {terminal.introFootnote} {S.meta.autosave}
              </span>
            </div>
            <button type="button" className="landing-btn" onClick={() => setInfo(false)}>
              {S.common.back}
            </button>
          </div>
        ) : (
          <div className="landing-panel">
            <div className="landing-profile">
              <div className="landing-avatar" aria-hidden="true">
                <svg width="54" height="54" viewBox="0 0 96 96">
                  <circle cx="48" cy="40" r="18" fill="#5C5C5C" />
                  <path d="M14 96 C18 72 32 64 48 64 C64 64 78 72 82 96 Z" fill="#5C5C5C" />
                </svg>
              </div>
              <div className="landing-who">
                <input
                  className="landing-name"
                  value={name}
                  maxLength={12}
                  onChange={(e) => setName(e.target.value.slice(0, 12))}
                  placeholder={S.landing.namePlaceholder}
                  aria-label={S.landing.namePlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                />
                <div className="landing-sub">{terminal.profileLine}</div>
              </div>
              <button type="button" className="landing-btn">
                {S.landing.switchProfile}
              </button>
            </div>

            <div className="landing-menu-wrap">
              <nav className="landing-menu">
                {item(S.landing.continue, onContinue, ready && hasSave, hasSave ? null : S.landing.noSave)}
                {item(S.common.newGame, newGame, ready)}
                {item(S.landing.records, () => {}, ready)}
                {item(S.landing.about, () => setInfo(true), ready)}
              </nav>

              {/* 흐름에서 빼서 띄운다. 자리를 예약하면 안 눌렀을 때 아래가 텅 빈다. */}
              {armed ? (
                <div className="landing-confirm" aria-live="polite">
                  {warning}
                  <span className="caret" aria-hidden="true">_</span>
                </div>
              ) : (
                <div className={`landing-hint${ready ? '' : ' is-on'}`} aria-live="polite">
                  {ready ? terminal.setupLines[line] : S.landing.needName}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="landing-foot">
        <span>{S.landing.credit}</span>
        <button type="button" className="landing-gear" aria-label={S.common.settings} title={S.common.settings}>
          {Glyph.gear}
        </button>
      </div>
    </div>
  );
}
