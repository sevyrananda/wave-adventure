const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..');
const jsDir = path.join(dir, 'js');
const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();

function makeCtx() {
  const base = {
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: () => ({ width: 50 }),
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

function makeEl(id) {
  const store = {
    id,
    dataset: {},
    style: {},
    hidden: false,
    checked: true,
    disabled: false,
    value: '1',
    width: 800,
    height: 450,
    textContent: '',
    innerHTML: '',
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    getBoundingClientRect: () => ({ width: 800, height: 450, top: 10, left: 10, right: 810, bottom: 460 }),
    getContext: () => ctxStub,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener() {},
    setAttribute() {},
    closest: () => null,
    getAttribute: () => null,
  };
  return store;
}
const ctxStub = makeCtx();
const elCache = {};
const document = {
  readyState: 'complete',
  getElementById: (id) => (elCache[id] = elCache[id] || makeEl(id)),
  querySelectorAll: () => [],
  querySelector: () => null,
  addEventListener() {},
};
const rafQueue = [];
const sandbox = {
  console,
  document,
  structuredClone,
  setTimeout: (fn) => 0,
  localStorage: { getItem: () => null, setItem() {} },
  requestAnimationFrame: (fn) => { rafQueue.push(fn); return 1; },
  devicePixelRatio: 1,
  innerWidth: 1280,
  innerHeight: 720,
  Image: function () {
    const o = { naturalWidth: 100, naturalHeight: 100 };
    Object.defineProperty(o, 'src', { set() { setTimeout(() => {}, 0); if (o.onload) o.onload(); } });
    return o;
  },
  AudioContext: undefined,
};
sandbox.window = sandbox;
sandbox.addEventListener = () => {};
vm.createContext(sandbox);

for (const f of files) {
  try {
    vm.runInContext(fs.readFileSync(path.join(jsDir, f), 'utf8'), sandbox, { filename: f });
  } catch (e) {
    console.error('LOAD ERROR in', f, '->', e.message);
    process.exit(1);
  }
}

const run = (code) => vm.runInContext(code, sandbox);
let frames = 0;
function step(n = 6) {
  for (let i = 0; i < n; i++) {
    const q = rafQueue.splice(0);
    q.forEach((fn) => fn(performance.now() + frames * 16));
    frames++;
  }
}

try {
  step(3);
  const scenes = ['title', 'levels', 'intro', 'simulation'];
  for (const s of scenes) {
    run(`switchScene('${s}')`);
    step(4);
  }
  for (const level of [1, 2]) {
    run(`appState.activeLevel = ${level}; startLevelIntro(${level}); step = 0;`.replace('step = 0;', ''));
    for (let st = 0; st < 3; st++) { run(`appState.introStep=${st}`); step(2); }
    run(`switchScene('simulation')`);
    for (const mode of ['manual', 'explore', 'pulse', 'mission']) {
      run(`setSimMode('${mode}')`);
      for (const bnd of ['open', 'fixed', 'free']) {
        run(`appState.endBoundary='${bnd}'; updateLivePhysicsUI();`);
        if (mode === 'manual') run(`manualRuntime.setTargetHand(appState.activeLevel, appState.activeLevel === 1 ? 0.8 : 0.14); getActivePhysics().playing = true;`);
        if (mode === 'explore') run(`getActivePhysics().playing = true;`);
        if (mode === 'pulse') run(`pulseRuntime.launch(appState.activeLevel); getActivePhysics().playing = true;`);
        if (mode === 'mission') run(`launchMissionExecution();`);
        // jalankan ~12 detik waktu simulasi
        for (let i = 0; i < 400; i++) {
          const q = rafQueue.splice(0);
          q.forEach((fn) => fn(performance.now() + frames * 33));
          frames++;
        }
        run(`getActivePhysics().simTime = 0; getActivePhysics().playing = false;`);
      }
    }
    // evaluasi semua misi
    for (let m = 0; m < 3; m++) {
      run(`missionRuntime.activeIndex[appState.activeLevel] = ${m}; setSimMode('mission'); launchMissionExecution(); for (let i=0;i<600 && missionRuntime.phase==='running';i++){ stepMissionPhysics(0.03);} `);
    }
    // Uji semua 3 media simulasi per topik
    const mediaList = level === 1 ? ['rope', 'water', 'guitar'] : ['slinky', 'sound', 'ultrasonic'];
    for (const mid of mediaList) {
      run(`setSimMode('explore'); setMediaType('${mid}'); getActivePhysics().playing = true;`);
      step(4);
      run(`setSimMode('manual'); manualRuntime.setTargetHand(appState.activeLevel, appState.activeLevel === 1 ? 0.6 : 0.1);`);
      step(4);
    }
    run(`setMediaType('${mediaList[0]}');`);
    run(`toggleProbe(true); appState.probe.tx = 400; appState.probe.ty = 260;`);
    step(4);
    run(`toggleProbe(false);`);
    run(`openModal('modal-formula'); updateFormulaModal(); openModal('modal-compare'); openModal('modal-edu'); closeModal();`);
  }
  // reset total
  run(`resetWholeGameFromStart()`);
  step(3);
  // cek kontinuitas muka gelombang eksplorasi
  const cont = run(`(() => {
    const p = transversePhysics; appState.simMode='explore'; appState.endBoundary='fixed';
    p.reset(); p.playing = true; const L = p.ropeLength; let maxJump = 0; let prev = null;
    for (let i = 0; i < 1200; i++) {
      p.step(0.016);
      const fx = p.simTime === 0 ? 0 : (p.frontX || 0);
      const front = fx >= 2*L + 1 ? Infinity : fx;
      const y = p.displacementAt(L*0.6, p.simTime, front);
      if (prev !== null) maxJump = Math.max(maxJump, Math.abs(y - prev));
      prev = y;
    }
    return maxJump;
  })()`);
  console.log('Max loncatan simpangan per frame (x=0,6L, ujung terikat):', cont.toFixed(3), 'm (A=1,0; v=2,5 â†’ wajar < 0,5)');
  console.log('SMOKE TEST OK: tidak ada exception pada', frames, 'frame render.');
} catch (e) {
  console.error('RUNTIME ERROR:', e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n') : e);
  process.exit(1);
}

