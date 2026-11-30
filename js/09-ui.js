/* State aplikasi, scene, modal, kontrol, tur
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   9. APPLICATION STATE & SCENE CONTROLLER
   ------------------------------------------------------------------------ */
const appState = {
  currentScene: 'title',
  activeLevel: 1,
  simMode: 'explore', // 'explore' | 'pulse' | 'mission'
  animSpeed: 1, // 0.25 | 0.5 | 1 | 1.5
  endBoundary: 'fixed', // 'fixed' | 'free'
  introStep: 0,
  eduExpanded: false,
  eduTab: 'how', // 'how' | 'examples' | 'points' | 'formula'
  visualOpts: {
    masterLabels: true,
    showAmp: true,
    showLambda: true,
    showVib: true,
    showProp: true,
    showCrest: true,
    showEq: true,
  },
};

const sceneEls = {
  title: document.getElementById('scene-title'),
  levels: document.getElementById('scene-levels'),
  intro: document.getElementById('scene-intro'),
  simulation: document.getElementById('scene-simulation'),
};

const canvases = {
  title: document.getElementById('title-canvas'),
  levels: document.getElementById('levels-canvas'),
  intro: document.getElementById('intro-canvas'),
  simulation: document.getElementById('sim-canvas'),
};

function resizeCanvasToDisplaySize(canvas) {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

function switchScene(sceneName) {
  if (!sceneEls[sceneName]) return;
  Object.entries(sceneEls).forEach(([key, el]) => {
    el.classList.toggle('scene--active', key === sceneName);
  });
  appState.currentScene = sceneName;

  if (sceneName === 'title') {
    updateHomeContinueUI();
  } else if (sceneName === 'levels') {
    updateLevelCardsUI();
    renderLevelPreviews();
  } else if (sceneName === 'intro') {
    renderIntroDialog();
  } else if (sceneName === 'simulation') {
    markSimVisited(appState.activeLevel);
    renderSimulationChrome();
    // Untuk pemain baru, jalankan tur highlight interaktif otomatis 1 kali
    if (!persisted.tourSeen) {
      setTimeout(() => startSpotlightTour(), 320);
    }
  }
}

function setSimMode(mode) {
  if (mode !== 'explore' && mode !== 'pulse' && mode !== 'mission') return;
  appState.simMode = mode;
  missionRuntime.hintVisible = false;

  if (mode === 'mission') {
    resetMissionToSetup(true);
  } else if (mode === 'pulse') {
    // Mode Pulsa mulai dalam keadaan diam/siap — pemain menekan tombol KIRIM PULSA untuk meluncurkan
    const phys = getActivePhysics();
    phys.simTime = 0;
    phys.playing = false;
    pulseRuntime.clear(appState.activeLevel);
  } else {
    const phys = getActivePhysics();
    phys.simTime = 0;
    phys.playing = false;
  }
  renderSimulationChrome();
}

function computeLevelProgress(levelId) {
  const p = persisted.progress[levelId];
  const starsArr = persisted.missions[levelId] || [0, 0, 0];
  const totalStars = starsArr.reduce((a, b) => a + b, 0);
  const completedMissions = starsArr.filter((s) => s > 0).length;

  let pct = 0;
  if (p?.introDone) pct += 15;
  if (p?.simVisited) pct += 15;
  pct += Math.round((completedMissions / 3) * 70);

  const label =
    completedMissions === 3
      ? 'Semua Misi Selesai ✓'
      : completedMissions > 0
        ? `Misi ${completedMissions}/3 Selesai`
        : p?.introDone || p?.simVisited
          ? 'Sedang Eksplorasi'
          : 'Belum Dimulai';

  return { pct, totalStars, label, done: completedMissions === 3 };
}

function hasAnyGameProgress() {
  const p1 = persisted.progress[1] || {};
  const p2 = persisted.progress[2] || {};
  const stars1 = (persisted.missions[1] || []).reduce((a, b) => a + b, 0);
  const stars2 = (persisted.missions[2] || []).reduce((a, b) => a + b, 0);
  return Boolean(persisted.tourSeen || p1.introDone || p1.simVisited || p2.introDone || p2.simVisited || stars1 > 0 || stars2 > 0);
}

function updateHomeContinueUI() {
  const hasProg = hasAnyGameProgress();
  const playLbl = document.getElementById('btn-home-play-label');
  const restartBtn = document.getElementById('btn-home-restart');
  if (playLbl) {
    playLbl.textContent = hasProg ? 'LANJUTKAN PETUALANGAN' : 'MULAI PETUALANGAN';
  }
  if (restartBtn) {
    restartBtn.hidden = !hasProg;
  }
}

function resetWholeGameFromStart() {
  persisted.progress = structuredClone(defaultState.progress);
  persisted.missions = structuredClone(defaultState.missions);
  persisted.tourSeen = false;
  savePersistedState(persisted);

  transversePhysics.reset();
  longitudinalPhysics.reset();
  pulseRuntime.clear();
  missionRuntime.activeIndex = { 1: 0, 2: 0 };
  missionRuntime.hintVisible = false;
  appState.simMode = 'explore';
  appState.animSpeed = 1;
  appState.endBoundary = 'fixed';
  appState.introStep = 0;

  updateHomeContinueUI();
  updateLevelCardsUI();
  closeModal();
  switchScene('levels');
}

function updateLevelCardsUI() {
  updateHomeContinueUI();
  [1, 2].forEach((id) => {
    const info = computeLevelProgress(id);
    const statusEl = document.getElementById(`level${id}-status`);
    const textEl = document.getElementById(`level${id}-progress-text`);
    const barEl = document.getElementById(`level${id}-progress-bar`);
    if (statusEl) {
      statusEl.textContent = info.label;
      statusEl.classList.toggle('level-status-pill--done', info.done);
    }
    if (textEl) textEl.textContent = `${info.pct}% • ★ ${info.totalStars}/9`;
    if (barEl) barEl.style.width = `${info.pct}%`;
  });
}

function markIntroDone(levelId) {
  persisted.progress[levelId].introDone = true;
  savePersistedState(persisted);
}

function markSimVisited(levelId) {
  persisted.progress[levelId].simVisited = true;
  savePersistedState(persisted);
}

function startLevelIntro(levelId) {
  appState.activeLevel = levelId;
  appState.introStep = 0;
  switchScene('intro');
}

function renderIntroDialog() {
  const level = LEVEL_DATA[appState.activeLevel];
  const dialogs = level.introDialogs;
  const step = appState.introStep;
  const current = dialogs[step];

  document.getElementById('intro-level-badge').textContent = level.title;
  document.getElementById('intro-step-badge').textContent = `${step + 1} / ${dialogs.length}`;
  document.getElementById('intro-dialog-title').textContent = current.title;
  document.getElementById('intro-dialog-text').textContent = current.text;
  document.getElementById('intro-dialog-tags').innerHTML = current.tags
    .map((t) => `<span class="dialog-tag">${t}</span>`)
    .join('');
  document.getElementById('intro-dots').innerHTML = dialogs
    .map((_, i) => `<span class="dialog-dot ${i === step ? 'dialog-dot--active' : ''}"></span>`)
    .join('');

  document.getElementById('btn-intro-prev').disabled = step === 0;
  const skipBtn = document.getElementById('btn-intro-skip');
  if (skipBtn) skipBtn.hidden = step === dialogs.length - 1;
  document.getElementById('btn-intro-next').textContent =
    step === dialogs.length - 1 ? 'Masuk ke Simulasi! →' : 'Lanjut →';
}

function configureSlidersForLevel() {
  const sAmp = document.getElementById('slider-amp');
  const sFreq = document.getElementById('slider-freq');
  const sSpeed = document.getElementById('slider-speed');
  const isMission = appState.simMode === 'mission';
  const m = isMission ? getCurrentMission() : null;
  const isRunningMission = isMission && missionRuntime.phase === 'running';

  if (appState.activeLevel === 1) {
    sAmp.min = '0.2';
    sAmp.max = '2.0';
    sAmp.step = '0.1';
    sFreq.min = '0.3';
    sFreq.max = '3.0';
    sFreq.step = '0.1';
    sSpeed.min = '1.0';
    sSpeed.max = '6.0';
    sSpeed.step = '0.1';
  } else {
    longitudinalPhysics.enforceSafeAmplitude();
    sAmp.min = '0.04';
    sAmp.max = String(longitudinalPhysics.maxSafeAmplitude);
    sAmp.step = '0.01';
    sFreq.min = '0.4';
    sFreq.max = '2.0';
    sFreq.step = m?.freqStep ? String(m.freqStep) : '0.1';
    sSpeed.min = '1.5';
    sSpeed.max = '6.0';
    sSpeed.step = '0.1';
  }

  const canEdit = (param) => {
    if (!isMission) return true;
    if (isRunningMission) return false;
    return m.editable.includes(param);
  };

  const configs = [
    { el: sAmp, grp: 'ctrl-group-1', lockId: 'lock-param-1', ok: canEdit('A') },
    { el: sFreq, grp: 'ctrl-group-2', lockId: 'lock-param-2', ok: canEdit('f') },
    { el: sSpeed, grp: 'ctrl-group-3', lockId: 'lock-param-3', ok: canEdit('v') },
  ];
  configs.forEach(({ el, grp, lockId, ok }) => {
    el.disabled = !ok;
    el.setAttribute('aria-disabled', String(!ok));
    const grpEl = document.getElementById(grp);
    if (grpEl) {
      grpEl.classList.toggle('control-group--locked', !ok);
      grpEl.title = !ok && isMission && !isRunningMission
        ? 'Parameter ini dikunci tetap agar kamu fokus mengatur variabel target misi ini'
        : '';
    }
    const lockEl = document.getElementById(lockId);
    if (lockEl) lockEl.hidden = ok || !isMission || isRunningMission;
  });
}

function updateLivePhysicsUI() {
  const isL1 = appState.activeLevel === 1;
  const phys = getActivePhysics();

  if (!isL1) {
    longitudinalPhysics.enforceSafeAmplitude();
    const sAmp = document.getElementById('slider-amp');
    if (sAmp) sAmp.max = String(longitudinalPhysics.maxSafeAmplitude);
  }

  const freqDec = appState.simMode === 'mission' && getCurrentMission().freqStep === 0.05 ? 2 : 1;
  document.getElementById('val-param-1').textContent = isL1
    ? `${fmtId(phys.A, 1)} m`
    : `${fmtId(phys.A, 2)} m`;
  document.getElementById('val-param-2').textContent = `${fmtId(phys.f, freqDec)} Hz`;
  document.getElementById('val-param-3').textContent = `${fmtId(phys.v, 1)} m/s`;
  document.getElementById('readout-lambda').textContent = `${fmtId(phys.lambda, 2)} m`;
  document.getElementById('readout-period').textContent = `${fmtId(phys.period, 2)} s`;

  const sAmpEl = document.getElementById('slider-amp');
  const sFreqEl = document.getElementById('slider-freq');
  const sSpeedEl = document.getElementById('slider-speed');
  sAmpEl.value = phys.A;
  sFreqEl.value = phys.f;
  sSpeedEl.value = phys.v;
  sAmpEl.setAttribute('aria-valuetext', isL1 ? `${fmtId(phys.A, 1)} meter` : `${fmtId(phys.A, 2)} meter`);
  sFreqEl.setAttribute('aria-valuetext', `${fmtId(phys.f, freqDec)} hertz`);
  sSpeedEl.setAttribute('aria-valuetext', `${fmtId(phys.v, 1)} meter per detik`);

  const playBtn = document.getElementById('btn-sim-playpause');
  if (playBtn) {
    playBtn.disabled = false;
    playBtn.title = 'Jalankan atau jeda simulasi';
    playBtn.innerHTML = phys.playing
      ? '<svg class="ui-ico ui-ico--xs"><use href="#ico-pause"></use></svg> PAUSE'
      : '<svg class="ui-ico ui-ico--xs"><use href="#ico-play"></use></svg> PLAY';
  }

  // Hitung Energi Gelombang aktual: E = ½ m ω² A² (m referensi = 0,2 kg tali / 4,0 kg slinky)
  const refMass = isL1 ? 0.2 : 4.0;
  const energyJ = 0.5 * refMass * phys.omega * phys.omega * phys.A * phys.A;
  const maxRefEnergy = isL1 ? 35 : 20;
  const energyPct = Math.max(6, Math.min(100, Math.round((energyJ / maxRefEnergy) * 100)));
  const energyEl = document.getElementById('energy-val');
  const energyBar = document.getElementById('energy-bar-fill');
  if (energyEl) energyEl.textContent = `${fmtId(energyJ, 2)} J`;
  if (energyBar) energyBar.style.width = `${energyPct}%`;

  const hintEl = document.getElementById('sim-stage-hint');
  if (hintEl) {
    if (appState.simMode === 'mission') {
      const m = getCurrentMission();
      hintEl.innerHTML = `<strong>Tujuan:</strong> ${m.objective}`;
      renderAutoKaTeX(hintEl);
    } else if (appState.simMode === 'pulse') {
      if (appState.endBoundary === 'fixed') {
        hintEl.innerHTML = `<strong>🔒 Insight Pulsa Terikat:</strong> Saat pulsa menyentuh ujung diam, pulsa <strong>memantul terbalik</strong> (beda fase 180°)!`;
      } else if (appState.endBoundary === 'free') {
        hintEl.innerHTML = `<strong>🔓 Insight Pulsa Bebas:</strong> Saat pulsa menyentuh cincin bebas, pulsa <strong>memantul searah</strong> (tanpa terbalik)!`;
      } else {
        hintEl.innerHTML = isL1
          ? `<strong>⚡ Insight Pulsa:</strong> 1 hentakan membawa energi ke kanan; partikel hanya naik lalu kembali diam.`
          : `<strong>⚡ Insight Pulsa:</strong> 1 dorongan mengirim 1 rapatan tunggal; tiap lilitan bergeser sekali lalu kembali.`;
      }
    } else {
      // Insight fisika kontekstual sesuai pilihan Ujung Kanan (Merambat / Terikat / Bebas)
      if (appState.endBoundary === 'fixed') {
        hintEl.innerHTML = `<strong>🔒 Ujung Terikat (Simpul):</strong> Ujung diam menahan media → gelombang memantul <strong>terbalik (180°)</strong> dan membentuk pola <em>gelombang stasioner</em>!${reflectionNote(isL1, 'fixed')}`;
      } else if (appState.endBoundary === 'free') {
        hintEl.innerHTML = `<strong>🔓 Ujung Bebas (Perut):</strong> Cincin bergerak leluasa → gelombang memantul <strong>searah (0°)</strong> sehingga simpangan ujung maksimal!${reflectionNote(isL1, 'free')}`;
      } else {
        hintEl.innerHTML = isL1
          ? `<strong>♾️ Gelombang Berjalan:</strong> Energi merambat terus ke kanan tanpa pantulan. Naikkan <strong>A</strong> atau <strong>f</strong> untuk melihat lonjakan energi!`
          : `<strong>♾️ Gelombang Berjalan:</strong> Rapatan &amp; renggangan merambat sejajar dorongan. Naikkan <strong>f</strong> agar jarak antar rapatan (λ) makin rapat!`;
      }
    }
  }

  const formulaModal = document.getElementById('modal-formula');
  if (formulaModal && !formulaModal.hidden) updateFormulaModal();
}

function renderEduDrawerContent() {
  const level = LEVEL_DATA[appState.activeLevel];
  const tabKey = level.eduTabs[appState.eduTab] ? appState.eduTab : 'how';
  const cards = level.eduTabs[tabKey];

  ['how', 'examples', 'points', 'formula'].forEach((k) => {
    document.getElementById(`edu-tab-${k}`)?.classList.toggle('edu-tab--active', k === tabKey);
  });

  const container = document.getElementById('edu-drawer-content');
  container.innerHTML = cards
    .map((card) => {
      const bodyHtml = card.tex
        ? `<div class="edu-vformula js-katex-auto" data-tex="${card.tex.replace(/"/g, '&quot;')}">${card.fallback || card.tex}</div>`
        : `<p>${card.text}</p>`;
      const chipsHtml = card.chips
        .map((c) => {
          if (typeof c === 'object' && c.tex) {
            return `<span class="edu-vchip js-katex-auto" data-tex="${c.tex.replace(/"/g, '&quot;')}">${c.fallback || c.tex}</span>`;
          }
          return `<span class="edu-vchip">${c}</span>`;
        })
        .join('');
      return `
      <div class="edu-vcard edu-vcard--${card.tone}">
        <span class="edu-vicon" aria-hidden="true">${card.icon}</span>
        <div class="edu-vbody">
          <h4>${card.title}</h4>
          ${bodyHtml}
          <div class="edu-vchips">${chipsHtml}</div>
        </div>
      </div>`;
    })
    .join('');

  renderAutoKaTeX(container);
}

function syncExploreExtraPills() {
  document.querySelectorAll('[data-action="set-anim-speed"]').forEach((btn) => {
    btn.classList.toggle('seg-pill--active', parseFloat(btn.dataset.speed) === appState.animSpeed);
  });
  document.querySelectorAll('[data-action="set-boundary"]').forEach((btn) => {
    btn.classList.toggle('seg-pill--active', btn.dataset.boundary === appState.endBoundary);
  });
  const bndLabel = document.getElementById('boundary-label');
  if (bndLabel) {
    bndLabel.textContent = appState.activeLevel === 1 ? '🪢 Ujung:' : '🌀 Ujung:';
  }
}

function renderSimulationChrome() {
  const isL1 = appState.activeLevel === 1;
  const isMission = appState.simMode === 'mission';
  const isPulse = appState.simMode === 'pulse';
  const level = LEVEL_DATA[appState.activeLevel];

  document.getElementById('sim-level-title').textContent = level.shortTitle;

  const chip = document.getElementById('sim-stage-chip');
  if (chip) {
    chip.textContent = isMission
      ? `Mode Misi • ${getCurrentMission().shortName}`
      : isPulse
        ? `Mode Pulsa • Topik ${appState.activeLevel}`
        : isL1
          ? 'Simulasi Fisika Aktif • Topik 1'
          : 'Simulasi Fisika Aktif • Topik 2';
    chip.classList.add('stage-status-chip--live');
  }

  document.getElementById('panel-stage-notice').hidden = true;
  document.getElementById('lbl-chk-crest').textContent = isL1 ? 'Puncak/Lembah' : 'Rapatan/Renggangan';

  renderMissionPanelUI();
  syncExploreExtraPills();
  configureSlidersForLevel();
  updateLivePhysicsUI();

  document.getElementById('edu-summary-text').textContent = level.summary;
  renderEduDrawerContent();
  syncVisualToggleUI();
}

function syncVisualToggleUI() {
  const o = appState.visualOpts;
  const masterChk = document.getElementById('chk-master-labels');
  if (masterChk) masterChk.checked = o.masterLabels;
  [
    ['chk-amp', o.showAmp],
    ['chk-lambda', o.showLambda],
    ['chk-vib', o.showVib],
    ['chk-prop', o.showProp],
    ['chk-crest', o.showCrest],
    ['chk-eq', o.showEq],
  ].forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.checked = val;
  });
}

function toggleEduPanel() {
  openModal('modal-edu');
}

/* ------------------------------------------------------------------------
   MODALS
   ------------------------------------------------------------------------ */
const modalBackdrop = document.getElementById('modal-backdrop');
const modalIds = ['modal-howto', 'modal-about', 'modal-sound', 'modal-formula', 'modal-mission-result', 'modal-compare', 'modal-edu', 'modal-reset-game'];

/* ------------------------------------------------------------------------
   INTERACTIVE SPOTLIGHT TOUR (HIGHLIGHT LANGSUNG BAGIAN UI SIMULASI)
   ------------------------------------------------------------------------ */
const TOUR_STEPS = [
  {
    targetId: 'sim-mode-tabs',
    title: '1. Bedanya Eksplorasi, Pulsa & Misi',
    html: `<ul class="tour-list">
      <li><strong>Eksplorasi (Gelombang Terus-Menerus):</strong> Cocok untuk mengamati panjang gelombang (λ), frekuensi (f), dan periode (T).</li>
      <li><strong>Pulsa (1 Getaran Tunggal):</strong> Berguna untuk melihat perjalanan <em>satu paket energi</em>, gerak partikel sekali lewat, dan pantulan di ujung tanpa tertumpuk gelombang lain!</li>
      <li><strong>Mode Misi:</strong> Selesaikan 3 tantangan fisika berhadiah bintang.</li>
    </ul>`,
  },
  {
    targetId: 'sim-stage-frame',
    title: '2. Area Eksperimen & Tombol Label',
    html: `<ul class="tour-list">
      <li>Karakter menggerakkan tali atau slinky sesuai perhitungan fisika nyata.</li>
      <li>Klik tombol <strong>Label ▾</strong> di pojok kanan atas kanvas untuk menyalakan/mematikan penanda Puncak, Lembah, Rapatan, atau λ.</li>
    </ul>`,
  },
  {
    targetId: 'ctrl-params-wrap',
    title: '3. Atur Semua Parameter (A, f, v)',
    html: `<ul class="tour-list">
      <li><strong>A (Amplitudo):</strong> Mengatur tinggi puncak / kuat dorongan.</li>
      <li><strong>f (Frekuensi):</strong> Jumlah getaran tiap detik (makin tinggi → gelombang makin rapat).</li>
      <li><strong>v (Cepat Rambat):</strong> Sifat medium (tegangan tali / kekakuan pegas); slider ini berarti mengganti medium.</li>
    </ul>`,
  },
  {
    targetId: 'explore-extras',
    title: '4. Bar Bawah: Energi, Slow-Mo & 2 Ujung Kanan',
    html: `<ul class="tour-list">
      <li><strong>Energi &amp; Slow-Mo:</strong> Pantau energi (${tex('E = \\frac{1}{2} m \\omega^2 A^2', 'E = ½ m ω² A²')}) dan perlambat animasi hingga 0.25×.</li>
      <li><strong>Terikat:</strong> Ujung diikat mati → memantul <strong>terbalik (180°)</strong> membentuk simpul.</li>
      <li><strong>Bebas:</strong> Ujung pakai cincin longgar yang bebas bergerak → memantul <strong>searah (0°)</strong> membentuk perut.</li>
    </ul>`,
  },
  {
    targetId: 'btn-open-edu',
    title: '5. Buku Materi & Tombol Bantuan (?)',
    html: `<ul class="tour-list">
      <li>Klik ikon <strong>Buku (Materi)</strong> di kanan atas kapan saja untuk membaca <em>Cara Kerja, Contoh Nyata, Poin &amp; Insight,</em> dan <em>Rumus</em>.</li>
      <li>Klik tombol <strong>?</strong> tepat di sebelahnya jika ingin mengulang panduan sorot ini.</li>
    </ul>`,
  },
];

const tourState = { active: false, step: 0 };

function positionSpotlightStep() {
  if (!tourState.active) return;
  const stepData = TOUR_STEPS[tourState.step];
  const targetEl = document.getElementById(stepData.targetId);
  const hl = document.getElementById('tour-highlight');
  const tip = document.getElementById('tour-tooltip');
  if (!targetEl || !hl || !tip) return;

  const r = targetEl.getBoundingClientRect();
  const pad = 6;
  hl.style.top = `${Math.max(4, r.top - pad)}px`;
  hl.style.left = `${Math.max(4, r.left - pad)}px`;
  hl.style.width = `${r.width + pad * 2}px`;
  hl.style.height = `${r.height + pad * 2}px`;

  document.getElementById('tour-step-pill').textContent = `Langkah ${tourState.step + 1} / ${TOUR_STEPS.length}`;
  document.getElementById('tour-title').textContent = stepData.title;
  const tourDescEl = document.getElementById('tour-desc');
  tourDescEl.innerHTML = stepData.html;
  renderAutoKaTeX(tourDescEl);
  document.getElementById('btn-tour-prev').disabled = tourState.step === 0;
  document.getElementById('btn-tour-next').textContent =
    tourState.step === TOUR_STEPS.length - 1 ? 'Selesai! ✓' : 'Lanjut →';

  // Posisikan tooltip di sebelah yang paling lapang tanpa keluar layar
  const tipW = Math.min(340, window.innerWidth - 28);
  const tipH = 190;
  let top = r.bottom + 14;
  let left = r.left + r.width / 2 - tipW / 2;

  if (top + tipH > window.innerHeight - 12) {
    top = r.top - tipH - 14;
  }
  if (top < 12) {
    // Letakkan di sebelah kiri atau kanan target
    top = Math.max(14, Math.min(window.innerHeight - tipH - 14, r.top));
    left = r.left > tipW + 24 ? r.left - tipW - 16 : Math.min(window.innerWidth - tipW - 14, r.right + 16);
  }
  left = Math.max(14, Math.min(window.innerWidth - tipW - 14, left));

  tip.style.top = `${top}px`;
  tip.style.left = `${left}px`;
}

function startSpotlightTour() {
  if (appState.currentScene !== 'simulation') return;
  // Pastikan di mode Eksplorasi agar semua elemen target terlihat rapi saat tur
  if (appState.simMode !== 'explore') {
    setSimMode('explore');
  }
  tourState.active = true;
  tourState.step = 0;
  document.getElementById('tour-overlay').hidden = false;
  positionSpotlightStep();
}

function endSpotlightTour() {
  tourState.active = false;
  document.getElementById('tour-overlay').hidden = true;
  persisted.tourSeen = true;
  savePersistedState(persisted);
}

function openModal(id) {
  modalIds.forEach((mid) => {
    const el = document.getElementById(mid);
    if (el) el.hidden = mid !== id;
  });
  if (id === 'modal-formula') updateFormulaModal();
  if (id === 'modal-edu') {
    document.getElementById('edu-modal-title').textContent = `Materi – ${LEVEL_DATA[appState.activeLevel].shortTitle}`;
    renderEduDrawerContent();
  }
  renderAutoKaTeX(document.getElementById(id));
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
  modalIds.forEach((mid) => {
    const el = document.getElementById(mid);
    if (el) el.hidden = true;
  });
}
