// 미확인 개수. 저장하지 않고 seenAt에서 센다.
//
// 세는 곳이 둘이고, 하나로 합칠 수가 없다. core/view.js는 UI가 켜질 때
// 기준선을 주려고 세고, Messenger는 매 렌더마다 뱃지를 그리려고 센다.
// UI가 view.unread()를 부르면 안 되는 이유는 게으름이 아니라 경계다 —
// 뱃지는 GameProvider의 React 상태에서 세야 메시지가 도착할 때 재렌더되는데,
// view는 core 상태를 직접 읽어 리액티브하지 않다. 그래서 자리는 둘로 두고
// 식만 여기서 공유한다. 한쪽만 고쳐 어긋나던 것이 이걸로 막힌다.
//
// 내가 보낸 말은 세지 않는다. 같은 시각은 본 것으로 친다 — markSeen이
// 도착과 같은 tick에 불리므로, 미만으로 두면 방금 본 말이 미확인으로 남는다.
export function countUnread(log = [], since = 0) {
  return log.filter((m) => !m.me && m.at > since).length;
}
