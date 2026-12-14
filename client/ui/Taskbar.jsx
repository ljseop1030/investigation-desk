import { useEffect, useState } from 'react';
import S from './strings.js';
import { clock12 } from './format.js';
import { Glyph, Icon } from './icons.jsx';
import { StartMenu } from './StartMenu.jsx';

// [시작] | 빠른 실행 | 작업 버튼들 ··· | VPN | 알림 영역·시계
// 작업 버튼을 누르면 그 창을 앞으로. 이미 맨 앞이면 최소화한다(윈도우가 그렇다).
export function Taskbar({ wins, top, iconOf, onTask, quickLaunch, startMenu, vpn }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="taskbar">
      <StartMenu {...startMenu} />

      <span className="tb-sep" aria-hidden="true" />
      {quickLaunch.map((q) => (
        <button key={q.id} className="tb-quick" type="button" aria-label={q.label} title={q.label} onClick={q.open}>
          <Icon name={q.icon} size={16} />
        </button>
      ))}
      <span className="tb-sep" aria-hidden="true" />

      <div className="tb-tasks">
        {wins.map((w) => {
          const active = !w.min && top === w.id;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={active}
              onClick={() => onTask(w)}
              className={`tb-item ${active ? 'pressed is-active' : 'raised'}`}
            >
              {iconOf?.(w)}
              <span className="tb-item-label">{w.title}</span>
            </button>
          );
        })}
      </div>

      <div className="tb-tray sunken">
        {Glyph.lock}
        {vpn}
      </div>
      <div className="tb-tray sunken">
        <span role="img" aria-label={S.desktop.security}>{Glyph.shield}</span>
        <span role="img" aria-label={S.desktop.network}>{Glyph.network}</span>
        <span role="img" aria-label={S.desktop.sound}>{Glyph.sound}</span>
        <span className="tb-ime" aria-label={S.desktop.imeLabel}>{S.desktop.ime}</span>
        <span className="tb-clock">{clock12(now, S.clock)}</span>
      </div>
    </div>
  );
}
