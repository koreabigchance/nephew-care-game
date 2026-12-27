// 2D 캐주얼 동화 일러스트 고퀄리티 캔버스 렌더러 (참고 이미지 기반 전면 업그레이드)
class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.logicalW = 450;
    this.logicalH = 620;
    this.araImg = new Image();
    this.araImg.src = "assets/images/ara_sprite.png?v=20261227_39";
    this.araCaughtImg = new Image();
    this.araCaughtImg.src = "assets/images/ara_caught.png?v=20261227_39";
    this.jiwooWalkerImg = new Image();
    this.jiwooWalkerImg.src = "assets/images/jiwoo_walker.png?v=20261227_51";
    this.jiwooHappyImg = new Image();
    this.jiwooHappyImg.src = "assets/images/jiwoo_happy.png?v=20261227_51";
    this.jiwooFussyImg = new Image();
    this.jiwooFussyImg.src = "assets/images/jiwoo_fussy.png?v=20261227_51";
    this.jiwooCryingImg = new Image();
    this.jiwooCryingImg.src = "assets/images/jiwoo_crying.png?v=20261227_51";
    this.setupHiDPI();
  }

  setupHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.logicalW * dpr;
    this.canvas.height = this.logicalH * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  drawMusicNote(ctx, x, y, color, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-3, 4, 3.5, 2.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(0, -7);
    ctx.lineTo(6, -5);
    ctx.stroke();
    ctx.restore();
  }

  render(state, time) {
    const ctx = this.ctx;
    const W = this.logicalW;
    const H = this.logicalH;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.drawLivingRoom(ctx, W, H, state, time);
    this.drawToyBox(ctx, state.toyBox, state.dragItem && state.dragItem.type === "toy", time);

    // 벽 낙서 및 바닥 주스 얼룩
    state.messes.forEach((m) => this.drawMess(ctx, m, time));

    // 바닥 장난감
    state.toys.forEach((t) => {
      if (state.dragItem && state.dragItem.type === "toy" && state.dragItem.ref === t) return;
      this.drawToy(ctx, t, false);
    });

    // 황금손 원터치로 수납함으로 날아가는 장난감
    if (state.flyingToys) {
      state.flyingToys.forEach((ft) => this.drawToy(ctx, ft, true));
    }

    // 로봇청소기
    if (state.robot.active) {
      this.drawRobotVacuum(ctx, state.robot, time);
    }

    // 조카들 (Y좌표 정렬로 원근감 유지)
    const sortedNephews = [...state.nephews].sort((a, b) => a.y - b.y);
    sortedNephews.forEach((n) => this.drawNephew(ctx, n, time, state.equippedCostumes));

    // 우리 집 착한 반려견 '콩이' (3단계부터 등장)
    if (state.puppy && state.puppy.active) {
      this.drawPuppy(ctx, state.puppy, time);
    }

    // 25단계+ 고정형 1세 막내 아기 '지우' (보행기)
    if (state.jiwoo && state.jiwoo.active) {
      this.drawBabyJiwoo(ctx, state.jiwoo, time, Boolean(state.blackout && state.blackout.active));
    }

    // 최강 개구쟁이 보스 '태풍이' (항복/체력 0 시 즉시 미표시)
    if (state.boss && state.boss.active && !state.boss.defeated && state.boss.hp > 0) {
      this.drawBossTaepung(ctx, state.boss, time);
    }

    // 돌발 이벤트: 조카 형제 싸움 번개 & 화해 유도 UI
    if (state.fight && state.fight.active) {
      this.drawFightOverlay(ctx, state.fight, time);
    }

    // 드래그 중인 아이템
    if (state.dragItem) {
      if (state.dragItem.type === "toy") {
        this.drawToy(ctx, { ...state.dragItem.ref, x: state.pointer.x, y: state.pointer.y }, true);
      } else if (state.dragItem.type === "snack") {
        this.drawSnackIcon(ctx, state.dragItem.snack, state.pointer.x, state.pointer.y, 1.45);
      }
    }

    // 파티클 및 떠오르는 텍스트
    state.particles.forEach((p) => this.drawParticle(ctx, p));
    state.floatTexts.forEach((ft) => this.drawFloatText(ctx, ft));

    // 12단계+ 중간 보스 '아라'가 전체 화면에 칠한 페인트 낙서 레이어 (시야 방해)
    if (state.screenPaints && state.screenPaints.length > 0) {
      this.drawScreenPaints(ctx, state.screenPaints, time);
    }

    // 중간 보스 '아라' 전면 깜짝 출현 및 잡혔다 컷인 연출
    if (state.ara && (state.ara.active || state.ara.caughtTimer > 0)) {
      this.drawAraMidBoss(ctx, state.ara, W, time);
    }

    // 20단계+ 깜짝 정전 어둠 오버레이 및 빛나는 전등 스위치
    if (state.running && state.blackout && state.blackout.active) {
      this.drawBlackoutOverlay(ctx, W, H, state.blackout, time);
    }

    // 20단계+ 현관 초인종 택배 보너스 버튼
    if (state.running && state.doorbell && state.doorbell.active) {
      this.drawDoorbellPopup(ctx, state.doorbell, time);
    }

    // 연속 콤보 뱃지 & 황금손 모드 연출
    if (state.running && state.combo >= 2) {
      this.drawComboBadge(ctx, state, time);
    }
    if (state.running && state.goldenHandTimer > 0) {
      this.drawGoldenHandOverlay(ctx, W, H, state, time);
    }

    // 돌발 이벤트: 엄빠 영상통화 불시 점검 위젯
    if (state.running && state.videoCall && state.videoCall.active) {
      this.drawVideoCallWidget(ctx, state, time);
    }

    // 보스 진정 게이지 바 (태풍이 등장 중)
    if (state.running && state.boss && state.boss.active && !state.boss.defeated) {
      this.drawBossHpBar(ctx, state.boss, W, time);
    }

    // 귀가 임박 긴급 피버타임 연출 (단계 길이에 맞춘 피버 임계값 사용)
    const feverAt = state.feverThreshold || 15;
    if (state.running && state.timeLeft <= feverAt) {
      this.drawUrgentFever(ctx, W, H, state, time);
    }
    ctx.restore();
  }

  // 연속 콤보 뱃지
  drawComboBadge(ctx, state, time) {
    ctx.save();
    const scale = 1 + Math.sin(time * 12) * 0.04;
    ctx.translate(64, 52);
    ctx.scale(scale, scale);

    ctx.fillStyle = state.goldenHandTimer > 0 ? "#ffb800" : "#ff7b54";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, -50, -16, 100, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${state.combo} 콤보!`, 0, 2);

    // 콤보 유지 게이지
    const ratio = Math.max(0, Math.min(1, state.comboTimer / 5.0));
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(-34, 8, 68, 4);
    ctx.fillStyle = "#fff59d";
    ctx.fillRect(-34, 8, 68 * ratio, 4);
    ctx.restore();
  }

  // 8콤보 황금손 원터치 싹쓸이 모드 테두리 & 배너
  drawGoldenHandOverlay(ctx, W, H, state, time) {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(time * 10);
    ctx.strokeStyle = `rgba(255, 200, 36, ${0.55 + pulse * 0.45})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    const sec = Math.ceil(state.goldenHandTimer);
    ctx.translate(W / 2, state.timeLeft <= 15 ? 54 : 22);
    ctx.fillStyle = "rgba(242, 168, 24, 0.95)";
    ctx.strokeStyle = "#fff9d6";
    ctx.lineWidth = 2.4;
    this.roundRect(ctx, -124, -13, 248, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4a2800";
    ctx.font = "900 11.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`황금손 발동! 정리 효과 2배! (${sec}초)`, 0, 4);
    ctx.restore();
  }

  // 돌발 이벤트: 엄빠 영상통화 불시 점검 스마트폰 위젯
  drawVideoCallWidget(ctx, state, time) {
    const vc = state.videoCall;
    const isSafe = state.messGauge <= vc.targetMess;
    ctx.save();
    const shake = Math.sin(time * 22) * (vc.timer > vc.maxTimer - 1.2 ? 3 : 0.6);
    ctx.translate(362 + shake, 88);

    // 스마트폰 프레임
    ctx.fillStyle = "#3a3532";
    ctx.strokeStyle = isSafe ? "#53b89a" : "#ff6b6b";
    ctx.lineWidth = 3;
    this.roundRect(ctx, -74, -44, 148, 88, 14);
    ctx.fill();
    ctx.stroke();

    // 화면 내부
    ctx.fillStyle = "#fff8ec";
    this.roundRect(ctx, -68, -38, 136, 76, 10);
    ctx.fill();

    // 상단 상태바
    ctx.fillStyle = isSafe ? "#48ad8f" : "#e84c4c";
    this.roundRect(ctx, -68, -38, 136, 20, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`엄빠 영상통화! (${Math.ceil(vc.timer)}초)`, 0, -24);

    // 엄빠 미니 아이콘
    ctx.fillStyle = "#ffe0c2";
    ctx.strokeStyle = "#5a3e28";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-44, 2, 11, 0, Math.PI * 2);
    ctx.arc(-26, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4a3222";
    ctx.beginPath();
    ctx.arc(-44, -3, 10, Math.PI, Math.PI * 2);
    ctx.arc(-26, -1, 9, Math.PI, Math.PI * 2);
    ctx.fill();

    // 미션 문구
    ctx.fillStyle = "#4d3522";
    ctx.font = "900 10.5px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`난장판 ${vc.targetMess}% 이하!`, -10, -2);
    ctx.fillStyle = isSafe ? "#1f7a5f" : "#d9382e";
    ctx.font = "900 11px sans-serif";
    ctx.fillText(isSafe ? "통과 중! 유지!" : "빨리 치우세요!", -10, 14);

    // 남은 시간 바
    const ratio = Math.max(0, vc.timer / vc.maxTimer);
    ctx.fillStyle = "#e6d8c5";
    ctx.fillRect(-60, 26, 120, 6);
    ctx.fillStyle = isSafe ? "#53b89a" : "#e84c4c";
    ctx.fillRect(-60, 26, 120 * ratio, 6);
    ctx.restore();
  }

  // 돌발 이벤트: 조카 형제 싸움 번개 & 화해 버튼
  drawFightOverlay(ctx, fight, time) {
    ctx.save();
    ctx.translate(fight.x, fight.y);

    // 번개 스파크 & 흙먼지 구름
    const pulse = 1 + Math.sin(time * 20) * 0.1;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(255, 235, 180, 0.72)";
    ctx.strokeStyle = "#e84c4c";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-16, 4, 20, 0, Math.PI * 2);
    ctx.arc(16, 4, 20, 0, Math.PI * 2);
    ctx.arc(0, -8, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 노란 번개
    ctx.strokeStyle = "#ff9f1a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(-9, -6);
    ctx.lineTo(5, -6);
    ctx.lineTo(-4, 16);
    ctx.stroke();

    // 상단 화해 유도 버튼
    ctx.fillStyle = "#7c4dff";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, -64, -68, 128, 32, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff59d";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("형제 싸움 발생!", 0, -55);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 11.5px sans-serif";
    ctx.fillText(`${fight.tapsLeft}번 터치해 화해!`, 0, -41);
    ctx.restore();
  }

  // 우리 집 착한 반려견 '콩이' 2D 일러스트 렌더러
  drawPuppy(ctx, p, time) {
    ctx.save();
    const wag = Math.sin(time * (p.needRescue ? 24 : 14)) * 0.45;
    const bounce = Math.abs(Math.sin(p.walkPhase)) * 4;
    ctx.translate(p.x, p.y - bounce);

    // 구출 필요 시 빨간/분홍 맥동 링
    if (p.needRescue) {
      const rScale = 1 + Math.sin(time * 16) * 0.12;
      ctx.save();
      ctx.scale(rScale, rScale);
      ctx.strokeStyle = "#ff4d6d";
      ctx.fillStyle = "rgba(255, 77, 109, 0.18)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 2, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 바닥 그림자
    ctx.fillStyle = "rgba(74, 50, 34, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 22 + bounce, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (p.facing < 0) ctx.scale(-1, 1);

    const outline = "#5a3e28";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;

    // 살랑살랑 꼬리
    ctx.save();
    ctx.translate(-18, 2);
    ctx.rotate(-0.5 + wag);
    ctx.fillStyle = "#f2cfa0";
    this.roundRect(ctx, -4, -12, 8, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 네 다리 (아장아장 스윙)
    const step = Math.sin(p.walkPhase) * 4;
    [
      [-11, 12 + step * 0.4],
      [-4, 13 - step * 0.4],
      [7, 13 - step * 0.4],
      [13, 12 + step * 0.4]
    ].forEach(([lx, ly]) => {
      ctx.fillStyle = "#fff4e0";
      this.roundRect(ctx, lx - 3.5, ly - 2, 7, 11, 3.5);
      ctx.fill();
      ctx.stroke();
    });

    // 통통한 몸통
    ctx.fillStyle = "#fff4e0";
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 빨간 스카프 목걸이
    ctx.fillStyle = "#ef5350";
    ctx.beginPath();
    ctx.moveTo(8, -3);
    ctx.lineTo(18, 2);
    ctx.lineTo(11, 12);
    ctx.lineTo(4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 머리
    ctx.fillStyle = "#fff6e6";
    ctx.beginPath();
    ctx.arc(15, -7, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 접힌 연갈색 강아지 귀
    ctx.fillStyle = "#d9a773";
    ctx.beginPath();
    ctx.ellipse(6, -12, 6, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(23, -12, 5.5, 9, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 초롱초롱 눈 + 까만 코 + 볼터치
    ctx.fillStyle = "#3a2518";
    ctx.beginPath();
    ctx.arc(11, -8, 2.3, 0, Math.PI * 2);
    ctx.arc(21, -8, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(10.3, -9, 0.9, 0, Math.PI * 2);
    ctx.arc(20.3, -9, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3a2518";
    ctx.beginPath();
    ctx.ellipse(16.5, -4, 3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 130, 140, 0.45)";
    ctx.beginPath();
    ctx.arc(8, -4, 2.6, 0, Math.PI * 2);
    ctx.arc(24, -4, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // 입에 문 장난감 블록!
    if (p.carryingToy) {
      ctx.fillStyle = p.carryingToy.color || "#ffd24c";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, 18, -2, 14, 10, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 이름표
    ctx.fillStyle = "rgba(255, 250, 238, 0.92)";
    ctx.strokeStyle = "#d9a773";
    ctx.lineWidth = 1.4;
    this.roundRect(ctx, -18, 24, 36, 14, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6e461f";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("콩이", 0, 35);

    // 구출 경고 버튼!
    if (p.needRescue) {
      const pulse = 1 + Math.sin(time * 16) * 0.08;
      ctx.save();
      ctx.translate(0, -48);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ff4d6d";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, -46, -18, 92, 28, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff59d";
      ctx.font = "900 9.5px sans-serif";
      ctx.fillText("꼬리 잡혔어요!", 0, -6);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 11px sans-serif";
      ctx.fillText("콩이 구출! 터치!", 0, 7);
      ctx.restore();
    }

    ctx.restore();
  }

  // 최강 개구쟁이 보스 '사촌 대장 태풍이' 2D 일러스트 렌더러
  drawBossTaepung(ctx, b, time) {
    ctx.save();
    const walkSin = Math.sin(b.walkPhase);
    const bounce = b.defeated ? 0 : Math.abs(walkSin) * 7;
    const tilt = b.defeated ? 0 : walkSin * 0.09;
    const hitShake = b.hitFlash > 0 ? Math.sin(time * 60) * 5 : 0;

    ctx.translate(b.x + hitShake, b.y - bounce);

    // 바닥 그림자
    ctx.fillStyle = "rgba(74, 50, 34, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 44 + bounce, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 보스 오라 (진정 전)
    if (!b.defeated) {
      const aura = 1 + Math.sin(time * 10) * 0.08;
      ctx.save();
      ctx.scale(aura, aura);
      ctx.strokeStyle = b.stunTimer > 0 ? "#5bc4a8" : "#ff6b35";
      ctx.fillStyle = b.stunTimer > 0 ? "rgba(91,196,168,0.14)" : "rgba(255,107,53,0.14)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 8, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.rotate(tilt);
    const outline = "#452c1b";
    const skin = "#ffdfc0";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;

    // 1. 펄럭이는 개구쟁이 빨간 보자기 망토!
    const capeWave = Math.sin(time * 14) * 7;
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(18, -4);
    ctx.quadraticCurveTo(32 + capeWave, 16, 28 + capeWave, 34);
    ctx.quadraticCurveTo(0, 28, -28 + capeWave, 34);
    ctx.quadraticCurveTo(-32 + capeWave, 16, -18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. 다리 & 파란 운동화
    [-11, 11].forEach((lx, idx) => {
      const lift = b.defeated ? 0 : Math.max(0, idx === 0 ? walkSin : -walkSin) * 8;
      ctx.fillStyle = skin;
      this.roundRect(ctx, lx - 6, 24 - lift * 0.3, 12, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2b7de9";
      this.roundRect(ctx, lx - 8, 35 - lift * 0.6, 16, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(lx - 6, 41 - lift * 0.6, 12, 2.5);
    });

    // 3. 팔 (장난스럽게 양팔 번쩍!)
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(dir * 20, 2);
      const rot = b.defeated ? dir * 0.3 : dir * (-0.55 + Math.sin(time * 12) * 0.3);
      ctx.rotate(rot);
      ctx.fillStyle = skin;
      this.roundRect(ctx, -5, 0, 10, 20, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2b3a67";
      this.roundRect(ctx, -6, -2, 12, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 4. 네이비 번개 티셔츠 + 반바지
    ctx.fillStyle = "#4d648d";
    this.roundRect(ctx, -18, 17, 36, 13, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2b3a67";
    this.roundRect(ctx, -20, -4, 40, 25, 9);
    ctx.fill();
    ctx.stroke();

    // 티셔츠 중앙 노란 번개 마크
    ctx.fillStyle = "#ffd200";
    ctx.beginPath();
    ctx.moveTo(2, -1);
    ctx.lineTo(-6, 9);
    ctx.lineTo(1, 9);
    ctx.lineTo(-3, 18);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();

    // 5. 얼굴 (개구쟁이 초딩 표정!)
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-25, -18, 5.5, 0, Math.PI * 2);
    ctx.arc(25, -18, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -20, 25, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 코 위 개구쟁이 반창고!
    ctx.fillStyle = "#e6b482";
    ctx.strokeStyle = "#8c5c30";
    ctx.lineWidth = 1.3;
    this.roundRect(ctx, -7, -15, 14, 5, 2);
    ctx.fill();
    ctx.stroke();

    // 표정 (피격 시 깜짝 / 항복 시 머쓱 / 기본 장난기 200% 씨익 + 송곳니!)
    ctx.strokeStyle = outline;
    ctx.fillStyle = outline;
    ctx.lineWidth = 2.2;
    if (b.hitFlash > 0) {
      // 뿅망치 맞고 찡긋!
      ctx.beginPath();
      ctx.moveTo(-13, -23);
      ctx.lineTo(-6, -20);
      ctx.lineTo(-13, -17);
      ctx.moveTo(13, -23);
      ctx.lineTo(6, -20);
      ctx.lineTo(13, -17);
      ctx.stroke();
      ctx.fillStyle = "#e84c4c";
      ctx.beginPath();
      ctx.arc(0, -7, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.defeated) {
      // 항복 머쓱 표정
      ctx.beginPath();
      ctx.arc(-9, -20, 3, 0, Math.PI * 2);
      ctx.arc(9, -20, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else {
      // 굵은 장난꾸러기 눈썹
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-15, -28);
      ctx.lineTo(-5, -25);
      ctx.moveTo(15, -28);
      ctx.lineTo(5, -25);
      ctx.stroke();
      // 반짝이는 장난 눈
      ctx.fillStyle = "#3a2214";
      ctx.beginPath();
      ctx.arc(-9.5, -20, 4.2, 0, Math.PI * 2);
      ctx.arc(9.5, -20, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-11, -21.5, 1.7, 0, Math.PI * 2);
      ctx.arc(8, -21.5, 1.7, 0, Math.PI * 2);
      ctx.fill();
      // 씨익 웃는 입 + 송곳니 톡!
      ctx.fillStyle = "#d94e4e";
      ctx.beginPath();
      ctx.arc(0, -9, 9, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(3, -9);
      ctx.lineTo(6, -4);
      ctx.lineTo(8, -9);
      ctx.closePath();
      ctx.fill();
    }

    // 6. 거꾸로 쓴 빨간 야구모자 + 삐죽 뻗친 앞머리!
    ctx.fillStyle = "#3b281c";
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.lineTo(-14, -36);
    ctx.lineTo(-6, -26);
    ctx.lineTo(2, -37);
    ctx.lineTo(10, -26);
    ctx.lineTo(19, -34);
    ctx.lineTo(23, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 거꾸로 쓴 모자 챙 (뒤로 삐죽)
    ctx.fillStyle = "#c92a2a";
    this.roundRect(ctx, 14, -38, 19, 8, 4);
    ctx.fill();
    ctx.stroke();
    // 모자 본체
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(0, -32, 23, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 모자 앞 노란 별 패치
    ctx.fillStyle = "#ffd200";
    this.drawStar(ctx, -4, -42, 5, 6, 2.6);
    ctx.fill();

    ctx.rotate(-tilt);

    // 이름표
    ctx.fillStyle = "#e63946";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, -34, 46, 68, 17, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 10.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(b.defeated ? "태풍이 (항복)" : "보스 태풍이", 0, 58);

    // 보스 터치 유도 뱃지
    if (!b.defeated) {
      const bob = Math.sin(time * 12) * 3;
      ctx.fillStyle = b.stunTimer > 0 ? "#218c74" : "#ff6b35";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, -50, -82 + bob, 100, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 11px sans-serif";
      ctx.fillText(b.stunTimer > 0 ? "찬스! 2배 연타!" : "연타해 진정시켜!", 0, -66 + bob);
    }

    ctx.restore();
  }

  // 상단 보스 진정 게이지 바
  drawBossHpBar(ctx, boss, W, time) {
    ctx.save();
    const y = 46;
    ctx.fillStyle = "rgba(58, 34, 20, 0.88)";
    ctx.strokeStyle = "#ffd24c";
    ctx.lineWidth = 2.2;
    this.roundRect(ctx, W / 2 - 125, y, 250, 32, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff3b0";
    ctx.font = "900 10.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`개구쟁이 보스 [태풍이] 진정 (${boss.hp}/${boss.maxHp})`, W / 2, y + 13);

    const ratio = Math.max(0, boss.hp / boss.maxHp);
    ctx.fillStyle = "#5c3b28";
    this.roundRect(ctx, W / 2 - 110, y + 18, 220, 8, 4);
    ctx.fill();
    ctx.fillStyle = boss.stunTimer > 0 ? "#53b89a" : "#ff6b35";
    this.roundRect(ctx, W / 2 - 110, y + 18, 220 * ratio, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  // 12단계+ 중간 보스 '아라' 전체 화면 페인트 낙서 방해 레이어
  drawScreenPaints(ctx, paints, time) {
    paints.forEach((p) => {
      ctx.save();
      const alpha = p.hp < p.maxHp ? 0.68 : 0.94;
      const shake = p.hitAnim > 0 ? Math.sin(time * 50) * 4 : 0;
      ctx.globalAlpha = alpha;
      ctx.translate(p.x + shake, p.y);
      ctx.rotate(p.angle);

      if (p.kind === "roller") {
        // 거대 무지개 페인트 롤러 자국 (분홍 + 노랑 + 하늘 3색)
        ctx.fillStyle = "#ff6b9d";
        this.roundRect(ctx, -64, -30, 128, 22, 10);
        ctx.fill();
        ctx.fillStyle = "#ffd93d";
        this.roundRect(ctx, -60, -10, 120, 22, 10);
        ctx.fill();
        ctx.fillStyle = "#4ecdc4";
        this.roundRect(ctx, -62, 10, 124, 22, 10);
        ctx.fill();
        // 흘러내리는 페인트 방울
        ctx.fillStyle = "#4ecdc4";
        ctx.beginPath();
        ctx.ellipse(-28, 36, 5, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(22, 34, 4, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff6b9d";
        ctx.beginPath();
        ctx.ellipse(42, -32, 4, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "splat") {
        // 스프레이 페인트 + '메롱!' 낙서
        ctx.fillStyle = "rgba(255, 107, 157, 0.85)";
        ctx.beginPath();
        ctx.arc(-18, 0, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 217, 61, 0.85)";
        ctx.beginPath();
        ctx.arc(20, -6, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(84, 160, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(4, 18, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.font = "900 22px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText("메롱!", 0, 8);
        ctx.fillStyle = "#d63384";
        ctx.fillText("메롱!", 0, 8);
      } else {
        // 보라/파랑 꼬마 괴물 & 별 낙서 테러
        ctx.fillStyle = "rgba(162, 155, 254, 0.88)";
        ctx.strokeStyle = "#5f27cd";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 2, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 괴물 뿔 & 장난 눈/지그재그 입
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-12, -6, 7, 0, Math.PI * 2);
        ctx.arc(12, -6, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2f2a28";
        ctx.beginPath();
        ctx.arc(-12, -6, 3.5, 0, Math.PI * 2);
        ctx.arc(12, -6, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-16, 12);
        ctx.lineTo(-8, 18);
        ctx.lineTo(0, 12);
        ctx.lineTo(8, 18);
        ctx.lineTo(16, 12);
        ctx.stroke();
      }

      // 클릭 제거 안내 뱃지
      ctx.rotate(-p.angle);
      ctx.globalAlpha = 1;
      const bob = Math.sin(time * 10 + p.id) * 2.5;
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.strokeStyle = "#d63384";
      ctx.lineWidth = 2;
      this.roundRect(ctx, -38, -46 + bob, 76, 19, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b81d66";
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.hp > 1 ? "클릭해 지우기!" : "한 번 더 클릭!", 0, -33 + bob);

      ctx.restore();
    });
  }

  // 12단계+ 중간 보스 '낙서 대장 아라' 고해상도 스프라이트 + 탄성 모션그래픽
  drawAraMidBoss(ctx, ara, W, time) {
    ctx.save();

    // '잡혔다!' 클릭 퇴치 컷인 애니메이션 (만화 집중선 + 탄성 팝업)
    if (!ara.active && ara.caughtTimer > 0) {
      const progress = 1 - ara.caughtTimer / 0.85;
      const popScale = progress < 0.22 ? 0.5 + (progress / 0.22) * 0.68 : 1.18 - (progress - 0.22) * 0.22;
      const wobble = Math.sin(time * 42) * 0.09;
      ctx.globalAlpha = Math.min(1, ara.caughtTimer * 2.5);
      ctx.translate(Math.max(100, Math.min(W - 100, ara.x)), ara.y - 16);
      ctx.rotate(wobble);
      ctx.scale(popScale, popScale);
      // 만화 폭발 집중선 배경
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + time * 2.5;
        ctx.strokeStyle = i % 2 === 0 ? "#ffd93d" : "#ff6b9d";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 58, Math.sin(ang) * 44);
        ctx.lineTo(Math.cos(ang) * 98, Math.sin(ang) * 76);
        ctx.stroke();
      }
      if (this.araCaughtImg && this.araCaughtImg.complete && this.araCaughtImg.naturalWidth > 0) {
        ctx.drawImage(this.araCaughtImg, -96, -70, 192, 138);
      }
      ctx.restore();
      return;
    }

    // 1. 흘러가는 노랑/검정 경고 테이프 모션 배너
    ctx.fillStyle = "#ffd200";
    ctx.fillRect(0, 78, W, 28);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 78, W, 28);
    ctx.clip();
    ctx.fillStyle = "#2c2623";
    const stripeShift = (time * 70) % 26;
    for (let sx = -40 + stripeShift; sx < W + 40; sx += 26) {
      ctx.beginPath();
      ctx.moveTo(sx, 78);
      ctx.lineTo(sx + 12, 78);
      ctx.lineTo(sx + 2, 106);
      ctx.lineTo(sx - 10, 106);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const bannerPulse = 1 + Math.sin(time * 14) * 0.03;
    ctx.save();
    ctx.translate(W / 2, 92);
    ctx.scale(bannerPulse, bannerPulse);
    ctx.fillStyle = "#2c2623";
    ctx.strokeStyle = "#ffd200";
    ctx.lineWidth = 2.6;
    this.roundRect(ctx, -128, -18, 256, 36, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff3b0";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("중간 보스 [아라] 출현! 낙서 테러!", 0, 5);
    ctx.restore();

    // 2. 무지개 페인트 리본 궤적 & 반짝이 별 모션그래픽
    const jump = Math.abs(Math.sin(time * 8.5));
    const drawY = ara.y - jump * 30;
    const trailColors = ["rgba(255,107,157,0.55)", "rgba(255,217,61,0.55)", "rgba(78,205,196,0.55)", "rgba(162,155,254,0.48)"];
    trailColors.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ara.x - 18, drawY - 24 + i * 16);
      ctx.quadraticCurveTo(
        ara.x - 75,
        drawY - 12 + i * 16 + Math.sin(time * 13 + i) * 14,
        ara.x - 145 - i * 14,
        drawY - 20 + i * 16 - Math.cos(time * 11 + i) * 10
      );
      ctx.stroke();
    });

    // 3. 고해상도 아라 스프라이트 + 등장 팝인 / 이중 잔상 / 탄성 점프 / 롤러 스윙 모션그래픽
    const elapsed = Math.max(0, 3.5 - ara.timer);
    const enterScale = elapsed < 0.25 ? 0.55 + (elapsed / 0.25) * 0.52 : 1.0;
    const stretch = (jump - 0.5) * 0.16;
    const scaleX = (1 - stretch) * enterScale;
    const scaleY = (1 + stretch) * enterScale;
    const swingRot = Math.sin(time * 9.5) * 0.13;

    if (this.araImg && this.araImg.complete && this.araImg.naturalWidth > 0) {
      // 원거리 잔상
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.translate(ara.x - 42, drawY + 8);
      ctx.rotate(swingRot - 0.12);
      ctx.scale(scaleX * 0.94, scaleY * 0.94);
      ctx.drawImage(this.araImg, -100, -106, 200, 210);
      ctx.restore();

      // 근거리 잔상
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.translate(ara.x - 20, drawY + 3);
      ctx.rotate(swingRot - 0.06);
      ctx.scale(scaleX * 0.97, scaleY * 0.97);
      ctx.drawImage(this.araImg, -100, -106, 200, 210);
      ctx.restore();

      // 메인 아라 본체 (고해상도 일러스트)
      ctx.save();
      ctx.translate(ara.x, drawY);
      ctx.rotate(swingRot);
      ctx.scale(scaleX, scaleY);
      ctx.shadowColor = "rgba(0, 0, 0, 0.26)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 9;
      ctx.drawImage(this.araImg, -102, -108, 204, 215);
      ctx.restore();

      // 거대 페인트 롤러 끝 반짝이 별 이펙트
      for (let s = 0; s < 3; s++) {
        const sx = ara.x + 68 + Math.cos(time * 9 + s * 2.1) * 22;
        const sy = drawY - 46 + Math.sin(time * 9 + s * 2.1) * 22;
        const sr = 5 + Math.abs(Math.sin(time * 12 + s)) * 5;
        ctx.fillStyle = s === 0 ? "#ffd93d" : (s === 1 ? "#ff6b9d" : "#4ecdc4");
        this.drawStar(ctx, sx, sy, 5, sr, sr * 0.45);
        ctx.fill();
      }
    }

    // 통통 튀는 말풍선
    ctx.save();
    ctx.translate(ara.x - 14, drawY - 114);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d63384";
    ctx.lineWidth = 2.4;
    this.roundRect(ctx, -64, -15, 128, 26, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d63384";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("메롱! 클릭해 막아봐!", 0, 2);
    ctx.restore();

    ctx.restore();
  }

  // 25단계+ 고정형 1세 막내 아기 '지우' (고해상도 원본 스프라이트 + 상태별 표정 & 힐 이펙트)
  drawBabyJiwoo(ctx, j, time, isBlackout = false) {
    ctx.save();
    const isUrgent = isBlackout || j.state === "fussy";
    const bob = isUrgent ? Math.sin(time * 22) * 2.4 : Math.sin(time * 3.8) * 2.0;
    const hitPop = j.hitAnim > 0 ? 1 + j.hitAnim * 0.14 : 1;
    const rock = isUrgent ? Math.sin(time * 16) * 0.05 : Math.sin(time * 3.2) * 0.025;
    ctx.translate(j.x, j.y + bob);
    ctx.rotate(rock);
    ctx.scale(hitPop, hitPop);

    // 까르르 힐 발동 시 파스텔 후광 & 반짝이 별
    if (j.happyTimer > 0) {
      const glowPulse = 0.6 + 0.4 * Math.sin(time * 12);
      const rg = ctx.createRadialGradient(0, -10, 12, 0, -10, 62);
      rg.addColorStop(0, `rgba(255, 224, 130, ${0.55 * glowPulse})`);
      rg.addColorStop(0.6, `rgba(255, 168, 200, ${0.28 * glowPulse})`);
      rg.addColorStop(1, "rgba(255, 168, 200, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, -10, 62, 0, Math.PI * 2);
      ctx.fill();
    }

    // 바닥 그림자
    ctx.fillStyle = "rgba(90, 62, 40, 0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 44, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // 고해상도 보행기 지우 본체 스프라이트
    if (this.jiwooWalkerImg && this.jiwooWalkerImg.complete && this.jiwooWalkerImg.naturalWidth > 0) {
      ctx.save();
      ctx.shadowColor = "rgba(70, 50, 35, 0.18)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(this.jiwooWalkerImg, -48, -68, 96, 122);
      ctx.restore();
    }

    // 이름표
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.strokeStyle = "#74b9ff";
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, -30, 48, 60, 17, 8.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2b5876";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("막내 지우", 0, 60);

    // 상태별 표정 컷인 & 미션 말풍선
    if (isBlackout && this.jiwooCryingImg && this.jiwooCryingImg.complete && this.jiwooCryingImg.naturalWidth > 0) {
      // 정전 울음 (긴급!) 표정 말풍선
      const p = 1 + Math.sin(time * 16) * 0.06;
      ctx.save();
      ctx.translate(22, -88);
      ctx.scale(p, p);
      ctx.fillStyle = "#eef2ff";
      ctx.strokeStyle = "#5c7cfa";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(this.jiwooCryingImg, -22, -21, 44, 38);
      ctx.restore();
    } else if (j.state === "fussy") {
      // 보채기 미션: 표정 배지 + 클릭 유도 말풍선
      const pulse = 1 + Math.sin(time * 14) * 0.06;
      ctx.save();
      ctx.translate(26, -86);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#fff0f6";
      ctx.strokeStyle = "#e63973";
      ctx.lineWidth = 2.4;
      this.roundRect(ctx, -64, -20, 136, 36, 14);
      ctx.fill();
      ctx.stroke();
      if (this.jiwooFussyImg && this.jiwooFussyImg.complete && this.jiwooFussyImg.naturalWidth > 0) {
        ctx.drawImage(this.jiwooFussyImg, -60, -18, 30, 32);
      }
      ctx.fillStyle = "#c9184a";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "left";
      const label = j.mission === "pacifier" ? "클릭! 쪽쪽이 주기" : `연타! 딸랑이 x${j.tapsLeft}`;
      ctx.fillText(label, -26, 2);
      ctx.restore();
    } else if (j.happyTimer > 0) {
      // 까르르 힐 발동 컷인 + 하트/별
      const pop = 1 + Math.sin(time * 14) * 0.07;
      ctx.save();
      ctx.translate(24, -86);
      ctx.scale(pop, pop);
      ctx.fillStyle = "#fff9db";
      ctx.strokeStyle = "#ff8787";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (this.jiwooHappyImg && this.jiwooHappyImg.complete && this.jiwooHappyImg.naturalWidth > 0) {
        ctx.drawImage(this.jiwooHappyImg, -19, -20, 38, 40);
      }
      ctx.restore();
      ctx.fillStyle = "#ff6b9d";
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("♥", -34 + Math.sin(time * 8) * 6, -54 - ((time * 24) % 18));
      ctx.fillStyle = "#4ecdc4";
      ctx.fillText("♥", 44 + Math.cos(time * 8) * 6, -48 - ((time * 24 + 9) % 18));
    }

    ctx.restore();
  }

  // 20단계+ 깜짝 정전 어둠 오버레이 및 빛나는 전등 스위치
  drawBlackoutOverlay(ctx, W, H, bo, time) {
    ctx.save();
    // 스위치 주변만 환하게 비추는 어둠 그라데이션
    const rad = ctx.createRadialGradient(bo.switchX, bo.switchY, 24, bo.switchX, bo.switchY, 260);
    rad.addColorStop(0, "rgba(20, 24, 42, 0.12)");
    rad.addColorStop(0.28, "rgba(16, 20, 38, 0.62)");
    rad.addColorStop(1, "rgba(10, 14, 28, 0.84)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // 빛나는 전등 스위치 박스
    const pulse = 1 + Math.sin(time * 14) * 0.08;
    ctx.save();
    ctx.translate(bo.switchX, bo.switchY);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = "#ffe066";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#fff9db";
    ctx.strokeStyle = "#f59f00";
    ctx.lineWidth = 3;
    this.roundRect(ctx, -22, -28, 44, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 스위치 버튼 (꺼진 상태 표시)
    ctx.fillStyle = "#ffd43b";
    ctx.strokeStyle = "#b87400";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -10, -14, 20, 28, 4);
    ctx.fill();
    ctx.stroke();

    // '불 켜기!' 안내 뱃지
    ctx.fillStyle = "#ffd43b";
    ctx.strokeStyle = "#5c3b00";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -36, -54, 72, 22, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4a2c00";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("불 켜기!", 0, -39);
    ctx.restore();

    ctx.restore();
  }

  // 20단계+ 현관 초인종 택배 찬스 팝업
  drawDoorbellPopup(ctx, db, time) {
    ctx.save();
    const shake = Math.sin(time * 20) * 3;
    ctx.translate(db.x + shake, db.y);

    ctx.shadowColor = "rgba(83, 184, 154, 0.55)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#e6fcf5";
    ctx.strokeStyle = "#12b886";
    ctx.lineWidth = 3;
    this.roundRect(ctx, -44, -32, 88, 64, 16);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 택배 상자 아이콘
    ctx.fillStyle = "#e8a864";
    ctx.strokeStyle = "#7c4a18";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -14, -22, 28, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd43b";
    ctx.fillRect(-3, -22, 6, 22);

    ctx.fillStyle = "#087f5b";
    ctx.font = "900 10.5px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("택배 도착!", 0, 13);
    ctx.fillStyle = "#d9480f";
    ctx.font = "900 9.5px sans-serif";
    ctx.fillText(`쿨초기화 ${Math.ceil(db.timer)}초`, 0, 26);
    ctx.restore();
  }

  // 귀가 임박 15초 긴급 피버타임 빨간 맥동 연출
  drawUrgentFever(ctx, W, H, state, time) {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(time * 9.5);
    const alpha = 0.16 + pulse * 0.22;

    // 화면 4면 빨간 긴급 비네트 테두리
    const topG = ctx.createLinearGradient(0, 0, 0, 68);
    topG.addColorStop(0, `rgba(232, 48, 48, ${alpha})`);
    topG.addColorStop(1, "rgba(232, 48, 48, 0)");
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, 68);

    const botG = ctx.createLinearGradient(0, H, 0, H - 68);
    botG.addColorStop(0, `rgba(232, 48, 48, ${alpha})`);
    botG.addColorStop(1, "rgba(232, 48, 48, 0)");
    ctx.fillStyle = botG;
    ctx.fillRect(0, H - 68, W, 68);

    const leftG = ctx.createLinearGradient(0, 0, 48, 0);
    leftG.addColorStop(0, `rgba(232, 48, 48, ${alpha})`);
    leftG.addColorStop(1, "rgba(232, 48, 48, 0)");
    ctx.fillStyle = leftG;
    ctx.fillRect(0, 0, 48, H);

    const rightG = ctx.createLinearGradient(W, 0, W - 48, 0);
    rightG.addColorStop(0, `rgba(232, 48, 48, ${alpha})`);
    rightG.addColorStop(1, "rgba(232, 48, 48, 0)");
    ctx.fillStyle = rightG;
    ctx.fillRect(W - 48, 0, 48, H);

    // 붉은 점선 경고 프레임
    ctx.strokeStyle = `rgba(235, 58, 48, ${0.45 + pulse * 0.45})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    // 상단 긴급 피버타임 배너 (맥동 스케일)
    const secs = Math.ceil(state.timeLeft);
    const bScale = 1 + Math.sin(time * 12) * 0.04;
    ctx.translate(W / 2, 22);
    ctx.scale(bScale, bScale);

    ctx.fillStyle = "rgba(217, 43, 35, 0.94)";
    ctx.strokeStyle = "#fff3b0";
    ctx.lineWidth = 2.4;
    this.roundRect(ctx, -118, -14, 236, 28, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`귀가 임박! 서두르세요! (${secs}초)`, 0, 4);

    ctx.restore();
  }

  // 오리지널 캐릭터 만화 화면: 구름 요정 '몽글이' & 새싹 병아리 '삐약이'
  drawTvCartoon(ctx, time) {
    ctx.save();
    this.roundRect(ctx, 169, 64, 112, 66, 5);
    ctx.clip();

    const sky = ctx.createLinearGradient(169, 64, 169, 130);
    sky.addColorStop(0, "#8ce0ff");
    sky.addColorStop(1, "#e8fbff");
    ctx.fillStyle = sky;
    ctx.fillRect(169, 64, 112, 66);

    const rainbow = ["#ff9aa2", "#ffdac1", "#fff3b0", "#b5ead7", "#a0c4ff"];
    rainbow.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(225, 130, 48 - i * 3, Math.PI, Math.PI * 2);
      ctx.stroke();
    });

    ctx.fillStyle = "#8ce08a";
    ctx.beginPath();
    ctx.ellipse(225, 135, 66, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 구름 요정 몽글이
    const mJump = Math.abs(Math.sin(time * 6)) * 8;
    const mx = 200 + Math.sin(time * 2.5) * 4;
    const my = 110 - mJump;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#62a8d8";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(mx - 7, my + 2, 7, 0, Math.PI * 2);
    ctx.arc(mx + 7, my + 2, 7, 0, Math.PI * 2);
    ctx.arc(mx, my - 3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd24c";
    ctx.beginPath();
    ctx.moveTo(mx - 4, my - 11);
    ctx.lineTo(mx - 3, my - 16);
    ctx.lineTo(mx, my - 13);
    ctx.lineTo(mx + 3, my - 16);
    ctx.lineTo(mx + 4, my - 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3c5f73";
    ctx.beginPath();
    ctx.arc(mx - 3.5, my - 1, 1.4, 0, Math.PI * 2);
    ctx.arc(mx + 3.5, my - 1, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff9aa2";
    ctx.beginPath();
    ctx.arc(mx - 6, my + 1.5, 1.8, 0, Math.PI * 2);
    ctx.arc(mx + 6, my + 1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // 새싹 병아리 삐약이
    const pJump = Math.abs(Math.sin(time * 6 + 1.5)) * 10;
    const px = 250 - Math.sin(time * 2.5) * 4;
    const py = 112 - pJump;
    ctx.fillStyle = "#ffe047";
    ctx.strokeStyle = "#c98b18";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#48b062";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px, py - 9);
    ctx.lineTo(px, py - 14);
    ctx.stroke();
    ctx.fillStyle = "#62d67c";
    ctx.beginPath();
    ctx.ellipse(px - 3, py - 14, 3.2, 1.8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(px + 3, py - 14, 3.2, 1.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a3222";
    ctx.beginPath();
    ctx.arc(px - 3.2, py - 1.5, 1.4, 0, Math.PI * 2);
    ctx.arc(px + 3.2, py - 1.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7b29";
    ctx.beginPath();
    ctx.moveTo(px - 2.5, py + 1);
    ctx.lineTo(px + 2.5, py + 1);
    ctx.lineTo(px, py + 4);
    ctx.closePath();
    ctx.fill();

    const noteY = 90 - ((time * 18) % 20);
    this.drawMusicNote(ctx, 225, noteY, "#ff6b81", 0.9);
    this.drawMusicNote(ctx, 186, noteY + 8, "#f6b93b", 0.75);

    ctx.restore();
  }

  // 참고 이미지 스타일 동화풍 배경 일러스트 (테마 3종: 거실 / 주방 / 아이방 + 단계별 해금 위험물 5종)
  drawLivingRoom(ctx, W, H, state, time) {
    const theme = (state.stageConfig && state.stageConfig.theme) || "living";
    const stageNum = (state.stageConfig && state.stageConfig.stage) || 1;
    const outletDanger = state.nephews.some((n) => n.dangerTimer > 0 && n.dangerKind === "outlet");
    const plantDanger = state.nephews.some((n) => n.dangerTimer > 0 && n.dangerKind === "plant");
    const computerDanger = state.nephews.some((n) => n.dangerTimer > 0 && n.dangerKind === "computer");
    const airconDanger = state.nephews.some((n) => n.dangerTimer > 0 && n.dangerKind === "aircon");
    const coinDanger = state.nephews.some((n) => n.dangerTimer > 0 && n.dangerKind === "coin");

    // 1. 벽면 (테마별 색상 및 패턴 분기)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 206);
    if (theme === "kitchen") {
      wallGrad.addColorStop(0, "#e6f7f2");
      wallGrad.addColorStop(1, "#d1efe6");
    } else if (theme === "kidsroom") {
      wallGrad.addColorStop(0, "#f2ebff");
      wallGrad.addColorStop(1, "#e5dcf9");
    } else if (theme === "sunset") {
      wallGrad.addColorStop(0, "#ffd8b8");
      wallGrad.addColorStop(1, "#f7bfa0");
    } else {
      wallGrad.addColorStop(0, "#f9eed8");
      wallGrad.addColorStop(1, "#f2e1c3");
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, 206);

    if (theme === "kitchen") {
      // 주방 민트 정사각 타일 패턴
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 194);
        ctx.stroke();
      }
      for (let y = 0; y < 194; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    } else if (theme === "kidsroom") {
      // 아이방 파스텔 별빛 패턴
      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      for (let y = 26; y < 185; y += 44) {
        for (let x = 28; x < W; x += 56) {
          this.drawStar(ctx, x + ((y % 88) ? 20 : 0), y, 5, 5, 2.2);
          ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = "rgba(255, 252, 245, 0.42)";
      for (let x = 0; x < W; x += 26) {
        ctx.fillRect(x, 0, 11, 206);
      }
    }

    // 몰딩 & 걸레받이
    ctx.fillStyle = "#e3cca8";
    ctx.fillRect(0, 0, W, 6);
    ctx.fillStyle = "#f5e7d0";
    ctx.fillRect(0, 194, W, 12);
    ctx.strokeStyle = "#cfb490";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 194);
    ctx.lineTo(W, 194);
    ctx.moveTo(0, 206);
    ctx.lineTo(W, 206);
    ctx.stroke();

    // 2. 따뜻한 원목 마루 바닥 (그라데이션 + 자연스러운 마루판자 이음새)
    const floorGrad = ctx.createLinearGradient(0, 206, 0, H);
    floorGrad.addColorStop(0, "#d4a472");
    floorGrad.addColorStop(0.45, "#e0b382");
    floorGrad.addColorStop(1, "#cca070");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 206, W, H - 206);

    ctx.strokeStyle = "rgba(130, 84, 42, 0.28)";
    ctx.lineWidth = 1.4;
    for (let y = 234, row = 0; y < H; y += 34, row++) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      // 판자 세로 이음새
      const offset = (row % 2) * 75 + 45;
      for (let x = offset; x < W; x += 150) {
        ctx.beginPath();
        ctx.moveTo(x, y - 34);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    }

    // 3. 햇살이 비치는 창문 + 나무 커튼봉 + 반투명 흰 커튼
    // 창밖 풍경
    const outSky = ctx.createLinearGradient(28, 30, 28, 116);
    outSky.addColorStop(0, "#b8e4ff");
    outSky.addColorStop(1, "#eaf7ff");
    ctx.fillStyle = outSky;
    ctx.fillRect(28, 30, 92, 86);
    // 창밖 연두 나무 실루엣
    ctx.fillStyle = "#b5df9b";
    ctx.beginPath();
    ctx.arc(46, 108, 22, Math.PI, Math.PI * 2);
    ctx.arc(94, 104, 24, Math.PI, Math.PI * 2);
    ctx.fill();
    // 창틀
    ctx.strokeStyle = "#d9c6ad";
    ctx.lineWidth = 5;
    this.roundRect(ctx, 26, 28, 96, 90, 4);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(74, 28);
    ctx.lineTo(74, 118);
    ctx.moveTo(26, 73);
    ctx.lineTo(122, 73);
    ctx.stroke();
    // 나무 커튼봉
    ctx.fillStyle = "#a8764a";
    this.roundRect(ctx, 14, 20, 120, 6, 3);
    ctx.fill();
    // 양쪽 반투명 흰 커튼
    ctx.fillStyle = "rgba(255, 252, 246, 0.88)";
    ctx.strokeStyle = "#d9c7b0";
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, 18, 25, 24, 106, 4);
    ctx.fill();
    ctx.stroke();
    this.roundRect(ctx, 106, 25, 24, 106, 4);
    ctx.fill();
    ctx.stroke();

    // 창문에서 바닥으로 비스듬히 쏟아지는 따뜻한 햇살 광선
    ctx.save();
    const sunBeam = ctx.createLinearGradient(40, 116, 175, 340);
    sunBeam.addColorStop(0, "rgba(255, 248, 210, 0.34)");
    sunBeam.addColorStop(1, "rgba(255, 248, 210, 0)");
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(28, 118);
    ctx.lineTo(118, 118);
    ctx.lineTo(220, 360);
    ctx.lineTo(25, 360);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. 벽시계 & 가족 액자 (오른쪽 벽, 참고 이미지 반영)
    // 벽시계
    ctx.save();
    ctx.translate(332, 54);
    ctx.fillStyle = "#a8784e";
    ctx.strokeStyle = "#6e4b2e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fffdf8";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5a3e28";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, -6);
    ctx.moveTo(0, 0);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.restore();

    // 가족 사진 액자
    ctx.save();
    ctx.fillStyle = "#9c6d44";
    ctx.strokeStyle = "#6e4b2e";
    ctx.lineWidth = 2;
    this.roundRect(ctx, 366, 54, 46, 36, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e8f3f8";
    ctx.fillRect(371, 59, 36, 26);
    // 아기자기한 가족 실루엣
    ctx.fillStyle = "#7a5840";
    ctx.beginPath();
    ctx.arc(381, 69, 4.5, 0, Math.PI * 2);
    ctx.arc(397, 69, 4.5, 0, Math.PI * 2);
    ctx.arc(389, 73, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#87b5d9";
    ctx.fillRect(376, 74, 10, 10);
    ctx.fillStyle = "#f09ea7";
    ctx.fillRect(392, 74, 10, 10);
    ctx.fillStyle = "#ffd266";
    ctx.fillRect(385, 77, 8, 8);
    ctx.restore();

    // 5. 톱니 모양 파스텔 퍼즐 매트 (참고 이미지 반영!)
    const matX = 46;
    const matY = 278;
    const tileW = 79;
    const tileH = 70;
    const tileColors = [
      ["#f5c4cc", "#b6d9f2", "#f5c4cc", "#bce3c2"],
      ["#f7e6a8", "#b6d9f2", "#f5c4cc", "#f7e6a8"],
      ["#f5c4cc", "#bce3c2", "#b6d9f2", "#f7e6a8"]
    ];
    ctx.save();
    // 매트 그림자
    ctx.fillStyle = "rgba(90, 56, 28, 0.16)";
    this.roundRect(ctx, matX - 3, matY + 5, tileW * 4 + 6, tileH * 3 + 5, 10);
    ctx.fill();

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const tx = matX + c * tileW;
        const ty = matY + r * tileH;
        ctx.fillStyle = tileColors[r][c];
        ctx.strokeStyle = "rgba(125, 92, 65, 0.3)";
        ctx.lineWidth = 1.6;
        ctx.fillRect(tx, ty, tileW, tileH);
        ctx.strokeRect(tx, ty, tileW, tileH);

        // 가장자리 퍼즐 톱니 디테일
        ctx.fillStyle = tileColors[r][c];
        if (r === 2) {
          for (let k = 12; k < tileW - 8; k += 18) {
            ctx.fillRect(tx + k, ty + tileH - 1, 9, 5);
          }
        }
        if (c === 0) {
          for (let k = 12; k < tileH - 8; k += 18) {
            ctx.fillRect(tx - 4, ty + k, 5, 9);
          }
        }
        if (c === 3) {
          for (let k = 12; k < tileH - 8; k += 18) {
            ctx.fillRect(tx + tileW - 1, ty + k, 5, 9);
          }
        }
      }
    }
    ctx.restore();

    // 6. 고급 원목 TV장 + 공유기 + 고리쌓기 + TV
    // TV장 그림자
    ctx.fillStyle = "rgba(90, 56, 28, 0.2)";
    ctx.fillRect(148, 206, 154, 7);

    // 원목 TV장
    const tvStandGrad = ctx.createLinearGradient(148, 146, 148, 206);
    tvStandGrad.addColorStop(0, "#d9a975");
    tvStandGrad.addColorStop(1, "#b8824e");
    ctx.fillStyle = tvStandGrad;
    ctx.strokeStyle = "#7a522c";
    ctx.lineWidth = 2;
    this.roundRect(ctx, 148, 146, 154, 58, 6);
    ctx.fill();
    ctx.stroke();

    // 좌우 서랍 & 중앙 게임기 수납칸
    ctx.fillStyle = "#c48f5a";
    ctx.strokeRect(156, 154, 42, 42);
    ctx.strokeRect(252, 154, 42, 42);
    ctx.fillStyle = "#5a4638";
    ctx.fillRect(204, 154, 42, 20);
    // 작은 게임기
    ctx.fillStyle = "#3a3533";
    ctx.fillRect(208, 162, 20, 8);
    ctx.fillStyle = "#7a7572";
    ctx.fillRect(232, 164, 10, 6);
    // 서랍 손잡이
    ctx.fillStyle = "#7a522c";
    ctx.fillRect(190, 172, 3, 10);
    ctx.fillRect(257, 172, 3, 10);
    ctx.fillRect(220, 184, 10, 3);

    // TV장 위 소품: 왼쪽 와이파이 공유기
    ctx.fillStyle = "#423e3c";
    this.roundRect(ctx, 156, 137, 26, 9, 3);
    ctx.fill();
    ctx.strokeStyle = "#423e3c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(162, 137);
    ctx.lineTo(159, 124);
    ctx.moveTo(176, 137);
    ctx.lineTo(179, 124);
    ctx.stroke();

    // TV장 위 소품: 오른쪽 무지개 고리 쌓기 장난감
    ctx.fillStyle = "#62b578";
    ctx.fillRect(276, 140, 18, 5);
    ctx.fillStyle = "#54a0ff";
    ctx.fillRect(278, 135, 14, 5);
    ctx.fillStyle = "#ffd24c";
    ctx.fillRect(280, 130, 10, 5);
    ctx.fillStyle = "#ff7b6b";
    ctx.beginPath();
    ctx.arc(285, 127, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // TV 불빛 반사 (만화 방영 중)
    if (state.tvTimer > 0) {
      ctx.save();
      const beam = ctx.createLinearGradient(225, 136, 225, 290);
      beam.addColorStop(0, "rgba(255, 245, 180, 0.34)");
      beam.addColorStop(1, "rgba(255, 245, 180, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(168, 136);
      ctx.lineTo(282, 136);
      ctx.lineTo(335, 288);
      ctx.lineTo(115, 288);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // TV 스탠드 & 본체
    ctx.fillStyle = "#4a4440";
    ctx.fillRect(216, 134, 18, 10);
    this.roundRect(ctx, 202, 141, 46, 5, 2);
    ctx.fill();
    ctx.strokeStyle = "#36312e";
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, 162, 57, 126, 80, 8);
    ctx.fill();
    ctx.stroke();

    if (state.tvTimer > 0) {
      this.drawTvCartoon(ctx, time);
      ctx.fillStyle = "#ff7b6b";
      this.roundRect(ctx, 178, 34, 94, 19, 9);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("몽글삐약 TV", 225, 47);
    } else {
      const screenGrad = ctx.createLinearGradient(169, 64, 281, 130);
      screenGrad.addColorStop(0, "#5c5754");
      screenGrad.addColorStop(1, "#3f3b39");
      ctx.fillStyle = screenGrad;
      this.roundRect(ctx, 169, 64, 112, 66, 4);
      ctx.fill();
    }

    // 7. 테마별 왼쪽 가구 (거실: 소파 / 주방: 민트 냉장고 / 아이방: 아기 책장)
    if (theme === "kitchen") {
      ctx.fillStyle = "rgba(90, 56, 28, 0.16)";
      ctx.beginPath();
      ctx.ellipse(66, 238, 44, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e6f9f4";
      ctx.strokeStyle = "#5c9e8d";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, 26, 114, 78, 122, 12);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(26, 178);
      ctx.lineTo(104, 178);
      ctx.stroke();
      // 냉장고 손잡이 & 귀여운 자석
      ctx.fillStyle = "#80bfb0";
      this.roundRect(ctx, 90, 146, 5, 22, 2);
      ctx.fill();
      this.roundRect(ctx, 90, 188, 5, 22, 2);
      ctx.fill();
      ctx.fillStyle = "#ff7b6b";
      ctx.beginPath();
      ctx.arc(46, 142, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd24c";
      ctx.fillRect(58, 136, 14, 14);
    } else if (theme === "kidsroom") {
      ctx.fillStyle = "#f2c894";
      ctx.strokeStyle = "#8a5e32";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, 22, 138, 96, 98, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff6e6";
      ctx.fillRect(30, 148, 80, 26);
      ctx.fillRect(30, 182, 80, 26);
      // 책장 속 알록달록 동화책
      ["#ff7b6b", "#54a0ff", "#ffd24c", "#5bc4a8", "#a29bfe"].forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(34 + idx * 14, 152, 11, 22);
      });
      ctx.fillStyle = "#f7a8b8";
      ctx.fillRect(36, 188, 30, 20);
      ctx.fillStyle = "#98d8c8";
      ctx.fillRect(72, 188, 30, 20);
    } else {
      ctx.fillStyle = "rgba(90, 56, 28, 0.18)";
      ctx.beginPath();
      ctx.ellipse(76, 238, 56, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      const sofaGrad = ctx.createLinearGradient(20, 162, 20, 234);
      sofaGrad.addColorStop(0, "#fff8ec");
      sofaGrad.addColorStop(1, "#e8d7be");
      ctx.fillStyle = sofaGrad;
      ctx.strokeStyle = "#a68a6d";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, 20, 164, 112, 70, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fffdf7";
      this.roundRect(ctx, 30, 190, 92, 34, 10);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(49, 184);
      ctx.rotate(-0.14);
      ctx.fillStyle = "#f8cf65";
      ctx.strokeStyle = "#c9962c";
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, -14, -12, 28, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 8. 위험 구역 1: 벽 콘센트 + 전선 (위험 시 전기 스파크!)
    ctx.save();
    // TV장 연결 전선
    ctx.strokeStyle = "#b5a698";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(302, 196);
    ctx.quadraticCurveTo(334, 198, 336, 174);
    ctx.stroke();

    ctx.fillStyle = outletDanger ? "#fff0b3" : "#faf7f2";
    ctx.strokeStyle = outletDanger ? "#e84c4c" : "#b8a693";
    ctx.lineWidth = outletDanger ? 3 : 2;
    this.roundRect(ctx, 326, 154, 28, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5c4d42";
    ctx.beginPath();
    ctx.arc(335, 168, 2.5, 0, Math.PI * 2);
    ctx.arc(345, 168, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (outletDanger) {
      if (Math.sin(time * 36) > -0.3) {
        ctx.strokeStyle = "#ffd200";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(324, 158);
        ctx.lineTo(314, 150);
        ctx.lineTo(320, 146);
        ctx.lineTo(312, 138);
        ctx.moveTo(356, 158);
        ctx.lineTo(366, 150);
        ctx.lineTo(360, 146);
        ctx.lineTo(368, 139);
        ctx.stroke();
      }
      ctx.fillStyle = "#e84c4c";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("찌릿찌릿!", 340, 145);
    }
    ctx.restore();

    // 9. 위험 구역 2: 몬스테라 화분 (참고 이미지 반영, 위험 시 기우뚱!)
    ctx.save();
    ctx.translate(403, 228);
    if (plantDanger) {
      ctx.rotate(Math.sin(time * 24) * 0.24);
    }
    ctx.translate(-403, -228);

    // 줄기
    ctx.strokeStyle = "#4d8c52";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(403, 190);
    ctx.quadraticCurveTo(392, 165, 384, 146);
    ctx.moveTo(403, 190);
    ctx.quadraticCurveTo(404, 162, 405, 138);
    ctx.moveTo(403, 190);
    ctx.quadraticCurveTo(416, 166, 424, 150);
    ctx.stroke();

    // 몬스테라 잎사귀 3장
    [
      { x: 382, y: 146, rx: 14, ry: 18, rot: -0.55 },
      { x: 406, y: 136, rx: 15, ry: 20, rot: 0.08 },
      { x: 424, y: 152, rx: 13, ry: 17, rot: 0.62 }
    ].forEach((lf) => {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.rot);
      ctx.fillStyle = "#62b568";
      ctx.strokeStyle = "#3b7540";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 잎맥
      ctx.strokeStyle = "#8cd991";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, lf.ry - 4);
      ctx.lineTo(0, -lf.ry + 4);
      ctx.stroke();
      ctx.restore();
    });

    // 베이지 도자기 화분
    ctx.fillStyle = "#e6d8c3";
    ctx.strokeStyle = plantDanger ? "#e84c4c" : "#8f7a62";
    ctx.lineWidth = plantDanger ? 2.8 : 2;
    ctx.beginPath();
    ctx.moveTo(384, 190);
    ctx.lineTo(422, 190);
    ctx.lineTo(416, 230);
    ctx.lineTo(390, 230);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d4c3aa";
    this.roundRect(ctx, 381, 185, 44, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 10. 위험 구역 3 (4단계+ 해금): 노트북 컴퓨터 (왼쪽 소파/책상 앞 미니 테이블)
    if (stageNum >= 4) {
      ctx.save();
      ctx.translate(78, 224);
      // 미니 테이블
      ctx.fillStyle = "#c99668";
      ctx.strokeStyle = "#7a522c";
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, -28, 6, 56, 12, 4);
      ctx.fill();
      ctx.stroke();
      // 노트북 화면
      ctx.fillStyle = "#4a4f57";
      ctx.strokeStyle = computerDanger ? "#e84c4c" : "#2f3338";
      ctx.lineWidth = computerDanger ? 2.6 : 1.8;
      this.roundRect(ctx, -20, -20, 40, 26, 4);
      ctx.fill();
      ctx.stroke();
      // 화면 내용 (위험 시 블루스크린/에러 깜빡임!)
      ctx.fillStyle = computerDanger && Math.sin(time * 24) > 0 ? "#2979ff" : "#b8e6ff";
      ctx.fillRect(-16, -16, 32, 18);
      if (computerDanger) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("ERROR!", 0, -4);
      }
      // 키보드 베이스
      ctx.fillStyle = "#cfd5de";
      this.roundRect(ctx, -24, 5, 48, 5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 11. 위험 구역 4 (6단계+ 해금): 스탠드 에어컨 (왼쪽 TV 옆)
    if (stageNum >= 6) {
      ctx.save();
      ctx.translate(132, 152);
      ctx.fillStyle = "#f4f7fa";
      ctx.strokeStyle = airconDanger ? "#e84c4c" : "#9db0bf";
      ctx.lineWidth = airconDanger ? 2.6 : 2;
      this.roundRect(ctx, -16, -42, 32, 92, 8);
      ctx.fill();
      ctx.stroke();
      // 송풍구 원형 팬
      ctx.fillStyle = "#dce8f2";
      ctx.beginPath();
      ctx.arc(0, -18, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // LED 표시등
      ctx.fillStyle = airconDanger ? "#ff4d4d" : "#5bc4a8";
      ctx.beginPath();
      ctx.arc(0, 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // 위험 시 차가운 바람 줄기 쌩쌩!
      if (airconDanger) {
        const wOff = (time * 36) % 14;
        ctx.strokeStyle = "#54a0ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -18);
        ctx.lineTo(-22 - wOff, -12);
        ctx.moveTo(10, -18);
        ctx.lineTo(22 + wOff, -12);
        ctx.stroke();
        ctx.fillStyle = "#2b6cb0";
        ctx.font = "900 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("쌩쌩!", 0, -48);
      }
      ctx.restore();
    }

    // 12. 위험 구역 5 (8단계+ 해금): 바닥에 떨어진 반짝 동전 (삼킴 위험!)
    if (stageNum >= 8) {
      ctx.save();
      const cx = 248;
      const cy = 505;
      const glint = 1 + Math.sin(time * 10) * 0.14;
      ctx.translate(cx, cy);
      if (coinDanger) {
        ctx.strokeStyle = "#e84c4c";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 18 * glint, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd24c";
      ctx.strokeStyle = "#b57c16";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff9d6";
      ctx.beginPath();
      ctx.arc(-3, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 고퀄리티 3D 입체 반투명 장난감 수납함 (참고 이미지 디테일 업그레이드)
  drawToyBox(ctx, box, highlight, time) {
    ctx.save();
    const scale = highlight ? 1.07 + Math.sin(time * 10) * 0.04 : 1;
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);

    const hw = box.w / 2;
    const hh = box.h / 2;

    // 바닥 부드러운 그림자
    ctx.fillStyle = "rgba(90, 56, 28, 0.25)";
    ctx.beginPath();
    ctx.ellipse(2, hh + 5, hw + 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 드래그 하이라이트 반짝임 오라
    if (highlight) {
      ctx.strokeStyle = "#53b89a";
      ctx.lineWidth = 4;
      ctx.setLineDash([7, 4]);
      this.roundRect(ctx, -hw - 10, -hh - 12, box.w + 20, box.h + 22, 20);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 1. 상자 안쪽 뒷벽 (입체감)
    ctx.fillStyle = "#d9e7ef";
    ctx.strokeStyle = "#7a634b";
    ctx.lineWidth = 2.2;
    this.roundRect(ctx, -hw + 2, -hh - 6, box.w - 4, 20, 8);
    ctx.fill();
    ctx.stroke();

    // 2. 상자 안에 들어있는 알록달록 3D 레고 블록 & 빼꼼 곰인형 귀
    // 곰인형 머리 빼꼼
    ctx.fillStyle = "#d49b6a";
    ctx.strokeStyle = "#5a3e28";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(24, -hh + 2, 6, 0, Math.PI * 2);
    ctx.arc(38, -hh + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(31, -hh + 9, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 내부 블록들 (스터드 포함)
    const innerBlocks = [
      { x: -42, y: 4, w: 26, h: 18, c: "#ef6452" },
      { x: -16, y: 8, w: 28, h: 16, c: "#f7c948" },
      { x: 14, y: 2, w: 26, h: 20, c: "#54a0ff" },
      { x: -30, y: -8, w: 24, h: 16, c: "#5bc4a8" },
      { x: -2, y: -6, w: 22, h: 15, c: "#ff8fab" }
    ];
    innerBlocks.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.strokeStyle = "rgba(74, 50, 34, 0.55)";
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, b.x, b.y, b.w, b.h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(b.x + 4, b.y - 3, 6, 3);
      ctx.fillRect(b.x + b.w - 10, b.y - 3, 6, 3);
    });

    // 3. 반투명 플라스틱 앞면 본체 (사다리꼴 느낌의 둥근 입체 박스)
    const bodyGrad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.62)");
    bodyGrad.addColorStop(0.5, "rgba(224, 240, 248, 0.48)");
    bodyGrad.addColorStop(1, "rgba(195, 220, 234, 0.68)");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#7a634b";
    ctx.lineWidth = 2.6;
    this.roundRect(ctx, -hw, -hh + 4, box.w, box.h - 4, 14);
    ctx.fill();
    ctx.stroke();

    // 사선 유리/플라스틱 광택 하이라이트
    ctx.save();
    this.roundRect(ctx, -hw + 2, -hh + 6, box.w - 4, box.h - 8, 12);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.moveTo(-hw + 10, -hh);
    ctx.lineTo(-hw + 32, -hh);
    ctx.lineTo(-hw + 4, hh + 4);
    ctx.lineTo(-hw - 12, hh + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hw - 26, -hh);
    ctx.lineTo(hw - 14, -hh);
    ctx.lineTo(hw - 36, hh + 4);
    ctx.lineTo(hw - 48, hh + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. 따뜻한 크림/우드 상단 테두리 림 & 양옆 클립 손잡이
    const rimGrad = ctx.createLinearGradient(0, -hh - 2, 0, -hh + 14);
    rimGrad.addColorStop(0, "#fff0c2");
    rimGrad.addColorStop(1, "#e8be6b");
    ctx.fillStyle = rimGrad;
    ctx.strokeStyle = "#8a622d";
    ctx.lineWidth = 2.2;
    this.roundRect(ctx, -hw - 4, -hh, box.w + 8, 14, 7);
    ctx.fill();
    ctx.stroke();

    // 양옆 잠금 클립 손잡이
    ctx.fillStyle = "#f2a65a";
    ctx.strokeStyle = "#8a5220";
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, -hw - 6, -hh + 4, 9, 18, 4);
    ctx.fill();
    ctx.stroke();
    this.roundRect(ctx, hw - 3, -hh + 4, 9, 18, 4);
    ctx.fill();
    ctx.stroke();

    // 5. 앞면 스티치 라벨 스티커
    ctx.fillStyle = "#fffcf5";
    ctx.strokeStyle = "#b88a58";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -40, 0, 80, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = highlight ? "#1f7a5f" : "#5a3e28";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(highlight ? "여기에 쏙!" : "장난감 함", 0, 16);

    ctx.restore();
  }

  // 주스 쏟음 (스펀지 흡수) + 벽 낙서 (지우개 톡톡 클릭 지우기!)
  drawMess(ctx, mess, time) {
    ctx.save();
    const ratio = Math.max(0.18, mess.hp / mess.maxHp);
    ctx.translate(mess.x, mess.y);

    if (mess.kind === "spill") {
      const burstScale = mess.spawnAnim > 0 ? 1 + Math.sin(mess.spawnAnim * Math.PI) * 0.28 : 1;
      const cleanScale = 0.5 + ratio * 0.5;
      ctx.save();
      ctx.scale(burstScale * cleanScale, burstScale * cleanScale);

      ctx.fillStyle = "#f08c18";
      ctx.strokeStyle = "#b85c00";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-46, 6);
      ctx.bezierCurveTo(-54, -10, -24, -22, -4, -18);
      ctx.bezierCurveTo(18, -26, 48, -14, 50, 4);
      ctx.bezierCurveTo(54, 22, 22, 28, -2, 24);
      ctx.bezierCurveTo(-28, 30, -52, 20, -46, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffb833";
      ctx.beginPath();
      ctx.ellipse(0, 3, 38, 16, 0.05, 0, Math.PI * 2);
      ctx.fill();

      const waveLift = Math.sin(time * 6 + mess.id) * 2;
      ctx.fillStyle = "#ffa524";
      ctx.strokeStyle = "#c96a00";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-36, 2);
      ctx.quadraticCurveTo(-50, -18 - waveLift, -30, -24 - waveLift);
      ctx.quadraticCurveTo(-26, -10, -18, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.quadraticCurveTo(50, -16 - waveLift, 38, -26 - waveLift);
      ctx.quadraticCurveTo(28, -10, 18, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 250, 220, 0.78)";
      ctx.beginPath();
      ctx.ellipse(-14, -4, 12, 4, -0.15, 0, Math.PI * 2);
      ctx.ellipse(18, 6, 9, 3, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ff9f24";
      [[-54, -8, 4.5], [52, -12, 4], [44, 22, 3.5], [-38, 24, 3.5], [6, -28, 3.5]].forEach(([dx, dy, r]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 엎어진 오렌지 주스 컵 + 빨대
      ctx.save();
      ctx.translate(-16, -16);
      ctx.rotate(-0.65);
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      ctx.strokeStyle = "#7d6452";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -14);
      ctx.lineTo(11, -14);
      ctx.lineTo(8, 14);
      ctx.lineTo(-8, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff9f24";
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(9, -4);
      ctx.lineTo(7, 12);
      ctx.lineTo(-7, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff7b1c";
      ctx.beginPath();
      ctx.arc(0, 3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5bc4a8";
      ctx.beginPath();
      ctx.ellipse(3, -2, 3, 1.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8f4fa";
      ctx.beginPath();
      ctx.ellipse(0, -14, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ff6b7a";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(2, -26);
      ctx.lineTo(11, -29);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(2, -26);
      ctx.lineTo(11, -29);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.restore();

      // 왕 스펀지 흡수 애니메이션
      if (mess.spongeAnim > 0) {
        ctx.save();
        const squish = Math.sin(mess.spongeAnim * Math.PI);
        ctx.translate(4, -8 - (1 - squish) * 14);
        ctx.scale(1 + squish * 0.25, 1 - squish * 0.28);
        ctx.fillStyle = "#ffe066";
        ctx.strokeStyle = "#c98b18";
        ctx.lineWidth = 2.4;
        this.roundRect(ctx, -24, -14, 48, 26, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff9f24";
        this.roundRect(ctx, -22, 2, 44, 9, 5);
        ctx.fill();
        ctx.fillStyle = "#e6b830";
        [[-12, -5, 3], [0, -7, 2.5], [12, -4, 3.2], [-4, 0, 2]].forEach(([hx, hy, hr]) => {
          ctx.beginPath();
          ctx.arc(hx, hy, hr, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else {
        const bob = Math.sin(time * 7 + mess.id) * 2.5;
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        ctx.strokeStyle = "#e67e22";
        ctx.lineWidth = 1.8;
        this.roundRect(ctx, -30, -40 + bob, 60, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c95b00";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("톡톡 흡수!", 0, -28 + bob);
      }
    } else {
      // 벽 크레파스 낙서 + 클릭 유도('톡톡 지우기!') + 지우개 애니메이션
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "#ff6b6b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-28, -12);
      ctx.lineTo(-18, -22);
      ctx.lineTo(-10, -4);
      ctx.lineTo(2, -20);
      ctx.lineTo(12, -2);
      ctx.stroke();

      ctx.strokeStyle = "#54a0ff";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(14, 6, 11, 0, Math.PI * 1.7);
      ctx.stroke();

      ctx.strokeStyle = "#f6b93b";
      ctx.lineWidth = 3;
      this.drawStar(ctx, -18, 12, 5, 9, 4);
      ctx.stroke();

      ctx.strokeStyle = "#5bc4a8";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-6, 16);
      ctx.quadraticCurveTo(6, 4, 24, 16);
      ctx.stroke();
      ctx.restore();

      // 지우개 쓱싹 클릭 애니메이션
      if (mess.spongeAnim > 0) {
        ctx.save();
        const rubX = Math.sin(mess.spongeAnim * Math.PI * 2) * 14;
        ctx.translate(rubX, -2);
        ctx.rotate(-0.25);
        // 하얀 지우개 + 분홍 종이 커버
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#7d6452";
        ctx.lineWidth = 2;
        this.roundRect(ctx, -20, -11, 40, 22, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        this.roundRect(ctx, -4, -11, 24, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        const bob = Math.sin(time * 7 + mess.id) * 2.5;
        ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
        ctx.strokeStyle = "#54a0ff";
        ctx.lineWidth = 1.8;
        this.roundRect(ctx, -33, -38 + bob, 66, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2b6cb0";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("톡톡 지우기!", 0, -26 + bob);
      }
    }

    if (mess.hp < mess.maxHp) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(74, 55, 40, 0.72)";
      this.roundRect(ctx, -26, 28, 52, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = "#5bc4a8";
      this.roundRect(ctx, -26, 28, 52 * (1 - mess.hp / mess.maxHp), 7, 3.5);
      ctx.fill();
    }

    ctx.restore();
  }

  drawToy(ctx, toy, isDragging) {
    ctx.save();
    ctx.translate(toy.x, toy.y);
    if (isDragging) {
      ctx.scale(1.24, 1.24);
      ctx.shadowColor = "rgba(0,0,0,0.24)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 6;
    } else {
      ctx.fillStyle = "rgba(90, 56, 28, 0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 12, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (toy.shape === "block") {
      ctx.fillStyle = toy.color;
      ctx.strokeStyle = "#5a3e28";
      ctx.lineWidth = 2;
      this.roundRect(ctx, -17, -11, 34, 22, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-12, -16, 9, 5);
      ctx.strokeRect(-12, -16, 9, 5);
      ctx.fillRect(3, -16, 9, 5);
      ctx.strokeRect(3, -16, 9, 5);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(-14, -8, 28, 5);
    } else if (toy.shape === "ball") {
      ctx.fillStyle = toy.color;
      ctx.strokeStyle = "#5a3e28";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(-5, -5, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#d49b6a";
      ctx.strokeStyle = "#5a3e28";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-10, -11, 6, 0, Math.PI * 2);
      ctx.arc(10, -11, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff2e0";
      ctx.beginPath();
      ctx.ellipse(0, 3, 6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5a3e28";
      ctx.beginPath();
      ctx.arc(-5, -3, 1.8, 0, Math.PI * 2);
      ctx.arc(5, -3, 1.8, 0, Math.PI * 2);
      ctx.arc(0, 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 조카 캐릭터 (걷기 모션 + TV 시청 모션 + 4부위 겹쳐입기 코스튬 + 황금 간지럼 보스 + 위험 제지)
  drawNephew(ctx, n, time, equippedCostumes) {
    ctx.save();
    const isSittingTv = n.watchingTv && n.tvArrived;
    const isWalking = n.isMoving && !isSittingTv;

    const walkSin = Math.sin(n.walkPhase);
    const bounce = isSittingTv
      ? Math.sin(time * 5 + n.id) * 1.5
      : isWalking
      ? Math.abs(walkSin) * 6.5
      : Math.sin(time * 3 + n.id) * 1.2;

    const waddleTilt = isSittingTv
      ? Math.sin(time * 4.5 + n.id) * 0.075
      : isWalking
      ? walkSin * 0.095
      : 0;

    // 황금 장난꾸러기(간지럽히기 보스) 반짝 오라
    if (n.tickleTimer > 0) {
      const gScale = 1 + Math.sin(time * 16) * 0.12;
      ctx.save();
      ctx.translate(n.x, n.y + 6);
      ctx.scale(gScale, gScale);
      ctx.strokeStyle = "#ffb800";
      ctx.fillStyle = "rgba(255, 215, 64, 0.25)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (n.dangerTimer > 0) {
      const ringScale = 1 + Math.sin(time * 14) * 0.12;
      ctx.save();
      ctx.translate(n.x, n.y + 10);
      ctx.scale(ringScale, ringScale);
      ctx.strokeStyle = "#e84c4c";
      ctx.fillStyle = "rgba(232, 76, 76, 0.16)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "rgba(74, 50, 34, 0.17)";
    ctx.beginPath();
    ctx.ellipse(n.x, n.y + 35, isSittingTv ? 26 : 23, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(n.x, n.y - bounce + (isSittingTv ? 6 : 0));
    ctx.rotate(waddleTilt);

    const outline = "#5a3e28";
    const skin = "#ffe4c9";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 0. 등/날개 부위 코스튬 (몸통 뒤에 먼저 렌더링)
    if (equippedCostumes && equippedCostumes.back) {
      this.drawNephewCostumeSlot(ctx, "back", equippedCostumes.back, time);
    }

    // 1. 다리 & 신발/양말
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;

    if (isSittingTv) {
      [-13, 13].forEach((lx) => {
        ctx.fillStyle = skin;
        this.roundRect(ctx, lx - 6, 17, 12, 10, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = n.key === "minjun" ? "#df4b40" : n.key === "dohyun" ? "#f7f7f7" : "#ffffff";
        ctx.beginPath();
        ctx.ellipse(lx, 26, 7.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else {
      [-9, 9].forEach((lx, idx) => {
        const phase = idx === 0 ? walkSin : -walkSin;
        const footLift = isWalking ? Math.max(0, phase) * 7.5 : 0;
        const legAngle = isWalking ? phase * 0.24 : 0;

        ctx.save();
        ctx.translate(lx, 19);
        ctx.rotate(legAngle);
        ctx.fillStyle = skin;
        this.roundRect(ctx, -5.5, -footLift * 0.4, 11, 12 - footLift * 0.3, 4);
        ctx.fill();
        ctx.stroke();

        if (n.key === "minjun" && idx === 0) {
          ctx.fillStyle = "#e6b482";
          ctx.fillRect(-4, 2 - footLift * 0.4, 8, 4);
        }

        if (equippedCostumes && equippedCostumes.shoes) {
          this.drawNephewShoe(ctx, equippedCostumes.shoes, footLift, time, idx);
        } else if (n.key === "minjun") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-5, 7 - footLift * 0.6, 10, 4);
          ctx.fillStyle = "#df4b40";
          this.roundRect(ctx, -7, 10 - footLift * 0.7, 14, 8, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-5, 15 - footLift * 0.7, 10, 2.5);
        } else if (n.key === "dohyun") {
          ctx.fillStyle = "#f7f7f7";
          this.roundRect(ctx, -6.5, 9 - footLift * 0.7, 13, 8, 4);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = "#ffffff";
          this.roundRect(ctx, -7, 10 - footLift * 0.7, 14, 8, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#5c9e64";
          ctx.fillRect(-5, 11 - footLift * 0.7, 10, 3);
        }
        ctx.restore();
      });
    }

    // 2. 팔
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(dir * 16, 4);
      let armRot = dir * 0.28;
      if (isSittingTv) {
        armRot = dir * (-1.1 + Math.sin(time * 9 + n.id) * 0.25);
      } else if (n.dangerTimer > 0) {
        armRot = dir * (-0.8 + Math.sin(time * 16) * 0.2);
      } else if (isWalking) {
        armRot = dir * 0.24 - dir * walkSin * 0.42;
      }
      ctx.rotate(armRot);

      ctx.fillStyle = skin;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      this.roundRect(ctx, -4.5, 0, 9, 17, 4.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.key === "minjun" ? "#ffd54f" : n.key === "dohyun" ? "#ffffff" : "#ffe066";
      this.roundRect(ctx, -5.5, -2, 11, 9, 4);
      ctx.fill();
      ctx.stroke();

      if (n.key === "minjun" && dir === 1 && n.mischiefTimer > 0) {
        ctx.fillStyle = "#f6c453";
        ctx.fillRect(-4, 13, 10, 8);
        ctx.strokeRect(-4, 13, 10, 8);
      } else if (n.key === "sia" && dir === 1) {
        ctx.strokeStyle = "#8c5a32";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 15);
        ctx.lineTo(5, 2);
        ctx.stroke();
        ctx.fillStyle = "#54a0ff";
        ctx.beginPath();
        ctx.arc(6, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (n.key === "dohyun" && dir === -1 && n.isCrying) {
        ctx.fillStyle = "#e09f5a";
        ctx.beginPath();
        ctx.arc(0, 15, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });

    // 3. 몸통 의상 (한벌옷 착용 시 우선 렌더링)
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;

    if (equippedCostumes && equippedCostumes.outfit) {
      this.drawNephewOutfitBody(ctx, equippedCostumes.outfit, time);
    } else if (n.key === "minjun") {
      ctx.fillStyle = "#ffffff";
      this.roundRect(ctx, -16, -1, 32, 24, 9);
      ctx.fill();
      ctx.fillStyle = "#ffd24c";
      ctx.fillRect(-15, 2, 30, 4);
      ctx.fillRect(-15, 9, 30, 4);
      ctx.stroke();

      ctx.fillStyle = "#5d8ec2";
      this.roundRect(ctx, -15, 7, 30, 17, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-11, -1, 5, 10);
      ctx.strokeRect(-11, -1, 5, 10);
      ctx.fillRect(6, -1, 5, 10);
      ctx.strokeRect(6, -1, 5, 10);
      ctx.fillStyle = "#4b79ab";
      this.roundRect(ctx, -7, 9, 14, 9, 3);
      ctx.fill();
      ctx.fillStyle = "#ef5350";
      this.drawStar(ctx, 0, 13.5, 5, 4.5, 2);
      ctx.fill();
    } else if (n.key === "dohyun") {
      ctx.fillStyle = "#ffffff";
      this.roundRect(ctx, -16, -1, 32, 24, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#79a9d6";
      this.roundRect(ctx, -16, 8, 32, 16, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-11, 0, 4.5, 9);
      ctx.fillRect(6.5, 0, 4.5, 9);

      ctx.fillStyle = "#fffdf5";
      ctx.strokeStyle = "#f2c94c";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 4, 11.5, 0, Math.PI);
      ctx.lineTo(-11.5, -1);
      ctx.lineTo(11.5, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd24c";
      ctx.beginPath();
      ctx.arc(-1, 8, 4.2, 0, Math.PI * 2);
      ctx.arc(2.5, 5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8c24";
      ctx.fillRect(4.5, 4.5, 3, 2);
    } else {
      ctx.fillStyle = "#5c9e64";
      this.roundRect(ctx, -15, 14, 30, 11, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffe066";
      this.roundRect(ctx, -16, -1, 32, 22, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#c99b2e";
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, -8, 10, 16, 8, 3);
      ctx.stroke();

      ctx.fillStyle = "#ff6b6b";
      ctx.beginPath();
      ctx.arc(-9, 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#54a0ff";
      ctx.beginPath();
      ctx.arc(8, 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5bc4a8";
      ctx.beginPath();
      ctx.arc(0, 5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#a29bfe";
      ctx.beginPath();
      ctx.arc(9, 15, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. 머리 & 귀
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.1;
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-22, -14, 5, 0, Math.PI * 2);
    ctx.arc(22, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -16, 22.5, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 130, 130, 0.42)";
    ctx.beginPath();
    ctx.ellipse(-12, -9, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -9, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (n.key === "minjun") {
      ctx.save();
      ctx.translate(-12, -9);
      ctx.rotate(-0.2);
      ctx.fillStyle = "#e6b482";
      ctx.strokeStyle = "#9c6b3b";
      ctx.lineWidth = 1.2;
      this.roundRect(ctx, -5.5, -2.5, 11, 5, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f5d3b0";
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    } else if (n.key === "sia") {
      ctx.fillStyle = "rgba(91, 196, 168, 0.75)";
      ctx.beginPath();
      ctx.ellipse(-13, -7, 3.5, 2.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(84, 160, 255, 0.75)";
      ctx.beginPath();
      ctx.ellipse(13, -8, 3.8, 2.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 107, 107, 0.7)";
      ctx.beginPath();
      ctx.arc(15, -11, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. 표정
    ctx.strokeStyle = outline;
    ctx.fillStyle = outline;
    ctx.lineWidth = 2;
    const gazeX = isWalking ? n.facing * 1.4 : 0;

    if (n.isCrying) {
      ctx.beginPath();
      ctx.moveTo(-12, -21);
      ctx.lineTo(-5, -18);
      ctx.moveTo(12, -21);
      ctx.lineTo(5, -18);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-11, -15);
      ctx.lineTo(-5, -13);
      ctx.lineTo(-11, -11);
      ctx.moveTo(11, -15);
      ctx.lineTo(5, -13);
      ctx.lineTo(11, -11);
      ctx.stroke();

      ctx.fillStyle = "#81d4fa";
      const tearY = (time * 30) % 10;
      ctx.beginPath();
      ctx.ellipse(-10, -8 + tearY * 0.5, 3.2, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -8 + tearY * 0.5, 3.2, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#9c2f2f";
      ctx.beginPath();
      ctx.ellipse(0, -4, 7.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8a80";
      ctx.beginPath();
      ctx.ellipse(0, -1, 5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (n.watchingTv) {
      [-8, 8].forEach((ex) => {
        ctx.fillStyle = outline;
        ctx.beginPath();
        ctx.arc(ex, -15.5, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff59d";
        this.drawStar(ctx, ex, -16.5, 4, 2.6, 1);
        ctx.fill();
      });
      ctx.fillStyle = "#ff8a80";
      ctx.beginPath();
      ctx.arc(0, -5.5, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (n.key === "sia" && n.mischiefTimer > 0) {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.arc(-8, -14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-9.3, -15.4, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(8, -13, 4.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -7, 5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = "#ff7b89";
      ctx.beginPath();
      ctx.ellipse(2, -3, 3.2, 3.8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      [-8.5, 8.5].forEach((ex) => {
        ctx.fillStyle = "#4a2c18";
        ctx.beginPath();
        ctx.ellipse(ex + gazeX, -14, 4.2, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex + gazeX - 1.4, -15.6, 1.7, 0, Math.PI * 2);
        ctx.arc(ex + gazeX + 1.4, -12.2, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
      if (n.key === "minjun") {
        ctx.fillStyle = "#e06c6c";
        ctx.beginPath();
        ctx.arc(0, -6, 6, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, -7, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }

    // 6. 헤어스타일
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.1;
    if (n.key === "minjun") {
      ctx.fillStyle = "#8a5632";
      ctx.beginPath();
      ctx.moveTo(-23, -16);
      ctx.lineTo(-27, -25);
      ctx.lineTo(-18, -26);
      ctx.lineTo(-21, -36);
      ctx.lineTo(-10, -33);
      ctx.lineTo(-5, -42);
      ctx.lineTo(3, -34);
      ctx.lineTo(13, -41);
      ctx.lineTo(14, -31);
      ctx.lineTo(25, -33);
      ctx.lineTo(21, -23);
      ctx.lineTo(26, -18);
      ctx.lineTo(21, -15);
      ctx.quadraticCurveTo(14, -24, 6, -21);
      ctx.quadraticCurveTo(0, -27, -6, -21);
      ctx.quadraticCurveTo(-15, -24, -23, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (n.key === "dohyun") {
      ctx.fillStyle = "#7c5236";
      ctx.beginPath();
      ctx.arc(0, -20, 22.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(16, -23, 9, -20);
      ctx.quadraticCurveTo(3, -26, -2, -21);
      ctx.quadraticCurveTo(-10, -25, -16, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -41);
      ctx.quadraticCurveTo(2, -47, 7, -41);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#3f332c";
      ctx.beginPath();
      ctx.ellipse(0, -45, 7, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff9f43";
      this.roundRect(ctx, -5, -41, 10, 4, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3f332c";
      ctx.beginPath();
      ctx.arc(-16, -23, 9, 0, Math.PI * 2);
      ctx.arc(16, -23, 9, 0, Math.PI * 2);
      ctx.arc(-10, -32, 10, 0, Math.PI * 2);
      ctx.arc(10, -32, 10, 0, Math.PI * 2);
      ctx.arc(0, -34, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -22, 23, Math.PI * 0.96, Math.PI * 2.04);
      ctx.stroke();
    }

    // 6-2. 한벌옷(후드/헬멧) & 목/얼굴/머리 부위 코스튬 (부위별 겹쳐 착용 가능!)
    if (equippedCostumes) {
      if (equippedCostumes.outfit) this.drawNephewOutfitHead(ctx, equippedCostumes.outfit, time);
      if (equippedCostumes.neck) this.drawNephewCostumeSlot(ctx, "neck", equippedCostumes.neck, time);
      if (equippedCostumes.face) this.drawNephewCostumeSlot(ctx, "face", equippedCostumes.face, time);
      if (equippedCostumes.head) this.drawNephewCostumeSlot(ctx, "head", equippedCostumes.head, time);
    }

    ctx.rotate(-waddleTilt);

    // 황금 장난꾸러기 간지럽히기 유도 버튼
    if (n.tickleTimer > 0) {
      ctx.save();
      const pulse = 1 + Math.sin(time * 14) * 0.07;
      ctx.translate(0, -76);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffb300";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.6;
      this.roundRect(ctx, -54, -22, 108, 32, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5c3400";
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("황금 폭주 보너스!", 0, -9);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 11.5px sans-serif";
      ctx.fillText(`${n.tickleLeft}번 간지럽히기!`, 0, 5);
      ctx.restore();
    }

    if (isSittingTv) {
      const ny = -50 - ((time * 20 + n.id * 12) % 16);
      this.drawMusicNote(ctx, 18, ny, "#ff7b6b", 1.1);
    }

    // 이름표
    ctx.fillStyle = "rgba(255, 252, 246, 0.92)";
    ctx.strokeStyle = "rgba(166, 124, 82, 0.55)";
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, -20, 38, 40, 16, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4d3522";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(n.name, 0, 50);

    // 구름형 간식 요구 말풍선 (참고 이미지 반영)
    if (n.want && !n.watchingTv) {
      ctx.save();
      ctx.translate(0, -68);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = n.isCrying ? "#e84c4c" : "#b89674";
      ctx.lineWidth = 2.2;
      this.roundRect(ctx, -24, -22, 48, 38, 14);
      ctx.fill();
      ctx.stroke();

      this.drawSnackIcon(ctx, n.want, 0, -4, 0.96);

      const ratio = Math.max(0, n.wantTimer / n.wantMax);
      ctx.fillStyle = "#ebd8c3";
      ctx.fillRect(-17, 11, 34, 4);
      ctx.fillStyle = ratio < 0.35 ? "#e84c4c" : "#5bc4a8";
      ctx.fillRect(-17, 11, 34 * ratio, 4);
      ctx.restore();
    }

    // 위험 행동 제지 유도 버튼 + 손가락 탭 모션
    if (n.dangerTimer > 0) {
      ctx.save();
      const pulse = 1 + Math.sin(time * 16) * 0.08;
      ctx.translate(0, -76);
      ctx.scale(pulse, pulse);

      ctx.fillStyle = "#e84c4c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.8;
      this.roundRect(ctx, -46, -24, 92, 34, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff59d";
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center";
      const actLabels = {
        outlet: "콘센트 위험!",
        plant: "화분 미는 중!",
        computer: "컴퓨터 조작 중!",
        aircon: "에어컨 만지는 중!",
        coin: "동전 삼킴 위험!"
      };
      const actLabel = actLabels[n.dangerKind] || "위험 행동!";
      ctx.fillText(actLabel, 0, -11);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 12px sans-serif";
      ctx.fillText("안돼! 터치!", 0, 4);

      const tapY = Math.abs(Math.sin(time * 12)) * 7;
      ctx.translate(38, 16 + tapY);
      ctx.fillStyle = "#ffe0c2";
      ctx.strokeStyle = "#5a3e28";
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, -4, -10, 8, 15, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  // 신발 코스튬 4종 렌더러 (걷는 발 모션에 연동)
  drawNephewShoe(ctx, shoe, footLift, time, idx) {
    const fy = 10 - footLift * 0.7;
    ctx.save();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#4a3222";

    if (shoe === "rain_boots") {
      // 노랑 오리 장화
      ctx.fillStyle = "#ffd43b";
      this.roundRect(ctx, -6.5, fy - 5, 13, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff922b";
      ctx.beginPath();
      ctx.ellipse(0, fy + 5.5, 5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (shoe === "bunny_slippers") {
      // 분홍 토끼 실내화
      ctx.fillStyle = "#ffadd2";
      this.roundRect(ctx, -7.5, fy - 1, 15, 9, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-3, fy - 4, 2.2, 4.5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(3, fy - 4, 2.2, 4.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (shoe === "led_sneakers") {
      // 반짝이 LED 운동화
      ctx.fillStyle = "#ffffff";
      this.roundRect(ctx, -7.5, fy - 1, 15, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4dabf7";
      ctx.fillRect(-5, fy + 1, 10, 3);
      const ledColors = ["#ff6b6b", "#ffd43b", "#51cf66", "#cc5de8"];
      ctx.fillStyle = ledColors[Math.floor(time * 8 + idx) % ledColors.length];
      ctx.fillRect(-6, fy + 5.5, 12, 2.6);
    } else if (shoe === "rocket_boots") {
      // 로켓 부스터 부츠
      ctx.fillStyle = "#ced4da";
      this.roundRect(ctx, -7, fy - 4, 14, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff5252";
      ctx.fillRect(-6, fy - 2, 12, 4);
      // 부스터 불꽃
      const flameH = 4 + Math.abs(Math.sin(time * 24 + idx)) * 5;
      ctx.fillStyle = "#ff922b";
      ctx.beginPath();
      ctx.moveTo(-4, fy + 8);
      ctx.lineTo(0, fy + 8 + flameH);
      ctx.lineTo(4, fy + 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 한벌옷 4종 - 몸통/꼬리/등 장식 렌더러
  drawNephewOutfitBody(ctx, outfit, time) {
    ctx.save();
    ctx.strokeStyle = "#4a3222";
    ctx.lineWidth = 2;

    if (outfit === "dino_suit") {
      // 살랑이는 초록 공룡 꼬리
      const wag = Math.sin(time * 8) * 4;
      ctx.fillStyle = "#51cf66";
      ctx.beginPath();
      ctx.moveTo(12, 14);
      ctx.quadraticCurveTo(26, 16 + wag, 29, 8 + wag);
      ctx.quadraticCurveTo(20, 24 + wag, 10, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 공룡 바디슈트
      ctx.fillStyle = "#51cf66";
      this.roundRect(ctx, -17, -2, 34, 26, 10);
      ctx.fill();
      ctx.stroke();
      // 연두 배 무늬
      ctx.fillStyle = "#d8f5a2";
      this.roundRect(ctx, -10, 4, 20, 17, 7);
      ctx.fill();
      ctx.strokeStyle = "#8ce99a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(8, 10);
      ctx.moveTo(-8, 15);
      ctx.lineTo(8, 15);
      ctx.stroke();
    } else if (outfit === "astronaut_suit") {
      // 우주복 등 백팩
      ctx.fillStyle = "#dee2e6";
      this.roundRect(ctx, -20, 0, 40, 20, 6);
      ctx.fill();
      ctx.stroke();
      // 하얀 우주복 본체
      ctx.fillStyle = "#f8f9fa";
      this.roundRect(ctx, -17, -2, 34, 26, 9);
      ctx.fill();
      ctx.stroke();
      // 빨강/파랑 벨트 & 가슴 컨트롤 패널
      ctx.fillStyle = "#339af0";
      ctx.fillRect(-16, 16, 32, 4);
      ctx.fillStyle = "#e9ecef";
      this.roundRect(ctx, -9, 3, 18, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 8) > 0 ? "#ff6b6b" : "#51cf66";
      ctx.beginPath();
      ctx.arc(-4, 8, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd43b";
      ctx.beginPath();
      ctx.arc(3, 8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit === "shark_suit") {
      // 하늘색 상어 꼬리 지느러미
      const wag = Math.sin(time * 9) * 3.5;
      ctx.fillStyle = "#4dabf7";
      ctx.beginPath();
      ctx.moveTo(13, 14);
      ctx.lineTo(27, 8 + wag);
      ctx.lineTo(24, 16 + wag);
      ctx.lineTo(28, 23 + wag);
      ctx.lineTo(12, 21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 하늘색 상어 바디슈트 + 하얀 배
      ctx.fillStyle = "#4dabf7";
      this.roundRect(ctx, -17, -2, 34, 26, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(0, 13, 10, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit === "bee_suit") {
      // 파닥이는 반투명 꿀벌 날개
      const flap = Math.sin(time * 16) * 0.2;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 15, 5);
        ctx.rotate(dir * (0.25 + flap));
        ctx.fillStyle = "rgba(235, 250, 255, 0.85)";
        ctx.strokeStyle = "#74c0fc";
        ctx.beginPath();
        ctx.ellipse(dir * 8, 0, 10, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      // 노랑/검정 꿀벌 줄무늬 바디슈트
      ctx.fillStyle = "#ffd43b";
      this.roundRect(ctx, -17, -2, 34, 26, 10);
      ctx.fill();
      ctx.fillStyle = "#2b241f";
      ctx.fillRect(-16, 4, 32, 4.5);
      ctx.fillRect(-16, 13, 32, 4.5);
      ctx.strokeStyle = "#4a3222";
      this.roundRect(ctx, -17, -2, 34, 26, 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 한벌옷 4종 - 머리 후드 / 우주 헬멧 렌더러
  drawNephewOutfitHead(ctx, outfit, time) {
    ctx.save();
    ctx.strokeStyle = "#4a3222";
    ctx.lineWidth = 1.8;

    if (outfit === "dino_suit") {
      // 초록 공룡 후드 + 주황 뾰족 뿔 3개
      ctx.fillStyle = "#51cf66";
      ctx.beginPath();
      ctx.arc(0, -25, 24, Math.PI * 0.98, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff922b";
      [[-10, -47], [0, -52], [10, -47]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy + 7);
        ctx.lineTo(sx, sy);
        ctx.lineTo(sx + 4, sy + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (outfit === "astronaut_suit") {
      // 반짝이는 반투명 우주 헬멧 바이저
      ctx.fillStyle = "rgba(186, 231, 255, 0.34)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -20, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#adb5bd";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // 헬멧 유리 반짝 하이라이트
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, -20, 20, Math.PI * 1.15, Math.PI * 1.42);
      ctx.stroke();
    } else if (outfit === "shark_suit") {
      // 하늘색 상어 후드 + 등지느러미 + 귀여운 뾰족 이빨
      ctx.fillStyle = "#4dabf7";
      ctx.beginPath();
      ctx.arc(0, -25, 24, Math.PI * 0.98, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 상어 등지느러미
      ctx.beginPath();
      ctx.moveTo(-5, -48);
      ctx.quadraticCurveTo(2, -62, 9, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 하얀 뾰족 이빨 테두리
      ctx.fillStyle = "#ffffff";
      for (let tx = -14; tx <= 14; tx += 7) {
        ctx.beginPath();
        ctx.moveTo(tx - 3, -25);
        ctx.lineTo(tx, -20);
        ctx.lineTo(tx + 3, -25);
        ctx.closePath();
        ctx.fill();
      }
    } else if (outfit === "bee_suit") {
      // 통통 튀는 꿀벌 더듬이 2개
      const bounce = Math.sin(time * 10) * 2.5;
      ctx.strokeStyle = "#2b241f";
      ctx.lineWidth = 2.2;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 7, -38);
        ctx.quadraticCurveTo(dir * 12, -48, dir * 15, -50 + bounce * dir);
        ctx.stroke();
        ctx.fillStyle = "#ffd43b";
        ctx.beginPath();
        ctx.arc(dir * 15, -50 + bounce * dir, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // 부위별 조카 코스튬 렌더러 (back / neck / face / head)
  drawNephewCostumeSlot(ctx, slot, costume, time) {
    ctx.save();
    ctx.strokeStyle = "#4a3222";
    ctx.lineWidth = 1.8;

    if (slot === "back") {
      if (costume === "angel_wings") {
        const flap = Math.sin(time * 8) * 0.16;
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.translate(dir * 15, 6);
          ctx.rotate(dir * (0.35 + flap));
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#a8c8e0";
          ctx.beginPath();
          ctx.ellipse(dir * 10, -2, 13, 7, dir * -0.25, 0, Math.PI * 2);
          ctx.ellipse(dir * 7, 5, 9, 5, dir * 0.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      } else if (costume === "mini_cape") {
        const wave = Math.sin(time * 10) * 4;
        ctx.fillStyle = "#54a0ff";
        ctx.strokeStyle = "#2b5c9e";
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.quadraticCurveTo(22 + wave, 14, 19 + wave, 26);
        ctx.quadraticCurveTo(0, 22, -19 + wave, 26);
        ctx.quadraticCurveTo(-22 + wave, 14, -14, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (slot === "neck") {
      if (costume === "bowtie") {
        ctx.fillStyle = "#ef5350";
        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.lineTo(-10, -2);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.moveTo(0, 3);
        ctx.lineTo(10, -2);
        ctx.lineTo(10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd24c";
        ctx.beginPath();
        ctx.arc(0, 3, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (costume === "scarf") {
        ctx.fillStyle = "#ffd24c";
        ctx.strokeStyle = "#b57c16";
        this.roundRect(ctx, -15, -2, 30, 8, 4);
        ctx.fill();
        ctx.stroke();
        this.roundRect(ctx, 4, 4, 8, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff7b6b";
        ctx.fillRect(-10, 0, 20, 3);
      }
    } else if (slot === "face") {
      if (costume === "shades") {
        ctx.fillStyle = "#2f2a28";
        ctx.strokeStyle = "#ffd24c";
        ctx.lineWidth = 2;
        this.roundRect(ctx, -17, -19, 14, 10, 4);
        ctx.fill();
        ctx.stroke();
        this.roundRect(ctx, 3, -19, 14, 10, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-3, -15);
        ctx.lineTo(3, -15);
        ctx.stroke();
      } else if (costume === "glasses") {
        ctx.fillStyle = "rgba(220, 244, 255, 0.35)";
        ctx.strokeStyle = "#4a3222";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-9, -14, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(9, -14, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-2.2, -14);
        ctx.lineTo(2.2, -14);
        ctx.stroke();
      } else if (costume === "blush_star") {
        ctx.fillStyle = "#ffd24c";
        ctx.strokeStyle = "#d98200";
        ctx.lineWidth = 1.2;
        this.drawStar(ctx, -13, -7, 5, 4.5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        ctx.strokeStyle = "#d6456b";
        this.drawStar(ctx, 13, -7, 5, 4.5, 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (slot === "head") {
      if (costume === "dino") {
        ctx.fillStyle = "#5bc47d";
        ctx.beginPath();
        ctx.arc(0, -28, 17, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd24c";
        [[-10, -43], [0, -48], [10, -43]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx - 4, sy + 7);
          ctx.lineTo(sx, sy);
          ctx.lineTo(sx + 4, sy + 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      } else if (costume === "bunny") {
        [-9, 9].forEach((bx, idx) => {
          ctx.save();
          ctx.translate(bx, -46);
          ctx.rotate(idx === 0 ? -0.18 : 0.18);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(0, 0, 5.5, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ff9eb5";
          ctx.beginPath();
          ctx.ellipse(0, 1, 2.8, 8.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (costume === "crown") {
        ctx.fillStyle = "#ffd24c";
        ctx.beginPath();
        ctx.moveTo(-13, -36);
        ctx.lineTo(-15, -50);
        ctx.lineTo(-5, -43);
        ctx.lineTo(0, -54);
        ctx.lineTo(5, -43);
        ctx.lineTo(15, -50);
        ctx.lineTo(13, -36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ef5350";
        ctx.beginPath();
        ctx.arc(0, -42, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (costume === "bear_hat") {
        ctx.fillStyle = "#c48854";
        ctx.beginPath();
        ctx.arc(-13, -40, 6.5, 0, Math.PI * 2);
        ctx.arc(13, -40, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe6c7";
        ctx.beginPath();
        ctx.arc(-13, -40, 3.2, 0, Math.PI * 2);
        ctx.arc(13, -40, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c48854";
        ctx.beginPath();
        ctx.arc(0, -29, 17, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (costume === "cat_ears") {
        [-11, 11].forEach((cx, idx) => {
          const dir = idx === 0 ? -1 : 1;
          ctx.fillStyle = "#ffa94d";
          ctx.beginPath();
          ctx.moveTo(cx - 6, -34);
          ctx.lineTo(cx + dir * 2, -49);
          ctx.lineTo(cx + 6, -34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffd0d8";
          ctx.beginPath();
          ctx.moveTo(cx - 3, -35);
          ctx.lineTo(cx + dir * 1, -44);
          ctx.lineTo(cx + 3, -35);
          ctx.closePath();
          ctx.fill();
        });
      }
    }
    ctx.restore();
  }

  drawSnackIcon(ctx, snack, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineWidth = 2;

    if (snack === "milk") {
      ctx.fillStyle = "#eaf6ff";
      ctx.strokeStyle = "#5aa8e8";
      this.roundRect(ctx, -10, -12, 20, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-7, -2, 14, 11);
    } else if (snack === "cookie") {
      ctx.fillStyle = "#f0b26c";
      ctx.strokeStyle = "#a86428";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5e3819";
      [[-4, -3], [4, -2], [-1, 4], [5, 4]].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (snack === "berry") {
      ctx.fillStyle = "#ff6b7a";
      ctx.strokeStyle = "#cc3546";
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5bc4a8";
      ctx.beginPath();
      ctx.ellipse(0, -9, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawRobotVacuum(ctx, bot, time) {
    ctx.save();
    ctx.translate(bot.x, bot.y);
    ctx.fillStyle = "#f5f7fa";
    ctx.strokeStyle = "#5bc4a8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#5bc4a8";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#a8e6d5";
    ctx.lineWidth = 2;
    const ang = time * 12;
    ctx.beginPath();
    ctx.arc(0, 0, 26, ang, ang + 1.4);
    ctx.stroke();
    ctx.restore();
  }

  drawParticle(ctx, p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFloatText(ctx, ft) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = "900 14px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

window.GameRenderer = GameRenderer;
