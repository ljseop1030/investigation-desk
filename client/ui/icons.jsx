// 아이콘과 작은 글리프. 앱 정의는 content/screen/apps.js에 있고 거긴 JSX를 담을 수 없어서
// 그림만 여기 두고 id로 꺼낸다. (앱 id가 코드에 박힌 문제는 P7에서 함께 판단한다.)
//
// 32x32 격자. 외곽선은 .5 좌표에 1px stroke로 긋는다. crispEdges에서 정수 좌표에
// 선을 그으면 두 픽셀에 걸쳐 번진다. 곡선이 있는 그림(배지·원통)만 안티에일리어싱을 켠다.

const ART = {
  pc: (
    <g shapeRendering="crispEdges">
      <rect x="4.5" y="4.5" width="23" height="17" fill="#c9c6bd" stroke="#1f1f1f" />
      <rect x="7.5" y="7.5" width="17" height="11" fill="#2f5f8f" stroke="#1f1f1f" />
      <rect x="12.5" y="21.5" width="7" height="3" fill="#9c998f" stroke="#1f1f1f" />
      <rect x="6.5" y="24.5" width="19" height="4" fill="#c9c6bd" stroke="#1f1f1f" />
    </g>
  ),
  trash: (
    <g shapeRendering="crispEdges">
      <rect x="7.5" y="9.5" width="17" height="19" fill="#c9c6bd" stroke="#1f1f1f" />
      <rect x="5.5" y="6.5" width="21" height="3" fill="#9c998f" stroke="#1f1f1f" />
      <rect x="13.5" y="4.5" width="5" height="2" fill="#9c998f" stroke="#1f1f1f" />
      <path d="M11.5 12 V26 M16 12 V26 M20.5 12 V26" stroke="#6e6b62" />
    </g>
  ),
  // 경위선만 있는 지구본. 그 시절 인터넷 아이콘은 다 이랬다.
  web: (
    <g>
      <circle cx="16" cy="16" r="12.5" fill="#2f7fb8" stroke="#1f1f1f" />
      <path
        d="M16 3.5 V28.5 M3.5 16 H28.5 M5.8 9 H26.2 M5.8 23 H26.2"
        stroke="#d9ecf7"
        fill="none"
      />
      <ellipse cx="16" cy="16" rx="6.5" ry="12.5" fill="none" stroke="#d9ecf7" />
      <circle cx="16" cy="16" r="12.5" fill="none" stroke="#1f1f1f" />
    </g>
  ),
  notepad: (
    <g shapeRendering="crispEdges">
      <rect x="7.5" y="5.5" width="18" height="23" fill="#f2efe2" stroke="#1f1f1f" />
      <rect x="7.5" y="5.5" width="18" height="4" fill="#8fa6be" stroke="#1f1f1f" />
      <path d="M10 13.5 H23 M10 16.5 H23 M10 19.5 H23 M10 22.5 H19" stroke="#8a877c" />
    </g>
  ),
  hwp: (
    <g shapeRendering="crispEdges">
      <path d="M7.5 3.5 H20.5 L25.5 8.5 V28.5 H7.5 Z" fill="#ffffff" stroke="#1f1f1f" />
      <path d="M20.5 3.5 V8.5 H25.5" fill="#c9c6bd" stroke="#1f1f1f" />
      <path d="M10 12.5 H22 M10 15.5 H22" stroke="#8a877c" />
      <rect x="7.5" y="19.5" width="18" height="9" fill="#3f9fdc" stroke="#1f1f1f" />
      <text
        x="16.5"
        y="26.5"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        fontFamily="sans-serif"
        fill="#ffffff"
      >
        hwp
      </text>
    </g>
  ),
  polnet: (
    <g>
      <path
        d="M16 3.5 L27.5 7.5 V16 C27.5 22.5 22.5 26.8 16 28.5 C9.5 26.8 4.5 22.5 4.5 16 V7.5 Z"
        fill="#2f62b8"
        stroke="#111111"
      />
      <path
        d="M16 5.6 L25.6 8.9 V16 C25.6 21.4 21.4 25 16 26.5 C10.6 25 6.4 21.4 6.4 16 V8.9 Z"
        fill="none"
        stroke="#a9c2ea"
      />
      <path
        d="M16 9 L17.9 13.4 L22.6 13.7 L19 16.7 L20.2 21.3 L16 18.7 L11.8 21.3 L13 16.7 L9.4 13.7 L14.1 13.4 Z"
        fill="#f2c230"
        stroke="#1f1f1f"
        strokeWidth="0.6"
      />
    </g>
  ),
  db: (
    <g>
      <path
        d="M6.5 8 V24 C6.5 26.5 10.8 28.5 16 28.5 C21.2 28.5 25.5 26.5 25.5 24 V8"
        fill="#c99a3e"
        stroke="#1f1f1f"
      />
      <ellipse cx="16" cy="8" rx="9.5" ry="4" fill="#e6c477" stroke="#1f1f1f" />
      <path
        d="M6.5 14 C6.5 16.5 10.8 18.5 16 18.5 C21.2 18.5 25.5 16.5 25.5 14 M6.5 19.5 C6.5 22 10.8 24 16 24 C21.2 24 25.5 22 25.5 19.5"
        fill="none"
        stroke="#1f1f1f"
      />
      <rect x="19" y="20" width="4" height="2" fill="#4f7a4c" />
    </g>
  ),
  form: (
    <g shapeRendering="crispEdges">
      <rect x="5.5" y="4.5" width="21" height="24" fill="#f2efe2" stroke="#1f1f1f" />
      <rect x="5.5" y="4.5" width="21" height="5" fill="#5f7f5a" stroke="#1f1f1f" />
      <path d="M5.5 14.5 H26.5 M5.5 19.5 H26.5 M5.5 24.5 H26.5 M12.5 9.5 V28.5 M19.5 9.5 V28.5" stroke="#8a877c" />
    </g>
  ),
  msg: (
    <g shapeRendering="crispEdges">
      <path d="M3.5 5.5 H20.5 V16.5 H10.5 L6.5 20.5 V16.5 H3.5 Z" fill="#d8d5cc" stroke="#1f1f1f" />
      <path d="M11.5 12.5 H28.5 V23.5 H25.5 V27.5 L21.5 23.5 H11.5 Z" fill="#36b2a0" stroke="#1f1f1f" />
      <path d="M7 9.5 H17 M15 16.5 H25 M15 19.5 H22" stroke="#1f1f1f" />
    </g>
  ),
};

// 16px 이하에서는 세부를 덜고 선을 굵게 그린다. 32px 그림을 줄이면 선이 사라진다.
const SMALL = {
  web: (
    <g>
      <circle cx="16" cy="16" r="12.5" fill="#2f7fb8" stroke="#1f1f1f" strokeWidth="2" />
      <path d="M16 4 V28 M4 16 H28" stroke="#d9ecf7" strokeWidth="2" />
      <ellipse cx="16" cy="16" rx="6" ry="12" fill="none" stroke="#d9ecf7" strokeWidth="2" />
    </g>
  ),
  polnet: (
    <g>
      <path
        d="M16 3.5 L27.5 7.5 V16 C27.5 22.5 22.5 26.8 16 28.5 C9.5 26.8 4.5 22.5 4.5 16 V7.5 Z"
        fill="#2f62b8"
        stroke="#1f1f1f"
        strokeWidth="2"
      />
      <path
        d="M16 9 L17.9 13.4 L22.6 13.7 L19 16.7 L20.2 21.3 L16 18.7 L11.8 21.3 L13 16.7 L9.4 13.7 L14.1 13.4 Z"
        fill="#f2c230"
      />
    </g>
  ),
  db: (
    <g>
      <path
        d="M6.5 8 V24 C6.5 26.5 10.8 28.5 16 28.5 C21.2 28.5 25.5 26.5 25.5 24 V8"
        fill="#c99a3e"
        stroke="#1f1f1f"
        strokeWidth="2"
      />
      <ellipse cx="16" cy="8" rx="9.5" ry="4" fill="#e6c477" stroke="#1f1f1f" strokeWidth="2" />
    </g>
  ),
  form: (
    <g>
      <rect x="5.5" y="4.5" width="21" height="24" fill="#f2efe2" stroke="#1f1f1f" strokeWidth="2" />
      <path d="M5.5 14.5 H26.5 M5.5 21.5 H26.5 M15.5 9.5 V28.5" stroke="#1f1f1f" strokeWidth="2" />
    </g>
  ),
  msg: (
    <g>
      <path d="M3.5 5.5 H20.5 V16.5 H10.5 L6.5 20.5 V16.5 H3.5 Z" fill="#d8d5cc" stroke="#1f1f1f" strokeWidth="2" />
      <path
        d="M11.5 12.5 H28.5 V23.5 H25.5 V27.5 L21.5 23.5 H11.5 Z"
        fill="#36b2a0"
        stroke="#1f1f1f"
        strokeWidth="2"
      />
    </g>
  ),
  notepad: (
    <g>
      <rect x="7.5" y="5.5" width="18" height="23" fill="#f2efe2" stroke="#1f1f1f" strokeWidth="2" />
      <rect x="7.5" y="5.5" width="18" height="5" fill="#8fa6be" />
      <path d="M11 15 H22 M11 20 H22" stroke="#1f1f1f" strokeWidth="2" />
    </g>
  ),
};

const FALLBACK = (
  <g shapeRendering="crispEdges">
    <rect x="6.5" y="4.5" width="19" height="24" fill="#c9c6bd" stroke="#1f1f1f" />
  </g>
);

export function Icon({ name, size = 32, className }) {
  const art = (size <= 16 && SMALL[name]) || ART[name] || FALLBACK;
  return (
    <svg className={className} viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      {art}
    </svg>
  );
}

// 기관 로고. 바탕화면과 인터넷 시작 페이지가 같은 것을 쓴다. 색은 놓인 자리가 정한다.
export function Emblem({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 220 220" aria-hidden="true">
      <circle cx="110" cy="110" r="104" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="110" cy="110" r="92" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M110 42 L160 60 V104 C160 136 138 158 110 168 C82 158 60 136 60 104 V60 Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M110 70 V150 M76 100 H144 M84 76 L136 130 M136 76 L84 130" stroke="currentColor" strokeWidth="1" />
      <circle cx="110" cy="70" r="4" fill="currentColor" />
      <circle cx="76" cy="100" r="4" fill="currentColor" />
      <circle cx="144" cy="100" r="4" fill="currentColor" />
      <circle cx="110" cy="150" r="4" fill="currentColor" />
      <circle cx="110" cy="103" r="6" fill="currentColor" />
    </svg>
  );
}

// ---------- 글리프 ----------
// 창 단추·작업표시줄·랜딩에 쓰는 작은 그림. 색은 currentColor를 따르는 것이 많다.

export const Glyph = {
  start: (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="9" fill="#d4d0c8" stroke="#000000" />
      <rect x="3.5" y="4.5" width="9" height="5" fill="#0a246a" />
      <rect x="4" y="12" width="8" height="2" fill="#000000" />
    </svg>
  ),
  min: (
    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
      <rect x="1" y="6" width="5" height="2" fill="currentColor" />
    </svg>
  ),
  max: (
    <svg width="9" height="8" viewBox="0 0 9 8" aria-hidden="true">
      <rect x="0.5" y="0.5" width="8" height="7" fill="none" stroke="currentColor" />
      <rect x="0" y="0" width="9" height="2" fill="currentColor" />
    </svg>
  ),
  restore: (
    <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
      <rect x="2.5" y="0.5" width="6" height="5" fill="none" stroke="currentColor" />
      <rect x="2" y="0" width="7" height="2" fill="currentColor" />
      <rect x="0.5" y="3.5" width="6" height="5" fill="#d4d0c8" stroke="currentColor" />
      <rect x="0" y="3" width="7" height="2" fill="currentColor" />
    </svg>
  ),
  close: (
    <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
      <path d="M0.5 0.5 L7.5 6.5 M7.5 0.5 L0.5 6.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
  x: (
    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
      <path d="M0.5 0.5 L7.5 7.5 M7.5 0.5 L0.5 7.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ),
  treeMinus: (
    <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
      <rect x="0.5" y="0.5" width="8" height="8" fill="#ffffff" stroke="#808080" />
      <path d="M2 4.5 H7" stroke="#000000" />
    </svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M5 7 V5 A3 3 0 0 1 11 5 V7" fill="none" stroke="#000000" strokeWidth="1.5" shapeRendering="auto" />
      <rect x="3.5" y="7.5" width="9" height="7" fill="#cdb46a" stroke="#000000" />
      <rect x="7" y="10" width="2" height="2" fill="#000000" />
    </svg>
  ),
  shield: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5 L14 3.5 V8 C14 11.5 11.3 13.8 8 14.8 C4.7 13.8 2 11.5 2 8 V3.5 Z" fill="#2f4f78" stroke="#000000" />
      <path d="M5.5 8 L7.3 9.8 L10.8 6.3" stroke="#ffffff" strokeWidth="1.5" fill="none" />
    </svg>
  ),
  network: (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0.5" y="2.5" width="8" height="6" fill="#d4d0c8" stroke="#000000" />
      <rect x="2" y="4" width="5" height="3" fill="#0a246a" />
      <rect x="7.5" y="7.5" width="8" height="6" fill="#d4d0c8" stroke="#000000" />
      <rect x="9" y="9" width="5" height="3" fill="#0a246a" />
    </svg>
  ),
  sound: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 6 H5 L9 2.5 V13.5 L5 10 H2 Z" fill="#d4d0c8" stroke="#000000" />
      <path d="M11 5.5 C12.3 6.8 12.3 9.2 11 10.5 M12.8 3.8 C15 6 15 10 12.8 12.2" stroke="#000000" fill="none" />
    </svg>
  ),
  // 인터넷 창 도구 모음. 못 쓰는 단추는 CSS가 회색으로 죽인다.
  webBack: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2.5 L2.5 8 L8 13.5 V10 H13.5 V6 H8 Z" fill="#3f8f5f" stroke="#1f1f1f" />
    </svg>
  ),
  webForward: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2.5 L13.5 8 L8 13.5 V10 H2.5 V6 H8 Z" fill="#3f8f5f" stroke="#1f1f1f" />
    </svg>
  ),
  webRefresh: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 1.5 H10 L12.5 4 V14.5 H3.5 Z" fill="#ffffff" stroke="#1f1f1f" />
      <path d="M10.2 7.6 A2.8 2.8 0 1 0 10.6 10.4 M10.8 5.6 V8 H8.4" fill="none" stroke="#3f8f5f" strokeWidth="1.4" />
    </svg>
  ),
  webHome: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 7.5 V14.5 H12.5 V7.5" fill="#f2efe2" stroke="#1f1f1f" />
      <path d="M1.5 8.5 L8 2 L14.5 8.5 Z" fill="#b8463a" stroke="#1f1f1f" />
      <rect x="6.5" y="10.5" width="3" height="4" fill="#8fa6be" stroke="#1f1f1f" />
    </svg>
  ),
  // 즐겨찾기 줄의 사이트 아이콘. 이름은 콘텐츠의 layout을 따른다.
  siteNews: (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="11" fill="#ffffff" stroke="#1f1f1f" />
      <rect x="3" y="4" width="10" height="2" fill="#0a246a" />
      <rect x="3" y="8" width="4" height="4" fill="#9c998f" />
      <path d="M9 8.5 H13 M9 10.5 H13" stroke="#8a877c" />
    </svg>
  ),
  siteBoard: (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="11" fill="#3f5b4c" stroke="#1f1f1f" />
      <rect x="3" y="4" width="4" height="5" fill="#ffffff" />
      <rect x="9" y="4" width="4" height="3" fill="#efe7b0" />
      <rect x="9" y="9" width="4" height="3" fill="#ffffff" />
    </svg>
  ),
  // 대화상자 아이콘. 경고는 노란 삼각형, 질문은 파란 원.
  warn: (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3 L30 28 H2 Z" fill="#f2c230" stroke="#1f1f1f" />
      <rect x="14.5" y="11" width="3" height="10" fill="#1f1f1f" />
      <rect x="14.5" y="23" width="3" height="3" fill="#1f1f1f" />
    </svg>
  ),
  ask: (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="#2f62b8" stroke="#1f1f1f" />
      <text x="16" y="22.5" textAnchor="middle" fontSize="18" fontWeight="700" fontFamily="sans-serif" fill="#ffffff">
        ?
      </text>
    </svg>
  ),
  power: (
    <svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true">
      <path d="M6.4 5.2 A8 8 0 1 0 15.6 5.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 2 V11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  play: (
    <svg width="10" height="12" viewBox="0 0 8 10" aria-hidden="true">
      <path d="M0 0 L8 5 L0 10 Z" fill="currentColor" />
    </svg>
  ),
  gear: (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M5.3 18.7 L7 17 M17 7 L18.7 5.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  person: (
    <svg width="54" height="54" viewBox="0 0 96 96" aria-hidden="true">
      <circle cx="48" cy="40" r="18" fill="#5c5c5c" />
      <path d="M14 96 C18 72 32 64 48 64 C64 64 78 72 82 96 Z" fill="#5c5c5c" />
    </svg>
  ),
};
