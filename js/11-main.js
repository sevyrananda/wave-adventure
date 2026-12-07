/* Loop animasi, event listener, inisialisasi
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   11. MAIN ANIMATION LOOP
   ------------------------------------------------------------------------ */
let startTimestamp = null;
let lastTimestamp = null;

function animationLoop(timestamp) {
  if (!startTimestamp) {
    startTimestamp = timestamp;
    lastTimestamp = timestamp;
  }
  const elapsedSec = (timestamp - startTimestamp) / 1000;
  const dt = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  switch (appState.currentScene) {
    case 'title':
      renderTitleCanvas(elapsedSec);
      break;
    case 'levels':
      renderLevelsCanvas(elapsedSec);
      break;
    case 'intro':
      renderIntroCanvas(elapsedSec);
      break;
    case 'simulation':
      renderSimulationCanvas(elapsedSec, dt);
      break;
  }

  renderCompareCanvases(elapsedSec);
  window.requestAnimationFrame(animationLoop);
}

/* ------------------------------------------------------------------------
   12. EVENT LISTENERS & INITIALIZATION
   ------------------------------------------------------------------------ */
function bindEvents() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;

    const action = btn.dataset.action;
    audio.playUiClick();

    switch (action) {
      case 'go-title':
        switchScene('title');
        break;
      case 'go-levels':
        switchScene('levels');
        break;
      case 'select-level': {
        const levelId = Number(btn.dataset.level) || 1;
        startLevelIntro(levelId);
        break;
      }
      case 'intro-prev':
        if (appState.introStep > 0) {
          appState.introStep -= 1;
          renderIntroDialog();
        }
        break;
      case 'intro-next': {
        const total = LEVEL_DATA[appState.activeLevel].introDialogs.length;
        if (appState.introStep < total - 1) {
          appState.introStep += 1;
          renderIntroDialog();
        } else {
          markIntroDone(appState.activeLevel);
          switchScene('simulation');
        }
        break;
      }
      case 'skip-intro':
        markIntroDone(appState.activeLevel);
        switchScene('simulation');
        break;
      case 'replay-intro':
        startLevelIntro(appState.activeLevel);
        break;
      case 'switch-sim-level':
        appState.activeLevel = appState.activeLevel === 1 ? 2 : 1;
        markSimVisited(appState.activeLevel);
        if (appState.simMode === 'mission') {
          resetMissionToSetup(true);
        } else if (appState.simMode === 'manual') {
          manualRuntime.clear(appState.activeLevel);
          getActivePhysics().simTime = 0;
          getActivePhysics().playing = true;
        } else if (appState.simMode === 'pulse') {
          pulseRuntime.clear(appState.activeLevel);
          getActivePhysics().simTime = 0;
          getActivePhysics().playing = false;
        } else {
          getActivePhysics().simTime = 0;
          getActivePhysics().playing = false;
        }
        renderSimulationChrome();
        break;
      case 'set-sim-mode':
        setSimMode(btn.dataset.mode);
        break;
      case 'send-pulse': {
        const phys = getActivePhysics();
        phys.playing = true;
        pulseRuntime.launch(appState.activeLevel);
        updateLivePhysicsUI();
        break;
      }
      case 'set-edu-tab': {
        const valid = ['how', 'examples', 'points', 'formula'];
        appState.eduTab = valid.includes(btn.dataset.eduTab) ? btn.dataset.eduTab : 'how';
        renderEduDrawerContent();
        break;
      }
      case 'set-anim-speed': {
        const spd = parseFloat(btn.dataset.speed);
        if (!Number.isNaN(spd) && spd > 0) {
          appState.animSpeed = spd;
          syncExploreExtraPills();
        }
        break;
      }
      case 'set-boundary': {
        const bnd = btn.dataset.boundary;
        if (bnd === 'fixed' || bnd === 'free') {
          appState.endBoundary = bnd;
          syncExploreExtraPills();
          updateLivePhysicsUI();
        }
        break;
      }
      case 'select-mission': {
        const idx = Number(btn.dataset.missionIdx) || 0;
        missionRuntime.activeIndex[appState.activeLevel] = idx;
        missionRuntime.hintVisible = false;
        resetMissionToSetup(true);
        renderSimulationChrome();
        break;
      }
      case 'toggle-mission-hint':
        missionRuntime.hintVisible = !missionRuntime.hintVisible;
        renderMissionPanelUI();
        break;
      case 'mission-launch':
        launchMissionExecution();
        break;
      case 'mission-reset':
        resetMissionToSetup(true);
        break;
      case 'mission-retry':
        closeModal();
        resetMissionToSetup(false);
        break;
      case 'mission-next': {
        closeModal();
        const idx = missionRuntime.activeIndex[appState.activeLevel];
        const total = MISSIONS_DATA[appState.activeLevel].length;
        if (idx < total - 1) {
          missionRuntime.activeIndex[appState.activeLevel] = idx + 1;
          missionRuntime.hintVisible = false;
          resetMissionToSetup(true);
          renderSimulationChrome();
        } else {
          switchScene('levels');
        }
        break;
      }
      case 'sim-playpause': {
        const phys = getActivePhysics();
        phys.playing = !phys.playing;
        if (phys.playing) {
          if (appState.activeLevel === 1) audio.playRopeWhoosh();
          else audio.playSpringPush();
        }
        updateLivePhysicsUI();
        break;
      }
      case 'sim-reset': {
        const phys = getActivePhysics();
        phys.reset();
        if (appState.simMode === 'manual') {
          manualRuntime.clear(appState.activeLevel);
          phys.playing = true;
          renderMissionPanelUI();
        } else if (appState.simMode === 'pulse') {
          pulseRuntime.clear(appState.activeLevel);
          renderMissionPanelUI();
        }
        configureSlidersForLevel();
        updateLivePhysicsUI();
        break;
      }
      case 'toggle-label-menu': {
        const pop = document.getElementById('label-popover');
        const trigger = document.getElementById('btn-toggle-labels');
        if (pop) {
          pop.hidden = !pop.hidden;
          trigger?.setAttribute('aria-expanded', String(!pop.hidden));
        }
        break;
      }
      case 'toggle-probe':
        toggleProbe();
        break;
      case 'toggle-edu':
        toggleEduPanel();
        break;
      case 'open-modal':
        openModal(btn.dataset.modal);
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'confirm-reset-game':
        resetWholeGameFromStart();
        break;
      case 'start-tour':
        startSpotlightTour();
        break;
      case 'tour-prev':
        if (tourState.step > 0) {
          tourState.step -= 1;
          positionSpotlightStep();
        }
        break;
      case 'tour-next':
        if (tourState.step < TOUR_STEPS.length - 1) {
          tourState.step += 1;
          positionSpotlightStep();
        } else {
          endSpotlightTour();
        }
        break;
      case 'tour-skip':
        endSpotlightTour();
        break;
    }
  });

  document.getElementById('slider-amp')?.addEventListener('input', (e) => {
    const phys = getActivePhysics();
    phys.A = parseFloat(e.target.value);
    if (appState.activeLevel === 2) longitudinalPhysics.enforceSafeAmplitude();
    updateLivePhysicsUI();
  });
  document.getElementById('slider-freq')?.addEventListener('input', (e) => {
    const phys = getActivePhysics();
    phys.f = parseFloat(e.target.value);
    if (appState.activeLevel === 2) longitudinalPhysics.enforceSafeAmplitude();
    updateLivePhysicsUI();
  });
  document.getElementById('slider-speed')?.addEventListener('input', (e) => {
    const phys = getActivePhysics();
    phys.v = parseFloat(e.target.value);
    if (appState.activeLevel === 2) longitudinalPhysics.enforceSafeAmplitude();
    updateLivePhysicsUI();
  });
  // Interaksi drag tangan karakter langsung di kanvas pada Mode Manual
  const simCanvasEl = document.getElementById('sim-canvas');
  if (simCanvasEl && typeof simCanvasEl.addEventListener === 'function') {
    const getCanvasPos = (ev) => {
      const rect = simCanvasEl.getBoundingClientRect();
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    };
    const isNearHand = (pos) => {
      if (appState.simMode !== 'manual') return false;
      const st = manualRuntime.states[appState.activeLevel];
      if (!st) return false;
      return Math.hypot(pos.x - st.grabX, pos.y - st.grabY) <= 58 || (pos.x <= st.grabX + 38 && Math.abs(pos.y - st.grabY) <= 68);
    };
    const applyHandDrag = (pos) => {
      const lvl = appState.activeLevel;
      const st = manualRuntime.states[lvl];
      if (!st || !st.pxPerM) return;
      if (lvl === 1) {
        const yM = (st.eqCoord - pos.y) / st.pxPerM;
        manualRuntime.setTargetHand(1, yM);
      } else {
        const xiM = (pos.x - st.eqCoord) / st.pxPerM;
        manualRuntime.setTargetHand(2, xiM);
      }
    };

    simCanvasEl.addEventListener('pointerdown', (ev) => {
      if (appState.simMode !== 'manual') return;
      const pos = getCanvasPos(ev);
      if (isNearHand(pos)) {
        const lvl = appState.activeLevel;
        const st = manualRuntime.states[lvl];
        st.dragging = true;
        getActivePhysics().playing = true;
        simCanvasEl.setPointerCapture?.(ev.pointerId);
        applyHandDrag(pos);
        simCanvasEl.style.cursor = 'grabbing';
        if (lvl === 1) audio.playRopeWhoosh();
        else audio.playSpringPush();
        ev.preventDefault();
      }
    });
    simCanvasEl.addEventListener('pointermove', (ev) => {
      if (appState.simMode !== 'manual') {
        if (simCanvasEl.style.cursor) simCanvasEl.style.cursor = '';
        return;
      }
      const pos = getCanvasPos(ev);
      const st = manualRuntime.states[appState.activeLevel];
      if (st?.dragging) {
        applyHandDrag(pos);
        simCanvasEl.style.cursor = 'grabbing';
      } else {
        simCanvasEl.style.cursor = isNearHand(pos) ? 'grab' : '';
      }
    });
    const endHandDrag = () => {
      const lvl = appState.activeLevel;
      const st = manualRuntime.states[lvl];
      if (st?.dragging) {
        st.dragging = false;
        // Begitu mouse dilepas, tangan otomatis kembali mulus ke titik setimbang (0 m) sehingga 1 hentakan = 1 gelombang!
        manualRuntime.setTargetHand(lvl, 0);
        simCanvasEl.style.cursor = '';
      }
    };
    simCanvasEl.addEventListener('pointerup', endHandDrag);
    simCanvasEl.addEventListener('pointercancel', endHandDrag);
  }

  // Interaksi drag satu kesatuan Probe Target (geser kotak atau lensa ⊕ langsung ke gelombang!)
  const probeCardEl = document.getElementById('probe-card');
  const stageFrameEl = document.getElementById('sim-stage-frame');
  const reticleEl = document.getElementById('probe-reticle');
  if (probeCardEl && stageFrameEl && typeof probeCardEl.addEventListener === 'function') {
    let probeDrag = null;
    probeCardEl.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('button')) return;
      const stageRect = stageFrameEl.getBoundingClientRect();
      const retRect = reticleEl ? reticleEl.getBoundingClientRect() : probeCardEl.getBoundingClientRect();
      const curTx = retRect.left + retRect.width * 0.5 - stageRect.left;
      const curTy = retRect.top + retRect.height * 0.5 - stageRect.top;
      probeDrag = {
        dx: ev.clientX - stageRect.left - curTx,
        dy: ev.clientY - stageRect.top - curTy,
      };
      probeCardEl.setPointerCapture?.(ev.pointerId);
      ev.preventDefault();
    });
    probeCardEl.addEventListener('pointermove', (ev) => {
      if (!probeDrag) return;
      const stageRect = stageFrameEl.getBoundingClientRect();
      appState.probe.tx = ev.clientX - stageRect.left - probeDrag.dx;
      appState.probe.ty = ev.clientY - stageRect.top - probeDrag.dy;
      positionProbeGadget();
    });
    const endProbeDrag = () => { probeDrag = null; };
    probeCardEl.addEventListener('pointerup', endProbeDrag);
    probeCardEl.addEventListener('pointercancel', endProbeDrag);
  }

  document.querySelectorAll('.js-sound-toggle').forEach((btn) => {
    btn.addEventListener('click', () => audio.toggleMute());
  });
  document.getElementById('btn-master-mute')?.addEventListener('click', () => audio.toggleMute());
  document.getElementById('sound-sfx')?.addEventListener('input', (e) => audio.setSfxVolume(e.target.value));
  document.getElementById('btn-test-sfx')?.addEventListener('click', () => audio.playUiClick(680));
  window.addEventListener('resize', () => {
    if (tourState.active) positionSpotlightStep();
    if (appState.probe?.enabled) positionProbeGadget();
  });

  document.getElementById('chk-master-labels')?.addEventListener('change', (e) => {
    appState.visualOpts.masterLabels = e.target.checked;
    syncVisualToggleUI();
    audio.playUiClick(580);
  });
  document.addEventListener('click', (e) => {
    const pop = document.getElementById('label-popover');
    if (pop && !pop.hidden && !e.target.closest('.label-menu-wrap')) {
      pop.hidden = true;
      document.getElementById('btn-toggle-labels')?.setAttribute('aria-expanded', 'false');
    }
  });
  [
    ['chk-amp', 'showAmp'],
    ['chk-lambda', 'showLambda'],
    ['chk-vib', 'showVib'],
    ['chk-prop', 'showProp'],
    ['chk-crest', 'showCrest'],
    ['chk-eq', 'showEq'],
  ].forEach(([id, prop]) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      appState.visualOpts[prop] = e.target.checked;
      if (e.target.checked && !appState.visualOpts.masterLabels) appState.visualOpts.masterLabels = true;
      syncVisualToggleUI();
      audio.playUiClick(580);
    });
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalBackdrop.hidden) closeModal();
      else if (tourState.active) endSpotlightTour();
      return;
    }

    // Pintasan keyboard cepat khusus di scene Simulasi (saat tidak ada modal / tur terbuka)
    if (appState.currentScene !== 'simulation' || !modalBackdrop.hidden || tourState.active) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const tag = e.target?.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox')) {
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      if (appState.simMode === 'explore' || appState.simMode === 'manual') {
        const phys = getActivePhysics();
        phys.playing = !phys.playing;
        if (phys.playing) {
          if (appState.activeLevel === 1) audio.playRopeWhoosh();
          else audio.playSpringPush();
        } else {
          audio.playUiClick(520);
        }
        updateLivePhysicsUI();
      } else if (appState.simMode === 'pulse') {
        const phys = getActivePhysics();
        if (pulseRuntime.getActiveCount(appState.activeLevel) === 0) {
          phys.playing = true;
          pulseRuntime.launch(appState.activeLevel);
        } else {
          phys.playing = !phys.playing;
          audio.playUiClick(520);
        }
        updateLivePhysicsUI();
      } else if (appState.simMode === 'mission' && missionRuntime.phase === 'setup') {
        audio.playUiClick(620);
        launchMissionExecution();
      }
    } else if (e.code === 'KeyP') {
      e.preventDefault();
      audio.playUiClick(600);
      toggleProbe();
    } else if (e.code === 'KeyR') {
      e.preventDefault();
      audio.playUiClick(480);
      if (appState.simMode === 'mission') {
        resetMissionToSetup(true);
      } else {
        const phys = getActivePhysics();
        phys.reset();
        if (appState.simMode === 'manual') {
          manualRuntime.clear(appState.activeLevel);
          phys.playing = true;
          renderMissionPanelUI();
        } else if (appState.simMode === 'pulse') {
          pulseRuntime.clear(appState.activeLevel);
          renderMissionPanelUI();
        }
        configureSlidersForLevel();
        updateLivePhysicsUI();
      }
    }
  });
}

function initCustomTooltips() {
  if (!document.body || typeof document.createElement !== 'function') return;
  const tip = document.createElement('div');
  tip.id = 'app-tooltip';
  tip.className = 'app-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);

  let activeTarget = null;

  const getTipText = (el) => {
    const raw = el.getAttribute('title');
    if (raw) {
      el.dataset.tip = raw;
      el.removeAttribute('title');
    }
    return el.dataset.tip || '';
  };

  const showTip = (target) => {
    const text = getTipText(target);
    if (!text) return;
    activeTarget = target;
    tip.textContent = text;
    tip.hidden = false;
    tip.classList.remove('app-tooltip--visible');

    const r = target.getBoundingClientRect();
    const tw = tip.offsetWidth || 240;
    const th = tip.offsetHeight || 42;
    let left = r.left + r.width / 2 - tw / 2;
    left = Math.max(10, Math.min(window.innerWidth - tw - 10, left));
    let top = r.top - th - 10;
    if (top < 10) top = r.bottom + 10;
    top = Math.max(10, Math.min(window.innerHeight - th - 10, top));

    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
    requestAnimationFrame(() => tip.classList.add('app-tooltip--visible'));
  };

  const hideTip = () => {
    activeTarget = null;
    tip.classList.remove('app-tooltip--visible');
    tip.hidden = true;
  };

  document.addEventListener('mouseover', (e) => {
    const target = e.target?.closest?.('[title], [data-tip]');
    if (!target) {
      if (activeTarget) hideTip();
      return;
    }
    if (target !== activeTarget) showTip(target);
  });

  document.addEventListener('mouseout', (e) => {
    if (!activeTarget) return;
    const related = e.relatedTarget;
    if (!related || !activeTarget.contains(related)) hideTip();
  });

  document.addEventListener('focusin', (e) => {
    const target = e.target?.closest?.('[title], [data-tip]');
    if (target) showTip(target);
  });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('mousedown', hideTip);
}

function init() {
  audio.syncUI();
  updateLevelCardsUI();
  renderLevelPreviews();
  renderSimulationChrome();
  bindEvents();
  initCustomTooltips();
  window.addEventListener('load', () => {
    renderAutoKaTeX(document);
    renderEduDrawerContent();
    renderMissionPanelUI();
    updateLivePhysicsUI();
  });
  window.requestAnimationFrame(animationLoop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
