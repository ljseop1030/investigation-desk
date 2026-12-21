import { useGame } from './GameProvider.jsx';
import { LoginGate } from './LoginGate.jsx';
import { Polnet } from './Polnet.jsx';
import { RecordsDb } from './RecordsDb.jsx';
import { Collector } from './Collector.jsx';
import { Messenger } from './Messenger.jsx';
import { Browser } from './Browser.jsx';

// 창 하나의 내용물. 인증 전이면 로그인 화면. 계정이 없는 앱(인터넷)은 바로 열린다.
export function AppFrame({ app, chatRequest, watching, draftStore, webStore }) {
  const { authed, actions } = useGame();

  if (app.private && !authed[app.id]) {
    return <LoginGate app={app} onSubmit={(u, p) => actions.authenticate(app.id, u, p)} />;
  }

  if (app.id === 'polnet') return <Polnet />;
  if (app.id === 'db') return <RecordsDb />;
  if (app.id === 'form') return <Collector />;
  if (app.id === 'web') return <Browser app={app} store={webStore} />;
  if (app.id === 'msg') return <Messenger chatRequest={chatRequest} watching={watching} draftStore={draftStore} />;

  return <div className="doc-pane">{app.title}</div>;
}