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

  function validateNicknameFormat(raw) {
    const nick = normalizeNickname(raw);
    if (nick.length < 2 || nick.length > 10) {
      return { ok: false, message: "닉네임은 2글자 이상 10글자 이하로 입력해 주세요." };
    }
    if (!/^[가-힣a-zA-Z0-9_]+$/.test(nick)) {
      return { ok: false, message: "한글, 영문, 숫자, 밑줄(_)만 사용할 수 있습니다." };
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
