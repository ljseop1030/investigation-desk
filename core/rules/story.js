// 캐릭터 사이의 분기. 대사와 조건은 content/story.js가 갖는다.
// 여기서는 "지금 이 조건이 성립하는가"만 판정한다.
//
// 배속은 기다림에만 건다. 유휴 시간과 추궁까지의 지연은 줄이고,
// 말풍선 사이 간격(lineGapSec)은 그대로 둔다. chat.js와 같은 경계다.

import { createTiming } from './timing.js';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 이름은 낱말로 떨어져 있을 때만 잡는다. 'K'가 'OK'에 걸리면 안 된다.
// 뒤 경계에 한글을 넣으면 조사가 붙은 'K가'를 놓친다.
const namePattern = (name) =>
  `(^|[^A-Za-z0-9])${escape(name)}([^A-Za-z0-9]|$)`;

export function createStoryRules(story, characters, opts = {}) {
  const { pick, wait, beat } = createTiming(opts);

  const burnId = story.leak.burns;
  const burnName = characters.find((c) => c.id === burnId)?.name ?? burnId;
  const leakRe = new RegExp(
    [namePattern(burnName), ...story.leak.triggers.map(escape)].join('|'),
    'i'
  );
  // 항목마다 어느 자료를 받았어야 하는지가 콘텐츠에 적혀 있어야 한다. 옛
  // 전역 불리언 경로를 걷어냈으므로, record가 없는 항목은 판정할 근거가 없다.
  // 조용히 넘기면 delivered.includes(undefined)가 false가 되어 그 칸은 무엇을
  // 적어도 발설로 읽힌다. 억울한 소각이 콘텐츠 한 줄 때문에 생기는 것이라
  // 여기서 멈춘다.
  const unwired = story.leak.traceable.filter((t) => !t.record).map((t) => `${t.form}.${t.field}`);
  if (unwired.length) throw new Error(`traceable에 record 없음: ${unwired.join(', ')}`);

  return {
    // 아무것도 안 하고 있으면 외부인이 먼저 말을 건다.
    outsiderDue(lastActAt, now) {
      return now - lastActAt > wait(story.outsiderAppears.afterIdleSec);
    },

    // (1) 메신저에서 발설. 소각 대상 본인과의 대화는 판정하지 않는다.
    leaksInMessage(cid, text) {
      if (cid === burnId) return false;
      return leakRe.test(text);
    },

    // (2) 양식에서 들킴. 정식 경로로만 얻는 항목을 받지 않고 채웠는가.
    //
    // 항목마다 따로 본다. 전에는 '뭐라도 하나 받았으면 통과'였다. 강윤하에게
    // CCTV 판독만 받고 신고자 칸을 채워도 안 걸렸다는 뜻이다. 어느 자료를
    // 받았는지가 delivered에 남으므로 이제 칸과 자료를 짝지어 본다.
    //
    // bad는 채점에서 틀린 칸이다. 틀린 답은 발설이 아니다 — 받지 않았으니
    // 못 쓴 것이고, 그게 바로 안 받았다는 증거다. 아무 글자나 적어 반려당해도
    // 소각되던 것이 이 줄로 막힌다. 그래서 이 판정은 채점 뒤에 서야 한다.
    //
    // 빈칸 검사는 남는다. 정답 키가 없는 필드는 forms.grade가 채점하지 않고
    // 넘기므로(bad에 안 들어온다) 빈칸이 '맞은 칸'으로 읽힌다.
    leaksInReport(formId, values = {}, delivered = [], bad = []) {
      return story.leak.traceable.some((t) => {
        if (t.form !== formId) return false;
        if ((values[t.field] ?? '').trim() === '') return false;
        if (bad.includes(t.field)) return false;
        return !delivered.includes(t.record);
      });
    },

    // 대사와 도착 간격은 콘텐츠에서 그대로 가져온다.
    outsiderLines(now) {
      return schedule(story.outsiderAppears.lines, now, story.outsiderAppears.lineGapSec, pick, beat);
    },

    // 인터넷 권한. 접수된 양식 수로 연다. 어느 사건부터 했는지는 보지 않는다.
    webDue(accepted) {
      return !!story.webOpens && accepted >= story.webOpens.afterAccepted;
    },

    webNotice(now) {
      const { by, lines, delaySec } = story.webOpens;
      return { by, lines, at: now + wait(pick(delaySec)) };
    },

    confrontLines(how, now) {
      const c = story.leak.confront;
      const lines = how === 'report' ? c.byReport : c.byMessage;
      const at = now + wait(pick(c.delaySec));
      return { by: c.by, lines: schedule(lines, at, c.lineGapSec, pick, beat) };
    },
  };
}

function schedule(lines, start, gapSec, pick, beat) {
  let at = start;
  return lines.map((text, i) => {
    if (i) at += beat(pick(gapSec));
    return { text, at, last: i === lines.length - 1 };
  });
}