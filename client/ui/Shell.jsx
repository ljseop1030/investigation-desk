import { useEffect, useRef, useState } from 'react';
import { useScreen } from './screen.js';
import { Desktop } from './Desktop.jsx';
import { AppFrame } from './AppFrame.jsx';
import { DeviceNotice } from './DeviceNotice.jsx';
import { useDialog } from './Dialog.jsx';
import { Icon } from './icons.jsx';
import { Toast } from './Toast.jsx';
import { Notepad } from './Notepad.jsx';
import { WorkMemo, accountRows } from './WorkMemo.jsx';
import { useGame } from './GameProvider.jsx';
import S from './strings.js';

// 부팅 직후 뜨는 필수 공지. 앱이 아니라 창만 빌린다. 대화상자라 가운데에 뜨고,
// 높이는 마지막 문의처 줄까지 스크롤 없이 들어가게 잡았다.
const NOTICE_WIN = { id: '__notice', w: 520, h: 550, center: true };

// 바탕화면이 자리를 잡고 나서 뜬다. 즉시 띄우면 부팅이 끝나기도 전에
// 창부터 있는 꼴이라, 단말이 켜지는 과정으로 읽히지 않는다.
// 다만 기다림으로 느껴지면 안 된다. 한 박자면 충분하다.
const NOTICE_DELAY = 700;

// 메모장. 콘텐츠의 앱이 아니라 단말에 원래 깔린 것이라 UI가 들고 있다.
const NOTEPAD = { id: 'notepad', title: S.notepad.title, label: S.notepad.title, w: 560, h: 400 };

// 작업표시줄 빠른 실행에 올리는 앱. 시안대로 셋.
const QUICK = ['polnet', 'db', 'msg'];

export function Shell({ apps, workMemo, status, terminal, chatAppId, watching, savedScreen, screenRef, onQuit }) {
  const ask = useDialog();
  const { authed, content } = useGame();
  const D = S.desktop;

  const iconOf = (a) => ({ id: a.id, icon: a.id, label: a.label, app: a });

  // 바탕화면에 놓이는 것. 운영체제 물건이 한 열, 업무 앱이 한 열.
  // 인터넷은 계정 없이 단말에 딸린 것이라 앞 열에 놓는다.
  // open이 없는 것은 아직 기능이 붙지 않은 자리다.
  const items = [
    { id: 'pc', icon: 'pc', label: D.myPc },
    { id: 'trash', icon: 'trash', label: D.trash },
    ...apps.filter((a) => !a.private).map(iconOf),
    { id: 'notepad', icon: 'notepad', label: D.notepad, app: NOTEPAD },
    ...terminal.shell.files.map((f) => ({ id: f.id, icon: f.icon, label: f.label })),
    ...apps.filter((a) => a.private).map(iconOf),
  ];

  const screen = useScreen({ apps: [...apps, NOTEPAD], icons: items, workMemo, saved: savedScreen });
  const rows = accountRows(workMemo, apps);
  const work = screen.memos[0];
  const [chatRequest, setChatRequest] = useState(null);
  // 메신저에 쓰다 만 글. 최소화로는 남고 창을 닫으면 지운다.
  const chatDrafts = useRef({});
  // 인터넷 창의 방문 기록. 같은 규칙이다.
  const webNav = useRef(null);

  // 자동 저장이 밖에서 화면 배치를 걷어갈 수 있게 창구를 열어둔다.
  // 매 렌더마다 최신 클로저로 갈아끼운다.
  useEffect(() => {
    if (screenRef) screenRef.current = screen.snapshot;
  });

  const noticeApp = { ...NOTICE_WIN, title: terminal.deviceNotice.title };
  useEffect(() => {
    // 부팅 때 한 번만. 이어서 들어와도 저장된 창이 먼저 그려지고 그 위에 뜬다.
    const t = setTimeout(() => screen.open(noticeApp), NOTICE_DELAY);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openChat = (cid) => {
    const app = apps.find((a) => a.id === chatAppId);
    if (app) screen.open(app);
    setChatRequest((r) => ({ cid, n: (r?.n ?? 0) + 1 }));
  };

  const shutdown = async () => {
    if (await ask({ title: D.quitTitle, message: D.quitConfirm, ok: D.quitOk })) onQuit();
  };

  const openApp = (a) => () => screen.open(a);
  items.forEach((it) => {
    if (it.app) it.open = openApp(it.app);
  });

  const quickLaunch = QUICK.map((id) => apps.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => ({ id: a.id, icon: a.id, label: a.label, open: openApp(a) }));

  const startMenu = {
    banner: terminal.shell.startBanner,
    groups: [
      apps.map((a) => ({ label: a.label, run: openApp(a) })),
      [{ label: D.hwpEditor }, { label: D.notepad, run: openApp(NOTEPAD) }],
      [{ label: D.myDocs }, { label: terminal.shell.share }, { label: D.controlPanel }, { label: D.help }],
      [{ label: D.logoff }, { label: D.shutdown, run: shutdown }],
    ],
  };

  // 창틀에 다는 것. 공지는 단추가 닫기 하나뿐인 대화상자형 창이다.
  const chromeOf = (app) =>
    app.id === NOTICE_WIN.id
      ? { fixed: true }
      : {
          icon: <Icon name={app.id} size={14} className="win-icon" />,
          taskIcon: <Icon name={app.id} size={14} />,
          // 로그인 창에는 메뉴 막대가 없다. 로그인이 없는 앱(메모장)은 처음부터 있다.
          menu: !app.private || authed[app.id] ? (app.id === chatAppId ? S.window.chatMenu : S.window.menus[app.id] ?? S.window.menu) : null,
          status: app.id === chatAppId && authed[app.id] ? (
            <>
              <span>{content.systems.msg.audit}</span>
              <span>
                {app.private.user} / {S.messenger.online}
              </span>
            </>
          ) : null,
        };

  return (
    <>
      <Desktop
        apps={[...apps, NOTEPAD, noticeApp]}
        items={items}
        status={status}
        screen={screen}
        stickies={
          work.pinned && (
            <WorkMemo
              work={workMemo}
              memo={work}
              rows={rows}
              onFocus={() => screen.raiseNote(work.id)}
              onDrag={(r, y) => screen.moveNote(work.id, r, y)}
              onClose={() => screen.pinMemo(work.id, false)}
              onOpen={() => screen.open(NOTEPAD)}
            />
          )
        }
        chromeOf={chromeOf}
        quickLaunch={quickLaunch}
        startMenu={startMenu}
        onClose={(id) => {
          if (id === chatAppId) chatDrafts.current = {};
          if (id === 'web') webNav.current = null;
        }}
        renderApp={(app) =>
          app.id === NOTICE_WIN.id ? (
            <DeviceNotice notice={terminal.deviceNotice} onClose={() => screen.close(NOTICE_WIN.id)} />
          ) : app.id === NOTEPAD.id ? (
            <Notepad work={workMemo} rows={rows} screen={screen} />
          ) : (
            <AppFrame app={app} chatRequest={chatRequest} watching={watching} draftStore={chatDrafts} webStore={webNav} />
          )
        }
      />
      <Toast onOpenChat={openChat} />
    </>
  );
}
