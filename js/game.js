// 조카를 부탁해! 핵심 게임 엔진 (콤보/황금손, 돌발 이벤트, 3종 공간 테마, 코스튬 & 도감)
(function () {
  const STORAGE_KEY = "nephew_care_save_v1";

  // 1~9단계 순차 해금 로드맵 (5단계 시아 / 7단계 보스 태풍이 / 9단계 반려견 콩이) + 앞 단계 짧은 귀가시간
  const STAGE_CONFIGS = [
    {
      stage: 1,
      theme: "living",
      duration: 20,
      nephews: ["minjun"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: false,
      actionInterval: 2.7,
      messRate: 1.0,
      maxSpills: 1,
      maxScribbles: 0,
      spillCooldown: 10.0,
      scribbleCooldown: 10.0,
      rewardBase: 110,
      intro: "1단계 [거실 20초]: 첫째 민준의 장난감 폭격을 빠르게 정리하세요!"
    },
    {
      stage: 2,
      theme: "living",
      duration: 22,
      nephews: ["minjun", "dohyun"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: false,
      actionInterval: 3.1,
      messRate: 1.05,
      maxSpills: 2,
      maxScribbles: 0,
      spillCooldown: 9.0,
      scribbleCooldown: 10.0,
      rewardBase: 150,
      snackBonus: 15,
      intro: "2단계 [거실 22초]: 둘째 도현 합류! 간식과 주스 얼룩을 챙기세요!"
    },
    {
      stage: 3,
      theme: "kitchen",
      duration: 25,
      nephews: ["minjun", "dohyun"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: true,
      videoTargetMess: 42,
      actionInterval: 3.0,
      messRate: 1.1,
      maxSpills: 2,
      maxScribbles: 0,
      spillCooldown: 8.5,
      scribbleCooldown: 10.0,
      rewardBase: 200,
      intro: "3단계 [주방 25초]: 주방 테마 오픈! 엄빠 영상통화 점검을 통과하세요!"
    },
    {
      stage: 4,
      theme: "kitchen",
      duration: 28,
      nephews: ["minjun", "dohyun"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: true,
      videoTargetMess: 40,
      actionInterval: 2.9,
      messRate: 1.14,
      maxSpills: 2,
      maxScribbles: 0,
      spillCooldown: 8.5,
      scribbleCooldown: 10.0,
      rewardBase: 240,
      intro: "4단계 [주방 28초]: 노트북 컴퓨터 위험물 등장! 빠르게 막아내세요!"
    },
    {
      stage: 5,
      theme: "kidsroom",
      duration: 32,
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: true,
      videoTargetMess: 40,
      actionInterval: 3.4,
      messRate: 1.18,
      maxSpills: 2,
      maxScribbles: 2,
      spillCooldown: 8.5,
      scribbleCooldown: 8.0,
      rewardBase: 300,
      intro: "5단계 [아이방 32초]: 꼬마 화가 시아 합류! 벽 낙서를 톡톡 지우세요!"
    },
    {
      stage: 6,
      theme: "kidsroom",
      duration: 35,
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: false,
      hasBoss: false,
      hasVideoCall: true,
      videoTargetMess: 38,
      actionInterval: 3.2,
      messRate: 1.22,
      maxSpills: 2,
      maxScribbles: 2,
      spillCooldown: 8.0,
      scribbleCooldown: 8.0,
      rewardBase: 350,
      intro: "6단계 [아이방 35초]: 스탠드 에어컨 위험물 등장! 찬바람 주의!"
    },
    {
      stage: 7,
      theme: "living",
      duration: 38,
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: false,
      hasBoss: true,
      bossHp: 10,
      bossSpeed: 135,
      bossActionInterval: 6.2,
      hasVideoCall: true,
      videoTargetMess: 38,
      actionInterval: 3.3,
      messRate: 1.24,
      maxSpills: 2,
      maxScribbles: 2,
      spillCooldown: 8.0,
      scribbleCooldown: 8.0,
      rewardBase: 420,
      intro: "7단계 [보스전 38초]: 개구쟁이 대장 '태풍이' 첫 등장! 연타해 퇴장시키세요!"
    },
    {
      stage: 8,
      theme: "kitchen",
      duration: 40,
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: false,
      hasBoss: true,
      bossHp: 12,
      bossSpeed: 155,
      bossActionInterval: 5.8,
      hasVideoCall: true,
      videoTargetMess: 36,
      actionInterval: 3.1,
      messRate: 1.28,
      maxSpills: 3,
      maxScribbles: 3,
      spillCooldown: 7.5,
      scribbleCooldown: 7.5,
      rewardBase: 470,
      intro: "8단계 [주방 40초]: 바닥 동전 삼킴 위험 등장! 태풍이와 동시 방어!"
    },
    {
      stage: 9,
      theme: "kidsroom",
      duration: 42,
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: true,
      hasBoss: true,
      bossHp: 13,
      bossSpeed: 170,
      bossActionInterval: 5.5,
      hasVideoCall: true,
      videoTargetMess: 36,
      actionInterval: 3.0,
      messRate: 1.32,
      maxSpills: 3,
      maxScribbles: 3,
      spillCooldown: 7.5,
      scribbleCooldown: 7.5,
      rewardBase: 540,
      intro: "9단계 [아이방 42초]: 수호 반려견 '콩이' 합류! 콩이를 지키며 함께 버티세요!"
    }
  ];

  const NEPHEW_TEMPLATES = {
    minjun: { key: "minjun", name: "민준", specialty: "toy", speed: 74 },
    dohyun: { key: "dohyun", name: "도현", specialty: "snack", speed: 58 },
    sia: { key: "sia", name: "시아", specialty: "scribble", speed: 76 }
  };

  const UPGRADE_DEFS = [
    {
      id: "mop",
      name: "왕 스펀지 & 지우개",
      desc: "주스 흡수 및 벽 낙서 지우는 속도 크게 증가",
      baseCost: 250,
      stepCost: 250,
      maxLevel: 5
    },
    {
      id: "magnet",
      name: "대형 장난감 함",
      desc: "장난감 수납 인식 범위 및 정리 보너스 확대",
      baseCost: 250,
      stepCost: 250,
      maxLevel: 5
    },
    {
      id: "tv",
      name: "몽글삐약 TV 구독",
      desc: "만화 틀기 사용 시 울음 게이지 추가 진정 (-5%)",
      baseCost: 300,
      stepCost: 300,
      maxLevel: 5
    }
  ];

  const COSTUME_SLOTS = {
    head: "머리",
    face: "얼굴",
    neck: "목/리본",
    back: "등/날개",
    outfit: "한벌옷",
    shoes: "신발"
  };

  // 입문(500~1,400) -> 중급(1,600~4,500) -> 프리미엄(5,500~6,800) -> 최고급 한벌옷(10,000)
  const COSTUME_DEFS = [
    { id: "blush_star", slot: "face", name: "반짝이 볼 스티커", desc: "[얼굴] 양 볼에 붙이는 별 스티커", cost: 500 },
    { id: "bowtie", slot: "neck", name: "빨간 나비넥타이", desc: "[목/리본] 턱 아래 앙증맞은 나비넥타이", cost: 800 },
    { id: "glasses", slot: "face", name: "동글이 뿔테 안경", desc: "[얼굴] 똑똑해 보이는 동그란 안경", cost: 1100 },
    { id: "scarf", slot: "neck", name: "몽글 노란 스카프", desc: "[목/리본] 따뜻하고 귀여운 목도리", cost: 1300 },
    { id: "rain_boots", slot: "shoes", name: "노랑 오리 장화", desc: "[신발] 첨벙첨벙 귀여운 노란 오리 장화", cost: 1400 },
    { id: "dino", slot: "head", name: "초록 공룡 모자", desc: "[머리] 귀여운 공룡 뿔 모자 착용", cost: 1600 },
    { id: "bunny", slot: "head", name: "분홍 토끼 머리띠", desc: "[머리] 쫑긋 솟은 토끼 귀 머리띠", cost: 1800 },
    { id: "shades", slot: "face", name: "별빛 선글라스", desc: "[얼굴] 장난꾸러기 힙합 선글라스", cost: 2200 },
    { id: "bear_hat", slot: "head", name: "아기 곰돌이 비니", desc: "[머리] 포근한 갈색 곰돌이 귀 모자", cost: 2600 },
    { id: "bunny_slippers", slot: "shoes", name: "분홍 토끼 실내화", desc: "[신발] 토끼 귀가 쫑긋 달린 폭신한 실내화", cost: 2600 },
    { id: "cat_ears", slot: "head", name: "치즈 고양이 귀", desc: "[머리] 쫑긋 주황 고양이 귀 머리띠", cost: 3000 },
    { id: "mini_cape", slot: "back", name: "슈퍼 히어로 망토", desc: "[등/날개] 펄럭이는 하늘색 미니 망토", cost: 4200 },
    { id: "led_sneakers", slot: "shoes", name: "반짝이 LED 운동화", desc: "[신발] 걸을 때마다 무지개 빛이 번쩍이는 운동화", cost: 4500 },
    { id: "crown", slot: "head", name: "황금 미니 왕관", desc: "[머리] 반짝이는 꼬마 대장 왕관", cost: 5500 },
    { id: "rocket_boots", slot: "shoes", name: "로켓 부스터 부츠", desc: "[신발] 뒤축에서 불꽃이 튀는 미래형 로켓 부츠", cost: 6200 },
    { id: "angel_wings", slot: "back", name: "하얀 천사 날개", desc: "[등/날개] 팔랑팔랑 움직이는 천사 날개", cost: 6800 },
    { id: "dino_suit", slot: "outfit", name: "티라노 공룡 한벌옷", desc: "[한벌옷] 초록 공룡 후드와 살랑이는 꼬리 풀세트", cost: 10000 },
    { id: "astronaut_suit", slot: "outfit", name: "우주비행사 한벌옷", desc: "[한벌옷] 하얀 우주복과 반짝이는 우주 헬멧 풀세트", cost: 10000 },
    { id: "shark_suit", slot: "outfit", name: "아기 상어 한벌옷", desc: "[한벌옷] 하늘색 상어 지느러미와 이빨 후드 풀세트", cost: 10000 },
    { id: "bee_suit", slot: "outfit", name: "꿀벌 요정 한벌옷", desc: "[한벌옷] 노랑 줄무늬 꿀벌옷과 더듬이/날개 풀세트", cost: 10000 }
  ];

  const CODEX_DEFS = [
    { id: "toys10", name: "장난감 정리왕", desc: "장난감 10개 정리하기", stat: "toys", target: 10, reward: 60 },
    { id: "spills5", name: "스펀지 마스터", desc: "주스 얼룩 5회 흡수하기", stat: "spills", target: 5, reward: 60 },
    { id: "scribbles5", name: "벽지 수호자", desc: "벽 낙서 5회 지우기", stat: "scribbles", target: 5, reward: 60 },
    { id: "golden1", name: "황금손 각성", desc: "8콤보 황금손 모드 1회 발동", stat: "golden", target: 1, reward: 80 },
    { id: "call1", name: "영상통화 통과", desc: "엄빠 영상통화 불시 점검 성공", stat: "calls", target: 1, reward: 80 },
    { id: "fight1", name: "평화주의자", desc: "조카 형제 싸움 화해시키기", stat: "fights", target: 1, reward: 80 },
    { id: "tickle1", name: "간지럼 고수", desc: "황금 장난꾸러기 진정시키기", stat: "tickles", target: 1, reward: 80 },
    { id: "puppy1", name: "콩이 수호자", desc: "조카로부터 반려견 콩이 구출하기", stat: "puppies", target: 1, reward: 80 },
    { id: "boss1", name: "태풍이 제압", desc: "개구쟁이 보스 태풍이 진정시키기", stat: "bosses", target: 1, reward: 120 },
    { id: "ara1", name: "아라 낙서 방어", desc: "12단계+ 중간 보스 아라의 화면 낙서 모두 지우기", stat: "aras", target: 1, reward: 150 },
    { id: "blackout1", name: "정전 해결사", desc: "20단계+ 깜짝 정전 시 전등 스위치 켜기", stat: "blackouts", target: 1, reward: 160 },
    { id: "jiwoo1", name: "막내 지우 수호자", desc: "25단계+ 막내 아기 지우 3회 달래기", stat: "jiwoo", target: 3, reward: 220 }
  ];

  const CARETAKERS = {
    uncle: {
      id: "uncle",
      name: "삼촌",
      cleanBonus: 1.32,
      toyBonus: 3,
      cryRelief: 16,
      wantPatience: 7.0,
      cryRateMult: 1.0
    },
    aunt: {
      id: "aunt",
      name: "고모",
      cleanBonus: 1.0,
      toyBonus: 0,
      cryRelief: 24,
      wantPatience: 8.5,
      cryRateMult: 0.8
    }
  };

  const SNACKS = ["milk", "cookie", "berry"];
  const TOY_SHAPES = ["block", "ball", "bear"];
  const TOY_COLORS = ["#f0745d", "#54a0ff", "#f6c453", "#5bc4a8", "#a29bfe"];
  // 단계별 해금 위험물 5종 (실시간 게이지 상승을 공정한 압박 수준으로 조정)
  const DANGER_POINTS = [
    { kind: "outlet", minStage: 2, x: 340, y: 215, label: "콘센트에 손대려고 해요!", messPerSec: 1.6, cryPerSec: 1.1 },
    { kind: "plant", minStage: 2, x: 386, y: 238, label: "화분을 밀고 있어요!", messPerSec: 2.2, cryPerSec: 0.5 },
    { kind: "computer", minStage: 4, x: 82, y: 252, label: "컴퓨터를 막 누르고 있어요!", messPerSec: 1.9, cryPerSec: 1.0 },
    { kind: "aircon", minStage: 6, x: 136, y: 234, label: "에어컨을 만지고 있어요!", messPerSec: 1.5, cryPerSec: 2.0 },
    { kind: "coin", minStage: 8, x: 248, y: 495, label: "바닥 동전을 입에 넣으려 해요!", messPerSec: 1.6, cryPerSec: 3.2 }
  ];

  const canvas = document.getElementById("game-canvas");
  const renderer = new window.GameRenderer(canvas);
  const elStage = document.getElementById("hud-stage");
  const elTimerBox = document.getElementById("timer-box");
  const elTimer = document.getElementById("hud-timer");
  const elCoins = document.getElementById("hud-coins");
  const elMessBar = document.getElementById("mess-bar");
  const elMessText = document.getElementById("mess-text");
  const elCryBar = document.getElementById("cry-bar");
  const elCryText = document.getElementById("cry-text");
  const elToast = document.getElementById("toast-banner");

  const btnSound = document.getElementById("btn-sound");
  const btnSettings = document.getElementById("btn-settings");
  const bgmVolumeInput = document.getElementById("bgm-volume");
  const btnSkillTv = document.getElementById("btn-skill-tv");
  const btnSkillBot = document.getElementById("btn-skill-bot");
  const cdTv = document.getElementById("cd-tv");
  const cdBot = document.getElementById("cd-bot");

  const overlayOpening = document.getElementById("overlay-opening");
  const openingVideo = document.getElementById("opening-video");
  const openingCaption = document.getElementById("opening-caption");
  const openingProgressBar = document.getElementById("opening-progress-bar");
  const btnOpeningSound = document.getElementById("btn-opening-sound");
  const btnSkipOpening = document.getElementById("btn-skip-opening");
  const btnTapOpening = document.getElementById("btn-tap-opening");
  const btnReplayOpening = document.getElementById("btn-replay-opening");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayNickname = document.getElementById("overlay-nickname");
  const inputNickname = document.getElementById("input-nickname");
  const btnCheckNickname = document.getElementById("btn-check-nickname");
  const btnSaveNickname = document.getElementById("btn-save-nickname");
  const nicknameMsg = document.getElementById("nickname-msg");
  const overlayRanking = document.getElementById("overlay-ranking");
  const rankingMySummary = document.getElementById("ranking-my-summary");
  const rankingList = document.getElementById("ranking-list");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const overlayGuide = document.getElementById("overlay-guide");
  const guideCaretakerBadge = document.getElementById("guide-caretaker-badge");
  const chkSkipGuide = document.getElementById("chk-skip-guide");
  const btnGuideStart = document.getElementById("btn-guide-start");
  const btnGuideBack = document.getElementById("btn-guide-back");
  const overlayResult = document.getElementById("overlay-result");
  const overlayShop = document.getElementById("overlay-shop");
  const overlayPause = document.getElementById("overlay-pause");
  const pauseTitle = document.getElementById("pause-title");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRetry = document.getElementById("btn-pause-retry");
  const btnPauseExit = document.getElementById("btn-pause-exit");
  const btnResetProgress = document.getElementById("btn-reset-progress");

  const resultTitle = document.getElementById("result-title");
  const resultStars = document.getElementById("result-stars");
  const resultDesc = document.getElementById("result-desc");
  const resultReward = document.getElementById("result-reward");
  const btnNext = document.getElementById("btn-next");
  const btnRetry = document.getElementById("btn-retry");

  const shopCoins = document.getElementById("shop-coins");
  const shopList = document.getElementById("shop-list");

  function defaultSave() {
    return {
      nickname: "",
      stage: 1,
      maxClearedStage: 0,
      maxCombo: 0,
      coins: 0,
      caretaker: "uncle",
      skipGuide: false,
      upgrades: { mop: 0, magnet: 0, tv: 0 },
      extraSkills: { tv: 0, bot: 0 },
      costumes: [],
      equippedCostumes: { head: null, face: null, neck: null, back: null, outfit: null, shoes: null },
      stats: { toys: 0, spills: 0, scribbles: 0, golden: 0, calls: 0, fights: 0, tickles: 0, puppies: 0, bosses: 0, aras: 0, blackouts: 0, jiwoo: 0 },
      claimedCodex: []
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const base = defaultSave();
        const eq = { ...base.equippedCostumes, ...(p.equippedCostumes || {}) };
        if (p.equippedCostume) {
          const oldDef = COSTUME_DEFS.find((c) => c.id === p.equippedCostume);
          if (oldDef && !eq[oldDef.slot]) eq[oldDef.slot] = oldDef.id;
        }
        return {
          ...base,
          nickname: typeof p.nickname === "string" ? p.nickname.trim() : "",
          stage: p.stage || 1,
          maxClearedStage: Math.max(Number(p.maxClearedStage) || 0, Math.max(0, (p.stage || 1) - 1)),
          maxCombo: Number(p.maxCombo) || 0,
          coins: p.coins || 0,
          caretaker: p.caretaker === "aunt" ? "aunt" : "uncle",
          skipGuide: Boolean(p.skipGuide),
          upgrades: { ...base.upgrades, ...(p.upgrades || {}) },
          extraSkills: {
            tv: Math.min(3, Math.max(0, Number(p.extraSkills && p.extraSkills.tv) || 0)),
            bot: Math.min(3, Math.max(0, Number(p.extraSkills && p.extraSkills.bot) || 0))
          },
          costumes: Array.isArray(p.costumes) ? p.costumes : [],
          equippedCostumes: eq,
          stats: { ...base.stats, ...(p.stats || {}) },
          claimedCodex: Array.isArray(p.claimedCodex) ? p.claimedCodex : []
        };
      }
    } catch (_) {
      // 기본값 사용
    }
    return defaultSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {
      // 무시
    }
  }

  let saveData = loadSave();
  let currentShopTab = "upgrades";

  const state = {
    running: false,
    paused: false,
    stageConfig: STAGE_CONFIGS[0],
    equippedCostumes: { ...saveData.equippedCostumes },
    timeLeft: 20,
    feverThreshold: 10,
    messGauge: 0,
    cryGauge: 0,
    combo: 0,
    comboTimer: 0,
    goldenHandTimer: 0,
    bonusCoins: 0,
    nephews: [],
    toys: [],
    flyingToys: [],
    messes: [],
    particles: [],
    floatTexts: [],
    toyBox: { x: 372, y: 552, w: 112, h: 78 },
    pointer: { down: false, x: 0, y: 0, lastX: 0, lastY: 0 },
    dragItem: null,
    tvTimer: 0,
    tvCooldown: 0,
    botCooldown: 0,
    extraBought: { tv: 0, bot: 0 },
    spillCooldown: 0,
    scribbleCooldown: 0,
    feverTriggered: false,
    lastTickSec: 99,
    shakeTimer: 0,
    videoCallTriggered: false,
    videoCall: { active: false, timer: 0, maxTimer: 6, targetMess: 35 },
    fightCooldown: 0,
    fight: { active: false, x: 225, y: 390, tapsLeft: 4, pair: [] },
    tickleCooldown: 0,
    eventGapTimer: 0,
    puppy: { active: false, x: 90, y: 470, targetX: 90, targetY: 470, facing: 1, walkPhase: 0, fetchCooldown: 5, carryingToy: null, needRescue: false, rescueTimer: 0, rescueCooldown: 12, peaceBuff: 0 },
    boss: { active: false, defeated: false, x: 225, y: 320, targetX: 225, targetY: 320, speed: 135, walkPhase: 0, hp: 12, maxHp: 12, actionTimer: 4, hitFlash: 0, stunTimer: 0, hypeTimer: 0 },
    ara: { active: false, x: -80, y: 360, timer: 0, sprayTimer: 0, cooldown: 0, caughtTimer: 0 },
    screenPaints: [],
    blackout: { active: false, cooldown: 999, switchX: 412, switchY: 168 },
    doorbell: { active: false, timer: 0, cooldown: 999, x: 52, y: 120 },
    jiwoo: { active: false, x: 76, y: 540, state: "happy", mission: null, tapsLeft: 0, timer: 0, cooldown: 999, happyTimer: 0, hitAnim: 0 },
    robot: { active: false, x: 225, y: 540, timer: 0 },
    toastTimer: 0,
    idSeq: 1
  };

  function getStageConfig(stageNum) {
    if (stageNum <= STAGE_CONFIGS.length) {
      return STAGE_CONFIGS[stageNum - 1];
    }
    const extra = stageNum - STAGE_CONFIGS.length;
    const themes = ["living", "kitchen", "kidsroom"];
    const themes20 = ["sunset", "living", "kitchen", "kidsroom"];
    const theme = stageNum >= 20 ? themes20[(stageNum - 20) % themes20.length] : themes[(stageNum - 1) % themes.length];
    return {
      stage: stageNum,
      theme,
      duration: Math.min(55, 42 + extra * 2),
      nephews: ["minjun", "dohyun", "sia"],
      hasPuppy: true,
      hasBoss: true,
      hasAra: stageNum >= 12,
      hasBlackout: stageNum >= 20,
      hasDoorbell: stageNum >= 20,
      hasJiwoo: stageNum >= 25,
      hasVideoCall: true,
      videoTargetMess: Math.max(32, 36 - Math.floor(extra / 2)),
      bossHp: Math.min(20, 13 + extra),
      bossSpeed: Math.min(245, 170 + extra * 14),
      bossActionInterval: Math.max(4.4, 5.5 - extra * 0.15),
      actionInterval: Math.max(2.15, 3.0 - extra * 0.14),
      messRate: Math.min(1.65, 1.32 + extra * 0.05),
      maxSpills: 3,
      maxScribbles: 3,
      spillCooldown: Math.max(5.5, 7.5 - extra * 0.25),
      scribbleCooldown: Math.max(5.5, 7.5 - extra * 0.25),
      rewardBase: 540 + extra * 80,
      intro:
        stageNum >= 25
          ? `${stageNum}단계 [막내 지우 합류]: 울음 난이도 상승! 보행기의 막내 지우를 달래주세요!`
          : stageNum >= 20
            ? `${stageNum}단계 [시즌 2 노을 거실]: 깜짝 정전 스위치 & 초인종 택배 찬스 오픈!`
            : stageNum >= 12
              ? `${stageNum}단계 [중간 보스 아라 출현]: 화면 페인트 낙서를 클릭해 지우세요!`
              : `${stageNum}단계 (${Math.min(55, 42 + extra * 2)}초): 콩이와 함께 초고속 태풍이 & 조카들을 막아내세요!`
    };
  }

  function showToast(msg, duration = 2.4) {
    elToast.textContent = msg;
    elToast.classList.remove("hidden");
    state.toastTimer = duration;
  }

  function addParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 26,
        size: 3 + Math.random() * 4.2,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function addFloatText(x, y, text, color = "#4d3522") {
    state.floatTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
  }

  function addStat(key, amount = 1) {
    saveData.stats[key] = (saveData.stats[key] || 0) + amount;
  }

  function awardInstantCoins(amount, x, y) {
    saveData.coins += amount;
    state.bonusCoins += amount;
    elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
    if (x !== undefined) {
      addFloatText(x, y, `+${amount}원`, "#d98200");
    }
  }

  // 연속 정리 콤보 & 8콤보 황금손 모드 발동!
  function registerCombo(x, y) {
    state.combo += 1;
    state.comboTimer = 5.0;
    if (state.combo > (saveData.maxCombo || 0)) {
      saveData.maxCombo = state.combo;
      persistSave();
    }
    if (state.combo >= 2) {
      window.soundManager.playComboHit(state.combo);
    }
    if (state.goldenHandTimer > 0) {
      awardInstantCoins(10, x, y - 22);
    }
    if (state.combo > 0 && state.combo % 8 === 0 && state.goldenHandTimer <= 0) {
      state.goldenHandTimer = 5.5;
      addStat("golden", 1);
      window.soundManager.playGoldenHand();
      addParticles(225, 310, "#ffd24c", 20);
      showToast("8콤보 달성! 5.5초간 황금손 발동! 정리 효과 2배 + 보너스 수고비!", 2.5);
    }
  }

  function resetCombo() {
    state.combo = 0;
    state.comboTimer = 0;
  }

  function startStage(stageNum) {
    window.soundManager.init();
    const cfg = getStageConfig(stageNum);
    state.stageConfig = cfg;
    state.equippedCostumes = { ...saveData.equippedCostumes };
    state.running = true;
    state.paused = false;
    state.timeLeft = cfg.duration;
    state.feverThreshold = cfg.duration <= 25 ? 10 : cfg.duration <= 30 ? 12 : 15;
    state.messGauge = 0;
    state.cryGauge = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.goldenHandTimer = 0;
    state.bonusCoins = 0;
    state.toys = [];
    state.flyingToys = [];
    state.messes = [];
    state.particles = [];
    state.floatTexts = [];
    state.dragItem = null;
    state.tvTimer = 0;
    state.tvCooldown = 0;
    state.botCooldown = 0;
    state.extraBought = { tv: 0, bot: 0 };
    state.spillCooldown = 4.5;
    state.scribbleCooldown = 4.0;
    state.feverTriggered = false;
    state.lastTickSec = 99;
    state.shakeTimer = 0;
    state.videoCallTriggered = false;
    state.videoCall = { active: false, timer: 0, maxTimer: 6, targetMess: 38 };
    state.fightCooldown = 9.0;
    state.fight = { active: false, x: 225, y: 390, tapsLeft: 4, pair: [] };
    state.tickleCooldown = 11.0;
    state.eventGapTimer = 5.0;
    state.puppy = {
      active: Boolean(cfg.hasPuppy),
      x: 92,
      y: 485,
      targetX: 140,
      targetY: 460,
      facing: 1,
      walkPhase: 0,
      fetchCooldown: 4.5,
      carryingToy: null,
      needRescue: false,
      rescueTimer: 0,
      rescueCooldown: 10.0,
      peaceBuff: 0
    };
    // 단계별 설정된 태풍이 체력/속도 적용
    const bossHp = cfg.bossHp || 12;
    const bossSpeed = cfg.bossSpeed || Math.min(275, 130 + Math.max(0, cfg.stage - 4) * 32);
    state.boss = {
      active: Boolean(cfg.hasBoss),
      defeated: false,
      x: 225,
      y: 310,
      targetX: 290,
      targetY: 360,
      speed: bossSpeed,
      walkPhase: 0,
      hp: bossHp,
      maxHp: bossHp,
      actionTimer: cfg.bossActionInterval || 5.8,
      hitFlash: 0,
      stunTimer: 0,
      hypeTimer: 0
    };
    state.ara = {
      active: false,
      x: -80,
      y: 350,
      timer: 0,
      sprayTimer: 0,
      cooldown: cfg.hasAra ? 7.5 : 999,
      caughtTimer: 0
    };
    state.screenPaints = [];
    state.blackout = {
      active: false,
      cooldown: cfg.hasBlackout ? 9.5 : 999,
      switchX: 412,
      switchY: 168
    };
    state.doorbell = {
      active: false,
      timer: 0,
      cooldown: cfg.hasDoorbell ? 13.5 : 999,
      x: 54,
      y: 118
    };
    state.jiwoo = {
      active: Boolean(cfg.hasJiwoo),
      x: 76,
      y: 540,
      state: "happy",
      mission: null,
      tapsLeft: 0,
      timer: 0,
      cooldown: cfg.hasJiwoo ? 5.5 : 999,
      happyTimer: 0,
      hitAnim: 0
    };
    state.robot = { active: false, x: 225, y: 540, timer: 0 };

    // 단계가 올라갈수록 조카들의 이동 속도 완만하게 가속 (+7%/단계, 최대 1.85배)
    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    const stageSpeedMult = Math.min(1.85, 1 + (cfg.stage - 1) * 0.07);
    const stagePatience = Math.max(5.5, ct.wantPatience - Math.max(0, cfg.stage - 5) * 0.2);
    state.nephews = cfg.nephews.map((key, idx) => {
      const tpl = NEPHEW_TEMPLATES[key];
      const startX = 115 + idx * 105;
      const startY = 345 + (idx % 2) * 55;
      return {
        id: idx + 1,
        ...tpl,
        speed: Math.round(tpl.speed * stageSpeedMult),
        x: startX,
        y: startY,
        targetX: startX,
        targetY: startY,
        facing: 1,
        isMoving: false,
        walkPhase: idx * 2,
        stepDustTimer: 0.3,
        actionTimer: Math.max(1.0, 2.0 - (cfg.stage - 1) * 0.1) + idx * 1.1,
        want: null,
        wantTimer: 0,
        wantMax: stagePatience,
        isCrying: false,
        dangerTimer: 0,
        dangerKind: null,
        dangerTouched: false,
        dangerTickTimer: 0,
        tickleTimer: 0,
        tickleLeft: 0,
        watchingTv: false,
        tvArrived: false,
        mischiefTimer: 0
      };
    });

    spawnToy(140, 415, true);
    spawnToy(255, 450, true);

    // 라운드 초반부터 울음/간식 텐션이 바로 살아나도록 첫 조카(2단계 이상은 도현 우선)에게 초기 간식 요구 부여
    const firstHungry = state.nephews.find((n) => n.key === "dohyun") || state.nephews[0];
    if (firstHungry) {
      firstHungry.want = SNACKS[Math.floor(Math.random() * SNACKS.length)];
      firstHungry.wantMax = ct.wantPatience;
      firstHungry.wantTimer = ct.wantPatience * 0.75;
    }

    overlayTitle.classList.add("hidden");
    overlayNickname.classList.add("hidden");
    overlayRanking.classList.add("hidden");
    overlayGuide.classList.add("hidden");
    overlayResult.classList.add("hidden");
    overlayShop.classList.add("hidden");
    overlayPause.classList.add("hidden");

    updateHud();
    showToast(cfg.intro, 3.0);
    window.soundManager.playBgm("normal", false);
    if (cfg.hasBoss) {
      setTimeout(() => window.soundManager.playBossAppear(), 250);
    } else if (cfg.hasPuppy) {
      setTimeout(() => window.soundManager.playPuppyBark(), 350);
    }
  }

  function spawnToy(x, y, silent = false) {
    if (state.toys.length >= 10) return;
    state.toys.push({
      id: state.idSeq++,
      x: Math.max(40, Math.min(310, x)),
      y: Math.max(255, Math.min(560, y)),
      shape: TOY_SHAPES[Math.floor(Math.random() * TOY_SHAPES.length)],
      color: TOY_COLORS[Math.floor(Math.random() * TOY_COLORS.length)]
    });
    if (!silent) {
      state.messGauge = Math.min(100, state.messGauge + 2.2);
      window.soundManager.playToyThrow();
    }
  }

  function spawnMess(kind, x, y) {
    const isScribble = kind === "scribble";
    if (!isScribble) {
      const currentSpills = state.messes.filter((m) => m.kind === "spill").length;
      if (currentSpills >= state.stageConfig.maxSpills || state.spillCooldown > 0) {
        return false;
      }
      state.spillCooldown = state.stageConfig.spillCooldown;
    } else {
      const currentScribbles = state.messes.filter((m) => m.kind === "scribble").length;
      if (currentScribbles >= state.stageConfig.maxScribbles || state.scribbleCooldown > 0) {
        return false;
      }
      state.scribbleCooldown = state.stageConfig.scribbleCooldown;
    }

    const scribbleSpots = [
      { x: 76, y: 146 },
      { x: 318, y: 118 },
      { x: 365, y: 132 }
    ];
    const spot = scribbleSpots[Math.floor(Math.random() * scribbleSpots.length)];
    const mx = isScribble ? spot.x + (Math.random() * 20 - 10) : Math.max(76, Math.min(295, x));
    const my = isScribble ? spot.y + (Math.random() * 14 - 7) : Math.max(295, Math.min(500, y));

    state.messes.push({
      id: state.idSeq++,
      kind,
      x: mx,
      y: my,
      hp: 100,
      maxHp: 100,
      spawnAnim: isScribble ? 0 : 1.0,
      spongeAnim: 0
    });

    if (!isScribble) {
      state.messGauge = Math.min(100, state.messGauge + 4.5);
      addParticles(mx, my, "#ffa524", 12);
      addParticles(mx, my, "#ffe082", 6);
      window.soundManager.playJuiceSplash();
    } else {
      state.messGauge = Math.min(100, state.messGauge + 4.0);
      window.soundManager.playCrayonScribble();
    }
    return true;
  }

  function triggerNephewAction(n) {
    if (n.tickleTimer > 0 || (state.fight.active && state.fight.pair.includes(n))) return;
    const roll = Math.random();
    n.mischiefTimer = 1.4;

    // 0. 돌발 이벤트 동시 폭주 방지 체크
    const busyEvent =
      state.eventGapTimer > 0 ||
      state.timeLeft <= 5 ||
      state.fight.active ||
      state.puppy.needRescue ||
      state.nephews.some((o) => o.tickleTimer > 0 || o.dangerTimer > 0);

    // 0-1. 돌발 이벤트: 황금 장난꾸러기 (간지럽히기 보스)
    if (!busyEvent && state.tickleCooldown <= 0 && roll > 0.87) {
      n.tickleTimer = 7.5;
      n.tickleLeft = 4;
      state.tickleCooldown = 20.0;
      state.eventGapTimer = 4.5;
      showToast(`${n.name} 황금 폭주! 4번 간지럽혀 보너스를 챙기세요!`, 2.4);
      window.soundManager.playGoldenHand();
      return;
    }

    // 0-2. 돌발 이벤트: 조카 형제 싸움 말리기 (2명 이상일 때)
    if (
      !busyEvent &&
      state.nephews.length >= 2 &&
      state.fightCooldown <= 0 &&
      state.tvTimer <= 0 &&
      roll > 0.74 &&
      roll <= 0.87
    ) {
      const other = state.nephews.find((o) => o !== n && o.dangerTimer <= 0 && o.tickleTimer <= 0);
      if (other) {
        state.fight = { active: true, x: 210, y: 385, tapsLeft: 4, pair: [n, other] };
        state.fightCooldown = 22.0;
        state.eventGapTimer = 4.5;
        n.targetX = 186;
        n.targetY = 385;
        other.targetX = 234;
        other.targetY = 385;
        showToast("형제 싸움 발생! 빠르게 4번 터치해 화해시키세요!", 2.4);
        window.soundManager.playFightZap();
        return;
      }
    }

    // 1. 위험 구역(콘센트/화분/컴퓨터/에어컨/동전) 돌진 — 고단계 과부하 방지 상한 적용
    const stageNum = state.stageConfig.stage;
    const maxConcurrentDangers = stageNum >= 8 ? 2 : 1;
    const activeDangers = state.nephews.filter((other) => other.dangerTimer > 0).length;
    const dangerChance = Math.min(0.34, 0.18 + Math.max(0, stageNum - 2) * 0.02);
    const unlockedDangers = DANGER_POINTS.filter((d) => stageNum >= d.minStage);
    if (unlockedDangers.length > 0 && n.dangerTimer <= 0 && activeDangers < maxConcurrentDangers && roll < dangerChance) {
      const dp = unlockedDangers[Math.floor(Math.random() * unlockedDangers.length)];
      n.targetX = dp.x;
      n.targetY = dp.y;
      n.dangerKind = dp.kind;
      n.dangerTouched = false;
      n.dangerTickTimer = 0;
      n.dangerTimer = Math.max(5.5, 7.6 - Math.max(0, stageNum - 3) * 0.22);
      showToast(`${n.name}: ${dp.label} 빨리 눌러 막으세요!`, 2.2);
      if (dp.kind === "outlet" || dp.kind === "computer") window.soundManager.playDangerElectric();
      else window.soundManager.playDangerWobble();
      return;
    }

    // 2. 간식 요구 및 돌발 떼쓰기 울음
    const activeWants = state.nephews.filter((other) => other.want !== null).length;
    const maxWants = 2;
    if (!n.want && activeWants < maxWants && roll < (n.specialty === "snack" ? 0.65 : 0.42)) {
      const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
      const stagePatience = Math.max(5.5, ct.wantPatience - Math.max(0, stageNum - 5) * 0.2);
      n.want = SNACKS[Math.floor(Math.random() * SNACKS.length)];
      n.wantMax = stagePatience;
      if (Math.random() < Math.min(0.5, 0.3 + Math.max(0, stageNum - 4) * 0.025)) {
        n.wantTimer = 0;
        n.isCrying = true;
        addFloatText(n.x, n.y - 46, "응애~! 간식 줘요!", "#e84c4c");
      } else {
        n.wantTimer = n.wantMax;
        n.isCrying = false;
      }
      window.soundManager.playBabyCry();
      return;
    }

    // 3. 벽 낙서
    if (n.specialty === "scribble" && roll < 0.58) {
      if (spawnMess("scribble", n.x, 140)) {
        addFloatText(n.x, n.y - 46, "쓱싹 낙서!", "#2b6cb0");
        return;
      }
    }

    // 4. 주스 쏟기
    const spillChance = n.specialty === "snack" ? 0.36 : 0.18;
    if (roll < spillChance) {
      if (spawnMess("spill", n.x + (Math.random() * 44 - 22), n.y + 24)) {
        addFloatText(n.x, n.y - 46, "앗! 주스를 쏟았어!", "#d96b00");
        return;
      }
    }

    // 5. 장난감 투척
    spawnToy(n.x + (Math.random() * 80 - 40), n.y + (Math.random() * 60 - 20));
    addFloatText(n.x, n.y - 46, "장난감 휙!", "#b5651d");
  }

  function update(dt) {
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) {
        elToast.classList.add("hidden");
      }
    }

    if (!state.running || state.paused) return;

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishStage(true);
      return;
    }

    // 콤보 & 황금손 타이머
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
      }
    }
    if (state.goldenHandTimer > 0) {
      state.goldenHandTimer = Math.max(0, state.goldenHandTimer - dt);
    }

    // 돌발 이벤트 쿨타임
    if (state.spillCooldown > 0) state.spillCooldown = Math.max(0, state.spillCooldown - dt);
    if (state.scribbleCooldown > 0) state.scribbleCooldown = Math.max(0, state.scribbleCooldown - dt);
    if (state.fightCooldown > 0) state.fightCooldown = Math.max(0, state.fightCooldown - dt);
    if (state.tickleCooldown > 0) state.tickleCooldown = Math.max(0, state.tickleCooldown - dt);
    if (state.eventGapTimer > 0) state.eventGapTimer = Math.max(0, state.eventGapTimer - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

    // 엄빠 영상통화 불시 점검 (라운드 중반 1회 발동)
    const callTriggerTime = Math.max(state.feverThreshold + 2, state.stageConfig.duration * 0.62);
    if (
      state.stageConfig.hasVideoCall &&
      !state.videoCallTriggered &&
      state.timeLeft <= callTriggerTime &&
      state.timeLeft > state.feverThreshold
    ) {
      const targetMess = state.stageConfig.videoTargetMess || 38;
      state.videoCallTriggered = true;
      state.videoCall = { active: true, timer: 6.0, maxTimer: 6.0, targetMess };
      window.soundManager.playPhoneRing();
      showToast(`엄빠 영상통화! 6초 안에 난장판 ${targetMess}% 이하 유지!`, 2.5);
    }

    if (state.videoCall.active) {
      state.videoCall.timer -= dt;
      if (state.videoCall.timer <= 0) {
        state.videoCall.active = false;
        if (state.messGauge <= state.videoCall.targetMess) {
          addStat("calls", 1);
          awardInstantCoins(100, 225, 220);
          state.messGauge = Math.max(0, state.messGauge - 10);
          state.cryGauge = Math.max(0, state.cryGauge - 10);
          addParticles(225, 210, "#ffd24c", 18);
          showToast("엄빠 안심 통과! 보너스 수고비 +100원!", 2.4);
          window.soundManager.playCoinBuy();
        } else {
          state.messGauge = Math.min(100, state.messGauge + 10);
          state.shakeTimer = 0.25;
          showToast("엄빠 잔소리 폭탄! 난장판 +10%", 2.2);
          window.soundManager.playAccident();
        }
      }
    }

    // 귀가 임박 피버타임 (단계 길이에 따라 10초/12초/15초 전 발동)
    if (state.timeLeft <= state.feverThreshold && !state.feverTriggered) {
      state.feverTriggered = true;
      window.soundManager.playFeverStart();
      window.soundManager.playBgm("fever", true);
      showToast(`엄빠 귀가 ${state.feverThreshold}초 전! 서둘러 정리하세요!`, 2.4);
    }
    const curSec = Math.ceil(state.timeLeft);
    if (curSec <= 5 && curSec > 0 && curSec !== state.lastTickSec) {
      state.lastTickSec = curSec;
      window.soundManager.playTick();
    }

    if (state.tvTimer > 0) {
      state.tvTimer = Math.max(0, state.tvTimer - dt);
      if (state.tvTimer === 0) {
        state.tvCooldown = 15;
        state.nephews.forEach((n) => {
          n.watchingTv = false;
          n.tvArrived = false;
        });
      }
    } else if (state.tvCooldown > 0) {
      state.tvCooldown = Math.max(0, state.tvCooldown - dt);
    }
    if (!state.robot.active && state.botCooldown > 0) {
      state.botCooldown = Math.max(0, state.botCooldown - dt);
    }

    state.messes.forEach((m) => {
      if (m.spawnAnim > 0) m.spawnAnim = Math.max(0, m.spawnAnim - dt * 2.4);
      if (m.spongeAnim > 0) m.spongeAnim = Math.max(0, m.spongeAnim - dt * 3.8);
    });

    // 황금손 원터치로 수납함으로 날아가는 장난감 업데이트
    for (let i = state.flyingToys.length - 1; i >= 0; i--) {
      const ft = state.flyingToys[i];
      ft.x += (state.toyBox.x - ft.x) * Math.min(1, dt * 14);
      ft.y += (state.toyBox.y - ft.y) * Math.min(1, dt * 14);
      if (Math.hypot(ft.x - state.toyBox.x, ft.y - state.toyBox.y) < 18) {
        state.flyingToys.splice(i, 1);
        addParticles(state.toyBox.x, state.toyBox.y - 10, "#ffd24c", 8);
      }
    }

    // 로봇청소기
    if (state.robot.active) {
      state.robot.timer -= dt;
      if (state.robot.timer <= 0) {
        state.robot.active = false;
        state.robot.timer = 0;
        state.botCooldown = 15;
      } else {
        const target = state.toys[0] || state.messes.find((m) => m.kind === "spill");
        if (target) {
          const dx = target.x - state.robot.x;
          const dy = target.y - state.robot.y;
          const dist = Math.hypot(dx, dy) || 1;
          const step = 225 * dt;
          if (dist <= step + 20) {
            if (state.toys.includes(target)) {
              state.toys = state.toys.filter((t) => t !== target);
              addStat("toys", 1);
              state.messGauge = Math.max(0, state.messGauge - 3.2);
              addParticles(target.x, target.y, "#5bc4a8", 6);
              window.soundManager.playRobotSuck();
            } else {
              state.messes = state.messes.filter((m) => m !== target);
              addStat("spills", 1);
              state.messGauge = Math.max(0, state.messGauge - 4.5);
              addParticles(target.x, target.y, "#74b9ff", 8);
              window.soundManager.playRobotSuck();
            }
          } else {
            state.robot.x += (dx / dist) * step;
            state.robot.y += (dy / dist) * step;
          }
        } else {
          state.robot.x += (225 - state.robot.x) * dt * 2;
          state.robot.y += (420 - state.robot.y) * dt * 2;
        }
      }
    }

    // 4-2. 반려견 '콩이' AI (장난감 물어다 주기 + 울음 진정 + 꼬리 잡기 구출 미션)
    if (state.puppy.active) {
      const p = state.puppy;
      if (p.peaceBuff > 0) p.peaceBuff = Math.max(0, p.peaceBuff - dt);
      if (p.rescueCooldown > 0) p.rescueCooldown = Math.max(0, p.rescueCooldown - dt);
      if (p.fetchCooldown > 0) p.fetchCooldown = Math.max(0, p.fetchCooldown - dt);

      if (p.needRescue) {
        p.rescueTimer -= dt;
        if (p.rescueTimer <= 0) {
          p.needRescue = false;
          state.messGauge = Math.min(100, state.messGauge + 12);
          state.shakeTimer = 0.22;
          addFloatText(p.x, p.y - 26, "깨갱! +12%", "#e84c4c");
          window.soundManager.playPuppyBark();
        }
      } else {
        // 가끔 조카가 콩이 꼬리를 잡으려 함 (다른 돌발 이벤트와 겹치지 않게 제어)
        if (
          p.rescueCooldown <= 0 &&
          state.eventGapTimer <= 0 &&
          !state.fight.active &&
          !p.carryingToy &&
          state.tvTimer <= 0 &&
          state.timeLeft > 6 &&
          Math.random() < 0.014
        ) {
          p.needRescue = true;
          p.rescueTimer = 7.0;
          p.rescueCooldown = 19.0;
          state.eventGapTimer = 4.5;
          showToast("콩이가 꼬리를 잡혔어요! 빠르게 터치해 구출하세요!", 2.4);
          window.soundManager.playPuppyBark();
        }

        // 장난감 물어다 수납함에 넣기 도우미
        if (p.carryingToy) {
          p.targetX = state.toyBox.x - 16;
          p.targetY = state.toyBox.y - 8;
          if (Math.hypot(p.targetX - p.x, p.targetY - p.y) < 22) {
            p.carryingToy = null;
            p.fetchCooldown = 6.5;
            addStat("toys", 1);
            state.messGauge = Math.max(0, state.messGauge - 2.0);
            addParticles(state.toyBox.x, state.toyBox.y - 10, "#ffd24c", 6);
            addFloatText(p.x, p.y - 26, "멍! 정리 도왔어요!", "#218c74");
            window.soundManager.playToyBoxDrop();
          }
        } else if (p.fetchCooldown <= 0 && state.toys.length > 0) {
          const t = state.toys[0];
          p.targetX = t.x;
          p.targetY = t.y;
          if (Math.hypot(t.x - p.x, t.y - p.y) < 20) {
            state.toys = state.toys.filter((item) => item !== t);
            p.carryingToy = t;
            window.soundManager.playPuppyBark();
          }
        } else {
          // 우는 조카가 있으면 옆에서 달래주기
          const cryingNephew = state.nephews.find((n) => n.isCrying);
          if (cryingNephew) {
            p.targetX = cryingNephew.x - 28;
            p.targetY = cryingNephew.y + 18;
            state.cryGauge = Math.max(0, state.cryGauge - 1.6 * dt);
          } else if (Math.hypot(p.targetX - p.x, p.targetY - p.y) < 10) {
            p.targetX = 65 + Math.random() * 250;
            p.targetY = 310 + Math.random() * 210;
          }
        }

        const pdx = p.targetX - p.x;
        const pdy = p.targetY - p.y;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist > 4) {
          p.facing = pdx >= 0 ? 1 : -1;
          p.walkPhase += dt * 13;
          p.x += (pdx / pdist) * 95 * dt;
          p.y += (pdy / pdist) * 95 * dt;
        }
      }
    }

    // 4-3. 개구쟁이 보스 '태풍이' AI (장난감 3연발 폭격 & 동생 선동)
    if (state.boss.active && !state.boss.defeated) {
      const b = state.boss;
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.stunTimer > 0) b.stunTimer = Math.max(0, b.stunTimer - dt);
      if (b.hypeTimer > 0) b.hypeTimer = Math.max(0, b.hypeTimer - dt);

      if (b.stunTimer <= 0) {
        const bdx = b.targetX - b.x;
        const bdy = b.targetY - b.y;
        const bdist = Math.hypot(bdx, bdy);
        if (bdist > 10) {
          b.walkPhase += dt * (b.speed * 0.11);
          b.x += (bdx / bdist) * b.speed * dt;
          b.y += (bdy / bdist) * b.speed * dt;
        } else {
          b.targetX = 68 + Math.random() * 274;
          b.targetY = 265 + Math.random() * 220;
        }

        b.actionTimer -= dt;
        if (b.actionTimer <= 0) {
          b.actionTimer = state.stageConfig.bossActionInterval || 6.0;
          if (Math.random() < 0.65) {
            // 패턴 1: 장난감 3연발 부채꼴 폭격!
            [-42, 0, 42].forEach((ox) => {
              spawnToy(b.x + ox, b.y + 30 + (Math.random() * 26 - 13));
            });
            addFloatText(b.x, b.y - 54, "태풍이: 장난감 3연발이다~!", "#e63946");
          } else {
            // 패턴 2: 동생 선동!
            b.hypeTimer = 4.0;
            addFloatText(b.x, b.y - 54, "동생들아 다 같이 놀자!!", "#ff6b35");
            window.soundManager.playBossAppear();
          }
        }
      }
    }

    // 4-4. 12단계+ 중간 보스 '낙서 대장 아라' 전체 화면 페인트 테러 AI (단계별 도망/살포 가속)
    if (state.stageConfig.hasAra) {
      const a = state.ara;
      const araLv = Math.max(0, state.stageConfig.stage - 12);
      const araSpeed = Math.min(320, 148 + araLv * 20);
      const sprayInterval = Math.max(0.22, 0.55 - araLv * 0.04);
      const waveFreq = Math.min(8.5, 5.2 + araLv * 0.35);

      if (a.caughtTimer > 0) {
        a.caughtTimer = Math.max(0, a.caughtTimer - dt);
      }
      if (a.active) {
        a.timer -= dt;
        a.x += araSpeed * dt;
        a.y += Math.sin((3.5 - a.timer) * waveFreq) * 32 * dt;
        // 움직이면서 무지개 페인트 물방울 파티클 흩날림
        if (Math.random() < 0.55) {
          const pColors = ["#ff6b9d", "#ffd93d", "#4ecdc4", "#a29bfe"];
          addParticles(a.x + 35, a.y - 30, pColors[Math.floor(Math.random() * pColors.length)], 2);
        }
        a.sprayTimer -= dt;
        if (a.sprayTimer <= 0 && state.screenPaints.length < 5) {
          a.sprayTimer = sprayInterval;
          const kinds = ["roller", "splat", "doodle"];
          state.screenPaints.push({
            id: state.idSeq++,
            kind: kinds[state.screenPaints.length % kinds.length],
            x: 85 + Math.random() * 280,
            y: 160 + Math.random() * 340,
            angle: (Math.random() - 0.5) * 0.45,
            hp: 2,
            maxHp: 2,
            hitAnim: 0
          });
          window.soundManager.playAraSpray();
        }
        if (a.timer <= 0 || a.x > 530) {
          a.active = false;
        }
      } else if (state.screenPaints.length === 0 && state.timeLeft > 8) {
        a.cooldown -= dt;
        if (a.cooldown <= 0) {
          a.active = true;
          a.x = -40;
          a.y = 330 + Math.random() * 70;
          a.timer = 3.5;
          a.sprayTimer = Math.max(0.18, 0.35 - araLv * 0.02);
          a.cooldown = Math.max(11.5, 16.5 - araLv * 0.6);
          showToast("중간 보스 아라 출현! 화면 페인트 낙서를 클릭해 지우세요!", 2.6);
          window.soundManager.playAraAppear();
        }
      }
    }

    // 전체 화면 페인트 낙서 방치 시 난장판 소폭 상승 및 피격 애니메이션 감소
    if (state.screenPaints.length > 0) {
      state.messGauge = Math.min(100, state.messGauge + state.screenPaints.length * 0.75 * dt);
      state.screenPaints.forEach((p) => {
        if (p.hitAnim > 0) p.hitAnim = Math.max(0, p.hitAnim - dt * 4);
      });
    }

    // 4-5. 20단계+ 깜짝 정전 이벤트 (불 꺼짐 -> 오른쪽 벽 스위치 클릭)
    let extraCrying = 0;
    if (state.stageConfig.hasBlackout) {
      const bo = state.blackout;
      if (bo.active) {
        extraCrying += 1.25;
      } else if (state.timeLeft > 7) {
        bo.cooldown -= dt;
        if (bo.cooldown <= 0) {
          bo.active = true;
          bo.cooldown = 16.5;
          showToast("깜짝 정전! 오른쪽 벽 전등 스위치를 눌러 불을 켜세요!", 2.8);
          window.soundManager.playBlackout();
        }
      }
    }

    // 4-6. 20단계+ 현관 초인종 택배 보너스 찬스
    if (state.stageConfig.hasDoorbell) {
      const db = state.doorbell;
      if (db.active) {
        db.timer -= dt;
        if (db.timer <= 0) {
          db.active = false;
        }
      } else if (state.timeLeft > 6) {
        db.cooldown -= dt;
        if (db.cooldown <= 0) {
          db.active = true;
          db.timer = 5.2;
          db.cooldown = 18.5;
          showToast("띵동! 택배 도착! 초인종을 눌러 스킬 쿨타임 초기화!", 2.5);
          window.soundManager.playDoorbell();
        }
      }
    }

    // 4-7. 25단계+ 고정형 1세 막내 아기 '지우' (쪽쪽이 / 딸랑이 달래기 + 울음 압박)
    if (state.stageConfig.hasJiwoo && state.jiwoo.active) {
      const j = state.jiwoo;
      if (j.happyTimer > 0) j.happyTimer = Math.max(0, j.happyTimer - dt);
      if (j.hitAnim > 0) j.hitAnim = Math.max(0, j.hitAnim - dt * 4);
      if (j.state === "fussy") {
        j.timer -= dt;
        extraCrying += 1.45;
        if (j.timer <= 0) {
          j.state = "happy";
          j.mission = null;
          j.tapsLeft = 0;
          j.cooldown = 7.5;
          state.cryGauge = Math.min(100, state.cryGauge + 14);
          state.shakeTimer = 0.22;
          addFloatText(j.x, j.y - 46, "지우 울음 폭발! +14%", "#e84c4c");
          window.soundManager.playBabyCry();
        }
      } else if (state.timeLeft > 6) {
        j.cooldown -= dt;
        if (j.cooldown <= 0) {
          j.state = "fussy";
          j.mission = Math.random() < 0.5 ? "pacifier" : "rattle";
          j.tapsLeft = j.mission === "pacifier" ? 1 : 3;
          j.timer = 6.5;
          addFloatText(
            j.x + 12,
            j.y - 54,
            j.mission === "pacifier" ? "지우: 쪽쪽이 줘요!" : "지우: 딸랑이 흔들어줘요!",
            "#d63384"
          );
          window.soundManager.playBabyCry();
        }
      }
    }

    // 조카 AI 업데이트
    let cryingCount = (state.fight.active ? 2.0 : 0) + extraCrying;
    state.nephews.forEach((n, idx) => {
      if (n.mischiefTimer > 0) n.mischiefTimer = Math.max(0, n.mischiefTimer - dt);

      if (state.tvTimer > 0) {
        n.watchingTv = true;
        n.isCrying = false;
        n.dangerTimer = 0;
        n.dangerKind = null;
        const tvSpotX = 170 + idx * 55;
        const tvSpotY = 258;
        const dx = tvSpotX - n.x;
        const dy = tvSpotY - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) {
          n.tvArrived = false;
          n.isMoving = true;
          n.facing = dx >= 0 ? 1 : -1;
          n.walkPhase += dt * 13;
          n.x += (dx / dist) * n.speed * 1.6 * dt;
          n.y += (dy / dist) * n.speed * 1.6 * dt;
        } else {
          n.tvArrived = true;
          n.isMoving = false;
        }
        return;
      }

      // 황금 장난꾸러기 타이머
      if (n.tickleTimer > 0) {
        n.tickleTimer -= dt;
        if (n.tickleTimer <= 0) {
          n.tickleLeft = 0;
        }
      }

      const dx = n.targetX - n.x;
      const dy = n.targetY - n.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        n.isMoving = true;
        n.facing = dx >= 0 ? 1 : -1;
        const spdMult = n.tickleTimer > 0 ? 1.55 : n.dangerTimer > 0 ? 1.35 : 1.0;
        n.walkPhase += dt * (spdMult > 1 ? 15 : 11);
        n.x += (dx / dist) * n.speed * spdMult * dt;
        n.y += (dy / dist) * n.speed * spdMult * dt;

        n.stepDustTimer -= dt;
        if (n.stepDustTimer <= 0) {
          n.stepDustTimer = 0.34;
          state.particles.push({
            x: n.x + (Math.random() * 14 - 7),
            y: n.y + 33,
            vx: -n.facing * 12,
            vy: -14,
            size: 3.2,
            color: n.tickleTimer > 0 ? "#ffd24c" : "rgba(255, 248, 235, 0.85)",
            life: 0.35,
            maxLife: 0.35
          });
        }
      } else {
        n.isMoving = false;
        if (n.dangerTimer <= 0 && !(state.fight.active && state.fight.pair.includes(n))) {
          n.targetX = 58 + Math.random() * 265;
          n.targetY = 265 + Math.random() * 230;
        }
      }

      if (n.dangerTimer > 0) {
        const dpInfo = DANGER_POINTS.find((d) => d.kind === n.dangerKind);
        if (dpInfo) {
          // 위험 물건에 도달해 실제로 만지는 순간 즉각 +6% 및 1.2초마다 +4% 난장판 상승!
          if (Math.hypot(dpInfo.x - n.x, dpInfo.y - n.y) < 34) {
            if (!n.dangerTouched) {
              n.dangerTouched = true;
              n.dangerTickTimer = 1.2;
              state.messGauge = Math.min(100, state.messGauge + 6);
              state.shakeTimer = 0.14;
              addParticles(dpInfo.x, dpInfo.y - 16, "#e84c4c", 7);
              addFloatText(n.x, n.y - 44, "위험물 만짐! 난장판 +6%", "#d9382e");
            } else {
              n.dangerTickTimer -= dt;
              if (n.dangerTickTimer <= 0) {
                n.dangerTickTimer = 1.2;
                state.messGauge = Math.min(100, state.messGauge + 4);
                addParticles(dpInfo.x, dpInfo.y - 14, "#ff7b6b", 5);
                addFloatText(n.x, n.y - 40, "난장판 +4%", "#d9382e");
              }
            }
          }
          state.messGauge = Math.min(100, state.messGauge + dpInfo.messPerSec * dt);
          state.cryGauge = Math.min(100, state.cryGauge + dpInfo.cryPerSec * dt);
        }
        n.dangerTimer -= dt;
        if (n.dangerTimer <= 0) {
          const penalty = Math.min(20, 12 + Math.floor(Math.max(0, state.stageConfig.stage - 2) * 0.7));
          state.messGauge = Math.min(100, state.messGauge + penalty);
          state.shakeTimer = 0.28;
          resetCombo();
          addFloatText(n.x, n.y - 36, `사고 발생! +${penalty}%`, "#e84c4c");
          addParticles(n.x, n.y, "#e84c4c", 12);
          window.soundManager.playAccident();
          n.dangerKind = null;
          n.dangerTouched = false;
          n.targetX = 185;
          n.targetY = 380;
        }
      }

      if (n.want) {
        n.wantTimer = Math.max(0, n.wantTimer - dt);
        if (n.wantTimer <= 2.5) {
          if (!n.isCrying) {
            window.soundManager.playBabyCry();
            addFloatText(n.x, n.y - 46, "응애~! 배고파요!", "#e84c4c");
          }
          n.isCrying = true;
          cryingCount += n.wantTimer <= 0 ? 1.15 : 0.65;
        }
      }

      n.actionTimer -= dt * (state.boss.active && !state.boss.defeated && state.boss.hypeTimer > 0 ? 1.55 : state.puppy.active && state.puppy.peaceBuff > 0 ? 0.45 : 1.0);
      if (n.actionTimer <= 0) {
        n.actionTimer = state.stageConfig.actionInterval * (0.88 + Math.random() * 0.35);
        triggerNephewAction(n);
      }
    });

    // 균형 잡힌 집 난장판 / 조카 울음 게이지 상승 곡선
    const clutterCount = state.toys.length * 0.9 + state.messes.length * 1.45;
    if (clutterCount > 0) {
      state.messGauge += clutterCount * 0.68 * state.stageConfig.messRate * dt;
    } else {
      state.messGauge = Math.max(0, state.messGauge - 1.2 * dt);
    }

    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    const jiwooCryMult = state.stageConfig.hasJiwoo ? 1.38 : 1.0;
    if (cryingCount > 0) {
      state.cryGauge += cryingCount * 6.2 * ct.cryRateMult * jiwooCryMult * dt;
    } else {
      state.cryGauge = Math.max(0, state.cryGauge - (state.stageConfig.hasJiwoo ? 1.1 : 1.6) * dt);
    }

    state.messGauge = Math.min(100, Math.max(0, state.messGauge));
    state.cryGauge = Math.min(100, Math.max(0, state.cryGauge));

    if (state.messGauge >= 100) {
      finishStage(false, "거실이 완전히 난장판이 되어버렸습니다!");
      return;
    }
    if (state.cryGauge >= 100) {
      finishStage(false, "조카들의 울음소리가 집안을 가득 채웠습니다!");
      return;
    }

    state.particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 100 * dt;
      p.life -= dt;
    });
    state.particles = state.particles.filter((p) => p.life > 0);

    state.floatTexts.forEach((ft) => {
      ft.y -= 28 * dt;
      ft.life -= dt;
    });
    state.floatTexts = state.floatTexts.filter((ft) => ft.life > 0);

    updateHud();
  }

  function finishStage(isWin, failReason = "") {
    state.running = false;
    state.dragItem = null;
    state.videoCall.active = false;
    state.fight.active = false;
    state.ara.active = false;
    state.screenPaints = [];
    window.soundManager.stopBgm();
    updateHud();

    if (isWin) {
      window.soundManager.playWin();
      const maxDanger = Math.max(state.messGauge, state.cryGauge);
      let stars = 1;
      if (maxDanger < 38) stars = 3;
      else if (maxDanger < 68) stars = 2;

      const reward = state.stageConfig.rewardBase + stars * 40;
      saveData.coins += reward;
      saveData.maxClearedStage = Math.max(saveData.maxClearedStage || 0, state.stageConfig.stage);
      if (state.stageConfig.stage >= saveData.stage) {
        saveData.stage = state.stageConfig.stage + 1;
      }
      persistSave();
      syncMyRankingScore();

      resultTitle.textContent = `${state.stageConfig.stage}단계 방어 성공!`;
      resultDesc.textContent =
        state.bonusCoins > 0
          ? `엄빠가 크게 만족했습니다! (이벤트 보너스 +${state.bonusCoins}원 획득)`
          : "엄빠가 깔끔한 거실을 보고 크게 만족했습니다.";
      resultReward.textContent = `+${reward}원`;
      renderStars(stars);
      btnNext.classList.remove("hidden");
    } else {
      window.soundManager.playLose();
      const pityReward = 40;
      saveData.coins += pityReward;
      persistSave();
      syncMyRankingScore();

      resultTitle.textContent = "방어 실패...";
      resultDesc.textContent = failReason;
      resultReward.textContent = `+${pityReward}원 (위로 수고비)`;
      renderStars(0);
      btnNext.classList.add("hidden");
    }

    elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
    overlayResult.classList.remove("hidden");
  }

  function renderStars(count) {
    resultStars.innerHTML = "";
    for (let i = 1; i <= 3; i++) {
      const span = document.createElement("span");
      span.className = "star-badge" + (i <= count ? " earned" : "");
      span.textContent = `별 ${i}`;
      resultStars.appendChild(span);
    }
  }

  function updateHud() {
    elStage.textContent = `${state.stageConfig.stage}단계`;
    const secs = Math.ceil(state.timeLeft);
    const isUrgent = secs <= state.feverThreshold && state.running;
    elTimer.textContent = `${secs}초`;
    elTimer.classList.toggle("urgent", isUrgent);
    elTimerBox.classList.toggle("urgent", isUrgent);
    elCoins.textContent = `${saveData.coins.toLocaleString()}원`;

    const messPct = Math.round(state.messGauge);
    const cryPct = Math.round(state.cryGauge);
    elMessBar.style.width = `${messPct}%`;
    elMessText.textContent = `${messPct}%`;
    elCryBar.style.width = `${cryPct}%`;
    elCryText.textContent = `${cryPct}%`;

    const isStage25Plus = state.stageConfig && state.stageConfig.stage >= 25;
    const extraTv = (saveData.extraSkills && saveData.extraSkills.tv) || 0;
    const extraBot = (saveData.extraSkills && saveData.extraSkills.bot) || 0;
    const tvBuyLeft = Math.max(0, 3 - ((state.extraBought && state.extraBought.tv) || 0));
    const botBuyLeft = Math.max(0, 3 - ((state.extraBought && state.extraBought.bot) || 0));

    const canUseShopTv = isStage25Plus && extraTv > 0 && state.tvTimer <= 0 && state.tvCooldown > 0;
    const canBuyTvNow = isStage25Plus && !canUseShopTv && tvBuyLeft > 0 && saveData.coins >= 300 && state.tvTimer <= 0 && state.tvCooldown > 0;
    btnSkillTv.disabled = !state.running || state.tvTimer > 0 || (state.tvCooldown > 0 && !canUseShopTv && !canBuyTvNow);
    btnSkillTv.classList.toggle("can-buy-extra", Boolean(state.running && (canUseShopTv || canBuyTvNow)));
    cdTv.textContent = state.tvTimer > 0
      ? `사용중 ${Math.ceil(state.tvTimer)}초`
      : state.tvCooldown > 0
        ? canUseShopTv
          ? `충전(${extraTv}) 즉시`
          : canBuyTvNow
            ? `300원 추가(${tvBuyLeft})`
            : `${Math.ceil(state.tvCooldown)}초`
        : (isStage25Plus && extraTv > 0 ? `준비됨 (+${extraTv})` : "준비됨");

    const canUseShopBot = isStage25Plus && extraBot > 0 && !state.robot.active && state.botCooldown > 0;
    const canBuyBotNow = isStage25Plus && !canUseShopBot && botBuyLeft > 0 && saveData.coins >= 300 && !state.robot.active && state.botCooldown > 0;
    btnSkillBot.disabled = !state.running || state.robot.active || (state.botCooldown > 0 && !canUseShopBot && !canBuyBotNow);
    btnSkillBot.classList.toggle("can-buy-extra", Boolean(state.running && (canUseShopBot || canBuyBotNow)));
    cdBot.textContent = state.robot.active
      ? `사용중 ${Math.ceil(state.robot.timer)}초`
      : state.botCooldown > 0
        ? canUseShopBot
          ? `충전(${extraBot}) 즉시`
          : canBuyBotNow
            ? `300원 추가(${botBuyLeft})`
            : `${Math.ceil(state.botCooldown)}초`
        : (isStage25Plus && extraBot > 0 ? `준비됨 (+${extraBot})` : "준비됨");
  }

  function getCanvasPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * renderer.logicalW,
      y: ((clientY - rect.top) / rect.height) * renderer.logicalH
    };
  }

  function handlePointerDown(e) {
    if (!state.running || state.paused) return;
    window.soundManager.init();
    const pos = getCanvasPos(e.clientX, e.clientY);
    state.pointer.down = true;
    state.pointer.x = pos.x;
    state.pointer.y = pos.y;
    state.pointer.lastX = pos.x;
    state.pointer.lastY = pos.y;

    // -1.5. 최우선 레이어: 20단계+ 깜짝 정전 전등 스위치 켜기
    if (state.blackout.active && Math.hypot(pos.x - state.blackout.switchX, pos.y - state.blackout.switchY) < 46) {
      state.blackout.active = false;
      addStat("blackouts", 1);
      awardInstantCoins(80, state.blackout.switchX - 24, state.blackout.switchY - 12);
      addParticles(state.blackout.switchX, state.blackout.switchY, "#ffe066", 14);
      addFloatText(state.blackout.switchX - 30, state.blackout.switchY - 26, "불 켜기 성공! +80원", "#e67e22");
      registerCombo(state.blackout.switchX, state.blackout.switchY);
      window.soundManager.playLightOn();
      return;
    }

    // -1.4. 20단계+ 초인종 택배 찬스 (스킬 쿨타임 즉시 초기화!)
    if (state.doorbell.active && Math.hypot(pos.x - state.doorbell.x, pos.y - state.doorbell.y) < 48) {
      state.doorbell.active = false;
      state.tvCooldown = 0;
      state.botCooldown = 0;
      awardInstantCoins(100, state.doorbell.x + 28, state.doorbell.y);
      addParticles(state.doorbell.x, state.doorbell.y, "#53b89a", 14);
      showToast("택배 도착! 만화/청소기 쿨타임 즉시 초기화 +100원!", 2.5);
      registerCombo(state.doorbell.x, state.doorbell.y);
      window.soundManager.playCoinBuy();
      updateHud();
      return;
    }

    // -1.3. 25단계+ 고정형 막내 아기 '지우' 달래기 (쪽쪽이 / 딸랑이)
    if (
      state.jiwoo.active &&
      state.jiwoo.state === "fussy" &&
      Math.hypot(pos.x - state.jiwoo.x, pos.y - state.jiwoo.y) < 58
    ) {
      const j = state.jiwoo;
      j.tapsLeft = Math.max(0, j.tapsLeft - 1);
      j.hitAnim = 1.0;
      addParticles(j.x, j.y - 18, "#ff9eb5", 7);
      window.soundManager.playBabyRattle();
      if (j.tapsLeft <= 0) {
        j.state = "happy";
        j.mission = null;
        j.happyTimer = 2.4;
        j.cooldown = 8.5;
        state.cryGauge = Math.max(0, state.cryGauge - 22);
        awardInstantCoins(90, j.x + 16, j.y - 52);
        addStat("jiwoo", 1);
        registerCombo(j.x, j.y);
        addParticles(j.x, j.y - 22, "#ff6b9d", 14);
        addFloatText(j.x + 16, j.y - 34, "지우 까르르! 울음 -22%", "#d63384");
        window.soundManager.playBabyGiggle();
      } else {
        addFloatText(j.x + 12, j.y - 42, `딸랑딸랑! (${j.tapsLeft}번 더!)`, "#ff6b9d");
      }
      return;
    }

    // -1. 최우선 레이어: 12단계+ 중간 보스 '아라' 본체 퇴치 ('잡혔다!' 컷인 연출!)
    if (state.ara.active && Math.hypot(pos.x - state.ara.x, pos.y - state.ara.y) < 88) {
      const ax = state.ara.x;
      const ay = state.ara.y;
      state.ara.active = false;
      state.ara.caughtTimer = 0.85;
      awardInstantCoins(50, ax, ay - 62);
      addParticles(ax, ay, "#ff6b9d", 14);
      addParticles(ax, ay, "#ffd93d", 10);
      registerCombo(ax, ay);
      window.soundManager.playBossHit();
      return;
    }

    if (state.screenPaints.length > 0) {
      const oneTap = state.goldenHandTimer > 0 || saveData.upgrades.mop >= 4;
      for (let i = state.screenPaints.length - 1; i >= 0; i--) {
        const p = state.screenPaints[i];
        if (Math.hypot(pos.x - p.x, pos.y - p.y) < 68) {
          p.hp -= oneTap ? 2 : 1;
          p.hitAnim = 1.0;
          addParticles(p.x, p.y, "#ffffff", 8);
          addParticles(p.x, p.y, "#ffd93d", 5);
          window.soundManager.playEraserRub();
          if (p.hp <= 0) {
            state.screenPaints.splice(i, 1);
            addFloatText(p.x, p.y - 16, "페인트 싹!", "#218c74");
            registerCombo(p.x, p.y);
            window.soundManager.playClean();
            if (state.screenPaints.length === 0) {
              addStat("aras", 1);
              awardInstantCoins(120, 225, 240);
              state.messGauge = Math.max(0, state.messGauge - 6);
              showToast("아라의 화면 낙서 완전 제거! 보너스 +120원!", 2.4);
              window.soundManager.playCoinBuy();
            }
          }
          return;
        }
      }
    }

    // 0-0. 반려견 '콩이' 구출 터치!
    if (state.puppy.active && state.puppy.needRescue) {
      const p = state.puppy;
      if (
        Math.hypot(pos.x - p.x, pos.y - p.y) < 52 ||
        (Math.abs(pos.x - p.x) < 52 && Math.abs(pos.y - (p.y - 48)) < 26)
      ) {
        p.needRescue = false;
        p.peaceBuff = 5.0;
        state.cryGauge = Math.max(0, state.cryGauge - 15);
        addStat("puppies", 1);
        awardInstantCoins(50, p.x, p.y - 42);
        addParticles(p.x, p.y, "#ff8fab", 12);
        addFloatText(p.x, p.y - 24, "고마워 멍! 5초 평화 버프!", "#218c74");
        registerCombo(p.x, p.y);
        window.soundManager.playPuppyBark();
        return;
      }
    }

    // 0-0b. 개구쟁이 보스 '태풍이' 연타 진정 제지!
    if (state.boss.active && !state.boss.defeated) {
      const b = state.boss;
      if (
        Math.hypot(pos.x - b.x, pos.y - (b.y - 6)) < 56 ||
        (Math.abs(pos.x - b.x) < 56 && Math.abs(pos.y - (b.y - 72)) < 28)
      ) {
        const dmg = b.stunTimer > 0 || state.goldenHandTimer > 0 ? 2 : 1;
        b.hp = Math.max(0, b.hp - dmg);
        b.hitFlash = 0.22;
        addParticles(b.x, b.y - 16, "#ffd24c", 8);
        window.soundManager.playBossHit();

        if (b.hp <= 0) {
          const bx = b.x;
          const by = b.y;
          b.defeated = true;
          b.active = false;
          b.hypeTimer = 0;
          addStat("bosses", 1);
          awardInstantCoins(250, bx, by - 28);
          state.messGauge = Math.max(0, state.messGauge - 25);
          state.cryGauge = Math.max(0, state.cryGauge - 25);
          addParticles(bx, by, "#ffffff", 18);
          addParticles(bx, by - 10, "#ffd24c", 16);
          addFloatText(bx, by - 50, "태풍이 항복! 퇴장!", "#218c74");
          showToast("보스 태풍이 퇴장! 대박 수고비 +250원!", 2.6);
          registerCombo(bx, by);
          window.soundManager.playBossDefeat();
        } else {
          addFloatText(b.x, b.y - 48, dmg > 1 ? "꿀밤 2배! 진정해!" : "꿀밤! 진정해!", "#e63946");
        }
        return;
      }
    }

    // 0. 조카 형제 싸움 화해 터치!
    if (state.fight.active) {
      const hitFight =
        Math.hypot(pos.x - state.fight.x, pos.y - state.fight.y) < 76 ||
        (Math.abs(pos.x - state.fight.x) < 70 && Math.abs(pos.y - (state.fight.y - 52)) < 32);
      if (hitFight) {
        state.fight.tapsLeft -= 1;
        addParticles(state.fight.x, state.fight.y, "#ff8fab", 8);
        window.soundManager.playTickleGiggle();
        if (state.fight.tapsLeft <= 0) {
          state.fight.active = false;
          state.fight.pair = [];
          state.cryGauge = Math.max(0, state.cryGauge - 12);
          addStat("fights", 1);
          awardInstantCoins(35, state.fight.x, state.fight.y - 36);
          addFloatText(state.fight.x, state.fight.y - 16, "화해 완료!", "#218c74");
          registerCombo(state.fight.x, state.fight.y);
          window.soundManager.playClean();
        }
        return;
      }
    }

    // 0-2. 황금 장난꾸러기 간지럽히기!
    for (const n of state.nephews) {
      if (
        n.tickleTimer > 0 &&
        (Math.hypot(pos.x - n.x, pos.y - (n.y - 10)) < 56 ||
          (Math.abs(pos.x - n.x) < 58 && Math.abs(pos.y - (n.y - 76)) < 32))
      ) {
        n.tickleLeft -= 1;
        addParticles(n.x, n.y - 12, "#ffd24c", 8);
        window.soundManager.playTickleGiggle();
        if (n.tickleLeft <= 0) {
          n.tickleTimer = 0;
          addStat("tickles", 1);
          awardInstantCoins(60, n.x, n.y - 52);
          addFloatText(n.x, n.y - 30, "까르르 진정!", "#d98200");
          registerCombo(n.x, n.y);
          window.soundManager.playCoinBuy();
        } else {
          addFloatText(n.x, n.y - 30, "간질간질!", "#d98200");
        }
        return;
      }
    }

    // 1. 위험 행동 제지 최우선
    for (const n of state.nephews) {
      const hitBody = Math.hypot(pos.x - n.x, pos.y - (n.y - 10)) < 56;
      const hitBanner = Math.abs(pos.x - n.x) < 58 && Math.abs(pos.y - (n.y - 76)) < 34;
      if (n.dangerTimer > 0 && (hitBody || hitBanner)) {
        n.dangerTimer = 0;
        n.dangerKind = null;
        n.dangerTouched = false;
        n.x = 190 + (Math.random() * 60 - 30);
        n.y = 380;
        n.targetX = n.x;
        n.targetY = n.y;
        addParticles(pos.x, pos.y, "#5bc4a8", 12);
        addFloatText(n.x, n.y - 44, "위험 제지 성공!", "#218c74");
        registerCombo(n.x, n.y);
        window.soundManager.playStopDanger();
        return;
      }
    }

    // 2. 장난감 잡기 (항상 드래그해서 장난감 함에 수납하도록 통일)
    for (let i = state.toys.length - 1; i >= 0; i--) {
      const t = state.toys[i];
      if (Math.hypot(pos.x - t.x, pos.y - t.y) < 34) {
        state.dragItem = { type: "toy", ref: t, startX: pos.x, startY: pos.y };
        window.soundManager.playToyPickup();
        return;
      }
    }

    // 3. 주스 얼룩(스펀지 흡수) & 벽 낙서(지우개 톡톡 지우기) — 황금손 중엔 원터치 즉시 제거!
    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    const mopPower = (1 + saveData.upgrades.mop * 0.35) * ct.cleanBonus;
    for (let i = state.messes.length - 1; i >= 0; i--) {
      const m = state.messes[i];
      const hitRadius = m.kind === "spill" ? 58 : 48;
      if (Math.hypot(pos.x - m.x, pos.y - m.y) < hitRadius) {
        m.hp -= state.goldenHandTimer > 0 ? 999 : 38 * mopPower;
        m.spongeAnim = 1.0;

        if (m.kind === "spill") {
          addParticles(m.x, m.y - 4, "#ffffff", 6);
          addParticles(m.x, m.y, "#ffd166", 4);
          window.soundManager.playSponge();
        } else {
          addParticles(m.x, m.y, "#ffffff", 6);
          addParticles(m.x, m.y, "#ff8fab", 4);
          window.soundManager.playEraserRub();
        }

        if (m.hp <= 0) {
          state.messes.splice(i, 1);
          addStat(m.kind === "spill" ? "spills" : "scribbles", 1);
          state.messGauge = Math.max(0, state.messGauge - 5.2);
          addParticles(m.x, m.y, state.goldenHandTimer > 0 ? "#ffd24c" : "#5bc4a8", 12);
          addFloatText(m.x, m.y - 18, m.kind === "spill" ? "쪽! 깔끔 흡수!" : "벽지 깔끔!", "#218c74");
          registerCombo(m.x, m.y);
          window.soundManager.playClean();
        } else {
          addFloatText(
            m.x,
            m.y - 24,
            m.kind === "spill" ? "촥! 흡수!" : "쓱싹! 지우기!",
            m.kind === "spill" ? "#d96b00" : "#2b6cb0"
          );
        }
        return;
      }
    }
  }

  function handlePointerMove(e) {
    if (!state.running || state.paused || !state.pointer.down) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    const moveDist = Math.hypot(pos.x - state.pointer.lastX, pos.y - state.pointer.lastY);
    state.pointer.x = pos.x;
    state.pointer.y = pos.y;

    if (!state.dragItem && moveDist > 2) {
      const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
      const mopPower = (1 + saveData.upgrades.mop * 0.35) * ct.cleanBonus;
      for (let i = state.messes.length - 1; i >= 0; i--) {
        const m = state.messes[i];
        const hitRadius = m.kind === "spill" ? 56 : 46;
        if (Math.hypot(pos.x - m.x, pos.y - m.y) < hitRadius) {
          m.hp -= moveDist * 1.25 * mopPower;
          if (Math.random() < 0.38) {
            addParticles(pos.x, pos.y, "#ffffff", 2);
            window.soundManager.playScrub();
          }
          if (m.hp <= 0) {
            state.messes.splice(i, 1);
            addStat(m.kind === "spill" ? "spills" : "scribbles", 1);
            state.messGauge = Math.max(0, state.messGauge - 5.2);
            addParticles(m.x, m.y, "#5bc4a8", 10);
            addFloatText(m.x, m.y - 14, "반짝반짝!", "#218c74");
            registerCombo(m.x, m.y);
            window.soundManager.playClean();
          }
        }
      }
    }

    state.pointer.lastX = pos.x;
    state.pointer.lastY = pos.y;
  }

  function handlePointerUp(e) {
    if (!state.pointer.down) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    state.pointer.down = false;

    if (!state.dragItem) return;

    if (state.dragItem.type === "toy") {
      const toy = state.dragItem.ref;
      const box = state.toyBox;
      const dragDist = Math.hypot(pos.x - state.dragItem.startX, pos.y - state.dragItem.startY);
      // 대형 장난감 함 보너스 반경을 적정 수준(+6px/레벨)으로 제한하고 실제 드래그 이동 시에만 수납 인정
      const bonusRadius = saveData.upgrades.magnet * 6;
      const inBox =
        dragDist > 12 &&
        pos.x > box.x - box.w / 2 - 10 - bonusRadius &&
        pos.x < box.x + box.w / 2 + 10 + bonusRadius &&
        pos.y > box.y - box.h / 2 - 10 - bonusRadius &&
        pos.y < box.y + box.h / 2 + 10 + bonusRadius;

      if (inBox) {
        const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
        const goldenMult = state.goldenHandTimer > 0 ? 1.8 : 1.0;
        const toyDropRelief = (3.5 + saveData.upgrades.magnet * 0.5 + (ct.toyBonus > 0 ? 1.0 : 0)) * goldenMult;
        state.toys = state.toys.filter((t) => t !== toy);
        addStat("toys", 1);
        state.messGauge = Math.max(0, state.messGauge - toyDropRelief);
        addParticles(box.x, box.y - 12, state.goldenHandTimer > 0 ? "#ffd24c" : "#f6c453", 10);
        addFloatText(box.x, box.y - 44, state.goldenHandTimer > 0 ? "황금 정리 2배!" : "정리 완료!", "#b5651d");
        registerCombo(box.x, box.y - 24);
        window.soundManager.playToyBoxDrop();
      } else {
        toy.x = Math.max(35, Math.min(415, pos.x));
        toy.y = Math.max(240, Math.min(580, pos.y));
        if (dragDist > 26) {
          state.messGauge = Math.min(100, state.messGauge + 6);
          state.shakeTimer = 0.2;
          resetCombo();
          addParticles(toy.x, toy.y, "#e84c4c", 6);
          addFloatText(toy.x, toy.y - 24, "수납함에 넣어야죠! +6%", "#d9382e");
          window.soundManager.playWrongSnack();
        }
      }
    } else if (state.dragItem.type === "snack") {
      const snack = state.dragItem.snack;
      let hitNephew = null;
      for (const n of state.nephews) {
        if (Math.hypot(pos.x - n.x, pos.y - n.y) < 56) {
          hitNephew = n;
          break;
        }
      }

      if (hitNephew) {
        if (hitNephew.want === snack) {
          const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
          hitNephew.want = null;
          hitNephew.isCrying = false;
          hitNephew.wantTimer = 0;
          state.cryGauge = Math.max(0, state.cryGauge - ct.cryRelief);
          addParticles(hitNephew.x, hitNephew.y - 16, "#ff7b6b", 12);
          addFloatText(hitNephew.x, hitNephew.y - 46, "맛있다!", "#e84c4c");
          if (state.stageConfig.snackBonus) {
            awardInstantCoins(state.stageConfig.snackBonus, hitNephew.x, hitNephew.y - 64);
          }
          registerCombo(hitNephew.x, hitNephew.y - 24);
          window.soundManager.playEatYummy();
        } else if (hitNephew.want) {
          state.cryGauge = Math.min(100, state.cryGauge + 10);
          state.shakeTimer = 0.22;
          resetCombo();
          addParticles(hitNephew.x, hitNephew.y - 16, "#e84c4c", 8);
          addFloatText(hitNephew.x, hitNephew.y - 46, "이거 말고요! 울음 +10%", "#d9382e");
          window.soundManager.playWrongSnack();
        } else {
          state.cryGauge = Math.min(100, state.cryGauge + 6);
          state.shakeTimer = 0.18;
          resetCombo();
          addFloatText(hitNephew.x, hitNephew.y - 46, "배 안 고파요! +6%", "#d9382e");
          window.soundManager.playWrongSnack();
        }
      } else if (pos.y < renderer.logicalH - 12) {
        state.messGauge = Math.min(100, state.messGauge + 7);
        state.shakeTimer = 0.2;
        resetCombo();
        addParticles(pos.x, pos.y, "#f0b26c", 8);
        addFloatText(pos.x, Math.max(60, pos.y - 20), "간식을 흘렸어요! +7%", "#d9382e");
        window.soundManager.playWrongSnack();
      }
    }

    state.dragItem = null;
  }

  canvas.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", handlePointerUp);

  document.querySelectorAll(".snack-btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      if (!state.running || state.paused) return;
      e.preventDefault();
      window.soundManager.init();
      const pos = getCanvasPos(e.clientX, e.clientY);
      state.pointer.down = true;
      state.pointer.x = pos.x;
      state.pointer.y = pos.y;
      state.dragItem = { type: "snack", snack: btn.dataset.snack };
      window.soundManager.playSnackGrab();
    });
  });

  btnSkillTv.addEventListener("click", () => {
    if (!state.running || state.paused || state.tvTimer > 0) return;
    let extraLabel = "";
    if (state.tvCooldown > 0) {
      if (state.stageConfig.stage >= 25 && (saveData.extraSkills.tv || 0) > 0) {
        saveData.extraSkills.tv -= 1;
        persistSave();
        state.tvCooldown = 0;
        extraLabel = `만화 추가 충전권 사용! (남은 보유: ${saveData.extraSkills.tv}개)`;
      } else if (state.stageConfig.stage >= 25 && state.extraBought.tv < 3 && saveData.coins >= 300) {
        saveData.coins -= 300;
        state.extraBought.tv += 1;
        persistSave();
        state.tvCooldown = 0;
        window.soundManager.playCoinBuy();
        extraLabel = `300원 만화 틀기 추가 구매! (남은 추가: ${3 - state.extraBought.tv}회)`;
      } else {
        return;
      }
    }
    state.tvTimer = 7.0;
    if (saveData.upgrades.tv > 0) {
      state.cryGauge = Math.max(0, state.cryGauge - saveData.upgrades.tv * 5);
    }
    state.fight.active = false;
    state.fight.pair = [];
    if (state.boss.active && !state.boss.defeated) {
      state.boss.stunTimer = 3.2;
      showToast(extraLabel || "만화 틀기 성공! 태풍이 3초간 2배 연타 찬스!", 2.5);
    } else {
      showToast(extraLabel || "몽글삐약 TV 방영! 7초간 조카들이 시청합니다!", 2.4);
    }
    window.soundManager.playTvOn();
    updateHud();
  });

  btnSkillBot.addEventListener("click", () => {
    if (!state.running || state.paused || state.robot.active) return;
    let extraLabel = "";
    if (state.botCooldown > 0) {
      if (state.stageConfig.stage >= 25 && (saveData.extraSkills.bot || 0) > 0) {
        saveData.extraSkills.bot -= 1;
        persistSave();
        state.botCooldown = 0;
        extraLabel = `로봇청소기 충전권 사용! (남은 보유: ${saveData.extraSkills.bot}개)`;
      } else if (state.stageConfig.stage >= 25 && state.extraBought.bot < 3 && saveData.coins >= 300) {
        saveData.coins -= 300;
        state.extraBought.bot += 1;
        persistSave();
        state.botCooldown = 0;
        window.soundManager.playCoinBuy();
        extraLabel = `300원 로봇청소기 추가 구매! (남은 추가: ${3 - state.extraBought.bot}회)`;
      } else {
        return;
      }
    }
    state.robot = { active: true, x: 225, y: 540, timer: 7.0 };
    showToast(extraLabel || "로봇청소기 출동! 7초간 바닥을 정리합니다!", 2.2);
    window.soundManager.playRobotStart();
    updateHud();
  });

  btnSound.addEventListener("click", () => {
    const on = window.soundManager.toggle();
    btnSound.textContent = on ? "소리" : "꺼짐";
    btnSound.classList.toggle("off", !on);
    if (on) window.soundManager.playButtonClick();
  });

  bgmVolumeInput.addEventListener("input", () => {
    window.soundManager.setBgmVolume(Number(bgmVolumeInput.value) / 100);
  });

  // 일시정지 / 설정 모달
  let resetConfirmArmed = false;
  let resetConfirmTimer = null;

  function disarmResetBtn() {
    resetConfirmArmed = false;
    if (resetConfirmTimer) {
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = null;
    }
    btnResetProgress.textContent = "1단계부터 새로 시작 (초기화)";
  }

  function openPauseModal() {
    window.soundManager.playButtonClick();
    disarmResetBtn();
    if (state.running) {
      state.paused = true;
      state.dragItem = null;
      state.pointer.down = false;
      window.soundManager.pauseAllBgm(false);
      pauseTitle.textContent = "일시정지 및 설정";
      btnResume.textContent = "계속하기";
      btnPauseRetry.classList.remove("hidden");
      btnPauseExit.classList.remove("hidden");
    } else {
      pauseTitle.textContent = "게임 설정";
      btnResume.textContent = "닫기";
      btnPauseRetry.classList.add("hidden");
      btnPauseExit.classList.add("hidden");
    }
    overlayPause.classList.remove("hidden");
  }

  function closePauseModal() {
    window.soundManager.playButtonClick();
    disarmResetBtn();
    overlayPause.classList.add("hidden");
    if (state.running && state.paused) {
      state.paused = false;
      const bgmKey = state.timeLeft <= state.feverThreshold ? "fever" : "normal";
      window.soundManager.playBgm(bgmKey, false);
    }
  }

  btnSettings.addEventListener("click", () => {
    if (!overlayPause.classList.contains("hidden")) closePauseModal();
    else openPauseModal();
  });

  document.getElementById("btn-open-settings-title").addEventListener("click", openPauseModal);
  btnResume.addEventListener("click", closePauseModal);

  btnPauseRetry.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    startStage(state.stageConfig.stage);
  });

  btnPauseExit.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    state.running = false;
    state.paused = false;
    state.dragItem = null;
    window.soundManager.stopBgm();
    overlayPause.classList.add("hidden");
    overlayResult.classList.add("hidden");
    syncCaretakerCards();
    overlayTitle.classList.remove("hidden");
    updateHud();
  });

  btnResetProgress.addEventListener("click", () => {
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      btnResetProgress.textContent = "정말 1단계로 초기화할까요? (한 번 더 클릭)";
      window.soundManager.playButtonClick();
      resetConfirmTimer = setTimeout(disarmResetBtn, 3500);
      return;
    }

    disarmResetBtn();
    const keepCaretaker = saveData.caretaker || "uncle";
    saveData = defaultSave();
    saveData.caretaker = keepCaretaker;
    persistSave();

    state.running = false;
    state.paused = false;
    state.dragItem = null;
    state.equippedCostumes = { head: null, face: null, neck: null, back: null };
    state.stageConfig = STAGE_CONFIGS[0];
    state.timeLeft = STAGE_CONFIGS[0].duration;
    state.messGauge = 0;
    state.cryGauge = 0;
    window.soundManager.stopBgm();
    window.soundManager.playClean();

    overlayPause.classList.add("hidden");
    overlayResult.classList.add("hidden");
    overlayShop.classList.add("hidden");
    syncCaretakerCards();
    overlayTitle.classList.remove("hidden");
    updateHud();
    showToast("1단계로 초기화되었습니다! 보호자를 선택해 시작하세요.", 2.6);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.running) {
      if (overlayPause.classList.contains("hidden")) openPauseModal();
      else closePauseModal();
    }
  });

  // 상점 / 코스튬 / 말썽 도감 렌더링
  function openShop(tab = currentShopTab) {
    currentShopTab = tab;
    shopCoins.textContent = `${saveData.coins.toLocaleString()}원`;
    shopList.innerHTML = "";

    document.querySelectorAll(".shop-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === tab);
    });

    if (tab === "upgrades") {
      UPGRADE_DEFS.forEach((u) => {
        const lv = saveData.upgrades[u.id] || 0;
        const isMax = lv >= u.maxLevel;
        const cost = u.baseCost + lv * u.stepCost;

        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-item-info">
            <h4>${u.name} (Lv.${lv}/${u.maxLevel})</h4>
            <p>${u.desc}</p>
          </div>
        `;
        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "buy-btn";
        buyBtn.textContent = isMax ? "최대" : `${cost.toLocaleString()}원`;
        buyBtn.disabled = isMax || saveData.coins < cost;
        buyBtn.addEventListener("click", () => {
          if (saveData.coins < cost || isMax) return;
          saveData.coins -= cost;
          saveData.upgrades[u.id] = lv + 1;
          persistSave();
          window.soundManager.playCoinBuy();
          elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
          openShop("upgrades");
        });
        row.appendChild(buyBtn);
        shopList.appendChild(row);
      });

      // 25단계+ 비상 치트키 추가 충전권 (각 300원, 최대 3개 보유 제한)
      const EXTRA_SKILL_DEFS = [
        {
          id: "tv",
          name: "만화 틀기 추가 충전권",
          desc: "25단계+ 쿨타임 중에도 즉시 만화 틀기 발동 (최대 3개 보유)",
          cost: 300,
          maxCount: 3
        },
        {
          id: "bot",
          name: "로봇청소기 추가 충전권",
          desc: "25단계+ 쿨타임 중에도 즉시 로봇청소기 출동 (최대 3개 보유)",
          cost: 300,
          maxCount: 3
        }
      ];
      const unlocked25 = saveData.stage >= 25;
      EXTRA_SKILL_DEFS.forEach((sk) => {
        const count = (saveData.extraSkills && saveData.extraSkills[sk.id]) || 0;
        const isMax = count >= sk.maxCount;
        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-item-info">
            <h4>${sk.name} (${count}/${sk.maxCount}개)</h4>
            <p>${sk.desc}</p>
          </div>
        `;
        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "buy-btn";
        if (!unlocked25) {
          buyBtn.textContent = "25단계 해금";
          buyBtn.disabled = true;
        } else if (isMax) {
          buyBtn.textContent = "최대(3개)";
          buyBtn.disabled = true;
        } else {
          buyBtn.textContent = `${sk.cost.toLocaleString()}원`;
          buyBtn.disabled = saveData.coins < sk.cost;
          buyBtn.addEventListener("click", () => {
            if (saveData.coins < sk.cost || count >= sk.maxCount) return;
            saveData.coins -= sk.cost;
            saveData.extraSkills[sk.id] = count + 1;
            persistSave();
            window.soundManager.playCoinBuy();
            elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
            updateHud();
            openShop("upgrades");
          });
        }
        row.appendChild(buyBtn);
        shopList.appendChild(row);
      });
    } else if (tab === "costumes") {
      COSTUME_DEFS.forEach((c) => {
        const owned = saveData.costumes.includes(c.id);
        const equipped = saveData.equippedCostumes[c.slot] === c.id;
        const slotName = COSTUME_SLOTS[c.slot] || "";
        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-item-info">
            <h4>[${slotName}] ${c.name}</h4>
            <p>${c.desc}</p>
          </div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn" + (equipped ? " equipped" : "");
        if (equipped) {
          btn.textContent = "착용 중 (해제)";
          btn.addEventListener("click", () => {
            saveData.equippedCostumes[c.slot] = null;
            state.equippedCostumes = { ...saveData.equippedCostumes };
            persistSave();
            window.soundManager.playButtonClick();
            openShop("costumes");
          });
        } else if (owned) {
          btn.textContent = "착용하기";
          btn.addEventListener("click", () => {
            // 같은 부위는 교체, 다른 부위는 동시 겹쳐 착용 유지!
            saveData.equippedCostumes[c.slot] = c.id;
            state.equippedCostumes = { ...saveData.equippedCostumes };
            persistSave();
            window.soundManager.playClean();
            openShop("costumes");
          });
        } else {
          btn.textContent = `${c.cost.toLocaleString()}원`;
          btn.disabled = saveData.coins < c.cost;
          btn.addEventListener("click", () => {
            if (saveData.coins < c.cost) return;
            saveData.coins -= c.cost;
            saveData.costumes.push(c.id);
            saveData.equippedCostumes[c.slot] = c.id;
            state.equippedCostumes = { ...saveData.equippedCostumes };
            persistSave();
            window.soundManager.playCoinBuy();
            elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
            openShop("costumes");
          });
        }
        row.appendChild(btn);
        shopList.appendChild(row);
      });
    } else {
      CODEX_DEFS.forEach((d) => {
        const cur = Math.min(d.target, saveData.stats[d.stat] || 0);
        const done = cur >= d.target;
        const claimed = saveData.claimedCodex.includes(d.id);
        const row = document.createElement("div");
        row.className = "shop-item";
        row.innerHTML = `
          <div class="shop-item-info">
            <h4>${d.name} (${cur}/${d.target})</h4>
            <p>${d.desc}</p>
          </div>
        `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn" + (done && !claimed ? " claim-btn" : "");
        if (claimed) {
          btn.textContent = "수령 완료";
          btn.disabled = true;
        } else if (done) {
          btn.textContent = `+${d.reward}원 받기`;
          btn.addEventListener("click", () => {
            saveData.claimedCodex.push(d.id);
            saveData.coins += d.reward;
            persistSave();
            window.soundManager.playCoinBuy();
            elCoins.textContent = `${saveData.coins.toLocaleString()}원`;
            openShop("codex");
          });
        } else {
          btn.textContent = "진행 중";
          btn.disabled = true;
        }
        row.appendChild(btn);
        shopList.appendChild(row);
      });
    }

    overlayShop.classList.remove("hidden");
  }

  document.querySelectorAll(".shop-tab").forEach((t) => {
    t.addEventListener("click", () => {
      window.soundManager.playButtonClick();
      openShop(t.dataset.tab);
    });
  });

  function syncCaretakerCards() {
    document.querySelectorAll(".char-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.caretaker === saveData.caretaker);
    });
  }

  function openGuideModal() {
    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    const roleDesc = ct.id === "uncle" ? "청소 & 수습 특화" : "간식 & 진정 특화";
    guideCaretakerBadge.textContent = `${ct.name} (${roleDesc}) 준비 완료!`;
    chkSkipGuide.checked = Boolean(saveData.skipGuide);
    overlayTitle.classList.add("hidden");
    overlayGuide.classList.remove("hidden");
  }

  document.querySelectorAll(".char-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveData.caretaker = btn.dataset.select === "aunt" ? "aunt" : "uncle";
      persistSave();
      syncCaretakerCards();
      window.soundManager.playButtonClick();
      if (saveData.skipGuide) {
        startStage(saveData.stage);
      } else {
        openGuideModal();
      }
    });
  });

  btnGuideStart.addEventListener("click", () => {
    saveData.skipGuide = chkSkipGuide.checked;
    persistSave();
    window.soundManager.playButtonClick();
    startStage(saveData.stage);
  });

  btnGuideBack.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    overlayGuide.classList.add("hidden");
    overlayTitle.classList.remove("hidden");
  });

  btnNext.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    startStage(saveData.stage);
  });
  btnRetry.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    startStage(state.stageConfig.stage);
  });
  document.getElementById("btn-change-char").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    overlayResult.classList.add("hidden");
    syncCaretakerCards();
    overlayTitle.classList.remove("hidden");
  });
  document.getElementById("btn-open-shop-title").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openShop("upgrades");
  });
  document.getElementById("btn-open-shop-result").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openShop("upgrades");
  });
  document.getElementById("btn-close-shop").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    overlayShop.classList.add("hidden");
  });

  syncCaretakerCards();
  elStage.textContent = `${saveData.stage}단계`;
  elCoins.textContent = `${saveData.coins}원`;

  // 오프닝 영상 제어 (오프닝에서는 비디오 자체 소리만 재생, 게임 BGM은 본편 시작 후 재생)
  const OPENING_CAPTIONS = [
    { at: 0, text: "평화로운 주말 오후, 엄빠가 잠시 외출했습니다..." },
    { at: 2.5, text: "그런데... 조카들의 에너지가 폭발하기 시작했다?!" },
    { at: 5.5, text: "엄빠가 돌아오기 전까지 거실을 무사히 지켜내세요!" }
  ];
  let openingClosed = false;
  let openingSoundWanted = true;
  let openingSoundActive = false;
  let lastCaptionIdx = -1;

  const iconSoundOn = btnOpeningSound.querySelector(".icon-sound-on");
  const iconSoundOff = btnOpeningSound.querySelector(".icon-sound-off");

  function syncOpeningSoundBtn() {
    const isOn = !openingVideo.muted;
    openingSoundActive = isOn;
    if (!isOn) {
      btnOpeningSound.classList.remove("unmuted");
      iconSoundOn.classList.add("hidden");
      iconSoundOff.classList.remove("hidden");
    } else {
      btnOpeningSound.classList.add("unmuted");
      iconSoundOn.classList.remove("hidden");
      iconSoundOff.classList.add("hidden");
    }
  }

  function unmuteOpeningVideo() {
    if (openingClosed) return;
    openingSoundWanted = true;
    openingVideo.muted = false;
    openingVideo.volume = 1.0;
    const p = openingVideo.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        syncOpeningSoundBtn();
      }).catch(() => {
        // 브라우저 정책으로 차단되면 무음으로 영상만 먼저 재생 유지
        openingVideo.muted = true;
        syncOpeningSoundBtn();
        openingVideo.play().catch(() => {});
      });
    } else {
      syncOpeningSoundBtn();
    }
  }

  // 최초 진입 시 브라우저 정책으로 비디오 소리가 보류되었다면, 첫 터치/클릭 시 즉시 비디오 소리 켜기
  function unlockOpeningVideoSoundOnce(e) {
    if (openingClosed || !openingSoundWanted || !openingVideo.muted) return;
    if (e && e.target && (e.target.closest("#btn-opening-sound") || e.target.closest("#btn-skip-opening"))) {
      return;
    }
    unmuteOpeningVideo();
  }
  window.addEventListener("pointerdown", unlockOpeningVideoSoundOnce, { passive: true });
  window.addEventListener("keydown", unlockOpeningVideoSoundOnce, { passive: true });

  function syncMyRankingScore() {
    if (!saveData.nickname || !window.rankingManager) return;
    window.rankingManager.submitScore({
      nickname: saveData.nickname,
      caretaker: saveData.caretaker,
      maxStage: saveData.maxClearedStage || 0,
      maxCombo: saveData.maxCombo || 0
    });
  }

  // 닉네임 중복 확인 & 등록 모달
  let currentRankingTab = "stage";

  function openNicknameModal() {
    nicknameMsg.textContent = "";
    nicknameMsg.className = "nickname-msg";
    inputNickname.value = saveData.nickname || "";
    overlayNickname.classList.remove("hidden");
    setTimeout(() => inputNickname.focus(), 80);
  }

  async function handleCheckNickname() {
    if (!window.rankingManager) return;
    window.soundManager.playButtonClick();
    nicknameMsg.textContent = "중복 확인 중...";
    nicknameMsg.className = "nickname-msg";
    const res = await window.rankingManager.checkNicknameAvailable(inputNickname.value);
    nicknameMsg.textContent = res.message;
    nicknameMsg.className = "nickname-msg " + (res.available ? "ok" : "err");
  }

  async function handleSaveNickname() {
    if (!window.rankingManager) return;
    window.soundManager.playButtonClick();
    btnSaveNickname.disabled = true;
    nicknameMsg.textContent = "닉네임 등록 중...";
    nicknameMsg.className = "nickname-msg";
    const res = await window.rankingManager.registerNickname(
      inputNickname.value,
      saveData.caretaker,
      saveData.maxClearedStage || 0,
      saveData.maxCombo || 0
    );
    btnSaveNickname.disabled = false;
    if (!res.ok) {
      nicknameMsg.textContent = res.message;
      nicknameMsg.className = "nickname-msg err";
      return;
    }
    saveData.nickname = res.nickname;
    persistSave();
    window.soundManager.playCoinBuy();
    overlayNickname.classList.add("hidden");
    overlayTitle.classList.remove("hidden");
  }

  btnCheckNickname.addEventListener("click", handleCheckNickname);
  btnSaveNickname.addEventListener("click", handleSaveNickname);
  inputNickname.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSaveNickname();
  });

  // 2종 순위표 (최고 단계 TOP 10 / 최고 콤보 TOP 10)
  async function openRanking(tab = currentRankingTab) {
    if (!window.rankingManager) return;
    currentRankingTab = tab;
    syncMyRankingScore();
    const myNick = saveData.nickname || "미등록";
    rankingMySummary.textContent = `내 닉네임: ${myNick} | 최고 ${saveData.maxClearedStage || 0}단계 | 최고 ${saveData.maxCombo || 0}콤보`;

    document.querySelectorAll(".ranking-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.rankTab === tab);
    });

    rankingList.innerHTML = `<div class="rank-row"><span>순위 불러오는 중...</span></div>`;
    rankingModeNote.textContent = window.rankingManager.isCloudMode()
      ? "실시간 전체 유저 순위표 연동 중"
      : "현재 기기 내 순위표 모드 (클라우드 DB 연동 시 전체 유저 실시간 경쟁 지원)";
    overlayRanking.classList.remove("hidden");

    const rows = await window.rankingManager.fetchTop10(tab);
    rankingList.innerHTML = "";
    rows.forEach((r, idx) => {
      const isMe = saveData.nickname && r.nickname.toLowerCase() === saveData.nickname.toLowerCase();
      const div = document.createElement("div");
      div.className = "rank-row" + (isMe ? " is-me" : "");
      const topClass = idx === 0 ? "top-1" : idx === 1 ? "top-2" : idx === 2 ? "top-3" : "";
      const roleLabel = r.caretaker === "aunt" ? "고모" : "삼촌";
      const scoreText = tab === "combo" ? `${r.maxCombo} 콤보` : `${r.maxStage} 단계`;
      div.innerHTML = `
        <div class="rank-left">
          <span class="rank-num ${topClass}">${idx + 1}</span>
          <span class="rank-nick">${r.nickname}</span>
          <span class="rank-role-tag">${roleLabel}</span>
        </div>
        <span class="rank-score">${scoreText}</span>
      `;
      rankingList.appendChild(div);
    });
  }

  document.querySelectorAll(".ranking-tab").forEach((t) => {
    t.addEventListener("click", () => {
      window.soundManager.playButtonClick();
      openRanking(t.dataset.rankTab);
    });
  });

  document.getElementById("btn-open-ranking-title").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openRanking("stage");
  });
  document.getElementById("btn-open-ranking-result").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openRanking("stage");
  });
  btnCloseRanking.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    overlayRanking.classList.add("hidden");
  });

  function finishOpening() {
    if (openingClosed) return;
    openingClosed = true;
    try {
      openingVideo.pause();
      openingVideo.muted = true;
    } catch (_) {
      // 무시
    }
    overlayOpening.classList.add("fade-out");
    setTimeout(() => {
      overlayOpening.classList.add("hidden");
      overlayOpening.classList.remove("fade-out");
      if (!saveData.nickname) {
        openNicknameModal();
      } else {
        overlayTitle.classList.remove("hidden");
      }
    }, 380);
  }

  function playOpening(fromUserGesture = false) {
    openingClosed = false;
    lastCaptionIdx = 0;
    // 오프닝 중에는 게임 BGM 완전 정지 (비디오 소리만 재생)
    window.soundManager.stopBgm();
    overlayTitle.classList.add("hidden");
    overlayOpening.classList.remove("hidden", "fade-out");
    openingProgressBar.style.width = "0%";
    openingCaption.textContent = OPENING_CAPTIONS[0].text;
    openingVideo.playsInline = true;
    openingVideo.volume = 1.0;

    try {
      openingVideo.currentTime = 0;
    } catch (_) {
      // 무시
    }

    if (openingSoundWanted && window.soundManager.enabled) {
      openingVideo.muted = false;
      const p = openingVideo.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          syncOpeningSoundBtn();
        }).catch(() => {
          // 자동재생 정책으로 소리 포함 재생이 차단되면 음소거로 영상부터 즉시 자동 재생
          openingVideo.muted = true;
          syncOpeningSoundBtn();
          openingVideo.play().catch(() => {});
        });
      } else {
        syncOpeningSoundBtn();
      }
    } else {
      openingVideo.muted = true;
      syncOpeningSoundBtn();
      openingVideo.play().catch(() => {});
    }
  }

  btnOpeningSound.addEventListener("click", (e) => {
    e.stopPropagation();
    if (openingVideo.muted) {
      unmuteOpeningVideo();
    } else {
      openingSoundWanted = false;
      openingVideo.muted = true;
      syncOpeningSoundBtn();
    }
  });

  openingVideo.addEventListener("timeupdate", () => {
    const dur = openingVideo.duration || 1;
    const cur = openingVideo.currentTime || 0;
    openingProgressBar.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
    let idx = 0;
    for (let i = 0; i < OPENING_CAPTIONS.length; i++) {
      if (cur >= OPENING_CAPTIONS[i].at) idx = i;
    }
    if (idx !== lastCaptionIdx) {
      lastCaptionIdx = idx;
      openingCaption.textContent = OPENING_CAPTIONS[idx].text;
    }
  });

  openingVideo.addEventListener("ended", finishOpening);
  openingVideo.addEventListener("error", finishOpening);
  btnSkipOpening.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    finishOpening();
  });
  btnTapOpening.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    finishOpening();
  });
  openingVideo.addEventListener("click", () => {
    if (openingVideo.muted) {
      unmuteOpeningVideo();
    } else {
      window.soundManager.playButtonClick();
      finishOpening();
    }
  });
  btnReplayOpening.addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openingSoundWanted = true;
    playOpening(true);
  });

  // 최초 진입 시 오프닝 자동 재생
  playOpening(false);

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    renderer.render(state, ts / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
