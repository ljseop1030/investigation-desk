import { useEffect, useRef, useState } from 'react';
import { TRAIT } from '../../shared/enums.js';
import { countUnread } from '../../shared/unread.js';
import S from './strings.js';
import { clock12, fmt } from './format.js';
import { useGame } from './GameProvider.jsx';
import { Glyph } from './icons.jsx';

const has = (c, trait) => (c.traits ?? []).includes(trait);
const clock = (ts) => clock12(ts, S.clock);

// 같은 사람이 잇달아 한 말은 머리줄 하나 아래에 문단으로 붙인다.
// 사이가 이만큼 벌어지면 머리줄을 새로 단다. 분 단위 시각이 바뀌는 것보다
// 대화의 숨이 끊기는 쪽이 기준이다.
// 내 말은 읽힘 여부가 바뀌는 곳에서도 끊는다. 읽음 표시 1은 머리줄에 붙으므로,
// 읽힌 말과 안 읽힌 말이 한 머리줄에 묶이면 1이 이미 읽힌 말에 붙어 보인다.
const GROUP_GAP = 3 * 60 * 1000;

const groupLog = (log) => {
  const out = [];
  log.forEach((m) => {
    const g = out.at(-1);
    const sameRead = !m.me || !!g?.read === !!m.read;
    if (g && g.me === !!m.me && m.at - g.last < GROUP_GAP && sameRead) {
      g.items.push(m);
      g.last = m.at;
    } else out.push({ me: !!m.me, read: !!m.read, at: m.at, last: m.at, items: [m] });
  });
  return out;
};

export function Messenger({ chatRequest, watching, draftStore }) {
  const { content, actions, view, chats, typing, seenAt, outsider } = useGame();
  const T = content.systems.msg;
  const myName = view.player()?.name || S.messenger.me;

  // 최근 연락순. 대화가 없는 사람은 뒤로, 그 안에서는 콘텐츠 순서.
  const lastAt = (cid) => {
    const log = chats[cid] ?? [];
    return log.length ? log.at(-1).at : 0;
  };
  const roster = content.characters
    .filter((c) => !has(c, TRAIT.HIDDEN) || outsider !== 'hidden')
    .map((c, i) => ({ c, i }))
    .sort((a, b) => lastAt(b.c.id) - lastAt(a.c.id) || a.i - b.i)
    .map((x) => x.c);

  const [active, setActive] = useState(roster[0]?.id);
  const ch = content.characters.find((c) => c.id === active) ?? roster[0];
  const log = chats[ch.id] ?? [];
  const logBox = useRef(null);

  // 입력 중이던 글은 방마다 따로 둔다. 다른 방을 보고 와도 그대로 있다. (#26-5)
  // 최소화하면 이 컴포넌트가 내려가므로 글은 창 바깥(draftStore)에 맡긴다.
  // 창을 닫으면(×) 비운다. Shell이 한다.
  const [drafts, setDrafts] = useState(() => draftStore?.current ?? {});
  const text = drafts[ch.id] ?? '';
  const setText = (v) =>
    setDrafts((d) => {
      const next = { ...d, [ch.id]: v };
      if (draftStore) draftStore.current = next;
      return next;
    });

  // core/view.js와 같은 식. 여기서 세는 이유는 shared/unread.js 머리에 있다.
  const unread = (cid) => countUnread(chats[cid], seenAt[cid] ?? 0);

  // 토스트에서 열면 그 대화로 옮긴다.
  useEffect(() => {
    if (chatRequest?.cid) setActive(chatRequest.cid);
  }, [chatRequest]);

  // 이 창이 떠 있는 동안만 '보고 있는 대화'다. 최소화하면 언마운트되며 지워진다.
  useEffect(() => {
    if (!watching) return;
    watching.current = ch.id;
    return () => {
      watching.current = null;
    };
  }, [watching, ch.id]);

  useEffect(() => {
    actions.markSeen(ch.id);
  }, [actions, ch.id, log.length]);

  // 로그 상자 안에서만 내린다. scrollIntoView는 조상까지 굴려서, overflow가
  // 막힌 바탕화면이 통째로 밀려 올라가는 일이 있었다. (#26-3)
  const isTyping = !!typing[ch.id];
  useEffect(() => {
    const box = logBox.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [log.length, isTyping, ch.id]);

  const burned = has(ch, TRAIT.BURNABLE) && outsider === 'burned';
  const broadcast = has(ch, TRAIT.BROADCAST);

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    actions.send(ch.id, t);
    setText('');
  };

  const groups = groupLog(log);

  return (
    <div className="msg">
      <div className="msg-roster sunken">
        <div className="msg-roster-head">
          {Glyph.treeMinus}
          {content.TEAM} ({roster.length})
        </div>

        <nav className="msg-people">
          {roster.map((c) => {
            const n = unread(c.id);
            const gone = has(c, TRAIT.BURNABLE) && outsider === 'burned';
            return (
              <button
                key={c.id}
                type="button"
                aria-current={active === c.id}
                onClick={() => setActive(c.id)}
                className={'msg-person' + (active === c.id ? ' is-active' : '') + (n > 0 ? ' has-unread' : '')}
              >
                <span className="msg-avatar" style={{ background: c.tint }} aria-hidden="true">
                  {c.name[0]}
                </span>

                <span className="msg-person-text">
                  <span className={`msg-person-name${gone ? ' is-gone' : ''}`}>
                    {c.name} <span className="msg-person-rank">{c.rank}</span>
                  </span>
                  <span className="msg-person-role">{c.role}</span>
                </span>

                {n > 0 && <span className="msg-badge">{n > 99 ? '99+' : n}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="msg-pane">
        <div className="msg-head">
          <span className="msg-head-name">
            {ch.name} {ch.rank}
          </span>
          <span className="msg-head-role">{ch.role}</span>
        </div>

        <div className="msg-log sunken" ref={logBox}>
          {log.length > 0 && (
            <div className="msg-day">{fmt(S.messenger.started, { time: clock(log[0].at) })}</div>
          )}

          {groups.map((g, gi) => {
            const pending = g.me && !g.read;
            return (
              <div key={gi} className="msg-group">
                <div className={`msg-who${g.me ? ' is-mine' : ''}`}>
                  <span className="msg-who-name">{g.me ? myName : `${ch.name} ${ch.rank ?? ''}`.trim()}</span>{' '}
                  <span className="msg-who-time">({clock(g.at)})</span>
                  {pending && <span className="msg-unreadmark">1</span>}
                </div>
                {g.items.map((m, i) => (
                  <p key={i} className="msg-line">
                    {m.text}
                  </p>
                ))}
              </div>
            );
          })}

          {isTyping && <div className="msg-typing">{fmt(S.messenger.typing, { name: ch.name })}</div>}
        </div>

        {burned || broadcast ? (
          <div className="msg-closed sunken">{burned ? T.burned : T.broadcastOnly}</div>
        ) : (
          <div className="msg-input">
            <textarea
              className="sunken"
              value={text}
              aria-label={S.messenger.inputLabel}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합 중의 Enter는 글자를 확정하는 키다. 보내면 마지막 글자가
                // 한 번 더 따라 나간다. (#26-11)
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder={S.messenger.inputPlaceholder}
            />
            <button type="button" className="btn msg-send" onClick={submit}>
              {S.messenger.send}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
