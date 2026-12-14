import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createChatRules } from '../core/rules/chat.js';

const kang = { read: [480, 1200], reply: [120, 300], burst: true, burstWait: 180, tailGap: 0 };
const fixed = (v) => () => v;

test('답장은 언제나 읽음 뒤', () => {
  for (const r of [0, 0.3, 0.999]) {
    const c = createChatRules({ random: fixed(r) });
    const { readAt, replyAt } = c.schedule(kang, 0);
    assert.ok(replyAt > readAt, `r=${r}`);
  }
});

test('tempo가 지연을 줄인다', () => {
  const a = createChatRules({ tempo: 1, random: fixed(0) }).schedule(kang, 0);
  const b = createChatRules({ tempo: 10, random: fixed(0) }).schedule(kang, 0);
  assert.equal(a.readAt, 480000);
  assert.equal(b.readAt, 48000);
});

test('burst는 burstWait만큼만 기다린다', () => {
  const c = createChatRules({ random: fixed(0) });
  const { readAt, replyAt } = c.schedule(kang, 0);
  assert.equal(replyAt - readAt, 180000);
});

test('tailGap이 있으면 두 번째 말풍선만 벌어진다', () => {
  const kim = { ...kang, tailGap: 150 };
  const c = createChatRules({ random: fixed(0) });
  const b = c.bubbleTimes(kim, ['a', 'b', 'c'], 0);
  assert.equal(b[1].at - b[0].at, 150000);
  assert.equal(b[1].lead, 6000);
});

/* ---------- 입력 중 (style.typing) ---------- */

const yoo = { read: [5, 5], typing: [30, 30], reply: [2, 2], burst: false, burstWait: 0, tailGap: 0 };

test('첫 말풍선은 startedAt에서 typing만큼 뒤에 온다', () => {
  const c = createChatRules({ random: fixed(0) });
  const b = c.bubbleTimes(yoo, ['네.'], 1000, 1000);
  assert.equal(b[0].at, 31000);
  assert.equal(b[0].lead, 30000, '그 구간 내내 입력 중');
});

test('모델이 typing보다 오래 끌면 앞당기지 않는다', () => {
  const c = createChatRules({ random: fixed(0) });
  // startedAt 0에 불렀는데 응답이 40초 걸렸다.
  const b = c.bubbleTimes(yoo, ['네.'], 40000, 0);
  assert.equal(b[0].at, 40300, '지나간 typing을 다시 기다리지 않는다');
  assert.equal(b[0].lead, 40300, '기다린 시간 전부가 입력 중이었다');
});

// 어긋나면 working이 꺼지는 순간 '입력 중'이 한 번 깜빡인다.
test('첫 말풍선의 lead 구간은 startedAt에서 시작한다', () => {
  const c = createChatRules({ random: fixed(0) });
  for (const [now, startedAt] of [[1000, 1000], [9000, 1000], [40000, 0]]) {
    const b = c.bubbleTimes(yoo, ['네.'], now, startedAt);
    assert.equal(b[0].at - b[0].lead, startedAt, `now=${now}`);
  }
});

test('typing은 배속에 눌린다', () => {
  const a = createChatRules({ tempo: 1, random: fixed(0) }).bubbleTimes(yoo, ['네.'], 0, 0);
  const b = createChatRules({ tempo: 10, random: fixed(0) }).bubbleTimes(yoo, ['네.'], 0, 0);
  assert.equal(a[0].at, 30000);
  assert.equal(b[0].at, 3000);
});

test('typing이 없으면 첫 말풍선은 종전대로 바로 온다', () => {
  const c = createChatRules({ random: fixed(0) });
  const b = c.bubbleTimes({ tailGap: 0 }, ['a'], 1000, 1000);
  assert.equal(b[0].at, 1300, 'SEND_LAG만');
});

/* ---------- 숫자 하나 / 범위 ---------- */

// 같은 간격이 매번 똑같이 반복되면 사람이 아니라 메트로놈으로 읽힌다.
test('tailGap·burstWait을 범위로도 적을 수 있다', () => {
  const c = createChatRules({ random: fixed(0.5) });

  const { readAt, replyAt } = c.schedule({ ...kang, burstWait: [40, 80] }, 0);
  assert.equal(replyAt - readAt, 60000, 'burstWait 중앙값');

  const b = c.bubbleTimes({ tailGap: [18, 28] }, ['Okk', '이겁니다'], 0, 0);
  assert.equal(b[1].at - b[0].at, 23000, 'tailGap 중앙값');
  assert.equal(b[1].lead, 6000, '범위여도 입력 중은 붙는다');
});

test('숫자 하나로 적힌 값도 그대로 받는다', () => {
  const c = createChatRules({ random: fixed(0.5) });
  const { readAt, replyAt } = c.schedule(kang, 0);
  assert.equal(replyAt - readAt, 180000, 'burstWait 180');
});

test('tailGap이 0이면 말풍선 간격만 벌어진다', () => {
  const c = createChatRules({ random: fixed(0) });
  for (const tailGap of [0, [0, 0]]) {
    const b = c.bubbleTimes({ tailGap }, ['a', 'b'], 0, 0);
    assert.equal(b[1].at - b[0].at, 700, `tailGap=${JSON.stringify(tailGap)}`);
    assert.equal(b[1].lead, 0, '입력 중도 안 붙는다');
  }
});

/* ---------- 이어지는 답장 ---------- */

const kim = { read: [20, 60], reply: [20, 50], burst: false, burstWait: 0, tailGap: 150 };

test('burst 아니면 두 번째 답장이 첫 답장 뒤에 붙는다', () => {
  const c = createChatRules({ random: fixed(0) });
  const a = c.schedule(kim, 0);
  const b = c.schedule(kim, 5000, a.replyAt);
  assert.equal(b.replyAt, a.replyAt + 12000);   // CHAIN 하한
  assert.ok(b.replyAt > a.replyAt);
});

test('burst면 잡혀 있던 시각에 모아서 답한다', () => {
  const c = createChatRules({ random: fixed(0) });
  const a = c.schedule(kang, 0);
  const b = c.schedule(kang, 5000, a.replyAt);
  assert.equal(b.replyAt, a.replyAt);   // 밀리지 않는다
});

// 답장이 안 밀린다고 '1'까지 멈춰 있으면 상대가 내 말을 못 본 것처럼 보인다.
test('답장이 잡혀 있어도 읽음은 새로 잡힌다', () => {
  const c = createChatRules({ random: fixed(0) });

  const a = c.schedule(kim, 0);
  const b = c.schedule(kim, 5000, a.replyAt);
  assert.ok(b.readAt > 5000, '보낸 시각보다 뒤');
  assert.ok(b.readAt <= b.replyAt, '답장보다 앞');

  const x = c.schedule(kang, 0);
  const y = c.schedule(kang, 5000, x.replyAt);
  assert.ok(y.readAt > 5000);
  assert.ok(y.readAt <= y.replyAt);
});

// 강윤하는 읽기까지 8~20분이다. 답장이 코앞이면 읽음이 답장 뒤로 간다.
test('읽음이 답장보다 늦으면 답장 시각으로 당긴다', () => {
  const c = createChatRules({ random: fixed(0) });
  const b = c.schedule(kang, 0, 1000);
  assert.equal(b.replyAt, 1000);
  assert.equal(b.readAt, 1000);
});