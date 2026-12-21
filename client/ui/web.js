// 주소 하나가 무엇을 가리키는지. React를 모르는 순수 함수만 둔다. 테스트가 직접 읽는다.
//
// 실제 접속은 없다. 콘텐츠에 적힌 사이트가 아니면 전부 막힌 주소다.

const strip = (url) =>
  String(url ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

export const postUrl = (site, id) => `${site.url}view?no=${id}`;

// 주소창에 친 것을 주소 모양으로. 프로토콜을 빼먹어도 알아서 붙인다.
export const toUrl = (text) => {
  const t = text.trim();
  return /^[a-z]+:\/\//i.test(t) ? t : `http://${t}`;
};

// posts는 이미 걸러진 것(view.posts())을 받는다. 아직 보이면 안 되는 글의 주소를
// 직접 치면 없는 게시물이 된다.
export function resolve(url, { web, posts, open }) {
  if (!open) return { kind: 'blocked', why: 'locked' };

  const at = strip(url);
  if (at === strip(web.home.url)) return { kind: 'home' };

  for (const site of web.sites) {
    const base = strip(site.url);
    if (at === base) return { kind: 'list', site };
    if (at.startsWith(`${base}/`)) {
      const no = /^view\?no=([\w-]+)$/.exec(at.slice(base.length + 1))?.[1];
      const post = posts.find((p) => p.app === site.id && p.id === no);
      return post ? { kind: 'post', site, post } : { kind: 'missing', site };
    }
  }
  return { kind: 'blocked', why: 'denied' };
}
