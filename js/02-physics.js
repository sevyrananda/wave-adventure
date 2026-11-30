/* Mesin fisika: TransverseWavePhysics, LongitudinalWavePhysics, PulseEngine
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   2A. MESIN FISIKA GELOMBANG TRANSVERSAL (LEVEL 1)
   ------------------------------------------------------------------------ */
class TransverseWavePhysics {
  constructor() {
    this.ropeLength = 6.5;
    this.particlePositions = [1.2, 2.5, 3.8, 5.1];
    this.particleColors = ['#e5524a', '#f39c34', '#8a62d1', '#3ea66b'];
    this.reset();
  }

  reset() {
    this.A = 1.0;
    this.f = 1.0;
    this.v = 2.5;
    this.phi0 = 0.0;
    this.simTime = 0.0;
    this.playing = false;
  }

  get lambda() {
    return this.v / this.f;
  }
  get period() {
    return 1 / this.f;
  }
  get k() {
    return (2 * Math.PI) / this.lambda;
  }
  get omega() {
    return 2 * Math.PI * this.f;
  }
  get vFromOmegaK() {
    return this.omega / this.k;
  }

  /* Simpangan sumber (tangan) di x = 0: hanya gelombang datang, tanpa pantulan */
  sourceDisplacement(t = this.simTime) {
    return this.A * Math.sin(-this.omega * t + this.phi0);
  }

  /**
   * Simpangan vertikal di posisi x (m). Jika waveFrontX terbatas (Mode Misi),
   * bagian di depan wavefront (x > waveFrontX) belum bergetar (0).
   */
  displacementAt(x, t = this.simTime, waveFrontX = Infinity) {
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalDisplacement(1, x, t);
    }
    if (x > waveFrontX) return 0;
    let env = 1;
    if (Number.isFinite(waveFrontX)) {
      const distBehind = waveFrontX - x;
      const ramp = 0.35;
      if (distBehind < ramp) {
        const u = Math.max(0, distBehind / ramp);
        env = u * u * (3 - 2 * u);
      }
    }
    const inc = this.A * Math.sin(this.k * x - this.omega * t + this.phi0);
    const refEnv = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - (2 * this.ropeLength - x), 0.5) : 1;
    if (appState.simMode === 'explore' && appState.endBoundary === 'fixed') {
      const ref = -this.A * Math.sin(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.transverse * (inc + refEnv * ref);
    }
    if (appState.simMode === 'explore' && appState.endBoundary === 'free') {
      const ref = this.A * Math.sin(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.transverse * (inc + refEnv * ref);
    }
    return env * inc;
  }

  verticalVelocityAt(x, t = this.simTime, waveFrontX = Infinity) {
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalVelocity(1, x, t);
    }
    if (x > waveFrontX) return 0;
    const vInc = -this.A * this.omega * Math.cos(this.k * x - this.omega * t + this.phi0);
    if (appState.simMode === 'explore' && appState.endBoundary === 'fixed') {
      const vRef = this.A * this.omega * Math.cos(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return REFLECT_SCALE.transverse * (vInc + vRef);
    }
    if (appState.simMode === 'explore' && appState.endBoundary === 'free') {
      const vRef = -this.A * this.omega * Math.cos(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return REFLECT_SCALE.transverse * (vInc + vRef);
    }
    return vInc;
  }

  getCrests(minX = 0.25, maxX = this.ropeLength - 0.25) {
    const k = this.k;
    const phaseShift = this.omega * this.simTime - this.phi0;
    const nMin = Math.ceil((k * minX - phaseShift - Math.PI / 2) / (2 * Math.PI));
    const nMax = Math.floor((k * maxX - phaseShift - Math.PI / 2) / (2 * Math.PI));
    const crests = [];
    for (let n = nMin; n <= nMax; n++) {
      const x = (Math.PI / 2 + 2 * Math.PI * n + phaseShift) / k;
      if (x >= minX && x <= maxX) crests.push(x);
    }
    return crests;
  }

  getTroughs(minX = 0.25, maxX = this.ropeLength - 0.25) {
    const k = this.k;
    const phaseShift = this.omega * this.simTime - this.phi0;
    const nMin = Math.ceil((k * minX - phaseShift - (3 * Math.PI) / 2) / (2 * Math.PI));
    const nMax = Math.floor((k * maxX - phaseShift - (3 * Math.PI) / 2) / (2 * Math.PI));
    const troughs = [];
    for (let n = nMin; n <= nMax; n++) {
      const x = ((3 * Math.PI) / 2 + 2 * Math.PI * n + phaseShift) / k;
      if (x >= minX && x <= maxX) troughs.push(x);
    }
    return troughs;
  }

  step(dt) {
    if (!this.playing) return;
    const d = Math.min(dt, 0.05);
    // Muka gelombang menjalar dari sumber dengan kecepatan v (diakumulasi agar tetap mulus saat v diubah)
    if (this.simTime === 0) this.frontX = 0;
    this.simTime += d;
    this.frontX = (this.frontX || 0) + this.v * d;
  }
}

/* ------------------------------------------------------------------------
   2B. MESIN FISIKA GELOMBANG LONGITUDINAL (LEVEL 2)
   ------------------------------------------------------------------------ */
class LongitudinalWavePhysics {
  constructor() {
    this.slinkyLength = 6.5;
    this.coilCount = 32;
    this.markerCoilIndices = [7, 16, 25];
    this.markerColors = ['#e5524a', '#f39c34', '#8a62d1'];
    this.reset();
  }

  reset() {
    this.A = 0.18;
    this.f = 1.0;
    this.v = 2.5;
    this.phi0 = 0.0;
    this.simTime = 0.0;
    this.playing = false;
    this.enforceSafeAmplitude();
  }

  get dx0() {
    return this.slinkyLength / this.coilCount;
  }
  get lambda() {
    return this.v / this.f;
  }
  get period() {
    return 1 / this.f;
  }
  get k() {
    return (2 * Math.PI) / this.lambda;
  }
  get omega() {
    return 2 * Math.PI * this.f;
  }
  get vFromOmegaK() {
    return this.omega / this.k;
  }

  /* Simpangan sumber (tangan) di x = 0: hanya gelombang datang, tanpa pantulan */
  sourceDisplacement(t = this.simTime) {
    return this.A * Math.sin(-this.omega * t + this.phi0);
  }

  get maxSafeAmplitude() {
    const physicalCap = 0.72 / this.k;
    return Math.max(0.05, Math.min(0.28, Math.floor(physicalCap * 100) / 100));
  }

  enforceSafeAmplitude() {
    const maxA = this.maxSafeAmplitude;
    if (this.A > maxA) this.A = maxA;
    if (this.A < 0.04) this.A = 0.04;
  }

  displacementAt(x0, t = this.simTime, waveFrontX = Infinity) {
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalDisplacement(2, x0, t);
    }
    if (x0 > waveFrontX) return 0;
    let env = 1;
    if (Number.isFinite(waveFrontX)) {
      const distBehind = waveFrontX - x0;
      const ramp = 0.4;
      if (distBehind < ramp) {
        const u = Math.max(0, distBehind / ramp);
        env = u * u * (3 - 2 * u);
      }
    }
    const inc = this.A * Math.sin(this.k * x0 - this.omega * t + this.phi0);
    const refEnv = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - (2 * this.slinkyLength - x0), 0.5) : 1;
    if (appState.simMode === 'explore' && appState.endBoundary === 'fixed') {
      const ref = -this.A * Math.sin(this.k * (2 * this.slinkyLength - x0) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.longitudinal.fixed * (inc + refEnv * ref);
    }
    if (appState.simMode === 'explore' && appState.endBoundary === 'free') {
      const ref = this.A * Math.sin(this.k * (2 * this.slinkyLength - x0) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.longitudinal.free * (inc + refEnv * ref);
    }
    return env * inc;
  }

  horizontalVelocityAt(x0, t = this.simTime, waveFrontX = Infinity) {
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalVelocity(2, x0, t);
    }
    if (x0 > waveFrontX) return 0;
    return -this.A * this.omega * Math.cos(this.k * x0 - this.omega * t + this.phi0);
  }

  computeCoilStates(waveFrontX = Infinity) {
    const N = this.coilCount;
    const dx0 = this.dx0;
    const coils = [];

    for (let i = 0; i <= N; i++) {
      const x0 = i * dx0;
      const xi = this.displacementAt(x0, this.simTime, waveFrontX);
      coils.push({ index: i, x0, xi, xActual: x0 + xi });
    }

    const gaps = [];
    for (let i = 0; i < N; i++) {
      const dxLocal = coils[i + 1].xActual - coils[i].xActual;
      const ratio = dxLocal / dx0;
      const midX = (coils[i].xActual + coils[i + 1].xActual) * 0.5;
      gaps.push({
        index: i,
        xLeft: coils[i].xActual,
        xRight: coils[i + 1].xActual,
        midX,
        dxLocal,
        ratio,
        isCompression: ratio < 0.96,
        isRarefaction: ratio > 1.04,
      });
    }

    const compressions = [];
    const rarefactions = [];
    for (let i = 1; i < gaps.length - 1; i++) {
      const g = gaps[i];
      if (g.ratio < 0.94 && g.dxLocal <= gaps[i - 1].dxLocal && g.dxLocal <= gaps[i + 1].dxLocal) {
        compressions.push({ midX: g.midX, ratio: g.ratio, gapIndex: i });
      }
      if (g.ratio > 1.06 && g.dxLocal >= gaps[i - 1].dxLocal && g.dxLocal >= gaps[i + 1].dxLocal) {
        rarefactions.push({ midX: g.midX, ratio: g.ratio, gapIndex: i });
      }
    }

    return { coils, gaps, compressions, rarefactions, dx0 };
  }

  step(dt) {
    if (!this.playing) return;
    const d = Math.min(dt, 0.05);
    // Muka gelombang menjalar dari sumber dengan kecepatan v (diakumulasi agar tetap mulus saat v diubah)
    if (this.simTime === 0) this.frontX = 0;
    this.simTime += d;
    this.frontX = (this.frontX || 0) + this.v * d;
  }
}

const transversePhysics = new TransverseWavePhysics();
const longitudinalPhysics = new LongitudinalWavePhysics();

/* ------------------------------------------------------------------------
   2C. MESIN PULSA TUNGGAL (MODE PULSA: TRANSVERSAL & LONGITUDINAL)
   Pulsa terlokalisasi (raised-cosine bell), BUKAN gelombang periodik penuh.
   Pemain dapat mengirim satu atau beberapa pulsa berulang kali.
   ------------------------------------------------------------------------ */
class PulseEngine {
  constructor() {
    this.pulses = { 1: [], 2: [] };
  }

  clear(levelId) {
    if (levelId) this.pulses[levelId] = [];
    else {
      this.pulses[1] = [];
      this.pulses[2] = [];
    }
  }

  launch(levelId) {
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    // Lebar pulsa proporsional terhadap 1/2 panjang gelombang (λ/2), dijaga agar tetap tajam & terlokalisasi
    const halfWidth = Math.max(0.55, Math.min(1.35, phys.lambda * 0.45));
    const amp = levelId === 2 ? Math.min(phys.A, 0.24) : phys.A;
    this.pulses[levelId].push({
      launchTime: phys.simTime,
      A: amp,
      v: phys.v,
      halfWidth,
    });
    if (levelId === 1) audio.playRopeWhoosh();
    else audio.playSpringPush();
  }

  prune(levelId) {
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    const L = levelId === 1 ? phys.ropeLength : phys.slinkyLength;
    const maxTravel = appState.endBoundary === 'open' ? L + 0.3 : 2 * L + 0.5;
    this.pulses[levelId] = this.pulses[levelId].filter((p) => {
      const xc = p.v * (phys.simTime - p.launchTime) - p.halfWidth;
      return xc - p.halfWidth <= maxTravel;
    });
  }

  evalDisplacement(levelId, x, t) {
    const list = this.pulses[levelId];
    const L = levelId === 1 ? transversePhysics.ropeLength : longitudinalPhysics.slinkyLength;
    const bnd = appState.endBoundary;
    let sum = 0;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const age = t - p.launchTime;
      if (age < 0) continue;
      const xc = p.v * age - p.halfWidth;
      const dist = x - xc;
      if (Math.abs(dist) <= p.halfWidth) {
        sum += p.A * 0.5 * (1 + Math.cos((Math.PI * dist) / p.halfWidth));
      }
      // Pantulan di ujung kanan jika Terikat (terbalik) atau Bebas (searah)
      if (bnd === 'fixed' || bnd === 'free') {
        const sign = bnd === 'fixed' ? -1 : 1;
        const distRef = (2 * L - x) - xc;
        if (Math.abs(distRef) <= p.halfWidth) {
          sum += sign * p.A * 0.5 * (1 + Math.cos((Math.PI * distRef) / p.halfWidth));
        }
      }
    }
    return sum;
  }

  evalVelocity(levelId, x, t) {
    const list = this.pulses[levelId];
    let sum = 0;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const age = t - p.launchTime;
      if (age < 0) continue;
      const xc = p.v * age - p.halfWidth;
      const dist = x - xc;
      if (Math.abs(dist) <= p.halfWidth) {
        // Turunan terhadap t dari 0.5*A*(1 + cos(pi*(x - (v*age - w))/w))
        sum += p.A * 0.5 * (Math.PI / p.halfWidth) * p.v * Math.sin((Math.PI * dist) / p.halfWidth);
      }
    }
    return sum;
  }

  getActiveCount(levelId) {
    return this.pulses[levelId].length;
  }
}

const pulseRuntime = new PulseEngine();

function getActivePhysics() {
  return appState.activeLevel === 1 ? transversePhysics : longitudinalPhysics;
}
