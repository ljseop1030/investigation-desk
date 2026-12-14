// 창 좌표 계산. React도 DOM도 모르는 순수 함수만 둔다. 테스트가 이 파일을 직접 읽는다.
//
// 규칙은 하나다. 창은 언제나 바탕화면(작업표시줄 위) 안에 통째로 들어 있다.
// 일부만 걸치는 것을 허용하면 '어디까지 걸쳐도 되는가'를 따로 정해야 하고,
// 화면 밖으로 나간 창은 작업표시줄을 눌러도 돌아오지 않는다(#26-1).

export const TASKBAR_H = 30;
export const MIN_W = 360;
export const MIN_H = 240;

// 새 창을 계단식으로 놓는 간격. 자리는 '열린 창 개수'가 아니라 '비어 있는 칸'으로 고른다.
// 개수로 고르면 하나를 닫고 새로 열 때 남은 창과 같은 칸에 겹친다(#26-4).
// 첫 칸 x는 바탕화면 아이콘 두 줄(오른쪽 끝 192px) 바로 옆. 업무 앱 아이콘을 덮지 않는다.
const CASCADE = { x: 220, y: 50, dx: 28, dy: 28, slots: 12 };

// 창을 바탕화면 안으로 넣는다. 크기가 먼저, 위치는 그다음.
export function fit(win, view) {
  const areaW = Math.max(0, view.w);
  const areaH = Math.max(0, view.h - TASKBAR_H);
  const w = Math.min(Math.max(win.w, Math.min(MIN_W, areaW)), areaW);
  const h = Math.min(Math.max(win.h, Math.min(MIN_H, areaH)), areaH);
  const x = clamp(win.x, 0, areaW - w);
  const y = clamp(win.y, 0, areaH - h);
  if (x === win.x && y === win.y && w === win.w && h === win.h) return win;
  return { ...win, x, y, w, h };
}

// 비어 있는 첫 계단 칸. 다 차 있으면 처음 칸으로 돌아간다.
export function nextSlot(wins) {
  const taken = new Set(wins.map((w) => `${w.x},${w.y}`));
  for (let k = 0; k < CASCADE.slots; k += 1) {
    const x = CASCADE.x + k * CASCADE.dx;
    const y = CASCADE.y + k * CASCADE.dy;
    if (!taken.has(`${x},${y}`)) return { x, y };
  }
  return { x: CASCADE.x, y: CASCADE.y };
}

// 바탕화면 한가운데. 대화상자형 창(공지)이 쓴다.
export function centered(win, view) {
  const areaH = Math.max(0, view.h - TASKBAR_H);
  return { x: Math.max(0, Math.round((view.w - win.w) / 2)), y: Math.max(0, Math.round((areaH - win.h) / 2)) };
}

// 최대화된 창이 차지하는 자리.
export const maximized = (view) => ({ x: 0, y: 0, w: view.w, h: Math.max(0, view.h - TASKBAR_H) });

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
