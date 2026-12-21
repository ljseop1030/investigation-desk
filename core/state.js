// 진행(progress)과 화면(screen)을 같은 레벨에 두지 않는다.
// P10에서 진행만 서버로 간다. 창 위치는 그 대상이 아니다.

// 2로 올려 옛 세이브를 버린다. 발설 판정이 전역 불리언(story.provided)에서
// 자료 단위 수령 기록(delivered)으로 바뀌었고, 옛 세이브에는 delivered가
// 비어 있다. 그대로 이어 쓰면 이미 받은 자료가 미수령으로 읽혀 양식을 내는
// 순간 억울하게 소각된다.
//
// 마이그레이션은 불가능하다. 옛 provided는 불리언이라 어느 자료를 받았는지
// 모른다. 전부 넣는 것 말고 방법이 없고, 그러면 안 받은 것도 받은 것이 된다.
//
// 3으로 올려 또 버린다. 페이즈·플래그·K 기록이 생겼는데, 이미 접수된 양식이
// 어느 답으로 통과했는지, 누구에게서 받아 적었는지는 옛 세이브에 없다.
export const SAVE_VERSION = 3;

const empty = () => ({
  v: SAVE_VERSION,
  player: { name: '' },
  progress: {
    chats: {},        // { [cid]: [{ me, text, at, read }] }
    pending: {},      // { [cid]: ['아직 안 읽힌 내 말'] }
    working: {},      // { [cid]: bool }  LLM 호출 중
    turns: {},        // { [cid]: n }     대본 소비 인덱스
    authed: {},       // { polnet: true }
    seenAt: {},       // { [cid]: ts } 뱃지는 파생값
    requested: [],
    unlocked: [],
    delivered: [],
    forms: {},        // { [formId]: { values, draft, status, marks } }
    story: { outsider: 'hidden', greeted: false },
    phase: 1,         // 1부부터
    flags: [],        // 접수된 양식이 켠 것. ['deepFound']

    // K 기록. 셋 다 한 번 켜지면 꺼지지 않는다. 엔딩 판정이 읽는다.
    kContacted: false,  // K에게 내가 말을 건 적이 있다
    kTainted: false,    // 말을 건 뒤, 받은 기록 없는 자료가 양식에 정답으로 들어갔다
    kExposed: false,    // K가 나타난 뒤, 다른 사람에게 K를 드러냈다

    webNoticed: false,  // 인터넷을 풀었다는 연락이 잡혔다. 두 번 오지 않게
    webOpen: false,     // 그 연락이 다 도착해 실제로 열렸다
    lastActAt: 0,
    noticesSent: [],  // 이미 도착한 공지 인덱스
  },
  scheduler: [],
  screen: {},         // 창·아이콘·포스트잇. UI가 알아서 채운다
});

// 로그 끝에 붙어 있는 내 말들. 답을 못 받은 채로 끊긴 것들이다.
const trailingMine = (log = []) => {
  const out = [];
  for (let i = log.length - 1; i >= 0 && log[i].me; i--) out.unshift(log[i].text);
  return out;
};

export function createState(saved) {
  // 버전이 다르면 이어 쓰지 않는다. 마이그레이션은 필요해질 때.
  const s = saved?.v === SAVE_VERSION ? structuredClone(saved) : empty();

  // AI를 부르는 도중에 창이 닫히면 working이 true인 채로 저장된다.
  // 그대로 두면 그 사람은 영영 입력 중이다. 게다가 pending은 호출 직전에
  // 비워지므로, 내가 보낸 말이 아무 데도 없이 사라진다. 로그에서 되찾는다.
  const interrupted = [];
  for (const [cid, on] of Object.entries(s.progress.working)) {
    if (!on) continue;
    s.progress.working[cid] = false;
    if (!(s.progress.pending[cid] ?? []).length) {
      const lost = trailingMine(s.progress.chats[cid]);
      if (lost.length) s.progress.pending[cid] = lost;
    }
    if ((s.progress.pending[cid] ?? []).length) interrupted.push(cid);
  }

  return {
    get: () => s,
    progress: () => s.progress,

    // 끊긴 대화. 부르는 쪽이 답장을 다시 잡아준다.
    interrupted: () => [...interrupted],

    // 프롬프트에 실려 나가는 유일한 player 필드다. get()으로 통째로 꺼내면
    // 부르는 쪽이 s를 직접 밀 수 있게 되므로 좁은 창구를 낸다.
    playerName: () => s.player.name,

    setName(name) {
      s.player.name = name;
    },

    setScreen(screen) {
      s.screen = screen;
    },

    snapshot(pendingSchedule) {
      return { ...s, scheduler: pendingSchedule };
    },

    touch(now) {
      s.progress.lastActAt = now;
    },
  };
}