import { useEffect, useRef, useState } from 'react';
import { fit, nextSlot, maximized } from './geometry.js';

// 창 목록·아이콘 위치·포스트잇 좌표. 게임 진행이 아니라 화면 배치라 core에 두지 않는다.
// 저장은 하되 progress와 같은 레벨에 두지 않는다. P10에서 진행만 서버로 간다.

// 창은 언제나 포스트잇 위에 있다. 같은 z 대역에서 다투게 두면 순서가 뒤집힌다.
const WIN_Z = 1000;
const NOTE_Z = 10;

// 앱이 아닌 창(필수 공지 등). 부팅 때 알아서 다시 뜨므로 저장하지 않는다.
const isTransient = (id) => String(id).startsWith('__');

const viewport = () => ({ w: window.innerWidth, h: window.innerHeight });

// 아이콘 격자. 위에서 아래로 rows칸을 채우고 다음 열로 넘어간다.
export const ICON_GRID = { x: 16, y: 16, w: 88, h: 84, rows: 5 };
const gridPos = (i) => ({
  x: ICON_GRID.x + Math.floor(i / ICON_GRID.rows) * ICON_GRID.w,
  y: ICON_GRID.y + (i % ICON_GRID.rows) * ICON_GRID.h,
});

// 포스트잇에 적힌 계정은 앱에서 가져온다. 콘텐츠에 두 번 적지 않기 위해서다.
const noteText = (app, memo) => {
  const lines = app ? [app.private?.user, app.private?.pw].filter(Boolean).join('\n') : '';
  return memo ? `${lines}\n\n${memo}` : lines;
};

// 좌표는 id로 붙인다. 배열 인덱스로 두면 콘텐츠에서 순서가 바뀐 날
// 좌표가 엉뚱한 쪽지에 붙는다.
const initNotes = (noteDefs, apps, savedNotes) =>
  noteDefs.map((n, i) => {
    const app = apps.find((a) => a.id === n.ref);
    const saved = savedNotes?.find((x) => x.id === n.id);
    return {
      ...n,
      title: n.title ?? app?.short ?? app?.label ?? n.ref,
      text: n.text ?? noteText(app, n.memo),
      r: saved?.r ?? n.pos.r,
      y: saved?.y ?? n.pos.y,
      z: saved?.z ?? NOTE_Z + i,
    };
  });

// 세이브에서 창을 되살린다. 콘텐츠에 없는 앱은 버리고, 제목은 콘텐츠에서 다시 읽는다.
// 세이브의 제목을 믿으면 콘텐츠를 고친 뒤에도 옛 이름이 뜨고, 없는 앱을 믿으면
// 창 안에 그릴 것이 없어 화면이 깨진다.
const restoreWins = (saved, apps, view) =>
  (saved ?? [])
    .map((w) => {
      const app = apps.find((a) => a.id === w.id);
      return app ? fit({ ...w, title: app.title, max: !!w.max }, view) : null;
    })
    .filter(Boolean);

// 배치 형식. 바탕화면 격자가 바뀐 판(2)부터 붙였다. 옛 세이브의 아이콘·쪽지 좌표는
// 새 격자와 겹치므로 버리고 기본 자리에서 시작한다. 창은 좌표 보정만으로 충분하다.
const LAYOUT = 2;

export function useScreen({ apps, icons: iconDefs, notes: noteDefs, saved: raw }) {
  const saved = raw?.layout === LAYOUT ? raw : { wins: raw?.wins, top: raw?.top };
  const [view, setView] = useState(viewport);
  const [wins, setWins] = useState(() => restoreWins(saved?.wins, apps, viewport()));
  const [top, setTop] = useState(() => saved?.top ?? null);
  const [icons, setIcons] = useState(() => ({
    ...Object.fromEntries(iconDefs.map((a, i) => [a.id, gridPos(i)])),
    ...(saved?.icons ?? {}),
  }));
  const [notes, setNotes] = useState(() => initNotes(noteDefs, apps, saved?.notes));
  const [noteTop, setNoteTop] = useState(() => saved?.noteTop ?? NOTE_Z + noteDefs.length);
  const noteTopRef = useRef(noteTop);
  const viewRef = useRef(view);
  viewRef.current = view;

  // 브라우저 창 크기가 바뀌면 모든 창을 다시 안으로 넣는다.
  useEffect(() => {
    const onResize = () => {
      const v = viewport();
      setView(v);
      setWins((ws) => ws.map((w) => fit(w, v)));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const maxZ = (ws) => (ws.length ? Math.max(...ws.map((w) => w.z)) : WIN_Z);

  const focus = (id) => {
    setTop(id);
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z: maxZ(ws) + 1, min: false } : w)));
  };

  const open = (app) => {
    setWins((ws) => {
      if (ws.some((w) => w.id === app.id)) {
        return ws.map((w) => (w.id === app.id ? { ...w, z: maxZ(ws) + 1, min: false } : w));
      }
      const slot = nextSlot(ws);
      const win = fit(
        { id: app.id, title: app.title, ...slot, w: app.w, h: app.h, z: maxZ(ws) + 1, min: false, max: false },
        viewRef.current
      );
      return [...ws, win];
    });
    setTop(app.id);
  };

  const patch = (id, next) =>
    setWins((ws) => ws.map((w) => (w.id === id ? fit({ ...w, ...next }, viewRef.current) : w)));
  const patchNote = (id, next) =>
    setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...next } : n)));

  return {
    view,
    wins,
    top,
    icons,
    notes,
    open,
    focus,
    close: (id) => setWins((ws) => ws.filter((w) => w.id !== id)),
    minimize: (id) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, min: true } : w))),
    toggleMax: (id) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, max: !w.max } : w))),
    move: (id, x, y) => patch(id, { x, y }),
    resize: (id, w, h) => patch(id, { w, h }),
    moveIcon: (id, x, y) => setIcons((p) => ({ ...p, [id]: { x, y } })),
    moveNote: (id, r, y) => patchNote(id, { r, y }),
    // 다음 z는 ref에서 센다. 렌더 시점 noteTop을 읽으면 한 프레임에 두 번 올릴 때
    // 같은 z가 두 장에 붙는다.
    raiseNote: (id) => {
      noteTopRef.current += 1;
      setNoteTop(noteTopRef.current);
      patchNote(id, { z: noteTopRef.current });
    },

    // 저장에 나가는 모양. 파생값(제목·본문)은 콘텐츠에서 다시 만든다.
    snapshot: () => ({
      layout: LAYOUT,
      wins: wins.filter((w) => !isTransient(w.id)),
      top: isTransient(top) ? null : top,
      icons,
      notes: notes.map(({ id, r, y, z }) => ({ id, r, y, z })),
      noteTop,
    }),
  };
}

// 창이 지금 차지하는 자리. 최대화면 바탕화면 전체.
export const frameOf = (win, view) => (win.max ? maximized(view) : win);
