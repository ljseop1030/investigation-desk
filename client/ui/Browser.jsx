import { useState } from 'react';
import S from './strings.js';
import { fmt } from './format.js';
import { Emblem, Glyph } from './icons.jsx';
import { postUrl, resolve, toUrl } from './web.js';
import { useGame } from './GameProvider.jsx';

// 인터넷 창. 그 시절 브라우저의 껍데기(도구 모음·주소·연결)는 회색 베벨이고,
// 사이트는 흰 종이, 시작 페이지와 차단 화면은 회색 빈 판이다. 무엇이 열리고 막히는지는 web.js의 resolve가 정한다.
//
// 최소화하면 창 내용이 통째로 사라졌다 다시 그려진다. 보던 페이지가 처음으로
// 돌아가지 않게 방문 기록은 바깥의 store에 둔다. 창을 닫으면 store가 비워진다.
export function Browser({ app, store }) {
  const { content, view, webOpen } = useGame();
  const { web } = content;
  const B = S.browser;

  const [nav, setNavState] = useState(() => store.current ?? { urls: [web.home.url], at: 0, n: 0 });
  const setNav = (next) => {
    store.current = next;
    setNavState(next);
  };

  const url = nav.urls[nav.at];
  const posts = view.posts();
  const page = resolve(url, { web, posts, open: webOpen });

  // n은 화면을 새로 그리라는 표시다. 새로 고침도, 같은 주소로 다시 가는 것도
  // 주소는 그대로라 이것이 없으면 아무 일도 일어나지 않는다.
  const step = (d) => setNav({ ...nav, at: nav.at + d, n: nav.n + 1 });
  const go = (to) => {
    if (to === url) return step(0);
    const urls = [...nav.urls.slice(0, nav.at + 1), to];
    setNav({ urls, at: urls.length - 1, n: nav.n + 1 });
  };
  const seen = (to) => nav.urls.includes(to);

  const tools = [
    { label: B.back, glyph: Glyph.webBack, run: () => step(-1), off: nav.at === 0 },
    { label: B.forward, glyph: Glyph.webForward, run: () => step(1), off: nav.at === nav.urls.length - 1 },
    { label: B.refresh, glyph: Glyph.webRefresh, run: () => step(0) },
    { label: B.home, glyph: Glyph.webHome, run: () => go(web.home.url) },
  ];

  const pageKey = `${url}#${nav.n}`;

  return (
    <div className="web">
      <div className="web-tools">
        {tools.map((t) => (
          <button key={t.label} type="button" className="web-tool" onClick={t.run} disabled={t.off}>
            {t.glyph}
            {t.label}
          </button>
        ))}
      </div>

      <form
        className="web-address"
        onSubmit={(e) => {
          e.preventDefault();
          const text = new FormData(e.currentTarget).get('url');
          if (text.trim()) go(toUrl(text));
        }}
      >
        <label className="web-address-label" htmlFor="web-url">{B.address}</label>
        <input
          key={pageKey}
          id="web-url"
          name="url"
          className="field"
          defaultValue={url}
          autoComplete="off"
          spellCheck={false}
          onFocus={(e) => e.target.select()}
        />
        <button type="submit" className="btn web-go">{B.go}</button>
      </form>

      {/* 즐겨찾기 줄. 서무가 권한을 풀면서 등록해 준 것이라 그 전에는 줄이 없다. */}
      {webOpen && (
        <div className="web-links">
          <span className="web-links-label">{B.links}</span>
          {web.sites.map((s) => (
            <button key={s.id} type="button" className="web-tool" onClick={() => go(s.url)}>
              {s.layout === 'board' ? Glyph.siteBoard : Glyph.siteNews}
              {s.short}
            </button>
          ))}
        </div>
      )}

      <div key={pageKey} className={`web-page sunken${page.kind === 'home' || page.kind === 'blocked' ? ' is-gray' : ''}`}>
        {page.kind === 'home' && <Home home={web.home} />}
        {page.kind === 'list' && <Site site={page.site} go={go}><List site={page.site} posts={posts} go={go} seen={seen} /></Site>}
        {page.kind === 'post' && <Site site={page.site} go={go}><Post site={page.site} post={page.post} go={go} /></Site>}
        {page.kind === 'missing' && (
          <Site site={page.site} go={go}>
            <p className="web-missing">{web.missing}</p>
            <ToList site={page.site} go={go} />
          </Site>
        )}
        {page.kind === 'blocked' && <Blocked web={web} why={page.why} url={url} />}
      </div>

      <div className="web-status">
        <span className="sunken">{page.kind === 'blocked' ? B.statusBlocked : B.statusDone}</span>
        <span className="sunken web-zone">{app.title}</span>
      </div>
    </div>
  );
}

function Link({ to, go, seen, children }) {
  return (
    <button type="button" className={`link web-link${seen ? ' is-seen' : ''}`} onClick={() => go(to)}>
      {children}
    </button>
  );
}

function Home({ home }) {
  return (
    <div className="web-home">
      <Emblem size={150} />
      <div className="web-home-network">{home.network}</div>
      <div>{home.note}</div>
    </div>
  );
}

function Site({ site, go, children }) {
  return (
    <div className={`web-site is-${site.layout}`}>
      <div className="web-site-head">
        <button type="button" className="web-site-name" onClick={() => go(site.url)}>{site.name}</button>
        <span className="web-site-tag">{site.tagline}</span>
      </div>
      <div className="web-site-body">{children}</div>
      <div className="web-site-foot">{site.footer}</div>
    </div>
  );
}

function List({ site, posts, go, seen }) {
  const B = S.browser;
  const mine = posts.filter((p) => p.app === site.id).sort((a, b) => b.date.localeCompare(a.date));

  if (site.layout === 'board') {
    return (
      <>
        <div className="web-list-title">{site.listTitle}</div>
        <table className="web-board">
          <thead>
            <tr>
              <th className="is-no">{B.colNo}</th>
              <th>{B.colTitle}</th>
              <th className="is-who">{B.colAuthor}</th>
              <th className="is-date">{B.colDate}</th>
              <th className="is-views">{B.colViews}</th>
            </tr>
          </thead>
          <tbody>
            {mine.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td className="is-title">
                  <Link to={postUrl(site, p.id)} go={go} seen={seen(postUrl(site, p.id))}>{p.title}</Link>
                  {p.comments.length > 0 && <span className="web-count">[{p.comments.length}]</span>}
                </td>
                <td>{p.author}</td>
                <td>{dayOf(p.date)}</td>
                <td>{p.views}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );
  }

  return (
    <>
      <div className="web-list-title">{site.listTitle}</div>
      {mine.map((p) => (
        <div key={p.id} className="web-news">
          <div>
            <span className="web-section">[{p.section}]</span>{' '}
            <Link to={postUrl(site, p.id)} go={go} seen={seen(postUrl(site, p.id))}>{p.title}</Link>
          </div>
          <div className="web-lead">{p.body.split('\n')[0]}</div>
          <div className="web-sub">{p.author} | {stamp(p.date)} | {fmt(B.comments, { n: p.comments.length })}</div>
        </div>
      ))}
    </>
  );
}

function Post({ site, post, go }) {
  const B = S.browser;
  return (
    <>
      <div className="web-post-title">{post.title}</div>
      <div className="doc-meta">
        {post.author} | {stamp(post.date)}
        {post.views ? ` | ${fmt(B.views, { n: post.views })}` : ''}
      </div>
      <div className="doc-body">{post.body}</div>

      <div className="web-comments">
        <div className="web-comments-head">{fmt(B.comments, { n: post.comments.length })}</div>
        {post.comments.map((c, i) => (
          <div key={i} className="web-comment">
            <span className="web-comment-who">{c.author}</span>
            <span className="web-comment-body">{c.body}</span>
            <span className="web-sub">{fmt(B.likes, { n: c.likes })}</span>
          </div>
        ))}
      </div>
      <ToList site={site} go={go} />
    </>
  );
}

function ToList({ site, go }) {
  return (
    <div className="web-tolist">
      <button type="button" className="btn" onClick={() => go(site.url)}>{S.browser.toList}</button>
    </div>
  );
}

function Blocked({ web, why, url }) {
  const { content } = useGame();
  const { logged, [why]: T } = web.blocked;
  return (
    <div className="web-blocked">
      <div className="web-blocked-title">{T.title}</div>
      <div>{T.body}</div>
      <div className="web-blocked-url">{url}</div>
      <div className="web-blocked-note">
        {logged}
        <br />
        {content.terminal.accountContact}
      </div>
    </div>
  );
}

// '2024-03-15 14:20' → '2024. 3. 15. 14:20'. 화면의 다른 문서들과 같은 공문서 표기.
const stamp = (d) => {
  const [day, time] = d.split(' ');
  const [y, m, n] = day.split('-').map(Number);
  return `${y}. ${m}. ${n}. ${time ?? ''}`.trim();
};
const dayOf = (d) => d.slice(5, 10).replace('-', '/');
