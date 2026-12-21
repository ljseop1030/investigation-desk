// 앱 크롬. 시나리오를 통째로 갈아엎어도 그대로 남는 인터페이스 문구만 둔다.
// P9에서 여기만 번역하면 된다.
//
// 여기 없는 것
//   극중 시스템이 하는 말 (조회 신청, 반려 사유, 발신 전용 안내) → content/screen/systems.js
//   세계관 사실 (자산번호, 내선번호, 기관명)                     → content/screen/terminal.js
// 판별 질문은 하나다. 시나리오가 바뀌어도 이 문장이 그대로 남아도 되는가.
//
// 값은 전부 문자열이다. {name} 자리는 format.js의 fmt()가 채운다.
// 여기에 함수를 다시 들이면 P9에서 파일을 통째로 넘길 수 없다.

export default {
  common: {
    submit: '제출',
    resubmit: '다시 제출',
    confirm: '확인',
    cancel: '취소',
    back: '뒤로',
    login: '로그인',
    newGame: '처음부터',
    settings: '설정',
    quit: '종료하기',
  },

  landing: {
    // 제목 글꼴은 이 글자들만 받아온다(style.css의 text=). 제목을 바꾸면 거기도 고친다.
    title: 'Case by Case',
    continue: '이어하기',
    about: '게임 정보',
    records: '게임 기록',
    switchProfile: '프로필 변경',
    needName: '사용자 이름을 입력해야 시작할 수 있습니다.',
    credit: '© 섭퀘스트',
    noSave: '저장된 작업 없음',
    namePlaceholder: '사용자 이름',
    loading: '이전 작업 상태를 불러오는 중…',
  },

  // 부팅 로그 자체는 단말이 하는 말이라 content/screen/terminal.js에 있다.
  // 이 한 줄만 게임이 플레이어에게 하는 말이다.
  boot: {
    skip: '화면을 누르면 건너뜁니다',
  },

  login: {
    id: '아이디',
    pw: '비밀번호',
    failed: '아이디 또는 비밀번호가 올바르지 않습니다.',
    failedCount:
      '아이디 또는 비밀번호가 올바르지 않습니다. ({n}/{max}회, {max}회 실패 시 계정 잠금)',
  },

  desktop: {
    start: '시작',
    // 랜딩의 처음부터. 확인 문구는 한 번 더 누르면 실행된다는 사실까지 문장 안에 담는다.
    // 별도 안내를 옆에 붙이면 두 줄이 되고, 타자로 찍히는 맛이 죽는다.
    resetConfirm: '저장된 진행 기록을 모두 삭제합니다. 한 번 더 누르면 초기화됩니다.',
    quitTitle: '시스템 종료',
    quitConfirm: '현재 작업을 저장하고 시작 화면으로 돌아갑니다.\n종료하시겠습니까?',
    quitOk: '종료',
    // 운영체제가 원래 갖고 있는 것들. 아직 눌림만 있고 아무것도 열지 않는 것이 많다.
    myPc: '내 컴퓨터',
    trash: '휴지통',
    notepad: '메모장',
    hwpEditor: '한글',
    myDocs: '내 문서',
    controlPanel: '제어판',
    help: '도움말',
    logoff: '로그오프',
    shutdown: '시스템 종료',
    // 알림 영역
    security: '보안 에이전트 실행 중',
    network: '네트워크 연결됨',
    sound: '소리 켜짐',
    ime: '가',
    imeLabel: '입력 언어 한글',
  },

  // 창 단추와 메뉴 막대. 메뉴는 아직 눌림만 있고 아무것도 열지 않는다.
  window: {
    minimize: '최소화',
    maximize: '최대화',
    restore: '이전 크기로',
    close: '닫기',
    menu: ['파일', '편집', '보기', '도움말'],
    chatMenu: ['대화', '연락처', '보기', '도움말'],
    // 앱마다 조금씩 다른 메뉴. 없는 앱은 menu를 쓴다.
    menus: {
      polnet: ['파일', '편집', '보기', '즐겨찾기', '도움말'],
      db: ['파일', '조회', '보기', '도움말'],
      form: ['파일', '양식', '보기', '도움말'],
      notepad: ['파일', '편집', '서식', '도움말'],
      web: ['파일', '편집', '보기', '즐겨찾기', '도구', '도움말'],
    },
  },

  browser: {
    back: '뒤로',
    forward: '앞으로',
    refresh: '새로 고침',
    home: '홈',
    address: '주소',
    go: '이동',
    links: '즐겨찾기',
    statusDone: '완료',
    statusBlocked: '차단됨',
    toList: '목록',
    colNo: '번호',
    colTitle: '제목',
    colAuthor: '작성자',
    colDate: '작성일',
    colViews: '조회',
    comments: '댓글 {n}',
    views: '조회 {n}',
    likes: '추천 {n}',
  },

  polnet: {
    posted: '게시: {team}',
  },

  db: {
    allRecords: '전체 자료',
    categorySuffix: '자료',
  },

  collector: {
    listTitle: '배정된 양식',
    backToList: '← 양식 목록',
    requestedBy: '요청자: {who}',
    emptyConfirm:
      '전체 {total}개 항목 중 {n}개 항목이 비어 있습니다.\n미기재 항목은 반려 사유에 해당합니다. 이대로 제출하시겠습니까?',
  },

  messenger: {
    inputPlaceholder: '메시지 입력 (Enter 전송)',
    inputLabel: '메시지 입력',
    send: '전송',
    typing: '{name} 입력 중…',
    started: '대화 시작 · {time}',
    me: '나',
    // 상태 표시줄 오른쪽. 내 상태만 말한다. 상대가 접속 중인지는 단말이 알려주지 않는다.
    online: '온라인',
  },

  notepad: {
    title: '메모장',
    newMemo: '새 메모',
    delete: '삭제',
    deleteConfirm: '「{title}」 메모를 삭제하시겠습니까?\n삭제한 메모는 복구할 수 없습니다.',
    pin: '바탕화면에 붙이기',
    unpin: '바탕화면에서 떼기',
    untitled: '제목 없음',
    placeholder: '첫 줄이 제목이 됩니다.',
    readOnly: '계정 정보는 수정할 수 없습니다.',
    closeMemo: '바탕화면에서 떼기',
  },

  toast: {
    messageArrived: '메시지가 도착했습니다.',
  },

  notice: {
    dontShowAgain: '다시 보지 않기',
  },

  clock: {
    am: '오전',
    pm: '오후',
  },

  // 게임이 자기 자신에 대해 하는 말. 세계관 텍스트가 아니라 여기 있어야 한다.
  // P4에서 참이 되고, P10에서 서버 세이브가 붙으면 다시 고친다.
  meta: {
    autosave: '진행 상황은 이 브라우저에 자동 저장됩니다.',
  },
};