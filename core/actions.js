import { DELIVERY, TRAIT } from '../shared/enums.js';

export function createActions({ content, state, scheduler, events, rules, clock, ai, chatApp }) {
  const { chat, records, forms, story, notices } = rules;
  const charById = new Map(content.characters.map((c) => [c.id, c]));
  const formById = new Map(content.forms.map((f) => [f.id, f]));
  const p = () => state.progress();
  const burnId = content.story.leak.burns;

  const has = (c, trait) => (c.traits || []).includes(trait);

  // 알림도 외부인도 대화창 안에서 벌어지는 일이다. 계정이 열리기 전에는
  // 아무도 말을 걸지 않는다. 로그인이 이 게임의 시작 신호다.
  const chatOpen = () => !!p().authed[chatApp];

  // 첫 인사를 맡은 사람. 원 화의 script처럼, 필드가 있으면 그 역할이다.
  const greeter = content.characters.find((c) => c.onboarding?.length);
  const log = (cid) => (p().chats[cid] ||= []);

  const arrive = (cid, text, at, extra = {}) =>
    scheduler.add('push', at, { cid, text, ...extra });

  /* ---------- 플레이어 행동 ---------- */

  function send(cid, text) {
    const c = charById.get(cid);
    if (!c || has(c, TRAIT.BROADCAST)) return;
    if (p().story.outsider === 'burned' && cid === burnId) return;

    const now = clock.now();
    state.touch(now);
    log(cid).push({ me: true, text, at: now, read: false });
    (p().pending[cid] ||= []).push(text);
    events.emit('message', { cid, me: true, text, at: now });

    if (cid === burnId) p().kContacted = true;
    if (story.leaksInMessage(cid, text)) expose();

    // 이미 답장이 잡혀 있으면 처음부터 다시 재지 않는다.
    const queued = scheduler.pending().find((e) => e.kind === 'reply' && e.cid === cid);
    const { readAt, replyAt } = chat.schedule(c.style, now, queued?.at ?? null);

    // 읽음 예약은 대화당 하나. 이미 더 이른 게 잡혀 있으면 그걸 둔다.
    // 답장이 뒤로 밀리지 않듯 읽음도 뒤로 밀지 않는다.
    const queuedRead = scheduler.pending().find((e) => e.kind === 'read' && e.cid === cid);
    if (queuedRead) scheduler.cancel((e) => e === queuedRead);
    scheduler.add('read', Math.min(readAt, queuedRead?.at ?? Infinity), { cid });

    if (queued) scheduler.cancel((e) => e === queued);
    scheduler.add('reply', replyAt, { cid });
  }

  // 비밀번호가 포스트잇에 적혀 있다. 막는 게 아니라 대조를 한 군데 모으는 것.
  function authenticate(appId, id, pw) {
    const app = (content.apps ?? []).find((a) => a.id === appId);
    if (!app || app.private?.user !== id || app.private?.pw !== pw) return false;
    state.touch(clock.now());
    p().authed[appId] = true;
    events.emit('app:authed', { appId });
    if (appId === chatApp) greet(clock.now());
    return true;
  }

  // 사수의 첫 인사. 한 번만. 말풍선 간격은 평소 답장과 같은 계산을 쓴다.
  // 첫 인사라고 다른 리듬으로 올 이유가 없다.
  function greet(now) {
    if (!greeter || p().story.greeted) return;
    p().story.greeted = true;
    const lines = greeter.onboarding;
    chat.bubbleTimes(greeter.style, lines, now).forEach((b, i) =>
      arrive(greeter.id, b.text, b.at, { lead: b.lead, last: i === lines.length - 1 })
    );
  }

  // 사람이 화면 앞에 있다는 신호. 클릭이든 타자든 탭 복귀든,
  // 무엇이었는지는 UI만 안다. core는 '있었다'는 사실만 받는다.
  function markActive() {
    state.touch(clock.now());
  }

  // touch()를 부르지 않는다. UI가 자동으로 부르는 함수라
  // 유휴 시계가 되감기면 외부인이 영영 안 나타난다.
  function markSeen(cid) {
    const at = clock.now();
    p().seenAt[cid] = at;
    events.emit('chat:seen', { cid, at });
  }

  function requestRecord(recordId, reason) {
    if (!records.canRequest(recordId, reason)) return false;
    const now = clock.now();
    state.touch(now);
    p().requested.push(recordId);
    scheduler.add('unlock', records.approvalAt(now), { recordId });
    events.emit('record:requested', { recordId });
    return true;
  }

  // 작성 중인 값. 제출 전에도 살아남아야 한다.
  // 이벤트를 쏘지 않는다. 화면은 이미 그 값을 들고 있고,
  // 타자 한 번에 렌더를 한 바퀴 돌릴 이유가 없다.
  function saveDraft(formId, values) {
    const entry = (p().forms[formId] ||= { values: null, status: 'draft', marks: null, draft: {} });
    entry.draft = values;
    state.touch(clock.now());
  }

  function submitForm(formId, values) {
    const now = clock.now();
    state.touch(now);
    // draft를 남긴다. 반려된 뒤 고쳐 쓸 값이 사라지면 안 된다.
    p().forms[formId] = { ...p().forms[formId], values, draft: values, status: 'review', marks: null };

    scheduler.add('grade', forms.reviewAt(now), { formId });
    events.emit('form:submitted', { formId });
  }

  /* ---------- 이야기 분기 ---------- */

  // 메신저에서 발설. 기록을 burn 안에 두지 않는 이유는 burn이 외부인이 살아
  // 있을 때만 돌기 때문이다. 이미 소각된 뒤에 털어놓은 것도 발설이다.
  // 나타나기 전의 말은 세지 않는다. 드러낼 사람이 아직 없다.
  function expose() {
    if (p().story.outsider !== 'hidden') p().kExposed = true;
    burn('message');
  }

  function burn(how) {
    if (p().story.outsider !== 'live') return;
    p().story.outsider = 'burned';
    scheduler.cancel((e) => e.cid === burnId);
    events.emit('character:burned', { cid: burnId });

    const { by, lines } = story.confrontLines(how, clock.now());
    // 추궁이 시작되면 그 대화에 걸려 있던 평범한 답장은 취소한다.
    scheduler.cancel((e) => e.kind === 'reply' && e.cid === by);
    p().pending[by] = [];
    lines.forEach((l) => arrive(by, l.text, l.at, { last: l.last }));
  }

  // 서무가 인터넷 권한을 풀어 주며 먼저 연락한다. 한 번만.
  // 그 사람의 답장이 오가는 중이면 기다린다. 말풍선이 섞인다.
  function openWeb(now) {
    if (p().webNoticed) return;
    const accepted = Object.values(p().forms).filter((f) => f.marks?.pass).length;
    if (!story.webDue(accepted)) return;

    const { by, lines, at } = story.webNotice(now);
    const busy = p().working[by] ||
      scheduler.has((e) => e.cid === by && (e.kind === 'reply' || e.kind === 'push'));
    if (busy) return;

    p().webNoticed = true;
    chat.bubbleTimes(charById.get(by).style, lines, at).forEach((b, i) => {
      const last = i === lines.length - 1;
      arrive(by, b.text, b.at, { lead: b.lead, last, opensWeb: last });
    });
  }

  function summonOutsider() {
    if (p().story.outsider !== 'hidden') return;
    const { who } = content.story.outsiderAppears;
    p().story.outsider = 'live';
    events.emit('character:appeared', { cid: who });
    story.outsiderLines(clock.now()).forEach((l) =>
      arrive(who, l.text, l.at, { last: l.last })
    );
  }

  /* ---------- 만기 처리 ---------- */

  const handlers = {
    read(e) {
      log(e.cid).forEach((m) => { if (m.me) m.read = true; });
      events.emit('read', { cid: e.cid });
    },

    push(e) {
      log(e.cid).push({ me: false, text: e.text, at: e.at });
      events.emit('message', { cid: e.cid, me: false, text: e.text, at: e.at, last: e.last });

      // 말이 다 도착한 순간에 열린다. 먼저 열리면 연락이 뒷북이 된다.
      if (e.opensWeb) {
        p().webOpen = true;
        events.emit('web:opened', {});
      }
    },

    notice(e) {
      log(e.cid).push({ me: false, text: e.text, at: e.at });
      p().noticesSent.push(e.index);
      events.emit('message', { cid: e.cid, me: false, text: e.text, at: e.at, last: true });
    },

    unlock(e) {
      p().unlocked.push(e.recordId);
      events.emit('record:unlocked', { recordId: e.recordId });
    },

    // 채점과 발설 판정이 같은 자리에 있다. 
    // 반려된 뒤 고쳐 내면 이 핸들러가 다시 돌아 그 회차에 판정된다.
    // 정확히 적은 순간에 걸린다는 뜻이고, 그게 원래 의도였다.
    // graded를 먼저 쏜다.
    grade(e) {
      const form = formById.get(e.formId);
      const entry = p().forms[e.formId];
      entry.marks = forms.grade(form, entry.values);
      entry.status = 'done';

      // 플래그는 접수된 보고서만 켠다. 반려본은 고쳐 낼 수 있어서 남는 기록이 아니다.
      // 알리기 전에 적는다. 이 이벤트로 다시 그리는 화면이 플래그를 읽는다.
      if (entry.marks.pass) p().flags = [...new Set([...p().flags, ...entry.marks.flags])];
      events.emit('form:graded', { formId: e.formId, ...entry.marks });

      const leaked = story.leaksInReport(
        e.formId, entry.values, p().delivered, entry.marks.bad
      );
      if (leaked) {
        // expose와 같은 이유로 burn 밖에서 적는다.
        if (p().kContacted) p().kTainted = true;
        burn('report');
      }
    },

    reply(e) { void replyTurn(e.cid); },
  };

  async function replyTurn(cid) {
    const c = charById.get(cid);
    const taken = p().pending[cid] ?? [];
    p().pending[cid] = [];
    if (!taken.length) return;

    // 대본이 있으면 AI를 부르지 않는다. 턴 순서대로 소비하고 null은 무응답.
    if (c.script) {
      const turn = p().turns[cid] ?? 0;
      p().turns[cid] = turn + 1;
      const line = c.script[turn];
      if (line) arrive(cid, line, clock.now() + 1000, { last: true });
      return;
    }

    // '입력 중'의 0점. style.typing은 여기서부터 첫 말풍선까지를 잰다.
    // 모델을 부르기 전이어야 한다 — 응답에 걸린 시간도 치고 있던 시간이다.
    const startedAt = clock.now();
    p().working[cid] = true;

    let out;
    try {
      out = await ai.reply(cid, log(cid), state.playerName());   // ← 3번째 인자 추가
    } catch { 
      const fb = c.fallback;
      out = { messages: [fb[Math.floor(Math.random() * fb.length)]] };
    }

    p().working[cid] = false;

    // 외부인 본인과의 대화는 발설이 아니다. leaksInMessage와 같은 규칙.
    if (out.leak && cid !== burnId) expose();
    if (out.ghost || !out.messages?.length) return;

    const texts = out.messages.slice(0, c.style.bubbles[1]);

    // [{ id, kind }]. 등록인지 구두인지는 규칙이 정해서 붙여 보낸다.
    const ok = records.validDeliveries(out.delivers, cid, p().delivered);

    chat.bubbleTimes(c.style, texts, clock.now(), startedAt).forEach((b, i) =>
      arrive(cid, b.text, b.at, {
        lead: b.lead,
        last: i === texts.length - 1,
        delivers: i === texts.length - 1 ? ok : undefined,
      })
    );
  }

  /* ---------- 입력 중 ---------- */

  // working(응답 대기)과 lead 구간 둘 다 켠다. 파생값이라 저장하지 않는다.
  //
  // 둘은 이어 달린다. working은 모델을 부르는 동안 켜고, 응답이 오면 꺼진다.
  // 그 시점에 첫 말풍선의 lead 구간이 이미 시작돼 있어서(chat.bubbleTimes가
  // startedAt 기준으로 잡는다) 끊기지 않고 넘어간다.
  let typingOn = new Set();

  function syncTyping(now) {
    const want = new Set();
    for (const [cid, on] of Object.entries(p().working)) if (on) want.add(cid);
    for (const e of scheduler.pending()) {
      if (e.kind === 'push' && e.lead && now >= e.at - e.lead) want.add(e.cid);
    }

    // 바뀐 것만. 매초 쏘면 UI가 매초 재렌더된다.
    for (const cid of typingOn) if (!want.has(cid)) events.emit('typing', { cid, on: false });
    for (const cid of want) if (!typingOn.has(cid)) events.emit('typing', { cid, on: true });
    typingOn = want;
  }

  /* ---------- 공지 ---------- */

  // 하나가 도착해야 다음이 잡힌다. 큐에 쌓이지 않게.
  function scheduleNotice(now) {
    if (!notices?.from) return;
    if (scheduler.has((e) => e.kind === 'notice')) return;
    const next = notices.pick(p().noticesSent);
    if (!next) return;
    scheduler.add('notice', notices.nextAt(now), {
      cid: notices.from,
      text: next.text,
      index: next.index,
    });
  }

  function tick() {
    for (const e of scheduler.tick()) {
      // 수령 기록은 둘 다 남긴다. 발설 판정이 "이 자료를 정식 경로로
      // 받았는가"를 여기서 읽는다. 다만 DB에 뜨는 것은 등록분뿐이라
      // 화면에 알릴 일도 그쪽뿐이다.
      if (e.delivers?.length) {
        for (const d of e.delivers) {
          p().delivered.push(d.id);
          if (d.kind === DELIVERY.REGISTER) {
            events.emit('record:registered', { recordId: d.id });
          }
        }
      }
      handlers[e.kind]?.(e);
    }
    const now = clock.now();
    if (chatOpen()) {
      if (story.outsiderDue(p().lastActAt, now)) summonOutsider();
      openWeb(now);
      scheduleNotice(now);
    }
    syncTyping(now);
  }

  return { send, authenticate, markActive, markSeen, requestRecord, saveDraft, submitForm, tick, summonOutsider };
}