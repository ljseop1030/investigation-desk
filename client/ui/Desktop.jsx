import { useState } from 'react';
import { fmt } from './format.js';
import { useGame } from './GameProvider.jsx';
import { Emblem, Icon } from './icons.jsx';
import { frameOf } from './screen.js';
import { Window } from './Window.jsx';
import { DesktopIcon } from './DesktopIcon.jsx';
import { Taskbar } from './Taskbar.jsx';

// 창 안에 무엇을 그릴지는 renderApp이, 창틀에 무엇을 달지는 chromeOf가 정한다.
// 바탕화면에 무엇을 놓을지는 items가 정한다. Desktop은 배치만 안다.
//
// items: { id, label, icon, open? }. open이 없는 것은 눌리기만 하고 아무것도 열지 않는다.
export function Desktop({ apps, items, status, screen: sc, stickies, renderApp, chromeOf, quickLaunch, startMenu, onClose }) {
  const { content } = useGame();
  const [selIcon, setSelIcon] = useState(null);
  const shell = content.terminal.shell;
  const st = content.terminal.desktopStatus;

  return (
    <div className="desk">
      {/* 바탕화면 질감. 단색은 그 시절 사실이지만 화면 전체가 평평해 보여서 노이즈를 엷게 깐다. */}
      <svg className="desk-grain" aria-hidden="true">
        <filter id="desk-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#desk-grain)" />
      </svg>

      <div className="desk-mark" aria-hidden="true">
        <Emblem size={220} />
        <div className="desk-mark-text">
          {shell.watermark.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      </div>

      <div
        className="desk-layer"
        onMouseDown={(e) => e.target === e.currentTarget && setSelIcon(null)}
      >
        {items.map((it) => (
          <DesktopIcon
            key={it.id}
            app={{ ...it, icon: <Icon name={it.icon} /> }}
            pos={sc.icons[it.id]}
            selected={selIcon === it.id}
            onSelect={() => setSelIcon(it.id)}
            onOpen={it.open}
            onMove={(x, y) => sc.moveIcon(it.id, x, y)}
          />
        ))}

        {status && (
          <div className="desk-status">
            <div>{fmt(st.terminal, { tag: status.assetTag })}</div>
            {status.user ? <div>{fmt(st.user, { name: status.user })}</div> : null}
          </div>
        )}
      </div>

      {stickies}

      {sc.wins.map((w) => {
        const app = apps.find((a) => a.id === w.id);
        if (!app) return null;
        const chrome = chromeOf?.(app) ?? {};
        return (
          <Window
            key={w.id}
            win={w}
            frame={frameOf(w, sc.view)}
            focused={sc.top === w.id}
            icon={chrome.icon}
            menu={chrome.menu}
            status={chrome.status}
            onFocus={() => sc.focus(w.id)}
            onClose={() => {
              onClose?.(w.id);
              sc.close(w.id);
            }}
            onMin={chrome.fixed ? null : () => sc.minimize(w.id)}
            onMax={chrome.fixed ? null : () => sc.toggleMax(w.id)}
            onDrag={(x, y) => sc.move(w.id, x, y)}
            onResize={(cw, ch) => sc.resize(w.id, cw, ch)}
          >
            {renderApp(app)}
          </Window>
        );
      })}

      <Taskbar
        wins={sc.wins}
        top={sc.top}
        iconOf={(w) => chromeOf?.(apps.find((a) => a.id === w.id) ?? {})?.taskIcon}
        onTask={(w) => (sc.top === w.id && !w.min ? sc.minimize(w.id) : sc.focus(w.id))}
        quickLaunch={quickLaunch}
        startMenu={startMenu}
        vpn={shell.vpn}
      />
    </div>
  );
}
