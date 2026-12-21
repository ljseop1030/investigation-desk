import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postUrl, resolve, toUrl } from '../client/ui/web.js';

const web = {
  home: { url: 'http://home.example/' },
  sites: [
    { id: 'news', url: 'http://news.example/' },
    { id: 'board', url: 'http://board.example/' },
  ],
};
const posts = [{ id: '101', app: 'news' }, { id: '7', app: 'board' }];
const at = (url, open = true) => resolve(url, { web, posts, open });

test('권한이 없으면 어디를 가도 막힌다', () => {
  for (const u of [web.home.url, web.sites[0].url, 'http://naver.com']) {
    assert.deepEqual(at(u, false), { kind: 'blocked', why: 'locked' });
  }
});

test('시작 페이지와 허용된 사이트만 열린다', () => {
  assert.equal(at('http://home.example/').kind, 'home');
  assert.equal(at('http://news.example/').site.id, 'news');
  assert.deepEqual(at('http://naver.com'), { kind: 'blocked', why: 'denied' });
});

test('주소를 대충 쳐도 알아듣는다', () => {
  for (const u of ['news.example', 'WWW.news.example/', 'https://news.example']) {
    assert.equal(at(toUrl(u)).kind, 'list', u);
  }
});

test('허용된 주소와 앞부분만 같은 주소는 막힌다', () => {
  assert.equal(at('http://news.example.evil.com/').kind, 'blocked');
  assert.equal(at('http://home.example.com/').kind, 'blocked');
});

test('글은 그 사이트의 것만 열리고, 목록에 없는 글은 없는 게시물이다', () => {
  assert.equal(at(postUrl(web.sites[0], '101')).post.id, '101');
  assert.equal(at(postUrl(web.sites[0], '7')).kind, 'missing', '게시판 글을 뉴스 주소로');
  assert.equal(at(postUrl(web.sites[0], '999')).kind, 'missing', '아직 안 보이는 글도 여기로 온다');
  assert.equal(at('http://news.example/admin').kind, 'missing');
});
