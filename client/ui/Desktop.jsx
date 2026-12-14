import { useState } from 'react';
import { fmt } from './format.js';
import { useGame } from './GameProvider.jsx';
import { Icon } from './icons.jsx';
import { frameOf } from './screen.js';
import { Window } from './Window.jsx';
import { PostIt } from './PostIt.jsx';
import { DesktopIcon } from './DesktopIcon.jsx';
import { Taskbar } from './Taskbar.jsx';

// 창 안에 무엇을 그릴지는 renderApp이, 창틀에 무엇을 달지는 chromeOf가 정한다.
// 바탕화면에 무엇을 놓을지는 items가 정한다. Desktop은 배치만 안다.
//
// items: { id, label, icon, open? }. open이 없는 것은 눌리기만 하고 아무것도 열지 않는다.
export function Desktop({ apps, items, status, screen: sc, renderApp, chromeOf, quickLaunch, startMenu }) {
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
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="104" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="110" cy="110" r="92" fill="none" stroke="#ffffff" strokeWidth="1" />
          <path d="M110 42 L160 60 V104 C160 136 138 158 110 168 C82 158 60 136 60 104 V60 Z" fill="none" stroke="#ffffff" strokeWidth="2" />
          <path d="M110 70 V150 M76 100 H144 M84 76 L136 130 M136 76 L84 130" stroke="#ffffff" strokeWidth="1" />
          <circle cx="110" cy="70" r="4" fill="#ffffff" />
          <circle cx="76" cy="100" r="4" fill="#ffffff" />
          <circle cx="144" cy="100" r="4" fill="#ffffff" />
          <circle cx="110" cy="150" r="4" fill="#ffffff" />
          <circle cx="110" cy="103" r="6" fill="#ffffff" />
        </svg>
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

      {sc.notes.map((n) => (
        <PostIt
          key={n.id}
          note={n}
          z={n.z}
          onFocus={() => sc.raiseNote(n.id)}
          onDrag={(r, y) => sc.moveNote(n.id, r, y)}
        />
      ))}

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
            onClose={() => sc.close(w.id)}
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
