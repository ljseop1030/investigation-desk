import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fit, nextSlot, maximized, TASKBAR_H } from '../client/ui/geometry.js';

const VIEW = { w: 1366, h: 768 };

test('안에 있는 창은 그대로 돌려준다', () => {
  const win = { x: 100, y: 100, w: 600, h: 400 };
  assert.equal(fit(win, VIEW), win);
});

test('오른쪽 아래로 끌어낸 창은 작업표시줄 위로 돌아온다', () => {
  const r = fit({ x: 1300, y: 760, w: 600, h: 400 }, VIEW);
  assert.equal(r.x, 1366 - 600);
  assert.equal(r.y, 768 - TASKBAR_H - 400);
});

test('음수 좌표는 0으로', () => {
  const r = fit({ x: -50, y: -10, w: 600, h: 400 }, VIEW);
  assert.deepEqual([r.x, r.y], [0, 0]);
});

test('화면보다 넓은 창은 화면 폭에 맞춘다', () => {
  const r = fit({ x: 150, y: 50, w: 1200, h: 900 }, { w: 1000, h: 700 });
  assert.equal(r.w, 1000);
  assert.equal(r.h, 700 - TASKBAR_H);
  assert.deepEqual([r.x, r.y], [0, 0]);
});

test('최소 크기보다 작게 줄지 않는다. 단 화면이 더 작으면 화면에 맞춘다', () => {
  assert.equal(fit({ x: 0, y: 0, w: 100, h: 100 }, VIEW).w, 360);
  assert.equal(fit({ x: 0, y: 0, w: 100, h: 100 }, { w: 300, h: 200 }).w, 300);
});

test('새 창 자리는 비어 있는 칸', () => {
  const a = nextSlot([]);
  const b = nextSlot([{ ...a }]);
  assert.notDeepEqual(a, b);
  // 첫 칸 창을 닫으면 그 칸이 다시 비어서 돌아온다. 남은 창과 겹치지 않는다.
  assert.deepEqual(nextSlot([{ ...b }]), a);
});

test('최대화는 작업표시줄을 뺀 전체', () => {
  assert.deepEqual(maximized(VIEW), { x: 0, y: 0, w: 1366, h: 768 - TASKBAR_H });
});
