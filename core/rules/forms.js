// 채점 규칙. 정답은 콘텐츠(form.fields[].private)가 갖는다.
// P5에서 이 파일은 서버에서 돈다. 클라이언트에는 private이 내려가지 않는다.

import { createTiming } from './timing.js';

const GRADING = [25, 45]; // 검토 소요 (초)

const norm = (s) => (s || '').replace(/[\s\-.,:;·()/|~]/g, '').toLowerCase();

// 조각이 전부 들어 있으면 맞은 것으로 본다. alts는 표기 변형이다.
const hits = (answer, val) =>
  [answer.keys, ...(answer.alts || [])].some((set) => set.every((k) => val.includes(norm(k))));

export function createFormRules(opts = {}) {
  const { pick, wait } = createTiming(opts);

  return {
    reviewAt(now) {
      return now + wait(pick(GRADING));
    },

    // private: { flag, answers: [{ tag, keys, alts }] }
    //
    // 어느 답이든 하나 맞으면 통과다. tag는 갈래가 있는 칸에만 붙고
    // (deep / surface), 심층 답을 적었으면 그 칸의 flag가 켜진다.
    // 답 순서에 기대지 않는다. 표면 답과 심층 답을 함께 적었어도 심층이다 —
    // 둘을 나란히 적은 사람은 찾아낸 것이다.
    grade(form, values = {}) {
      const bad = [];
      const flags = [];

      for (const f of form.fields) {
        // 정답이 없는 필드는 채점하지 않는다.
        // 공개본(private 제거됨)으로 채점을 시도한 경우가 여기 걸린다.
        const { answers, flag } = f.private ?? {};
        if (!answers?.length) continue;

        const val = norm(values[f.id]);
        const matched = val ? answers.filter((a) => hits(a, val)) : [];

        if (!matched.length) bad.push(f.id);
        else if (flag && matched.some((a) => a.tag === 'deep')) flags.push(flag);
      }

      return { pass: bad.length === 0, bad, flags };
    },
  };
}