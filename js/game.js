// 조카를 부탁해! 핵심 게임 엔진 (전체 난이도 밸런스 완화 + 낙서 클릭 지우기)
(function () {
  const STORAGE_KEY = "nephew_care_save_v1";

  // 짧고 굵은 템포(30초~45초)로 지루함을 없애고 피버타임 몰입도 극대화
  const STAGE_CONFIGS = [
    {
      stage: 1,
      duration: 30,
      nephews: ["minjun"],
      actionInterval: 3.5,
      messRate: 0.9,
      maxSpills: 1,
      maxScribbles: 1,
      spillCooldown: 11.0,
      scribbleCooldown: 10.0,
      rewardBase: 120,
      intro: "1단계(30초): 민준의 장난감 폭격을 정리하세요!"
    },
    {
      stage: 2,
      duration: 35,
      nephews: ["minjun", "dohyun"],
      actionInterval: 3.9,
      messRate: 0.95,
      maxSpills: 2,
      maxScribbles: 1,
      spillCooldown: 9.5,
      scribbleCooldown: 10.0,
      rewardBase: 180,
      intro: "2단계(35초): 도현 합류! 주스는 톡톡 눌러 흡수하세요!"
    },
    {
      stage: 3,
      duration: 40,
      nephews: ["minjun", "dohyun", "sia"],
      actionInterval: 4.3,
      messRate: 0.98,
      maxSpills: 2,
      maxScribbles: 2,
      spillCooldown: 9.0,
      scribbleCooldown: 9.0,
      rewardBase: 260,
      intro: "3단계(40초): 시아 등장! 벽 낙서도 톡톡 눌러 지우세요!"
    },
    {
      stage: 4,
      duration: 45,
      nephews: ["minjun", "dohyun", "sia"],
      actionInterval: 3.7,
      messRate: 1.08,
      maxSpills: 2,
      maxScribbles: 3,
      spillCooldown: 8.5,
      scribbleCooldown: 8.0,
      rewardBase: 350,
      intro: "4단계(45초): 대환장 파티! 실수 없이 거실을 지키세요!"
    }
  ];

  const NEPHEW_TEMPLATES = {
    minjun: {
      key: "minjun",
      name: "민준",
      specialty: "toy",
      speed: 74
    },
    dohyun: {
      key: "dohyun",
      name: "도현",
      specialty: "snack",
      speed: 58
    },
    sia: {
      key: "sia",
      name: "시아",
      specialty: "scribble",
      speed: 76
    }
  };

  const UPGRADE_DEFS = [
    {
      id: "mop",
      name: "왕 스펀지 & 지우개",
      desc: "주스 흡수 및 벽 낙서 지우는 속도 크게 증가",
      baseCost: 100,
      stepCost: 80,
      maxLevel: 5
    },
    {
      id: "magnet",
      name: "대형 장난감 함",
      desc: "장난감 수납 인식 범위 및 정리 보너스 확대",
      baseCost: 100,
      stepCost: 80,
      maxLevel: 5
    },
    {
      id: "tv",
      name: "몽글삐약 TV 구독",
      desc: "만화 틀기 스킬 지속시간 +1.5초 증가",
      baseCost: 120,
      stepCost: 90,
      maxLevel: 5
    }
  ];

  const SNACKS = ["milk", "cookie", "berry"];
  const TOY_SHAPES = ["block", "ball", "bear"];
  const TOY_COLORS = ["#f0745d", "#54a0ff", "#f6c453", "#5bc4a8", "#a29bfe"];
  const DANGER_POINTS = [
    { kind: "outlet", x: 340, y: 215, label: "콘센트에 손대려고 해요!" },
    { kind: "plant", x: 386, y: 238, label: "화분을 밀고 있어요!" }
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

  const overlayTitle = document.getElementById("overlay-title");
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

  // 보호자(삼촌/고모) 캐릭터별 패시브 보너스 정의
  const CARETAKERS = {
    uncle: {
      id: "uncle",
      name: "삼촌",
      cleanBonus: 1.32,
      toyBonus: 3,
      cryRelief: 16,
      wantPatience: 15,
      cryRateMult: 1.0
    },
    aunt: {
      id: "aunt",
      name: "고모",
      cleanBonus: 1.0,
      toyBonus: 0,
      cryRelief: 24,
      wantPatience: 18,
      cryRateMult: 0.78
    }
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          stage: parsed.stage || 1,
          coins: parsed.coins || 0,
          caretaker: parsed.caretaker === "aunt" ? "aunt" : "uncle",
          upgrades: {
            mop: (parsed.upgrades && parsed.upgrades.mop) || 0,
            magnet: (parsed.upgrades && parsed.upgrades.magnet) || 0,
            tv: (parsed.upgrades && parsed.upgrades.tv) || 0
          }
        };
      }
    } catch (_) {
      // 기본값
    }
    return { stage: 1, coins: 0, caretaker: "uncle", upgrades: { mop: 0, magnet: 0, tv: 0 } };
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {
      // 무시
    }
  }

  let saveData = loadSave();

  const state = {
    running: false,
    paused: false,
    stageConfig: STAGE_CONFIGS[0],
    timeLeft: 45,
    messGauge: 0,
    cryGauge: 0,
    nephews: [],
    toys: [],
    messes: [],
    particles: [],
    floatTexts: [],
    toyBox: { x: 372, y: 552, w: 112, h: 78 },
    pointer: { down: false, x: 0, y: 0, lastX: 0, lastY: 0 },
    dragItem: null,
    tvTimer: 0,
    tvCooldown: 0,
    botCooldown: 0,
    spillCooldown: 0,
    scribbleCooldown: 0,
    feverTriggered: false,
    lastTickSec: 99,
    shakeTimer: 0,
    robot: { active: false, x: 225, y: 540, timer: 0 },
    toastTimer: 0,
    idSeq: 1
  };

  function getStageConfig(stageNum) {
    if (stageNum <= STAGE_CONFIGS.length) {
      return STAGE_CONFIGS[stageNum - 1];
    }
    const extra = stageNum - STAGE_CONFIGS.length;
    return {
      stage: stageNum,
      duration: 45 + Math.min(10, extra * 3),
      nephews: ["minjun", "dohyun", "sia"],
      actionInterval: Math.max(2.6, 3.7 - extra * 0.2),
      messRate: 1.08 + extra * 0.08,
      maxSpills: 3,
      maxScribbles: 3,
      spillCooldown: 8.0,
      scribbleCooldown: 7.5,
      rewardBase: 350 + extra * 60,
      intro: `${stageNum}단계: 민준, 도현, 시아의 끝없는 에너지! 거실을 사수하세요!`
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
    state.floatTexts.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0
    });
  }

  function startStage(stageNum) {
    window.soundManager.init();
    const cfg = getStageConfig(stageNum);
    state.stageConfig = cfg;
    state.running = true;
    state.paused = false;
    state.timeLeft = cfg.duration;
    state.messGauge = 0;
    state.cryGauge = 0;
    state.toys = [];
    state.messes = [];
    state.particles = [];
    state.floatTexts = [];
    state.dragItem = null;
    state.tvTimer = 0;
    state.tvCooldown = 0;
    state.botCooldown = 0;
    state.spillCooldown = 4.5;
    state.scribbleCooldown = 4.0;
    state.feverTriggered = false;
    state.lastTickSec = 99;
    state.shakeTimer = 0;
    state.robot = { active: false, x: 225, y: 540, timer: 0 };

    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    state.nephews = cfg.nephews.map((key, idx) => {
      const tpl = NEPHEW_TEMPLATES[key];
      const startX = 115 + idx * 105;
      const startY = 345 + (idx % 2) * 55;
      return {
        id: idx + 1,
        ...tpl,
        x: startX,
        y: startY,
        targetX: startX,
        targetY: startY,
        facing: 1,
        isMoving: false,
        walkPhase: idx * 2,
        stepDustTimer: 0.3,
        actionTimer: 2.0 + idx * 1.4,
        want: null,
        wantTimer: 0,
        wantMax: ct.wantPatience,
        isCrying: false,
        dangerTimer: 0,
        dangerKind: null,
        watchingTv: false,
        tvArrived: false,
        mischiefTimer: 0
      };
    });

    spawnToy(140, 415, true);
    spawnToy(255, 450, true);

    overlayTitle.classList.add("hidden");
    overlayResult.classList.add("hidden");
    overlayShop.classList.add("hidden");
    overlayPause.classList.add("hidden");

    updateHud();
    showToast(cfg.intro, 3.0);
    window.soundManager.playBgm("normal", true);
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
    if (!silent) window.soundManager.playToyThrow();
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

    // 벽 낙서는 TV를 가리지 않도록 왼쪽(소파 위) 또는 오른쪽 벽에 자연스럽게 생성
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
      addParticles(mx, my, "#ffa524", 12);
      addParticles(mx, my, "#ffe082", 6);
      window.soundManager.playJuiceSplash();
    } else {
      window.soundManager.playCrayonScribble();
    }
    return true;
  }

  function triggerNephewAction(n) {
    const roll = Math.random();
    n.mischiefTimer = 1.4;

    // 1. 간식 요구 (동시에 최대 2명까지만 요구하도록 제한해 3단계 과부하 방지)
    const activeWants = state.nephews.filter((other) => other.want !== null).length;
    if (!n.want && activeWants < 2 && roll < (n.specialty === "snack" ? 0.5 : 0.18)) {
      const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
      n.want = SNACKS[Math.floor(Math.random() * SNACKS.length)];
      n.wantMax = ct.wantPatience;
      n.wantTimer = n.wantMax;
      n.isCrying = false;
      window.soundManager.playBabyCry();
      return;
    }

    // 2. 위험 구역 돌진 (2단계 이상, 동시에 1명만)
    const anyDanger = state.nephews.some((other) => other.dangerTimer > 0);
    if (state.stageConfig.stage >= 2 && !anyDanger && roll > 0.82) {
      const dp = DANGER_POINTS[Math.floor(Math.random() * DANGER_POINTS.length)];
      n.targetX = dp.x;
      n.targetY = dp.y;
      n.dangerKind = dp.kind;
      n.dangerTimer = 8.5;
      showToast(`${n.name}: ${dp.label} 눌러서 막으세요!`, 2.4);
      if (dp.kind === "outlet") {
        window.soundManager.playDangerElectric();
      } else {
        window.soundManager.playDangerWobble();
      }
      return;
    }

    // 3. 벽 낙서 (시아 특화)
    if (n.specialty === "scribble" && roll < 0.58) {
      if (spawnMess("scribble", n.x, 140)) {
        addFloatText(n.x, n.y - 46, "쓱싹 낙서!", "#2b6cb0");
        return;
      }
    }

    // 4. 주스 쏟기 (쿨타임 및 개수 제한)
    const spillChance = n.specialty === "snack" ? 0.36 : 0.18;
    if (roll < spillChance) {
      if (spawnMess("spill", n.x + (Math.random() * 44 - 22), n.y + 24)) {
        addFloatText(n.x, n.y - 46, "앗! 주스를 쏟았어!", "#d96b00");
        return;
      }
    }

    // 5. 기본: 장난감 투척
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

    // 귀가 15초 전 긴급 피버타임 알림, 피버 BGM 전환(겹침 방지) 및 마지막 5초 카운트다운 틱음
    if (state.timeLeft <= 15 && !state.feverTriggered) {
      state.feverTriggered = true;
      window.soundManager.playFeverStart();
      window.soundManager.playBgm("fever", true);
      showToast("엄빠 귀가 15초 전! 서둘러 정리하세요!", 2.4);
    }
    const curSec = Math.ceil(state.timeLeft);
    if (curSec <= 5 && curSec > 0 && curSec !== state.lastTickSec) {
      state.lastTickSec = curSec;
      window.soundManager.playTick();
    }

    if (state.spillCooldown > 0) state.spillCooldown = Math.max(0, state.spillCooldown - dt);
    if (state.scribbleCooldown > 0) state.scribbleCooldown = Math.max(0, state.scribbleCooldown - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

    if (state.tvTimer > 0) {
      state.tvTimer = Math.max(0, state.tvTimer - dt);
      if (state.tvTimer === 0) {
        state.nephews.forEach((n) => {
          n.watchingTv = false;
          n.tvArrived = false;
        });
      }
    }
    if (state.tvCooldown > 0) state.tvCooldown = Math.max(0, state.tvCooldown - dt);
    if (state.botCooldown > 0) state.botCooldown = Math.max(0, state.botCooldown - dt);

    state.messes.forEach((m) => {
      if (m.spawnAnim > 0) m.spawnAnim = Math.max(0, m.spawnAnim - dt * 2.4);
      if (m.spongeAnim > 0) m.spongeAnim = Math.max(0, m.spongeAnim - dt * 3.8);
    });

    // 로봇청소기 동작
    if (state.robot.active) {
      state.robot.timer -= dt;
      if (state.robot.timer <= 0) {
        state.robot.active = false;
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
              state.messGauge = Math.max(0, state.messGauge - 5);
              addParticles(target.x, target.y, "#5bc4a8", 6);
              window.soundManager.playRobotSuck();
            } else {
              state.messes = state.messes.filter((m) => m !== target);
              state.messGauge = Math.max(0, state.messGauge - 7);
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

    // 조카 AI 및 걷기/TV 모션 업데이트
    let cryingCount = 0;
    state.nephews.forEach((n, idx) => {
      if (n.mischiefTimer > 0) {
        n.mischiefTimer = Math.max(0, n.mischiefTimer - dt);
      }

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

      const dx = n.targetX - n.x;
      const dy = n.targetY - n.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        n.isMoving = true;
        n.facing = dx >= 0 ? 1 : -1;
        const moveSpd = n.dangerTimer > 0 ? n.speed * 1.35 : n.speed;
        n.walkPhase += dt * (n.dangerTimer > 0 ? 15 : 11);
        n.x += (dx / dist) * moveSpd * dt;
        n.y += (dy / dist) * moveSpd * dt;

        n.stepDustTimer -= dt;
        if (n.stepDustTimer <= 0) {
          n.stepDustTimer = 0.34;
          state.particles.push({
            x: n.x + (Math.random() * 14 - 7),
            y: n.y + 33,
            vx: -n.facing * 12,
            vy: -14,
            size: 3.2,
            color: "rgba(255, 248, 235, 0.85)",
            life: 0.35,
            maxLife: 0.35
          });
        }
      } else {
        n.isMoving = false;
        if (n.dangerTimer <= 0) {
          n.targetX = 58 + Math.random() * 265;
          n.targetY = 265 + Math.random() * 230;
        }
      }

      if (n.dangerTimer > 0) {
        n.dangerTimer -= dt;
        if (n.dangerTimer <= 0) {
          state.messGauge = Math.min(100, state.messGauge + 11);
          state.shakeTimer = 0.28;
          addFloatText(n.x, n.y - 36, "사고 발생! +11%", "#e84c4c");
          addParticles(n.x, n.y, "#e84c4c", 12);
          window.soundManager.playAccident();
          n.dangerKind = null;
          n.targetX = 185;
          n.targetY = 380;
        }
      }

      if (n.want) {
        n.wantTimer -= dt;
        if (n.wantTimer <= 0) {
          n.wantTimer = 0;
          if (!n.isCrying) {
            window.soundManager.playBabyCry();
          }
          n.isCrying = true;
          cryingCount++;
        }
      }

      n.actionTimer -= dt;
      if (n.actionTimer <= 0) {
        n.actionTimer = state.stageConfig.actionInterval * (0.88 + Math.random() * 0.35);
        triggerNephewAction(n);
      }
    });

    // 완화된 게이지 밸런스 계산
    const clutterCount = state.toys.length * 0.65 + state.messes.length * 1.05;
    if (clutterCount > 0) {
      state.messGauge += clutterCount * 0.5 * state.stageConfig.messRate * dt;
    } else {
      state.messGauge = Math.max(0, state.messGauge - 3.2 * dt);
    }

    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    if (cryingCount > 0) {
      state.cryGauge += cryingCount * 4.2 * ct.cryRateMult * dt;
    } else {
      state.cryGauge = Math.max(0, state.cryGauge - 3.6 * dt);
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
      if (state.stageConfig.stage >= saveData.stage) {
        saveData.stage = state.stageConfig.stage + 1;
      }
      persistSave();

      resultTitle.textContent = `${state.stageConfig.stage}단계 방어 성공!`;
      resultDesc.textContent = "엄빠가 깔끔한 거실을 보고 크게 만족했습니다.";
      resultReward.textContent = `+${reward}원`;
      renderStars(stars);
      btnNext.classList.remove("hidden");
    } else {
      window.soundManager.playLose();
      const pityReward = 40;
      saveData.coins += pityReward;
      persistSave();

      resultTitle.textContent = "방어 실패...";
      resultDesc.textContent = failReason;
      resultReward.textContent = `+${pityReward}원 (위로 수고비)`;
      renderStars(0);
      btnNext.classList.add("hidden");
    }

    elCoins.textContent = `${saveData.coins}원`;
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
    const isUrgent = secs <= 15 && state.running;
    elTimer.textContent = `${secs}초`;
    elTimer.classList.toggle("urgent", isUrgent);
    elTimerBox.classList.toggle("urgent", isUrgent);
    elCoins.textContent = `${saveData.coins}원`;

    const messPct = Math.round(state.messGauge);
    const cryPct = Math.round(state.cryGauge);
    elMessBar.style.width = `${messPct}%`;
    elMessText.textContent = `${messPct}%`;
    elCryBar.style.width = `${cryPct}%`;
    elCryText.textContent = `${cryPct}%`;

    btnSkillTv.disabled = !state.running || state.tvCooldown > 0;
    cdTv.textContent = state.tvCooldown > 0 ? `${Math.ceil(state.tvCooldown)}초` : "준비됨";

    btnSkillBot.disabled = !state.running || state.botCooldown > 0;
    cdBot.textContent = state.botCooldown > 0 ? `${Math.ceil(state.botCooldown)}초` : "준비됨";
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

    // 1. 위험 행동 제지 최우선
    for (const n of state.nephews) {
      const hitBody = Math.hypot(pos.x - n.x, pos.y - (n.y - 10)) < 56;
      const hitBanner = Math.abs(pos.x - n.x) < 58 && Math.abs(pos.y - (n.y - 76)) < 34;
      if (n.dangerTimer > 0 && (hitBody || hitBanner)) {
        n.dangerTimer = 0;
        n.dangerKind = null;
        n.x = 190 + (Math.random() * 60 - 30);
        n.y = 380;
        n.targetX = n.x;
        n.targetY = n.y;
        addParticles(pos.x, pos.y, "#5bc4a8", 12);
        addFloatText(n.x, n.y - 44, "위험 제지 성공!", "#218c74");
        window.soundManager.playStopDanger();
        return;
      }
    }

    // 2. 장난감 잡기 (드래그 시작 좌표 저장)
    for (let i = state.toys.length - 1; i >= 0; i--) {
      const t = state.toys[i];
      if (Math.hypot(pos.x - t.x, pos.y - t.y) < 32) {
        state.dragItem = { type: "toy", ref: t, startX: pos.x, startY: pos.y };
        window.soundManager.playPop();
        return;
      }
    }

    // 3. 주스 얼룩(스펀지 흡수) 및 벽 낙서(지우개 톡톡 지우기) 클릭 제거!
    const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
    const mopPower = (1 + saveData.upgrades.mop * 0.35) * ct.cleanBonus;
    for (let i = state.messes.length - 1; i >= 0; i--) {
      const m = state.messes[i];
      const hitRadius = m.kind === "spill" ? 58 : 48;
      if (Math.hypot(pos.x - m.x, pos.y - m.y) < hitRadius) {
        m.hp -= 38 * mopPower;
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
          state.messGauge = Math.max(0, state.messGauge - 8);
          addParticles(m.x, m.y, "#5bc4a8", 12);
          addFloatText(
            m.x,
            m.y - 18,
            m.kind === "spill" ? "쪽! 깔끔 흡수!" : "벽지 깔끔!",
            "#218c74"
          );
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

    // 문지르기 보조 지원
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
            state.messGauge = Math.max(0, state.messGauge - 8);
            addParticles(m.x, m.y, "#5bc4a8", 10);
            addFloatText(m.x, m.y - 14, "반짝반짝!", "#218c74");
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
      const bonusRadius = saveData.upgrades.magnet * 18;
      const inBox =
        pos.x > box.x - box.w / 2 - 22 - bonusRadius &&
        pos.x < box.x + box.w / 2 + 22 + bonusRadius &&
        pos.y > box.y - box.h / 2 - 22 - bonusRadius &&
        pos.y < box.y + box.h / 2 + 22 + bonusRadius;

      if (inBox) {
        const ct = CARETAKERS[saveData.caretaker] || CARETAKERS.uncle;
        state.toys = state.toys.filter((t) => t !== toy);
        state.messGauge = Math.max(0, state.messGauge - (6 + saveData.upgrades.magnet + ct.toyBonus));
        addParticles(box.x, box.y - 12, "#f6c453", 10);
        addFloatText(box.x, box.y - 44, "정리 완료!", "#b5651d");
        window.soundManager.playToyBoxDrop();
      } else {
        toy.x = Math.max(35, Math.min(415, pos.x));
        toy.y = Math.max(240, Math.min(580, pos.y));
        // 장난감을 수납함 밖 엉뚱한 곳에 드래그해서 떨어뜨린 실수 패널티
        const dragDist = Math.hypot(pos.x - state.dragItem.startX, pos.y - state.dragItem.startY);
        if (dragDist > 26) {
          state.messGauge = Math.min(100, state.messGauge + 5);
          state.shakeTimer = 0.2;
          addParticles(toy.x, toy.y, "#e84c4c", 6);
          addFloatText(toy.x, toy.y - 24, "수납함에 넣어야죠! +5%", "#d9382e");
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
          window.soundManager.playEatYummy();
        } else if (hitNephew.want) {
          // 틀린 간식 제공 실수 -> 조카 울음 게이지 상승!
          state.cryGauge = Math.min(100, state.cryGauge + 8);
          state.shakeTimer = 0.22;
          addParticles(hitNephew.x, hitNephew.y - 16, "#e84c4c", 8);
          addFloatText(hitNephew.x, hitNephew.y - 46, "이거 말고요! 울음 +8%", "#d9382e");
          window.soundManager.playWrongSnack();
        } else {
          // 배고프지 않은 조카에게 억지로 간식 제공 -> 조카 울음 게이지 상승!
          state.cryGauge = Math.min(100, state.cryGauge + 5);
          state.shakeTimer = 0.18;
          addFloatText(hitNephew.x, hitNephew.y - 46, "배 안 고파요! +5%", "#d9382e");
          window.soundManager.playWrongSnack();
        }
      } else if (pos.y < renderer.logicalH - 12) {
        // 간식을 캔버스 바닥에 잘못 떨어뜨림 -> 집 난장판 게이지 상승!
        state.messGauge = Math.min(100, state.messGauge + 6);
        state.shakeTimer = 0.2;
        addParticles(pos.x, pos.y, "#f0b26c", 8);
        addFloatText(pos.x, Math.max(60, pos.y - 20), "간식을 흘렸어요! +6%", "#d9382e");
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
    if (!state.running || state.tvCooldown > 0) return;
    state.tvTimer = 5.5 + saveData.upgrades.tv * 1.5;
    state.tvCooldown = 13;
    showToast("몽글삐약 TV 방영! 조카들이 앉아서 신나게 시청합니다!", 2.4);
    window.soundManager.playTvOn();
    updateHud();
  });

  btnSkillBot.addEventListener("click", () => {
    if (!state.running || state.botCooldown > 0) return;
    state.robot = { active: true, x: 225, y: 540, timer: 7.0 };
    state.botCooldown = 15;
    showToast("로봇청소기 출동! 바닥을 자동으로 정리합니다!", 2.2);
    window.soundManager.playRobotStart();
    updateHud();
  });

  btnSound.addEventListener("click", () => {
    const on = window.soundManager.toggle();
    btnSound.textContent = on ? "켜짐" : "꺼짐";
    btnSound.classList.toggle("off", !on);
    if (on) window.soundManager.playButtonClick();
  });

  bgmVolumeInput.addEventListener("input", () => {
    window.soundManager.setBgmVolume(Number(bgmVolumeInput.value) / 100);
  });

  // 일시정지 / 설정 모달 열기 & 닫기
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
      const bgmKey = state.timeLeft <= 15 ? "fever" : "normal";
      window.soundManager.playBgm(bgmKey, false);
    }
  }

  btnSettings.addEventListener("click", () => {
    if (!overlayPause.classList.contains("hidden")) {
      closePauseModal();
    } else {
      openPauseModal();
    }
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

  // 1단계부터 새로 시작 (실수 방지 2회 클릭 확인)
  btnResetProgress.addEventListener("click", () => {
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      btnResetProgress.textContent = "정말 1단계로 초기화할까요? (한 번 더 클릭)";
      window.soundManager.playButtonClick();
      resetConfirmTimer = setTimeout(disarmResetBtn, 3500);
      return;
    }

    disarmResetBtn();
    saveData = {
      stage: 1,
      coins: 0,
      caretaker: saveData.caretaker || "uncle",
      upgrades: { mop: 0, magnet: 0, tv: 0 }
    };
    persistSave();

    state.running = false;
    state.paused = false;
    state.dragItem = null;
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
      if (overlayPause.classList.contains("hidden")) {
        openPauseModal();
      } else {
        closePauseModal();
      }
    }
  });

  function openShop() {
    shopCoins.textContent = `${saveData.coins}원`;
    shopList.innerHTML = "";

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
      buyBtn.textContent = isMax ? "최대" : `${cost}원`;
      buyBtn.disabled = isMax || saveData.coins < cost;
      buyBtn.addEventListener("click", () => {
        if (saveData.coins < cost || isMax) return;
        saveData.coins -= cost;
        saveData.upgrades[u.id] = lv + 1;
        persistSave();
        window.soundManager.playCoinBuy();
        elCoins.textContent = `${saveData.coins}원`;
        openShop();
      });

      row.appendChild(buyBtn);
      shopList.appendChild(row);
    });

    overlayShop.classList.remove("hidden");
  }

  function syncCaretakerCards() {
    document.querySelectorAll(".char-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.caretaker === saveData.caretaker);
    });
  }

  document.querySelectorAll(".char-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveData.caretaker = btn.dataset.select === "aunt" ? "aunt" : "uncle";
      persistSave();
      syncCaretakerCards();
      window.soundManager.playButtonClick();
      startStage(saveData.stage);
    });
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
    openShop();
  });
  document.getElementById("btn-open-shop-result").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    openShop();
  });
  document.getElementById("btn-close-shop").addEventListener("click", () => {
    window.soundManager.playButtonClick();
    overlayShop.classList.add("hidden");
  });

  syncCaretakerCards();
  elStage.textContent = `${saveData.stage}단계`;
  elCoins.textContent = `${saveData.coins}원`;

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
