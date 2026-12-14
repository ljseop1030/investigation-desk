import { useEffect, useState } from 'react';
import { useScreen } from './screen.js';
import { Desktop } from './Desktop.jsx';
import { AppFrame } from './AppFrame.jsx';
import { DeviceNotice } from './DeviceNotice.jsx';
import { DialogHost } from './Dialog.jsx';
import { Icon } from './icons.jsx';
import { Toast } from './Toast.jsx';
import S from './strings.js';

// 부팅 직후 뜨는 필수 공지. 앱이 아니라 창만 빌린다.
const NOTICE_WIN = { id: '__notice', w: 520, h: 470 };

// 바탕화면이 자리를 잡고 나서 뜬다. 즉시 띄우면 부팅이 끝나기도 전에
// 창부터 있는 꼴이라, 단말이 켜지는 과정으로 읽히지 않는다.
// 다만 기다림으로 느껴지면 안 된다. 한 박자면 충분하다.
const NOTICE_DELAY = 700;

export function Shell({ apps, notes, status, terminal, chatAppId, watching, savedScreen, screenRef, onRestart, onQuit }) {
  const screen = useScreen({ apps, icons: apps, notes, saved: savedScreen });
  const [chatRequest, setChatRequest] = useState(null);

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

  // 창틀에 다는 것. 공지는 단추가 닫기 하나뿐인 대화상자형 창이다.
  const chromeOf = (app) =>
    app.id === NOTICE_WIN.id
      ? { fixed: true }
      : {
          icon: <Icon name={app.id} size={14} className="win-icon" />,
          menu: app.id === chatAppId ? S.window.chatMenu : S.window.menu,
        };

  return (
    <DialogHost>
      <Desktop
        apps={[...apps, noticeApp]}
        icons={apps}
        status={status}
        screen={screen}
        onRestart={onRestart}
        onQuit={onQuit}
        chromeOf={chromeOf}
        renderApp={(app) =>
          app.id === NOTICE_WIN.id ? (
            <DeviceNotice notice={terminal.deviceNotice} onClose={() => screen.close(NOTICE_WIN.id)} />
          ) : (
            <AppFrame app={app} chatRequest={chatRequest} watching={watching} />
          )
        }
      />
      <Toast onOpenChat={openChat} />
    </DialogHost>
  );
}
