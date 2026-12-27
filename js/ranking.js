// 닉네임 중복 검사 및 2종 순위표(최고 단계 TOP 10 / 최고 콤보 TOP 10) 관리 모듈
// 클라우드 실시간 전체 유저 랭킹 연동 시 아래 SUPABASE_URL, SUPABASE_ANON_KEY만 입력하면 자동 전환됩니다.
(() => {
  const SUPABASE_URL = "https://rgdftslxsptyzrpartep.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_tg4z9WOz3RYKanrTFj0c6w_Csn9XEta";
  const TABLE_NAME = "rankings";
  const LOCAL_KEY = "nephew_care_rankings_v1";

  const DEFAULT_RIVALS = [
    { nickname: "거실수호삼촌", caretaker: "uncle", maxStage: 28, maxCombo: 42 },
    { nickname: "만능고모", caretaker: "aunt", maxStage: 25, maxCombo: 38 },
    { nickname: "황금손대장", caretaker: "uncle", maxStage: 22, maxCombo: 35 },
    { nickname: "콩이집사", caretaker: "aunt", maxStage: 19, maxCombo: 31 },
    { nickname: "태풍이천적", caretaker: "uncle", maxStage: 16, maxCombo: 27 },
    { nickname: "아라잡이", caretaker: "aunt", maxStage: 14, maxCombo: 24 },
    { nickname: "육아만렙", caretaker: "uncle", maxStage: 12, maxCombo: 21 },
    { nickname: "간식요정", caretaker: "aunt", maxStage: 9, maxCombo: 18 },
    { nickname: "주스킬러", caretaker: "uncle", maxStage: 6, maxCombo: 14 },
    { nickname: "초보삼촌", caretaker: "uncle", maxStage: 3, maxCombo: 9 }
  ];

  function isCloudMode() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  }

  function normalizeNickname(raw) {
    return String(raw || "").trim();
  }

  // 전세계 주요 언어 욕설 / 성인(19금) / 정치·혐오 / 악의적·사칭 닉네임 차단 목록
  const BANNED_KEYWORDS = [
    // 한국어 욕설 및 비속어 / 초성 우회
    "시발", "씨발", "씨팔", "시팔", "시바", "씨바", "ㅅㅂ", "ㅆㅂ", "ㅅㅍ",
    "병신", "븅신", "빙신", "ㅂㅅ", "개새", "개세", "ㄱㅅㄲ", "지랄", "ㅈㄹ",
    "꺼져", "ㄲㅈ", "닥쳐", "ㅁㅊ", "미친", "미쳣", "미쳤", "느금", "애미", "애비",
    "니미", "니애미", "좆", "존나", "졸라", "ㅈㄴ", "ㅈ같", "새끼", "쉐끼",
    "썅", "쌍년", "쌍놈", "염병", "호로", "창녀", "창남", "걸레", "등신", "멍청",
    "쓰레기", "뒤져", "뒈져", "디져", "자살", "죽어", "살인", "패드립",
    // 한국어 성인 / 19금
    "19금", "야동", "섹스", "색스", "ㅅㅅ", "보지", "자지", "야사", "자위",
    "포르노", "음란", "변태", "슴가", "강간", "성폭행", "성추행", "에로",
    "조건만남", "원조교제", "오피", "룸싸롱", "유흥", "노출", "알몸", "딸딸이",
    // 한국어 정치 / 이념 / 혐오
    "대통령", "윤석열", "이재명", "문재인", "박근혜", "이명박", "노무현", "전두환",
    "김정은", "김일성", "김정일", "트럼프", "바이든", "푸틴", "시진핑",
    "민주당", "국민의힘", "국힘", "진보당", "정의당", "좌파", "우파", "빨갱이",
    "일베", "메갈", "워마드", "페미", "한남", "한녀", "짱깨", "쪽바리", "김치녀",
    "틀딱", "급식충", "맘충", "한충", "혐오",
    // 한국어 악의적 / 운영자 사칭
    "운영자", "관리자", "개발자", "마스터", "시스템", "공지", "사기", "해커", "어드민",
    // 영어 욕설 / 19금 / 정치 / 혐오 / 사칭
    "fuck", "fuk", "fck", "shit", "bitch", "asshole", "bastard", "cunt", "dick",
    "cock", "pussy", "whore", "slut", "nigger", "nigga", "faggot", "fag", "retard",
    "motherfucker", "stfu", "wtf", "kill", "suicide", "murder", "rape",
    "sex", "porn", "xxx", "nsfw", "hentai", "milf", "bdsm", "nude", "naked",
    "boob", "tits", "anal", "oral", "cum", "jizz", "dildo", "ero", "adult",
    "trump", "biden", "putin", "hitler", "nazi", "isis", "terror", "communist",
    "fascist", "kimjongun", "xijinping",
    "admin", "administrator", "moderator", "manager", "system", "root", "official",
    "support", "staff", "hacker", "scam", "cheat", "null", "undefined",
    // 일본어 욕설 / 19금
    "くそ", "クソ", "しね", "シネ", "死ね", "ばか", "バカ", "馬鹿", "あほ", "アホ",
    "ぶす", "ブス", "まんこ", "ちんこ", "ちんぽ", "セックス", "エロ", "変態", "ファック",
    // 중국어 욕설 / 19금
    "操你", "傻逼", "尼玛", "草泥马", "妈的", "滚蛋", "婊子", "鸡巴", "色情", "做爱", "习近平",
    // 스페인어 / 포르투갈어 / 프랑스어 / 독일어 / 러시아어 욕설 및 19금
    "puta", "mierda", "pendejo", "cabron", "chinga", "verga", "caralho", "porra",
    "merde", "putain", "salope", "connard", "encule",
    "scheisse", "arschloch", "hurensohn", "fotze", "ficken",
    "blyat", "suka", "cyka", "блять", "сука", "хуй", "пизда", "ебать"
  ];

  function normalizeForFilter(text) {
    const leetMap = {
      "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s"
    };
    let s = String(text || "").toLowerCase().replace(/[_\s\-.,!]/g, "");
    // 영문 치환 문자(leetspeak) 복원 (단, 19금은 원본에서도 체크)
    const deLeet = s.replace(/[013457@$]/g, (ch) => leetMap[ch] || ch);
    // 연속 반복 글자 축약 (예: 씨이이발 -> 시발, fuuuuck -> fuck)
    const collapsed = deLeet.replace(/(.)\1+/g, "$1");
    return { rawLower: s, deLeet, collapsed };
  }

  function containsBannedWord(nick) {
    const { rawLower, deLeet, collapsed } = normalizeForFilter(nick);
    // 한글 자모 단독/조합 욕설 초성 체크를 포함해 3가지 정규화 형태 모두 검사
    for (const word of BANNED_KEYWORDS) {
      if (rawLower.includes(word) || deLeet.includes(word) || collapsed.includes(word)) {
        return true;
      }
    }
    return false;
  }

  function validateNicknameFormat(raw) {
    const nick = normalizeNickname(raw);
    if (nick.length < 2 || nick.length > 10) {
      return { ok: false, message: "닉네임은 2글자 이상 10글자 이하로 입력해 주세요." };
    }
    if (!/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9_]+$/.test(nick)) {
      return { ok: false, message: "한글, 영문, 숫자, 밑줄(_)만 사용할 수 있습니다." };
    }
    // 한글 자음/모음 단독 사용(초성 욕설 우회 방지) 차단
    if (/[ㄱ-ㅎㅏ-ㅣ]/.test(nick)) {
      return { ok: false, message: "자음/모음 단독 표기는 사용할 수 없습니다. 완성된 글자로 입력해 주세요." };
    }
    if (containsBannedWord(nick)) {
      return { ok: false, message: "부적절한 단어(욕설, 19금, 정치, 사칭 등)는 닉네임으로 사용할 수 없습니다." };
    }
    return { ok: true, nickname: nick };
  }

  function loadLocalBoard() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // 무시
    }
    const seed = DEFAULT_RIVALS.map((r) => ({ ...r, updatedAt: Date.now() }));
    saveLocalBoard(seed);
    return seed;
  }

  function saveLocalBoard(list) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    } catch (_) {
      // 무시
    }
  }

  async function cloudFetch(path, options = {}) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      ...(options.headers || {})
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers
    });
    return res;
  }

  async function checkNicknameAvailable(raw) {
    const v = validateNicknameFormat(raw);
    if (!v.ok) return { available: false, message: v.message };
    const nick = v.nickname;

    if (isCloudMode()) {
      try {
        const res = await cloudFetch(
          `${TABLE_NAME}?nickname_lower=eq.${encodeURIComponent(nick.toLowerCase())}&select=nickname&limit=1`
        );
        if (res.ok) {
          const rows = await res.json();
          if (rows && rows.length > 0) {
            return { available: false, message: "이미 사용 중인 닉네임입니다. 다른 이름을 입력해 주세요." };
          }
          return { available: true, nickname: nick, message: "사용 가능한 닉네임입니다!" };
        }
      } catch (_) {
        // 네트워크 오류 시 로컬 체크로 폴백
      }
    }

    const board = loadLocalBoard();
    const exists = board.some((r) => r.nickname.toLowerCase() === nick.toLowerCase());
    if (exists) {
      return { available: false, message: "이미 사용 중인 닉네임입니다. 다른 이름을 입력해 주세요." };
    }
    return { available: true, nickname: nick, message: "사용 가능한 닉네임입니다!" };
  }

  async function registerNickname(raw, caretaker = "uncle", maxStage = 0, maxCombo = 0) {
    const check = await checkNicknameAvailable(raw);
    if (!check.available) {
      return { ok: false, message: check.message };
    }
    const nick = check.nickname;

    if (isCloudMode()) {
      try {
        const res = await cloudFetch(TABLE_NAME, {
          method: "POST",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            nickname: nick,
            caretaker,
            max_stage: maxStage,
            max_combo: maxCombo
          })
        });
        if (!res.ok) {
          if (res.status === 409) {
            return { ok: false, message: "이미 등록된 닉네임입니다. 다른 이름을 입력해 주세요." };
          }
          return { ok: false, message: "서버 등록 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };
        }
      } catch (_) {
        // 네트워크 오류 시 로컬 등록으로 폴백
      }
    }

    const board = loadLocalBoard();
    board.push({
      nickname: nick,
      caretaker,
      maxStage,
      maxCombo,
      updatedAt: Date.now()
    });
    saveLocalBoard(board);
    return { ok: true, nickname: nick };
  }

  async function submitScore({ nickname, caretaker, maxStage, maxCombo }) {
    const nick = normalizeNickname(nickname);
    if (!nick) return;

    const board = loadLocalBoard();
    const idx = board.findIndex((r) => r.nickname.toLowerCase() === nick.toLowerCase());
    if (idx >= 0) {
      board[idx].caretaker = caretaker || board[idx].caretaker;
      board[idx].maxStage = Math.max(board[idx].maxStage || 0, maxStage || 0);
      board[idx].maxCombo = Math.max(board[idx].maxCombo || 0, maxCombo || 0);
      board[idx].updatedAt = Date.now();
    } else {
      board.push({
        nickname: nick,
        caretaker: caretaker || "uncle",
        maxStage: maxStage || 0,
        maxCombo: maxCombo || 0,
        updatedAt: Date.now()
      });
    }
    saveLocalBoard(board);

    if (isCloudMode()) {
      try {
        const patchRes = await cloudFetch(
          `${TABLE_NAME}?nickname_lower=eq.${encodeURIComponent(nick.toLowerCase())}`,
          {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify({
              caretaker: caretaker || "uncle",
              max_stage: maxStage || 0,
              max_combo: maxCombo || 0
            })
          }
        );
        if (patchRes.ok) {
          const updated = await patchRes.json();
          if (!updated || updated.length === 0) {
            await cloudFetch(TABLE_NAME, {
              method: "POST",
              headers: { Prefer: "return=minimal" },
              body: JSON.stringify({
                nickname: nick,
                caretaker: caretaker || "uncle",
                max_stage: maxStage || 0,
                max_combo: maxCombo || 0
              })
            });
          }
        }
      } catch (_) {
        // 무시
      }
    }
  }

  async function fetchTop10(kind = "stage") {
    if (isCloudMode()) {
      try {
        const order =
          kind === "combo"
            ? "max_combo.desc,max_stage.desc"
            : "max_stage.desc,max_combo.desc";
        const res = await cloudFetch(
          `${TABLE_NAME}?select=nickname,caretaker,max_stage,max_combo&order=${order}&limit=10`
        );
        if (res.ok) {
          const rows = await res.json();
          return rows.map((r) => ({
            nickname: r.nickname,
            caretaker: r.caretaker || "uncle",
            maxStage: Number(r.max_stage) || 0,
            maxCombo: Number(r.max_combo) || 0
          }));
        }
      } catch (_) {
        // 폴백
      }
    }

    const board = loadLocalBoard().slice();
    if (kind === "combo") {
      board.sort((a, b) => (b.maxCombo - a.maxCombo) || (b.maxStage - a.maxStage));
    } else {
      board.sort((a, b) => (b.maxStage - a.maxStage) || (b.maxCombo - a.maxCombo));
    }
    return board.slice(0, 10);
  }

  window.rankingManager = {
    isCloudMode,
    validateNicknameFormat,
    checkNicknameAvailable,
    registerNickname,
    submitScore,
    fetchTop10
  };
})();
