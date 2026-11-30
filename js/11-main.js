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
        updateLivePhysicsUI();
        break;
      }
      case 'sim-reset': {
        const phys = getActivePhysics();
        phys.reset();
        if (appState.simMode === 'pulse') {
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

  document.querySelectorAll('.js-sound-toggle').forEach((btn) => {
    btn.addEventListener('click', () => audio.toggleMute());
  });
  document.getElementById('btn-master-mute')?.addEventListener('click', () => audio.toggleMute());
  document.getElementById('sound-sfx')?.addEventListener('input', (e) => audio.setSfxVolume(e.target.value));
  document.getElementById('btn-test-sfx')?.addEventListener('click', () => audio.playUiClick(680));
  window.addEventListener('resize', () => {
    if (tourState.active) positionSpotlightStep();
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
    if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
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
