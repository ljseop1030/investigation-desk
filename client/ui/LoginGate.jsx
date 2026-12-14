import { useState } from 'react';
import S from './strings.js';
import { fmt } from './format.js';
import { useGame } from './GameProvider.jsx';

// 화면에 「5회 실패 시 잠김」이라고 쓰는 숫자. 실제로 잠그지는 않는다(잠기면
// 게임이 막힌다). 그래서 세는 것도 여기서 멈춘다. 6/5회처럼 거짓말이 드러나지 않게.
const MAX_TRIES = 5;

// 대조는 actions.authenticate가 한다. 여기는 입력받아 넘기고 결과만 보여준다.
// 시스템명은 상자 밖 간판으로 둔다. 상자 안에 제목 막대를 세우면 창 제목 막대와
// 똑같이 생겨서, 층이 둘로 읽히지 않고 창이 겹쳐 그려진 것처럼 보인다.
export function LoginGate({ app, onSubmit }) {
  const { content } = useGame();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [tries, setTries] = useState(0);

  const go = () => {
    if (onSubmit(u.trim(), p)) return;
    const n = Math.min(tries + 1, MAX_TRIES);
    setTries(n);
    setErr(n >= 3 ? fmt(S.login.failedCount, { n, max: MAX_TRIES }) : S.login.failed);
  };

  // 한글 조합 중의 Enter는 글자를 확정하는 키다.
  const onEnter = (e) => e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229 && go();

  return (
    <div className="login">
      <div className="login-brand">
        <div className="login-brand-name">{app.title}</div>
        {app.org && <div className="login-brand-org">{app.org}</div>}
      </div>

      <div className="login-box raised">
        <div className="login-inner">
          <div className="login-notice">{app.notice}</div>

          <label className="login-row">
            <span>{S.login.id}</span>
            <input
              className="field"
              autoComplete="off"
              value={u}
              onChange={(e) => setU(e.target.value)}
              onKeyDown={onEnter}
            />
          </label>
          <label className="login-row">
            <span>{S.login.pw}</span>
            <input
              className="field"
              autoComplete="off"
              type="password"
              value={p}
              onChange={(e) => setP(e.target.value)}
              onKeyDown={onEnter}
            />
          </label>

          {err && <div className="login-err">{err}</div>}

          <button type="button" className="btn btn-default btn-wide login-go" onClick={go}>
            {S.common.login}
          </button>

          <div className="login-help">{content.terminal.accountContact}</div>
        </div>
      </div>
    </div>
  );
}