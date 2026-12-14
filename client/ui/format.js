// 문구 안의 {name} 자리를 값으로 채운다.
//
// 문구를 화살표 함수로 두면 번역자가 손댈 수 없고 JSON으로도 못 나간다.
// 문자열은 문자열로 두고, 값 끼우기는 여기서만 한다. P9에서 파일을 통째로 넘긴다.
export const fmt = (template, params = {}) =>
  String(template).replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
// 오전/오후 h:mm. 작업표시줄 시계와 메신저 시각이 같은 모양이어야 한다.
// 문구(오전·오후)는 strings.js에서 받는다. 이 파일은 문구를 들고 있지 않는다.
export const clock12 = (ts, { am, pm }) => {
  const d = new Date(ts);
  const h = d.getHours();
  return `${h < 12 ? am : pm} ${((h + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// 사람을 부르는 이름. 이름과 계급, 없으면 id 그대로.
export const whoOf = (characters, cid) => {
  const c = characters.find((x) => x.id === cid);
  return c ? `${c.name} ${c.rank ?? ''}`.trim() : cid;
};
