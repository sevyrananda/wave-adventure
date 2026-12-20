/* Kontroler Mode Misi (fase atur, eksekusi, hasil)
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   7. MISSION CONTROLLER (FASE ATUR -> FASE EKSEKUSI -> FASE HASIL)
   ------------------------------------------------------------------------ */
const missionRuntime = {
  phase: 'setup', // 'setup' | 'running' | 'result'
  activeIndex: { 1: 0, 2: 0 },
  hintVisible: false,
  waveFrontX: 0,
  // State interaksi fisika saat eksekusi
  bellStrikes: 0,
  bellWasAbove: false,
  bellSwing: 0,
  bellRingPulse: 0,
  arrivedAtTarget: false,
  arrivalTimeActual: null,
  sensorActivated: false,
  sensorPulse: 0,
  minRatioAtTarget: 1.0,
  evalDeadline: 0,
  lastResult: null,
};

function getCurrentMission() {
  const idx = missionRuntime.activeIndex[appState.activeLevel] || 0;
  return MISSIONS_DATA[appState.activeLevel][idx];
}

function resetMissionToSetup(applyInitialParams = true) {
  const m = getCurrentMission();
  const phys = getActivePhysics();

  missionRuntime.phase = 'setup';
  missionRuntime.waveFrontX = 0;
  missionRuntime.bellStrikes = 0;
  missionRuntime.bellWasAbove = false;
  missionRuntime.bellSwing = 0;
  missionRuntime.bellRingPulse = 0;
  missionRuntime.arrivedAtTarget = false;
  missionRuntime.arrivalTimeActual = null;
  missionRuntime.sensorActivated = false;
  missionRuntime.sensorPulse = 0;
  missionRuntime.minRatioAtTarget = 1.0;
  missionRuntime.evalDeadline = 0;
  missionRuntime.lastResult = null;

  if (applyInitialParams) {
    phys.A = m.initial.A;
    phys.f = m.initial.f;
    phys.v = m.initial.v;
    if (appState.activeLevel === 2) longitudinalPhysics.enforceSafeAmplitude();
  }
  phys.simTime = 0;
  phys.playing = false;

  renderMissionPanelUI();
  configureSlidersForLevel();
  updateLivePhysicsUI();
}

function launchMissionExecution() {
  if (missionRuntime.phase === 'running') return;
  const m = getCurrentMission();
  const phys = getActivePhysics();

  missionRuntime.phase = 'running';
  missionRuntime.waveFrontX = 0;
  missionRuntime.bellStrikes = 0;
  missionRuntime.bellWasAbove = false;
  missionRuntime.bellSwing = 0;
  missionRuntime.bellRingPulse = 0;
  missionRuntime.arrivedAtTarget = false;
  missionRuntime.arrivalTimeActual = null;
  missionRuntime.sensorActivated = false;
  missionRuntime.sensorPulse = 0;
  missionRuntime.minRatioAtTarget = 1.0;

  phys.simTime = 0;
  phys.playing = true;

  // Tentukan durasi evaluasi fisika berdasarkan jenis misi
  const targetD = m.targetDist || 5.4;
  const travelTime = targetD / phys.v;
  if (m.id === 'l1-m1') {
    missionRuntime.evalDeadline = travelTime + 2.6;
  } else if (m.id === 'l1-m2') {
    missionRuntime.evalDeadline = travelTime + 0.55;
  } else if (m.id === 'l2-m1') {
    missionRuntime.evalDeadline = travelTime + 2.1;
  } else if (m.id === 'l2-m2') {
    missionRuntime.evalDeadline = travelTime + 1.5;
  } else {
    missionRuntime.evalDeadline = Math.min(4.8, 5.6 / phys.v + 0.85);
  }

  renderMissionPanelUI();
  configureSlidersForLevel();
  updateLivePhysicsUI();
}

function stepMissionPhysics(dt) {
  if (appState.simMode !== 'mission' || missionRuntime.phase !== 'running') return;

  const m = getCurrentMission();
  const phys = getActivePhysics();
  phys.step(dt);
  missionRuntime.waveFrontX = phys.v * phys.simTime;

  // Redam animasi lonceng & sensor secara mulus
  missionRuntime.bellSwing *= Math.pow(0.08, dt);
  missionRuntime.bellRingPulse = Math.max(0, missionRuntime.bellRingPulse - dt * 1.6);
  missionRuntime.sensorPulse = Math.max(0, missionRuntime.sensorPulse - dt * 1.4);

  // Interaksi fisika real-time di target masing-masing misi
  if (m.id === 'l1-m1') {
    // Lonceng berdenting jika simpangan aktual tali di x = d menyentuh bellHeight
    const yAtBell = transversePhysics.displacementAt(m.targetDist, phys.simTime, missionRuntime.waveFrontX);
    const isTouching = yAtBell >= m.bellHeight - 0.02;
    if (isTouching && !missionRuntime.bellWasAbove) {
      missionRuntime.bellStrikes += 1;
      missionRuntime.bellSwing = 1.0;
      missionRuntime.bellRingPulse = 1.0;
      audio.playBellChime();
    }
    missionRuntime.bellWasAbove = isTouching;
  } else if (m.id === 'l1-m2') {
    if (!missionRuntime.arrivedAtTarget && missionRuntime.waveFrontX >= m.targetDist) {
      missionRuntime.arrivedAtTarget = true;
      missionRuntime.arrivalTimeActual = m.targetDist / phys.v;
      missionRuntime.sensorActivated = true;
      missionRuntime.sensorPulse = 1.0;
      audio.playSensorPing();
    }
  } else if (m.id === 'l2-m1') {
    if (missionRuntime.waveFrontX >= m.targetDist) {
      const { gaps } = longitudinalPhysics.computeCoilStates(missionRuntime.waveFrontX);
      // Cari gap terdekat dari x = targetDist
      const targetGapIdx = Math.min(
        gaps.length - 1,
        Math.max(0, Math.round((m.targetDist / longitudinalPhysics.slinkyLength) * (gaps.length - 1)))
      );
      const localRatio = gaps[targetGapIdx].ratio;
      if (localRatio < missionRuntime.minRatioAtTarget) {
        missionRuntime.minRatioAtTarget = localRatio;
      }
      if (!missionRuntime.sensorActivated && localRatio <= m.targetRatio) {
        missionRuntime.sensorActivated = true;
        missionRuntime.sensorPulse = 1.0;
        audio.playSensorPing();
      }
    }
  } else if (m.id === 'l2-m2' || m.id === 'l1-m3' || m.id === 'l2-m3') {
    const checkDist = m.targetDist || m.pillarX2 || m.gateX2 || 4.5;
    if (!missionRuntime.arrivedAtTarget && missionRuntime.waveFrontX >= checkDist) {
      missionRuntime.arrivedAtTarget = true;
      missionRuntime.sensorActivated = true;
      missionRuntime.sensorPulse = 1.0;
      audio.playSensorPing();
    }
  }

  // Selesai eksekusi -> evaluasi fisika & masuk FASE HASIL
  if (phys.simTime >= missionRuntime.evalDeadline) {
    finishMissionAndEvaluate();
  }
}

function scoreFromRelativeError(err) {
  if (err <= 0.05) return 3;
  if (err <= 0.15) return 2;
  if (err <= 0.22) return 1;
  return 0;
}

function evaluateCurrentMission() {
  const m = getCurrentMission();
  const phys = getActivePhysics();

  if (m.id === 'l1-m1') {
    const strikes = missionRuntime.bellStrikes;
    const success = strikes >= m.minStrikes;
    let stars = 0;
    if (success) {
      if (strikes >= 3 && phys.A <= 1.8) stars = 3;
      else if (strikes >= 2) stars = 2;
      else stars = 1;
    }
    let failHint = '';
    if (!success) {
      if (phys.A < m.bellHeight) {
        failHint = `Simpangan puncak tali (${tex(`A = ${phys.A.toFixed(1)}\\;\\text{m}`, `A = ${fmtId(phys.A, 1)} m`)}) masih di bawah pemukul lonceng (${tex(`${m.bellHeight.toFixed(1)}\\;\\text{m}`, `${fmtId(m.bellHeight, 1)} m`)}). Naikkan Amplitudo minimal menjadi ${tex('A = 1{,}4\\;\\text{m}', '1,4 m')}!`;
      } else {
        failHint = `Tali sudah menyentuh lonceng (${strikes} kali), tetapi Frekuensi (${tex(`f = ${phys.f.toFixed(1)}\\;\\text{Hz}`, `f = ${fmtId(phys.f, 1)} Hz`)}) terlalu rendah sehingga belum mencapai 2 dentingan. Naikkan Frekuensi menjadi ${tex('f \\ge 1{,}0\\;\\text{Hz}', '≥ 1,0 Hz')}!`;
      }
    }
    return {
      success,
      stars,
      explanation: `Lonceng berdenting <strong>${strikes} kali</strong> pada jarak ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} dengan ${tex(`A = ${phys.A.toFixed(1)}\\;\\text{m}`, `A = ${fmtId(phys.A, 1)} m`)} dan ${tex(`f = ${phys.f.toFixed(1)}\\;\\text{Hz}`, `f = ${fmtId(phys.f, 1)} Hz`)} (Target: ${tex('y \\ge 1{,}4\\;\\text{m}', 'y ≥ 1,4 m')}, minimal 2 dentingan).`,
      failHint,
    };
  }

  if (m.id === 'l1-m2') {
    const tActual = m.targetDist / phys.v;
    const err = Math.abs(tActual - m.targetTime) / m.targetTime;
    const stars = scoreFromRelativeError(err);
    const success = stars > 0;
    let failHint = '';
    if (!success) {
      if (tActual > m.targetTime) {
        failHint = `Gelombang tiba terlalu lambat (${tex(`t = ${tActual.toFixed(2)}\\;\\text{s} > 2{,}00\\;\\text{s}`, `t = ${fmtId(tActual, 2)} s > 2,00 s`)}). Naikkan Cepat Rambat (${tex('v', 'v')}) agar waktu tempuh ${tex('t = \\frac{d}{v}', 't = d/v')} lebih singkat (ideal: ${tex('v = \\frac{5{,}0}{2{,}00} = 2{,}5\\;\\text{m/s}', 'v = 5,0 / 2,00 = 2,5 m/s')})!`;
      } else {
        failHint = `Gelombang tiba terlalu cepat (${tex(`t = ${tActual.toFixed(2)}\\;\\text{s} < 2{,}00\\;\\text{s}`, `t = ${fmtId(tActual, 2)} s < 2,00 s`)}). Turunkan Cepat Rambat (${tex('v', 'v')}) mendekati ${tex('2{,}5\\;\\text{m/s}', '2,5 m/s')}!`;
      }
    }
    return {
      success,
      stars,
      explanation: `Waktu tiba aktual: ${tex(`t = \\frac{d}{v} = \\frac{5{,}0}{${phys.v.toFixed(1)}} = ${tActual.toFixed(2)}\\;\\text{s}`, `t = d / v = 5,0 / ${fmtId(phys.v, 1)} = ${fmtId(tActual, 2)} s`)} (Target: 2,00 s • Error: ${fmtId(err * 100, 1)}%).`,
      failHint,
    };
  }

  if (m.id === 'l1-m3') {
    const lamActual = phys.lambda;
    const err = Math.abs(lamActual - m.targetLambda) / m.targetLambda;
    const stars = scoreFromRelativeError(err);
    const success = stars > 0;
    let failHint = '';
    if (!success) {
      if (lamActual > m.targetLambda) {
        failHint = `Panjang gelombang terlalu panjang (${tex(`\\lambda = ${lamActual.toFixed(2)}\\;\\text{m} > 2{,}00\\;\\text{m}`, `λ = ${fmtId(lamActual, 2)} m > 2,00 m`)}). Turunkan Cepat Rambat (${tex('v', 'v')}) atau naikkan Frekuensi (${tex('f', 'f')}) agar ${tex('\\lambda = \\frac{v}{f}', 'λ = v/f')} mengecil!`;
      } else {
        failHint = `Panjang gelombang terlalu pendek (${tex(`\\lambda = ${lamActual.toFixed(2)}\\;\\text{m} < 2{,}00\\;\\text{m}`, `λ = ${fmtId(lamActual, 2)} m < 2,00 m`)}). Naikkan Cepat Rambat (${tex('v', 'v')}) atau turunkan Frekuensi (${tex('f', 'f')}) agar ${tex('\\lambda = \\frac{v}{f}', 'λ = v/f')} membesar!`;
      }
    }
    return {
      success,
      stars,
      explanation: `Panjang gelombang aktual: ${tex(`\\lambda = \\frac{v}{f} = \\frac{${phys.v.toFixed(1)}}{${phys.f.toFixed(1)}} = ${lamActual.toFixed(2)}\\;\\text{m}`, `λ = v / f = ${fmtId(phys.v, 1)} / ${fmtId(phys.f, 1)} = ${fmtId(lamActual, 2)} m`)} (Target: 2,00 m • Error: ${fmtId(err * 100, 1)}%).`,
      failHint,
    };
  }

  if (m.id === 'l2-m1') {
    const minPct = Math.round(missionRuntime.minRatioAtTarget * 100);
    const success = missionRuntime.minRatioAtTarget <= m.targetRatio;
    let stars = 0;
    if (success) {
      if (missionRuntime.minRatioAtTarget <= 0.54) stars = 3;
      else if (missionRuntime.minRatioAtTarget <= 0.61) stars = 2;
      else stars = 1;
    }
    let failHint = '';
    if (!success) {
      failHint = `Rapatan yang mencapai sensor masih terlalu lemah (jarak terkecil lilitan ${minPct}% dari normal, butuh ${tex('\\le 68\\%', '≤ 68%')}). Naikkan Amplitudo (${tex('A', 'A')}) atau Frekuensi (${tex('f', 'f')}) agar lilitan lebih rapat!`;
    }
    return {
      success,
      stars,
      explanation: `Jarak lilitan terpadat yang terukur di sensor (${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')}): <strong>${minPct}%</strong> dari jarak normal ${tex('\\Delta x_0', 'Δx₀')} (Target: ${tex('\\frac{\\Delta x}{\\Delta x_0} \\le 68\\%', '≤ 68%')}).`,
      failHint,
    };
  }

  if (m.id === 'l2-m2') {
    const TActual = phys.period;
    const err = Math.abs(TActual - m.targetPeriod) / m.targetPeriod;
    const stars = scoreFromRelativeError(err);
    const success = stars > 0;
    let failHint = '';
    if (!success) {
      if (TActual > m.targetPeriod) {
        failHint = `Periode getaran terlalu lama (${tex(`T = ${TActual.toFixed(2)}\\;\\text{s} > 0{,}80\\;\\text{s}`, `T = ${fmtId(TActual, 2)} s > 0,80 s`)}). Naikkan Frekuensi (${tex('f', 'f')}) karena ${tex('T = \\frac{1}{f}', 'T = 1/f')} berbanding terbalik dengan ${tex('f', 'f')} (ideal: ${tex('f = \\frac{1}{0{,}80} = 1{,}25\\;\\text{Hz}', 'f = 1,25 Hz')})!`;
      } else {
        failHint = `Periode getaran terlalu cepat (${tex(`T = ${TActual.toFixed(2)}\\;\\text{s} < 0{,}80\\;\\text{s}`, `T = ${fmtId(TActual, 2)} s < 0,80 s`)}). Turunkan Frekuensi (${tex('f', 'f')}) mendekati ${tex('1{,}25\\;\\text{Hz}', '1,25 Hz')}!`;
      }
    }
    return {
      success,
      stars,
      explanation: `Periode aktual: ${tex(`T = \\frac{1}{f} = \\frac{1}{${phys.f.toFixed(2)}} = ${TActual.toFixed(2)}\\;\\text{s}`, `T = 1 / f = 1 / ${fmtId(phys.f, 2)} = ${fmtId(TActual, 2)} s`)} (Target: 0,80 s • Error: ${fmtId(err * 100, 1)}%).`,
      failHint,
    };
  }

  // l2-m3
  const lamActual = phys.lambda;
  const err = Math.abs(lamActual - m.targetLambda) / m.targetLambda;
  const stars = scoreFromRelativeError(err);
  const success = stars > 0;
  let failHint = '';
  if (!success) {
    if (lamActual > m.targetLambda) {
      failHint = `Jarak antar rapatan terlalu lebar (${tex(`\\lambda = ${lamActual.toFixed(2)}\\;\\text{m} > 2{,}50\\;\\text{m}`, `λ = ${fmtId(lamActual, 2)} m > 2,50 m`)}). Turunkan Cepat Rambat (${tex('v', 'v')}) atau naikkan Frekuensi (${tex('f', 'f')}) agar ${tex('\\lambda = \\frac{v}{f}', 'λ = v/f')} mengecil!`;
    } else {
      failHint = `Jarak antar rapatan terlalu sempit (${tex(`\\lambda = ${lamActual.toFixed(2)}\\;\\text{m} < 2{,}50\\;\\text{m}`, `λ = ${fmtId(lamActual, 2)} m < 2,50 m`)}). Naikkan Cepat Rambat (${tex('v', 'v')}) atau turunkan Frekuensi (${tex('f', 'f')}) agar ${tex('\\lambda = \\frac{v}{f}', 'λ = v/f')} membesar!`;
    }
  }
  return {
    success,
    stars,
    explanation: `Jarak antar pusat rapatan aktual: ${tex(`\\lambda = \\frac{v}{f} = \\frac{${phys.v.toFixed(1)}}{${phys.f.toFixed(1)}} = ${lamActual.toFixed(2)}\\;\\text{m}`, `λ = v / f = ${fmtId(phys.v, 1)} / ${fmtId(phys.f, 1)} = ${fmtId(lamActual, 2)} m`)} (Target: 2,50 m • Error: ${fmtId(err * 100, 1)}%).`,
    failHint,
  };
}

function finishMissionAndEvaluate() {
  const phys = getActivePhysics();
  phys.playing = false;
  missionRuntime.phase = 'result';

  const m = getCurrentMission();
  const res = evaluateCurrentMission();
  missionRuntime.lastResult = res;

  // Simpan bintang terbaik
  const levelId = appState.activeLevel;
  const prevBest = persisted.missions[levelId][m.index] || 0;
  if (res.stars > prevBest) {
    persisted.missions[levelId][m.index] = res.stars;
    savePersistedState(persisted);
  }

  audio.playMissionResult(res.success);
  renderMissionPanelUI();
  updateLevelCardsUI();
  showMissionResultModal(m, res);
}

function showMissionResultModal(mission, res) {
  document.getElementById('result-modal-title').textContent = res.success ? 'Misi Berhasil!' : 'Belum Berhasil';
  document.getElementById('result-stars').textContent = renderStarsText(res.stars);
  document.getElementById('result-verdict').textContent =
    res.stars === 3 ? 'Sempurna!' : res.stars === 2 ? 'Hebat Sekali!' : res.stars === 1 ? 'Misi Tercapai!' : 'Ayo Coba Lagi!';
  document.getElementById('result-mission-name').textContent = mission.title;
  document.getElementById('result-explanation').innerHTML = `<strong>Hasil Pengukuran:</strong> ${res.explanation}`;
  document.getElementById('result-insight').innerHTML = `<strong>💡 Insight Fisika:</strong> ${mission.insight}`;

  const hintEl = document.getElementById('result-fail-hint');
  if (res.failHint) {
    hintEl.hidden = false;
    hintEl.innerHTML = `<strong>🔍 Analisis Kesalahan:</strong> ${res.failHint}`;
  } else {
    hintEl.hidden = true;
  }

  // Karakter ekspresif sesuai hasil: 3★ Excited (^ ^), 1-2★ Happy, Gagal Thinking ('o' + 💭)
  const wrap = document.getElementById('result-char-wrap');
  const img = document.getElementById('result-char-img');
  const bubble = document.getElementById('result-thought-bubble');
  wrap.classList.toggle('result-char-wrap--happy', res.success);
  wrap.classList.toggle('result-char-wrap--thinking', !res.success);
  img.src = res.stars === 3
    ? 'assets/character-excited.png'
    : res.success
      ? 'assets/character-wave.png'
      : 'assets/character-think.png';
  bubble.hidden = res.success;

  const nextBtn = document.getElementById('btn-result-next');
  const hasNext = mission.index < MISSIONS_DATA[appState.activeLevel].length - 1;
  nextBtn.textContent = hasNext ? 'MISI BERIKUTNYA →' : 'PILIH TOPIK →';
  nextBtn.disabled = !res.success && hasNext;

  renderAutoKaTeX(document.getElementById('modal-mission-result'));
  openModal('modal-mission-result');
}

function renderMissionPanelUI() {
  const mode = appState.simMode;
  const isManual = mode === 'manual';
  const isExplore = mode === 'explore';
  const isPulse = mode === 'pulse';
  const isMission = mode === 'mission';
  const media = getCurrentMediaMeta();

  const manualBlock = document.getElementById('manual-panel-block');
  if (manualBlock) manualBlock.hidden = !isManual;
  document.getElementById('mission-panel-block').hidden = !isMission;
  document.getElementById('mission-action-row').hidden = !isMission;
  document.getElementById('pulse-panel-block').hidden = !isPulse;

  const sourceRow = document.getElementById('source-mode-row');
  // Bunyi langsung aktif di mode Osilasi (tanpa tombol Manual/Osilasi yang membingungkan)
  if (sourceRow) sourceRow.hidden = isMission || media.id === 'sound';

  // Label adaptif 2 mode sumber sesuai contoh nyata
  const lblManual = document.getElementById('tab-mode-manual-lbl');
  const lblExplore = document.getElementById('tab-mode-explore-lbl');
  const tabManualBtn = document.getElementById('tab-mode-manual');
  if (lblManual && lblExplore && tabManualBtn) {
    if (media.id === 'water') {
      lblManual.textContent = '1 Tetes';
      lblExplore.textContent = 'Aliran Deras';
      tabManualBtn.dataset.mode = 'manual';
    } else if (media.id === 'guitar') {
      lblManual.textContent = 'Petik Bebas';
      lblExplore.textContent = 'Stasioner';
      tabManualBtn.dataset.mode = 'manual';
    } else if (media.id === 'ultrasonic') {
      lblManual.textContent = 'Pulsa Sonar';
      lblExplore.textContent = 'Kontinu';
      tabManualBtn.dataset.mode = 'pulse';
    } else {
      lblManual.textContent = 'Manual';
      lblExplore.textContent = 'Osilasi';
      tabManualBtn.dataset.mode = 'manual';
    }
  }

  // Topbar tengah: saat Simulasi hanya tampil 3 tab contoh nyata (Tali/Air/Gitar atau Pegas/Bunyi/Sonar);
  // saat Mode Misi tampil penanda Misi + tombol cepat ke Simulasi (nol tumpukan tab!)
  const topTabs = document.getElementById('sim-mode-tabs');
  if (topTabs) {
    if (isMission) {
      topTabs.innerHTML = `
        <span class="mode-tab mode-tab--active" aria-current="page">
          <svg class="ui-ico ui-ico--sm"><use href="#ico-star"></use></svg>
          <span>Mode Misi</span>
        </span>
        <button type="button" class="mode-tab" data-action="set-sim-main" data-main="sim"
          title="Pindah ke Simulasi 3 Contoh Penerapan">
          <svg class="ui-ico ui-ico--sm"><use href="#ico-wave"></use></svg>
          <span>Ke Simulasi</span>
        </button>`;
    } else {
      const list = MEDIA_CONFIG[appState.activeLevel] || MEDIA_CONFIG[1];
      topTabs.innerHTML = list
        .map(
          (item) => `
          <button type="button" class="mode-tab ${item.id === media.id ? 'mode-tab--active' : ''}"
            role="tab" aria-selected="${item.id === media.id}" data-action="set-media" data-media="${item.id}">
            <span>${item.icon}</span><span>${item.label}</span>
          </button>`
        )
        .join('');
    }
  }

  const stageChip = document.getElementById('sim-stage-chip');
  if (stageChip) {
    // Saat media khusus (Air/Gitar/Bunyi/Sonar) aktif, strip lab menggantikan chip status agar kiri atas kanvas 1 baris bersih!
    const hasLabStrip = !isMission && media.id !== 'rope' && media.id !== 'slinky';
    stageChip.hidden = hasLabStrip;
  }

  // Bar bawah kanvas selalu tampil agar Energi terlihat di semua mode; Slow-Mo & Ujung untuk Manual, Osilasi & Pulsa
  document.getElementById('explore-extras').hidden = false;
  const speedGrp = document.getElementById('hud-speed-group');
  const bndGrp = document.getElementById('boundary-option-block');
  const misNote = document.getElementById('hud-mission-note');
  if (speedGrp) speedGrp.hidden = isMission;
  // Di Senar Gitar, kedua ujung (bridge & nut) secara fisika selalu terikat mati sehingga tombol Ujung Bebas disembunyikan
  if (bndGrp) bndGrp.hidden = isMission || media.id === 'guitar';
  if (misNote) {
    misNote.hidden = !isMission && media.id !== 'guitar';
    if (!isMission && media.id === 'guitar') {
      misNote.textContent = '🎸 Kedua ujung senar (bridge & nut) selalu terikat membentuk simpul';
    } else if (isMission) {
      misNote.textContent = '⭐ Mode Misi: fokus atur parameter target';
    }
  }
  document.getElementById('sim-playback-row').hidden = isMission || isPulse || isManual;

  // 2 Pill Sumber Getar Adaptif di Panel Kanan
  const leftActive = media.id === 'ultrasonic' ? isPulse : isManual;
  document.getElementById('tab-mode-manual')?.classList.toggle('source-pill--active', leftActive);
  document.getElementById('tab-mode-explore')?.classList.toggle('source-pill--active', isExplore);
  document.getElementById('tab-mode-manual')?.setAttribute('aria-selected', String(leftActive));
  document.getElementById('tab-mode-explore')?.setAttribute('aria-selected', String(isExplore));

  if (isManual) {
    const isL1 = appState.activeLevel === 1;
    const titleEl = document.getElementById('manual-title');
    const descEl = document.getElementById('manual-desc');
    const pillEl = document.getElementById('manual-pos-pill');
    const quickBtn = document.getElementById('btn-manual-quick-action');
    if (titleEl) titleEl.textContent = media.manualTitle;
    if (descEl) descEl.textContent = media.manualDesc;
    if (quickBtn) {
      quickBtn.textContent =
        media.id === 'water'
          ? '💧 Teteskan Air'
          : media.id === 'guitar'
            ? '🎸 Petik Senar'
            : '⚡ Kirim 1 Pulsa';
    }
    if (pillEl) {
      const hPos = manualRuntime.states[appState.activeLevel]?.handPos || 0;
      pillEl.textContent =
        media.id === 'water'
          ? `h = ${fmtId(WATER_DEPTH_PRESETS[mediaLab.water.depth].h, 2)} m`
          : media.id === 'guitar'
            ? `Senar ${GUITAR_STRINGS[mediaLab.guitar.activeString].name}`
            : `${isL1 ? 'y₀' : 'ξ₀'} = ${fmtId(hPos, 2)} m`;
    }
  }

  if (isPulse) {
    document.getElementById('pulse-title').textContent = media.pulseTitle;
    document.getElementById('pulse-desc').textContent = media.pulseDesc;
    const pulseLbl = document.getElementById('btn-send-pulse-label');
    if (pulseLbl) pulseLbl.textContent = media.pulseBtn;
    document.getElementById('pulse-count-pill').textContent = `Pulsa: ${pulseRuntime.getActiveCount(appState.activeLevel)}`;
  }

  if (!isMission) return;

  const levelId = appState.activeLevel;
  const missions = MISSIONS_DATA[levelId];
  const activeIdx = missionRuntime.activeIndex[levelId] || 0;
  const m = missions[activeIdx];
  const savedStars = persisted.missions[levelId];

  // Selector 3 misi
  const selectorRow = document.getElementById('mission-selector-row');
  selectorRow.innerHTML = missions
    .map(
      (item, idx) => `
      <button type="button" class="mission-tab-btn ${idx === activeIdx ? 'mission-tab-btn--active' : ''}" data-action="select-mission" data-mission-idx="${idx}">
        <span>${item.shortName}</span>
        <span class="mission-tab-stars">${renderStarsText(savedStars[idx] || 0)}</span>
      </button>`
    )
    .join('');

  document.getElementById('mission-title').textContent = m.title;
  document.getElementById('mission-story').textContent = m.story;
  document.getElementById('mission-target-box').innerHTML = m.targetText;
  document.getElementById('mission-best-stars').textContent = renderStarsText(savedStars[activeIdx] || 0);

  const hintEl = document.getElementById('mission-hint-text');
  hintEl.innerHTML = m.hint;
  hintEl.hidden = !missionRuntime.hintVisible;
  renderAutoKaTeX(document.getElementById('mission-panel-block'));

  const phasePill = document.getElementById('mission-phase-pill');
  phasePill.classList.remove('mission-phase-pill--running', 'mission-phase-pill--result');
  if (missionRuntime.phase === 'setup') {
    phasePill.textContent = 'FASE ATUR';
  } else if (missionRuntime.phase === 'running') {
    phasePill.textContent = 'FASE EKSEKUSI';
    phasePill.classList.add('mission-phase-pill--running');
  } else {
    phasePill.textContent = 'FASE HASIL';
    phasePill.classList.add('mission-phase-pill--result');
  }

  const launchBtn = document.getElementById('btn-mission-launch');
  launchBtn.textContent = missionRuntime.phase === 'running' ? '⏳ GELOMBANG MERAMBAT...' : m.actionLabel;
  launchBtn.disabled = missionRuntime.phase === 'running';
}
