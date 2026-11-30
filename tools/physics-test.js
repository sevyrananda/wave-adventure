const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..');
const jsDir = path.join(dir, 'js');

// Muat hanya modul murni (helpers, config, physics, storage, missions) tanpa menyentuh browser
const sandbox = {
  console,
  structuredClone,
  Math,
  Number,
  Infinity,
  localStorage: { getItem: () => null, setItem() {} },
  appState: { activeLevel: 1, simMode: 'explore', endBoundary: 'open' },
  audio: { playRopeWhoosh() {}, playSpringPush() {}, playBellChime() {}, playSensorPing() {}, playMissionResult() {} },
  fmtId: (n, d = 2) => n.toFixed(d).replace('.', ','),
  document: { getElementById: () => null, querySelectorAll: () => [] },
  window: {},
};
sandbox.window = sandbox;
vm.createContext(sandbox);

for (const f of ['00-helpers.js', '01-config.js', '02-physics.js', '03-storage.js', '07-missions.js']) {
  vm.runInContext(fs.readFileSync(path.join(jsDir, f), 'utf8'), sandbox, { filename: f });
}

const run = (code) => vm.runInContext(code, sandbox);
const approx = (a, b, tol = 1e-6, msg = '') => {
  assert.ok(Math.abs(a - b) <= tol, `${msg}: expected ${a} ≈ ${b} (tol=${tol})`);
};

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log('Running pure physics unit tests...');

test('Transversal: λ = v/f, T = 1/f, k = 2π/λ, ω = 2πf, v = ω/k', () => {
  const r = run(`(() => {
    const p = new TransverseWavePhysics();
    p.A = 1.2; p.f = 1.5; p.v = 3.6;
    return { lam: p.lambda, T: p.period, k: p.k, w: p.omega, vwk: p.vFromOmegaK };
  })()`);
  approx(r.lam, 2.4, 1e-9, 'lambda');
  approx(r.T, 1 / 1.5, 1e-9, 'T');
  approx(r.k, (2 * Math.PI) / 2.4, 1e-9, 'k');
  approx(r.w, 2 * Math.PI * 1.5, 1e-9, 'omega');
  approx(r.vwk, 3.6, 1e-9, 'v = w/k');
});

test('Transversal: gelombang berjalan merambat ke +x (y(x+vΔt, t+Δt) = y(x,t))', () => {
  const r = run(`(() => {
    appState.simMode = 'explore'; appState.endBoundary = 'open';
    const p = new TransverseWavePhysics();
    p.A = 1.1; p.f = 1.2; p.v = 3.0;
    const x = 1.4, t = 0.7, dt = 0.25;
    return { y1: p.displacementAt(x, t, Infinity), y2: p.displacementAt(x + p.v * dt, t + dt, Infinity) };
  })()`);
  approx(r.y1, r.y2, 1e-9, 'traveling wave invariance');
});

test('Transversal & Longitudinal: ujung Terikat membentuk simpul (0) di x = L', () => {
  const r = run(`(() => {
    appState.simMode = 'explore'; appState.endBoundary = 'fixed';
    const pt = new TransverseWavePhysics();
    const pl = new LongitudinalWavePhysics();
    return {
      yt: pt.displacementAt(pt.ropeLength, 1.37, Infinity),
      xl: pl.displacementAt(pl.slinkyLength, 1.37, Infinity),
    };
  })()`);
  approx(r.yt, 0, 1e-9, 'transverse fixed node');
  approx(r.xl, 0, 1e-9, 'longitudinal fixed node');
});

test('Transversal & Longitudinal: ujung Bebas membentuk perut (tidak nol) di x = L', () => {
  const r = run(`(() => {
    appState.simMode = 'explore'; appState.endBoundary = 'free';
    const pt = new TransverseWavePhysics();
    const pl = new LongitudinalWavePhysics();
    let maxT = 0, maxL = 0;
    for (let t = 0; t < 2; t += 0.05) {
      maxT = Math.max(maxT, Math.abs(pt.displacementAt(pt.ropeLength, t, Infinity)));
      maxL = Math.max(maxL, Math.abs(pl.displacementAt(pl.slinkyLength, t, Infinity)));
    }
    return { maxT, maxL };
  })()`);
  assert.ok(r.maxT > 0.5, 'transverse free antinode');
  assert.ok(r.maxL > 0.1, 'longitudinal free antinode');
});

test('Longitudinal: syarat aman A·k < 1 dan celah lilitan selalu > 0', () => {
  const r = run(`(() => {
    appState.simMode = 'explore'; appState.endBoundary = 'open';
    const p = new LongitudinalWavePhysics();
    let minRatio = Infinity, maxAk = 0;
    for (let f = 0.4; f <= 2.01; f += 0.2) {
      for (let v = 1.5; v <= 6.01; v += 0.5) {
        p.f = f; p.v = v; p.A = 0.28; p.enforceSafeAmplitude();
        maxAk = Math.max(maxAk, p.A * p.k);
        const { gaps } = p.computeCoilStates(Infinity);
        for (const g of gaps) minRatio = Math.min(minRatio, g.ratio);
      }
    }
    return { minRatio, maxAk };
  })()`);
  assert.ok(r.maxAk < 0.75, `A*k harus < 0.75, dapat ${r.maxAk}`);
  assert.ok(r.minRatio > 0.2, `minRatio harus > 0.2, dapat ${r.minRatio}`);
});

test('PulseEngine: pulsa terlokalisasi memantul terbalik (fixed) & searah (free)', () => {
  const r = run(`(() => {
    appState.simMode = 'pulse';
    transversePhysics.reset();
    transversePhysics.A = 1.0; transversePhysics.v = 2.5;
    pulseRuntime.clear(1);
    pulseRuntime.launch(1);
    const L = transversePhysics.ropeLength;
    const p = pulseRuntime.pulses[1][0];
    // Setelah pulsa melewati ujung kanan dan memantul kembali ke x = L - 1.5
    const xCheck = L - 1.5;
    const tRef = (2 * L - xCheck + p.halfWidth) / p.v;
    appState.endBoundary = 'fixed';
    const yFixed = pulseRuntime.evalDisplacement(1, xCheck, tRef);
    appState.endBoundary = 'free';
    const yFree = pulseRuntime.evalDisplacement(1, xCheck, tRef);
    return { yFixed, yFree };
  })()`);
  assert.ok(r.yFixed < -0.8, `pulsa terikat harus negatif, dapat ${r.yFixed}`);
  assert.ok(r.yFree > 0.8, `pulsa bebas harus positif, dapat ${r.yFree}`);
});

test('Semua 6 misi dapat mencapai 3★ dengan nilai petunjuk resmi', () => {
  const cases = [
    { level: 1, idx: 0, set: 'transversePhysics.A = 1.5; transversePhysics.f = 1.4;' },
    { level: 1, idx: 1, set: 'transversePhysics.v = 2.5;' },
    { level: 1, idx: 2, set: 'transversePhysics.v = 3.0; transversePhysics.f = 1.5;' },
    { level: 2, idx: 0, set: 'longitudinalPhysics.A = 0.18; longitudinalPhysics.f = 1.2; longitudinalPhysics.enforceSafeAmplitude();' },
    { level: 2, idx: 1, set: 'longitudinalPhysics.f = 1.25;' },
    { level: 2, idx: 2, set: 'longitudinalPhysics.v = 2.5; longitudinalPhysics.f = 1.0;' },
  ];
  for (const c of cases) {
    const stars = run(`(() => {
      appState.activeLevel = ${c.level};
      appState.simMode = 'mission';
      missionRuntime.activeIndex[${c.level}] = ${c.idx};
      const m = getCurrentMission();
      const phys = getActivePhysics();
      phys.A = m.initial.A; phys.f = m.initial.f; phys.v = m.initial.v;
      ${c.set}
      missionRuntime.phase = 'running';
      missionRuntime.waveFrontX = 0;
      missionRuntime.bellStrikes = 0;
      missionRuntime.bellWasAbove = false;
      missionRuntime.minRatioAtTarget = 1.0;
      missionRuntime.arrivedAtTarget = false;
      missionRuntime.sensorActivated = false;
      phys.simTime = 0; phys.playing = true;
      const targetD = m.targetDist || 5.4;
      const travelTime = targetD / phys.v;
      missionRuntime.evalDeadline = m.id === 'l1-m1' ? travelTime + 2.6 : m.id === 'l2-m1' ? travelTime + 2.1 : travelTime + 1.5;
      for (let i = 0; i < 600 && phys.simTime < missionRuntime.evalDeadline; i++) {
        phys.step(0.02);
        missionRuntime.waveFrontX = phys.v * phys.simTime;
        if (m.id === 'l1-m1') {
          const y = transversePhysics.displacementAt(m.targetDist, phys.simTime, missionRuntime.waveFrontX);
          const touch = y >= m.bellHeight - 0.02;
          if (touch && !missionRuntime.bellWasAbove) missionRuntime.bellStrikes += 1;
          missionRuntime.bellWasAbove = touch;
        } else if (m.id === 'l2-m1' && missionRuntime.waveFrontX >= m.targetDist) {
          const { gaps } = longitudinalPhysics.computeCoilStates(missionRuntime.waveFrontX);
          const gi = Math.min(gaps.length - 1, Math.max(0, Math.round((m.targetDist / longitudinalPhysics.slinkyLength) * (gaps.length - 1))));
          missionRuntime.minRatioAtTarget = Math.min(missionRuntime.minRatioAtTarget, gaps[gi].ratio);
        }
      }
      return evaluateCurrentMission().stars;
    })()`);
    assert.strictEqual(stars, 3, `Misi L${c.level}-M${c.idx + 1} harus mencapai 3★, dapat ${stars}★`);
  }
});

console.log(`ALL ${passed} PHYSICS UNIT TESTS PASSED!`);
