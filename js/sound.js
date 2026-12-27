// 단일 트랙 비겹침 BGM 컨트롤러 + 현실감 있는 절차적 효과음(SFX) 매니저
class SoundManager {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.enabled = true;

    // BGM 트랙 (절대 겹치지 않도록 단일 트랙 상태 관리)
    this.bgmTracks = {
      normal: this.createBgmElement("assets/audio/Naptime_Interrupted.mp3", 0.38),
      fever: this.createBgmElement("assets/audio/Battery_Critical_Now.mp3", 0.44)
    };
    this.currentBgmKey = null;
    this.desiredBgmKey = null;
    this.bgmPlayToken = 0;

    // 탭 전환 시 일시정지 / 복귀 시 재개
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.pauseAllBgm(false);
      } else if (this.enabled && this.desiredBgmKey) {
        this.playBgm(this.desiredBgmKey, false);
      }
    });
  }

  createBgmElement(src, volume) {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = volume;
    return audio;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.createNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.0;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  // 모든 BGM 즉시 정지 (겹침 원천 차단)
  pauseAllBgm(resetTime = true) {
    Object.values(this.bgmTracks).forEach((track) => {
      try {
        track.pause();
        if (resetTime) {
          track.currentTime = 0;
        }
      } catch (_) {
        // 무시
      }
    });
    this.currentBgmKey = null;
  }

  // 단일 BGM 재생 (다른 트랙은 무조건 먼저 정지)
  playBgm(key, restart = true) {
    this.desiredBgmKey = key;
    if (!this.enabled) {
      this.pauseAllBgm(false);
      return;
    }

    const target = this.bgmTracks[key];
    if (!target) return;

    // 이미 같은 트랙이 정상 재생 중이면 중복 재생 방지
    if (this.currentBgmKey === key && !target.paused && !restart) {
      return;
    }

    // 토큰 증가로 비동기 play() 경합 시에도 절대 겹치지 않게 보장
    const token = ++this.bgmPlayToken;

    // 다른 모든 트랙 즉시 정지 및 초기화
    Object.entries(this.bgmTracks).forEach(([k, track]) => {
      if (k !== key) {
        try {
          track.pause();
          track.currentTime = 0;
        } catch (_) {
          // 무시
        }
      }
    });

    if (restart) {
      try {
        target.currentTime = 0;
      } catch (_) {
        // 무시
      }
    }

    this.currentBgmKey = key;
    const playPromise = target.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          // 재생이 시작된 시점에 이미 다른 트랙으로 전환되었거나 음소거된 경우 즉시 중단
          if (token !== this.bgmPlayToken || !this.enabled || this.desiredBgmKey !== key) {
            target.pause();
          }
        })
        .catch(() => {
          // 브라우저 자동재생 정책 차단 시 무시 (다음 사용자 터치에서 재시도)
        });
    }
  }

  stopBgm() {
    this.bgmPlayToken++;
    this.desiredBgmKey = null;
    this.pauseAllBgm(true);
  }

  setBgmVolume(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    this.bgmTracks.normal.volume = clamped * 0.9;
    this.bgmTracks.fever.volume = Math.min(1, clamped * 1.05);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.bgmPlayToken++;
      this.pauseAllBgm(false);
    } else if (this.desiredBgmKey) {
      this.playBgm(this.desiredBgmKey, false);
    }
    return this.enabled;
  }

  // --- 기본 오디오 합성 유틸 ---
  playTone(freq, duration, type = "sine", volume = 0.14, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playNoise(duration, filterType = "bandpass", filterFreq = 1200, q = 1.5, volume = 0.12, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;

    const start = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.setValueAtTime(q, start);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    src.start(start);
    src.stop(start + duration + 0.02);
  }

  // --- 현실감 있는 게임 액션 효과음 모음 ---

  // UI 버튼 클릭
  playButtonClick() {
    this.playTone(580, 0.06, "triangle", 0.12, 820);
  }

  // 장난감 바닥에 투척 (휙 + 통통 튀는 플라스틱 블록 소리)
  playToyThrow() {
    this.playNoise(0.09, "bandpass", 900, 1.0, 0.08);
    this.playTone(340, 0.07, "triangle", 0.13, 180, 0.04);
    this.playTone(460, 0.05, "triangle", 0.1, 280, 0.12);
    this.playTone(540, 0.04, "sine", 0.07, 420, 0.18);
  }

  // 장난감 집기 (뽁!)
  playToyPickup() {
    this.playTone(400, 0.07, "sine", 0.15, 760);
  }

  // 장난감 수납함에 쏙! (달그락 + 상쾌한 차임)
  playToyBoxDrop() {
    this.playTone(260, 0.06, "triangle", 0.14, 150);
    this.playTone(587, 0.1, "sine", 0.13, null, 0.05);
    this.playTone(880, 0.15, "sine", 0.14, null, 0.11);
  }

  // 주스 쏟기 (철퍽! 촤르르 액체 튀는 소리)
  playJuiceSplash() {
    this.playNoise(0.24, "bandpass", 1100, 1.2, 0.22);
    this.playNoise(0.18, "highpass", 2400, 1.0, 0.11, 0.05);
    this.playTone(420, 0.11, "sine", 0.14, 160);
    this.playTone(620, 0.08, "sine", 0.1, 980, 0.08);
    this.playTone(520, 0.07, "sine", 0.08, 840, 0.14);
  }

  // 왕 스펀지 톡톡 흡수 (촥! 쪽! 촉촉한 거품 흡수음)
  playSponge() {
    this.playNoise(0.11, "bandpass", 1600, 2.2, 0.15);
    this.playTone(280, 0.09, "sine", 0.15, 680);
    this.playTone(560, 0.08, "triangle", 0.11, 920, 0.05);
  }

  // 벽 낙서 생성 (크레파스 쓱싹쓱싹)
  playCrayonScribble() {
    this.playNoise(0.08, "highpass", 2200, 1.8, 0.11, 0);
    this.playNoise(0.08, "highpass", 2700, 1.8, 0.11, 0.09);
    this.playNoise(0.09, "highpass", 2400, 1.8, 0.1, 0.18);
  }

  // 지우개 톡톡 지우기 (뽀득뽀득 고무 마찰음)
  playEraserRub() {
    this.playNoise(0.09, "bandpass", 2100, 2.5, 0.13);
    this.playTone(420, 0.06, "triangle", 0.11, 690);
    this.playTone(650, 0.06, "triangle", 0.09, 480, 0.06);
  }

  // 문지르기 보조 마찰음
  playScrub() {
    this.playNoise(0.05, "bandpass", 1800 + Math.random() * 600, 2.0, 0.07);
    this.playTone(340 + Math.random() * 140, 0.04, "triangle", 0.05, 520);
  }

  // 얼룩/낙서 완벽 제거 (샤라랑~ 반짝!)
  playClean() {
    this.playTone(659, 0.11, "sine", 0.13, null, 0);
    this.playTone(880, 0.12, "sine", 0.13, null, 0.06);
    this.playTone(1175, 0.18, "sine", 0.14, null, 0.12);
  }

  // 간식 트레이에서 집기 (바스락 + 뽁)
  playSnackGrab() {
    this.playNoise(0.06, "highpass", 3000, 1.0, 0.08);
    this.playTone(480, 0.06, "sine", 0.12, 740);
  }

  // 조카 간식 먹기 (냠냠! 꿀꺽 + 행복한 멜로디)
  playEatYummy() {
    this.playNoise(0.05, "bandpass", 1400, 2.0, 0.1, 0);
    this.playTone(360, 0.06, "triangle", 0.12, 480, 0);
    this.playNoise(0.05, "bandpass", 1600, 2.0, 0.1, 0.08);
    this.playTone(420, 0.06, "triangle", 0.12, 540, 0.08);
    this.playTone(587, 0.1, "sine", 0.14, null, 0.16);
    this.playTone(784, 0.16, "sine", 0.15, null, 0.24);
  }

  // 틀린 간식 줬을 때 (코믹 뿌우~)
  playWrongSnack() {
    this.playTone(290, 0.12, "sawtooth", 0.08, 220);
    this.playTone(210, 0.16, "sawtooth", 0.08, 170, 0.11);
  }

  // 조카 보채기 / 울음 시작 (귀여운 응애~ 워블)
  playBabyCry() {
    this.playTone(520, 0.15, "triangle", 0.12, 660, 0);
    this.playTone(640, 0.2, "triangle", 0.11, 440, 0.14);
  }

  // 콘센트 위험 (파지직! 찌릿 전기 스파크)
  playDangerElectric() {
    this.playNoise(0.07, "highpass", 3400, 1.5, 0.16, 0);
    this.playTone(1200, 0.06, "sawtooth", 0.08, 420, 0);
    this.playNoise(0.08, "highpass", 3800, 1.5, 0.16, 0.09);
    this.playTone(1400, 0.07, "sawtooth", 0.08, 520, 0.09);
  }

  // 화분 위험 (덜컹덜컹 흔들림)
  playDangerWobble() {
    this.playTone(190, 0.08, "triangle", 0.16, 120, 0);
    this.playNoise(0.06, "lowpass", 600, 1.0, 0.12, 0.02);
    this.playTone(230, 0.09, "triangle", 0.16, 140, 0.11);
    this.playTone(170, 0.08, "triangle", 0.14, 110, 0.21);
  }

  // 위험 제지 성공 (휴~! 번쩍 구출음)
  playStopDanger() {
    this.playTone(440, 0.09, "triangle", 0.15, 720, 0);
    this.playTone(720, 0.15, "sine", 0.15, 1046, 0.08);
  }

  // 사고 발생 (우당탕!)
  playAccident() {
    this.playNoise(0.22, "lowpass", 900, 1.0, 0.22, 0);
    this.playTone(220, 0.18, "sawtooth", 0.11, 90, 0);
    this.playTone(160, 0.22, "triangle", 0.12, 70, 0.08);
  }

  // TV 만화 틀기 (딸깍 + 경쾌한 채널 징글)
  playTvOn() {
    this.playNoise(0.03, "highpass", 2800, 1.0, 0.14, 0);
    this.playTone(523, 0.09, "triangle", 0.14, null, 0.05);
    this.playTone(659, 0.09, "triangle", 0.14, null, 0.13);
    this.playTone(784, 0.1, "triangle", 0.14, null, 0.21);
    this.playTone(1046, 0.2, "sine", 0.15, null, 0.29);
  }

  // 로봇청소기 출동 (위이잉~ 귀여운 모터 부팅음)
  playRobotStart() {
    this.playTone(240, 0.26, "sawtooth", 0.07, 640, 0);
    this.playTone(523, 0.08, "sine", 0.12, null, 0.14);
    this.playTone(784, 0.12, "sine", 0.13, null, 0.22);
  }

  // 로봇청소기 흡입 (슈욱!)
  playRobotSuck() {
    this.playNoise(0.1, "bandpass", 1500, 1.5, 0.12);
    this.playTone(320, 0.1, "sine", 0.11, 780);
  }

  // 상점 업그레이드 구매 (동전 찰랑찰랑!)
  playCoinBuy() {
    this.playTone(988, 0.09, "sine", 0.14, null, 0);
    this.playTone(1319, 0.18, "sine", 0.15, null, 0.08);
    this.playTone(1568, 0.2, "triangle", 0.12, null, 0.16);
  }

  // 피버타임 진입 알림음
  playFeverStart() {
    this.playTone(660, 0.1, "triangle", 0.16, 880, 0);
    this.playTone(880, 0.16, "triangle", 0.16, 1175, 0.1);
  }

  // 마지막 5초 카운트다운 똑딱음
  playTick() {
    this.playTone(980, 0.045, "square", 0.06);
  }

  // 연속 콤보 상승 차임 (콤보가 높을수록 음정이 경쾌하게 상승)
  playComboHit(combo) {
    const base = 520 + Math.min(combo, 12) * 55;
    this.playTone(base, 0.08, "sine", 0.11, base * 1.15);
  }

  // 8콤보 황금손 발동! (화려한 골든 아르페지오)
  playGoldenHand() {
    const notes = [587, 740, 880, 1175, 1480];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, "triangle", 0.15, null, i * 0.06);
    });
  }

  // 엄빠 영상통화 벨소리 (따르르릉~)
  playPhoneRing() {
    this.playTone(880, 0.12, "sine", 0.14, 1175, 0);
    this.playTone(1175, 0.12, "sine", 0.14, 880, 0.14);
    this.playTone(880, 0.12, "sine", 0.14, 1175, 0.3);
  }

  // 조카 형제 싸움 번개 스파크
  playFightZap() {
    this.playNoise(0.1, "bandpass", 1800, 1.5, 0.14, 0);
    this.playTone(420, 0.1, "sawtooth", 0.09, 260, 0);
    this.playTone(540, 0.1, "sawtooth", 0.09, 320, 0.1);
  }

  // 황금 장난꾸러기 간지럽히기 (까르르~)
  playTickleGiggle() {
    this.playTone(720, 0.06, "sine", 0.13, 980, 0);
    this.playTone(860, 0.07, "sine", 0.13, 1180, 0.07);
  }

  // 귀여운 강아지 '콩이' 멍멍!
  playPuppyBark() {
    this.playTone(460, 0.07, "triangle", 0.15, 720, 0);
    this.playTone(720, 0.06, "triangle", 0.12, 390, 0.06);
    this.playTone(500, 0.07, "triangle", 0.15, 780, 0.16);
    this.playTone(780, 0.06, "triangle", 0.12, 420, 0.22);
  }

  // 개구쟁이 보스 '태풍이' 등장 징글!
  playBossAppear() {
    const notes = [330, 392, 494, 659];
    notes.forEach((n, i) => {
      this.playTone(n, 0.12, "sawtooth", 0.09, n * 1.06, i * 0.09);
    });
  }

  // 보스 태풍이 뿅망치/꿀밤 제지음
  playBossHit() {
    this.playTone(520, 0.08, "triangle", 0.16, 260, 0);
    this.playTone(740, 0.07, "sine", 0.13, 1020, 0.05);
  }

  // 보스 태풍이 항복 대성공 팡파레!
  playBossDefeat() {
    const notes = [523, 659, 784, 1046, 1319, 1568];
    notes.forEach((n, i) => {
      this.playTone(n, i === 5 ? 0.35 : 0.13, "triangle", 0.15, null, i * 0.08);
    });
  }

  // 중간 보스 아라 출현 경고 징글
  playAraAppear() {
    this.playTone(587, 0.09, "sawtooth", 0.08, 740, 0);
    this.playTone(740, 0.09, "sawtooth", 0.08, 880, 0.09);
    this.playTone(988, 0.14, "triangle", 0.14, 1175, 0.18);
  }

  // 중간 보스 아라 스프레이 & 페인트 롤러 치익~ 소리
  playAraSpray() {
    this.playNoise(0.22, "highpass", 2600, 1.4, 0.15, 0);
    this.playTone(460, 0.14, "sine", 0.1, 780, 0.04);
  }

  // 20단계+ 깜짝 정전 (전원 툭 꺼지는 소리)
  playBlackout() {
    this.playNoise(0.08, "bandpass", 900, 2.0, 0.18, 0);
    this.playTone(260, 0.28, "sawtooth", 0.11, 75, 0.03);
  }

  // 20단계+ 전등 스위치 딸깍 불 켜기
  playLightOn() {
    this.playNoise(0.05, "highpass", 2200, 2.5, 0.16, 0);
    this.playTone(587, 0.09, "triangle", 0.13, 880, 0.04);
    this.playTone(880, 0.14, "sine", 0.12, 1175, 0.11);
  }

  // 20단계+ 현관 초인종 '띵~ 동~'
  playDoorbell() {
    this.playTone(784, 0.22, "sine", 0.16, null, 0);
    this.playTone(659, 0.36, "sine", 0.16, null, 0.2);
  }

  // 25단계+ 막내 아기 지우 딸랑이 / 까르르 웃음
  playBabyRattle() {
    this.playNoise(0.09, "highpass", 4200, 1.8, 0.12, 0);
    this.playTone(920, 0.07, "sine", 0.11, 1240, 0.02);
  }

  playBabyGiggle() {
    const notes = [880, 1046, 1175, 1397];
    notes.forEach((n, i) => {
      this.playTone(n, 0.08, "sine", 0.13, n * 1.08, i * 0.07);
    });
  }

  // 스테이지 클리어 팡파레
  playWin() {
    const notes = [523, 659, 784, 1046, 1319];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 4 ? 0.32 : 0.16, "triangle", 0.15, null, idx * 0.1);
    });
  }

  // 방어 실패 하강음
  playLose() {
    const notes = [392, 349, 311, 261];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, "sawtooth", 0.09, n * 0.92, idx * 0.13);
    });
  }

  // 호환성 유지용 별칭
  playPop() {
    this.playToyPickup();
  }
  playAlert() {
    this.playBabyCry();
  }
  playFeed() {
    this.playEatYummy();
  }
  playSkill() {
    this.playTvOn();
  }
}

window.soundManager = new SoundManager();
