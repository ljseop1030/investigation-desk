// 빌드 전에 콘텐츠가 붙어 있는지 본다.
//
// content/는 프라이빗 서브모듈이라 체크아웃에서 빠지기 쉽다. 그런데
// import.meta.glob은 대상이 없어도 빈 객체를 돌려주므로, 빠진 채로도
// vite build가 성공하고 화면만 빈다. 그 조용한 실패를 여기서 빨간불로 만든다.
//
// P5부터 콘텐츠를 읽는 쪽이 둘이다. 클라이언트가 안 읽는 파일이 빠지면
// vite build가 성공하고 배포까지 통과한 뒤 /api/chat이 전부 502를 뱉는다.
// 화면에는 캐릭터 폴백이 나오므로 모델 혼잡과 구별되지 않는다. 그래서 이
// 스크립트가 보는 것은 더 이상 "로더가 읽는 것"이 아니라 "배포가 필요로
// 하는 것"이다.

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'content';

// 브라우저가 읽는다. 정적 import라 없으면 빌드가 터지지만,
// 터지기 전에 이름을 알려주는 게 낫다.
const CLIENT_FILES = [
  // 사건 손목록. 클라이언트 로더·서버 prompt.js·아래 CASE_FILES가 함께 읽는다.
  // 빠지면 양쪽이 같이 죽는다.
  'cases/index.js',
  // 콘텐츠가 적을 때 쓰는 어휘. shared/enums.js를 import하지 않고 값만 베껴
  // 둔 파일이라, 빠지면 records.js와 characters/*.js가 한꺼번에 못 읽힌다.
  'enums.js',
  'notices.js',
  'posts.js',
  'story.js',
  'screen/apps.js',
  'screen/notes.js',
  'screen/systems.js',
  'screen/org.js',
  'screen/terminal.js',
  'screen/web.js',
];

// functions/api/chat.js가 읽는다. 클라이언트에는 이것들을 가리키는 줄이 한
// 줄도 없고(그게 persona를 번들에서 막는 방법이다), 그래서 빠져도 빌드가
// 성공한다. 여기서 안 보면 아무 데서도 안 본다.
// records.private.js는 구두 전달 자료의 본문이다. 클라이언트 번들에 들어가지
// 않게 레코드에서 갈라뒀으므로, 빠져도 vite build가 성공한다. prompt.js가
// 조립할 때 던지고, 그때는 모든 캐릭터가 폴백으로 돈다.
const SERVER_FILES = ['prompt.js', 'personas/index.js', 'records.private.js'];

// 사건 폴더마다 있어야 하는 것
const CASE_FILES = ['case.js', 'polnet.js', 'records.js', 'form.js'];

const problems = [];

const dirs = (p) => {
  try {
    return readdirSync(join(ROOT, p), { withFileTypes: true });
  } catch {
    return [];
  }
};

if (!existsSync(ROOT) || dirs('').length === 0) {
  problems.push(`${ROOT}/ 가 비었습니다. 서브모듈이 체크아웃되지 않았습니다.`);
} else {
  [...CLIENT_FILES, ...SERVER_FILES].forEach((f) => {
    if (!existsSync(join(ROOT, f))) problems.push(`없음: ${ROOT}/${f}`);
  });

  const cases = dirs('cases').filter((d) => d.isDirectory());
  if (!cases.length) {
    problems.push(`${ROOT}/cases/ 에 사건 폴더가 없습니다.`);
  } else {
    cases.forEach((c) => {
      CASE_FILES.forEach((f) => {
        if (!existsSync(join(ROOT, 'cases', c.name, f))) {
          problems.push(`없음: ${ROOT}/cases/${c.name}/${f}`);
        }
      });
    });
  }

  const chars = dirs('characters').filter((d) => d.isFile() && d.name.endsWith('.js'));
  if (!chars.length) problems.push(`${ROOT}/characters/ 에 캐릭터 파일이 없습니다.`);

  // index.js는 손목록이다. 그것만 있고 가리킬 대상이 없으면 persona가
  // 통째로 빠진 것이다. 이때 게임은 모든 캐릭터가 영영 폴백으로 돈다.
  const personas = dirs('personas').filter(
    (d) => d.isFile() && d.name.endsWith('.js') && d.name !== 'index.js'
  );
  if (!personas.length) problems.push(`${ROOT}/personas/ 에 persona 파일이 없습니다.`);
}

// 파일이 다 있어도 조용히 틀리는 자리가 하나 더 있다.
//
// 자료 블록을 고르는 조건이 access 하나라, access가 하나 늘거나 어떤 담당자의
// 자료가 전부 한쪽 종류이면 그 사람은 블록을 통째로 못 받는다. 그래도 빌드는
// 성공하고 배포도 통과한다. 화면에서는 모델이 키를 말풍선에 치는 것으로 나타나고,
// 그게 왜인지는 프롬프트를 덤프해보기 전까지 알 수가 없다. 실제로 그렇게 샜다.
//
// 불변식 하나다 — 담당자가 있는 자료는 그 담당자가 delivers에 적을 수 있어야
// 하고, 그 키가 그 사람의 시스템 프롬프트에 실려 있어야 한다.
//
// 콘텐츠가 붙어 있을 때만 돌릴 수 있는 검사라 여기 말고는 둘 자리가 없다.
// 부모의 test/는 콘텐츠 없이 도는 게 정상이라 prompt.js를 import할 수 없다.
const wiring = [];

if (!problems.length) {
  try {
    const { records } = await import('../content/cases/index.js');
    const { buildSystem, deliverKeys } = await import('../content/prompt.js');

    const providers = [...new Set(records.filter((r) => r.provider).map((r) => r.provider))];

    for (const cid of providers) {
      const keys = deliverKeys(cid);
      const system = buildSystem({ characterId: cid });

      records
        .filter((r) => r.provider === cid)
        .forEach((r) => {
          if (!keys.includes(r.id)) {
            wiring.push(`어느 블록도 담당하지 않음: ${cid} / ${r.id} (access: ${r.access})`);
          } else if (!system.includes(r.id)) {
            wiring.push(`블록은 있는데 프롬프트에 안 실림: ${cid} / ${r.id}`);
          }
        });
    }
  } catch (e) {
    // prompt.js는 조립 중에 던진다(구두 자료 본문 누락 등). 배포된 뒤에 던지면
    // 그 캐릭터가 영영 폴백으로 도니 여기서 잡는 편이 낫다.
    wiring.push(`프롬프트를 조립하지 못했습니다: ${e.message}`);
  }
}

// 채점은 answers가 없는 칸을 조용히 넘긴다(공개본 때문이다). 그래서 정답을 옛
// 모양이나 오타로 적으면 그 칸은 아무 답이나 통과한다. 화면으로는 알 수 없다.
const grading = [];

if (!problems.length) {
  const { forms } = await import('../content/cases/index.js');
  forms.forEach((form) =>
    form.fields.forEach((f) => {
      const at = `${form.id}.${f.id}`;
      const { answers, flag } = f.private ?? {};
      if (!answers?.length) return grading.push(`정답(answers) 없음: ${at}`);
      if (answers.some((a) => ![a.keys, ...(a.alts ?? [])].every((set) => set?.length))) {
        grading.push(`빈 정답 조각: ${at}`);
      }
      if (answers.some((a) => a.tag && !['deep', 'surface'].includes(a.tag))) {
        grading.push(`모르는 tag: ${at}`);
      }
      if (flag && !answers.some((a) => a.tag === 'deep')) {
        grading.push(`flag는 있는데 deep 답이 없음: ${at}`);
      }
    })
  );
}

// 인터넷 글. 틀려도 오류가 나지 않고 글만 안 보이는 것들이다.
const web = [];

if (!problems.length) {
  const { forms } = await import('../content/cases/index.js');
  const { default: posts } = await import('../content/posts.js');
  const { default: site } = await import('../content/screen/web.js');
  const { default: story } = await import('../content/story.js');

  const flags = forms.flatMap((f) => f.fields.map((x) => x.private?.flag)).filter(Boolean);
  const sites = site.sites.map((s) => s.id);
  const ids = new Set();

  posts.forEach((p) => {
    const at = `${p.app}/${p.id}`;
    if (ids.has(at)) web.push(`id가 겹침: ${at}`);
    ids.add(at);
    // 주소(view?no=…)로 되찾을 수 있는 글자만. client/ui/web.js의 규칙과 같다.
    if (!/^[a-z0-9_-]+$/.test(p.id ?? '')) web.push(`주소에 쓸 수 없는 id: ${at}`);
    if (!sites.includes(p.app)) web.push(`없는 사이트: ${at}`);
    if (!Number.isInteger(p.phase)) web.push(`phase 없음: ${at}`);
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(p.date ?? '')) web.push(`날짜 형식: ${at} (${p.date})`);
    if (!p.title || !p.body || !p.author || !Array.isArray(p.comments)) web.push(`빠진 항목: ${at}`);
    (p.requires ?? [])
      .filter((f) => !flags.includes(f))
      .forEach((f) => web.push(`켜질 수 없는 플래그: ${at} (${f})`));
  });

  if (story.webOpens?.afterAccepted > forms.length) {
    web.push(`webOpens.afterAccepted가 양식 수보다 많음. 인터넷이 영영 안 열린다`);
  }
}

if (problems.length) {
  console.error('콘텐츠 확인 실패\n');
  problems.forEach((p) => console.error('  ' + p));
  console.error('\n  git submodule update --init --recursive');
  process.exit(1);
}

if (wiring.length) {
  console.error('프롬프트 배선 확인 실패\n');
  wiring.forEach((p) => console.error('  ' + p));
  console.error('\n  content/prompt.js의 자료 블록을 확인하십시오.');
  process.exit(1);
}

if (grading.length) {
  console.error('양식 정답 확인 실패\n');
  grading.forEach((p) => console.error('  ' + p));
  console.error('\n  content/cases/*/form.js의 private을 확인하십시오.');
  process.exit(1);
}

if (web.length) {
  console.error('인터넷 글 확인 실패\n');
  web.forEach((p) => console.error('  ' + p));
  console.error('\n  content/posts.js와 content/story.js의 webOpens를 확인하십시오.');
  process.exit(1);
}

console.log('콘텐츠 확인 완료');