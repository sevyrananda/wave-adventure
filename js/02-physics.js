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
    if (appState.simMode === 'manual') {
      return manualRuntime.evalDisplacement(1, x);
    }
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalDisplacement(1, x, t);
    }
    if (x > waveFrontX) return 0;
    let env = 1;
    if (Number.isFinite(waveFrontX)) {
      const distBehind = waveFrontX - x;
      const ramp = Math.min(1.15, Math.max(0.68, this.lambda * 0.38));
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
    if (appState.simMode === 'manual') {
      return manualRuntime.evalVelocity(1, x);
    }
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalVelocity(1, x, t);
    }
    if (x > waveFrontX) return 0;
    const frontRamp = Math.min(1.15, Math.max(0.68, this.lambda * 0.38));
    const env = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - x, frontRamp) : 1;
    const refEnv = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - (2 * this.ropeLength - x), 0.5) : 1;
    const vInc = -this.A * this.omega * Math.cos(this.k * x - this.omega * t + this.phi0);
    if (appState.simMode === 'explore' && appState.endBoundary === 'fixed') {
      const vRef = this.A * this.omega * Math.cos(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.transverse * (vInc + refEnv * vRef);
    }
    if (appState.simMode === 'explore' && appState.endBoundary === 'free') {
      const vRef = -this.A * this.omega * Math.cos(this.k * (2 * this.ropeLength - x) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.transverse * (vInc + refEnv * vRef);
    }
    return env * vInc;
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
    if (appState.simMode === 'manual') {
      return manualRuntime.evalDisplacement(2, x0);
    }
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
    if (appState.simMode === 'manual') {
      return manualRuntime.evalVelocity(2, x0);
    }
    if (appState.simMode === 'pulse') {
      return pulseRuntime.evalVelocity(2, x0, t);
    }
    if (x0 > waveFrontX) return 0;
    const env = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - x0, 0.4) : 1;
    const refEnv = Number.isFinite(waveFrontX) ? smoothRamp(waveFrontX - (2 * this.slinkyLength - x0), 0.5) : 1;
    const vInc = -this.A * this.omega * Math.cos(this.k * x0 - this.omega * t + this.phi0);
    if (appState.simMode === 'explore' && appState.endBoundary === 'fixed') {
      const vRef = this.A * this.omega * Math.cos(this.k * (2 * this.slinkyLength - x0) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.longitudinal.fixed * (vInc + refEnv * vRef);
    }
    if (appState.simMode === 'explore' && appState.endBoundary === 'free') {
      const vRef = -this.A * this.omega * Math.cos(this.k * (2 * this.slinkyLength - x0) - this.omega * t + this.phi0);
      return env * REFLECT_SCALE.longitudinal.free * (vInc + refEnv * vRef);
    }
    return env * vInc;
  }

  localDensityRatioAt(x0, t = this.simTime, waveFrontX = Infinity) {
    const eps = 0.04;
    const xLeft = Math.max(0, x0 - eps);
    const xRight = Math.min(this.slinkyLength, x0 + eps);
    const span0 = Math.max(0.01, xRight - xLeft);
    const actLeft = xLeft + this.displacementAt(xLeft, t, waveFrontX);
    const actRight = xRight + this.displacementAt(xRight, t, waveFrontX);
    return Math.max(0.15, (actRight - actLeft) / span0);
  }

  computeCoilStates(waveFrontX = Infinity) {
    const N = this.coilCount;
    const dx0 = this.dx0;
    const coils = [];

    for (let i = 0; i <= N; i++) {
      const x0 = i * dx0;
      const xi = this.displacementAt(x0, this.simTime, waveFrontX);
      let xActual = x0 + xi;
      if (appState.simMode === 'manual' && i > 0) {
        xActual = Math.max(coils[i - 1].xActual + dx0 * 0.22, xActual);
      }
      coils.push({ index: i, x0, xi, xActual });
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
    if (typeof audio?.playMediaAction === 'function' && typeof getCurrentMediaMeta === 'function') {
      audio.playMediaAction(getCurrentMediaMeta().id);
    } else if (levelId === 1) audio.playRopeWhoosh();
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
        // Turunan terhadap t dari 0.5*A*(1 + cos(pi*(x - (v*age - w))/w))
        sum += p.A * 0.5 * (Math.PI / p.halfWidth) * p.v * Math.sin((Math.PI * dist) / p.halfWidth);
      }
      if (bnd === 'fixed' || bnd === 'free') {
        const sign = bnd === 'fixed' ? -1 : 1;
        const distRef = (2 * L - x) - xc;
        if (Math.abs(distRef) <= p.halfWidth) {
          sum += sign * p.A * 0.5 * (Math.PI / p.halfWidth) * p.v * Math.sin((Math.PI * distRef) / p.halfWidth);
        }
      }
    }
    return sum;
  }

  getActiveCount(levelId) {
    return this.pulses[levelId].length;
  }
}

const pulseRuntime = new PulseEngine();

/* ------------------------------------------------------------------------
   2D. MESIN GELOMBANG MANUAL (RIWAYAT RAMBAT + PANTULAN TUNGGAL BERSIH)
   Merekam gerakan tangan u₀(S) terhadap jarak rambat S(t) = ∫v dt sehingga:
   - 1 hentakan mouse menghasilkan 1 gelombang mulus yang merambat ke kanan,
   - Memantul 1 kali di ujung kanan (Terikat terbalik / Bebas searah),
   - Lalu terserap habis di tangan karakter (berhenti tenang, tidak memantul bolak-balik tanpa henti!).
   ------------------------------------------------------------------------ */
class ManualWaveEngine {
  constructor() {
    this.L = 6.5;
    this.ds = 0.02; // resolusi riwayat 2 cm
    this.bufLen = 800; // menyimpan jejak 16 m terakhir (> 2L = 13 m)
    this.states = {
      1: this.createState(),
      2: this.createState(),
    };
  }

  createState() {
    return {
      hist: new Float64Array(this.bufLen), // hist[k % bufLen] menyimpan u₀ pada jarak S = k * ds
      maxIdx: 0,
      totalDist: 0,
      handPos: 0,
      handVel: 0,
      targetHand: 0,
      hasMoved: false,
      dragging: false,
      autoPulseT: 99,
      autoPulseDur: 0.42,
      autoPulseAmp: 1.0,
      grabX: 120,
      grabY: 240,
      eqCoord: 240,
      pxPerM: 28,
    };
  }

  clear(levelId) {
    if (levelId) {
      this.states[levelId] = this.createState();
    } else {
      this.states[1] = this.createState();
      this.states[2] = this.createState();
    }
  }

  injectFlickPulse(levelId) {
    const st = this.states[levelId];
    if (!st) return;
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    st.autoPulseT = 0;
    st.autoPulseDur = 0.44;
    st.autoPulseAmp = levelId === 1
      ? Math.min(1.45, Math.max(0.85, phys.A))
      : Math.min(0.16, Math.max(0.11, phys.A));
    st.hasMoved = true;
  }

  setTargetHand(levelId, valMeters) {
    const st = this.states[levelId];
    if (!st) return;
    const maxH = levelId === 1 ? 1.75 : 0.18;
    st.targetHand = Math.max(-maxH, Math.min(maxH, valMeters));
    if (Math.abs(st.targetHand) > 0.015) st.hasMoved = true;
  }

  sampleHistory(st, sQuery) {
    if (sQuery <= 0) return 0;
    const fIdx = sQuery / this.ds;
    if (fIdx >= st.maxIdx) return st.handPos;
    if (st.maxIdx - fIdx >= this.bufLen - 2) return 0;
    const i0 = Math.floor(fIdx);
    const frac = fIdx - i0;
    const v0 = st.hist[i0 % this.bufLen];
    const v1 = st.hist[(i0 + 1) % this.bufLen];
    return v0 * (1 - frac) + v1 * frac;
  }

  sampleHistorySlope(st, sQuery) {
    if (sQuery <= this.ds || st.maxIdx * this.ds - sQuery >= (this.bufLen - 3) * this.ds) return 0;
    const h = this.ds;
    return (this.sampleHistory(st, sQuery + h) - this.sampleHistory(st, sQuery - h)) / (2 * h);
  }

  step(levelId, dt) {
    const st = this.states[levelId];
    if (!st) return;
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    const d = Math.min(Math.max(0, dt), 0.05);
    if (d <= 0) return;

    const v = Math.max(0.8, phys.v);
    const maxH = levelId === 1 ? 1.75 : 0.18;
    const subSteps = 4;
    const h = d / subSteps;

    for (let s = 0; s < subSteps; s++) {
      // Filter pegas teredam kritis agar gerakan mouse tajam menghasilkan gelombang halus & kembali ke 0 mulus saat dilepas
      let tgt = 0;
      if (st.dragging) {
        tgt = Math.max(-maxH, Math.min(maxH, st.targetHand));
      } else if (st.autoPulseT < st.autoPulseDur) {
        st.autoPulseT += h;
        const u = Math.min(1, st.autoPulseT / st.autoPulseDur);
        tgt = st.autoPulseAmp * Math.sin(Math.PI * u);
      }
      const accH = (tgt - st.handPos) * 1600 - st.handVel * 80;
      st.handVel += accH * h;
      st.handPos = Math.max(-maxH, Math.min(maxH, st.handPos + st.handVel * h));
      if (!st.dragging && Math.abs(st.handPos) < 0.0008 && Math.abs(st.handVel) < 0.005) {
        st.handPos = 0;
        st.handVel = 0;
      }

      const prevDist = st.totalDist;
      const nextDist = prevDist + v * h;
      const startK = Math.floor(prevDist / this.ds) + 1;
      const endK = Math.floor(nextDist / this.ds);
      for (let k = startK; k <= endK; k++) {
        st.hist[k % this.bufLen] = st.handPos;
        st.maxIdx = k;
      }
      st.totalDist = nextDist;
    }
  }

  evalDisplacement(levelId, x) {
    const st = this.states[levelId];
    if (!st) return 0;
    const xc = Math.max(0, Math.min(this.L, x));
    const S = st.totalDist;
    const inc = xc === 0 ? st.handPos : this.sampleHistory(st, S - xc);

    const bnd = appState.endBoundary;
    if (bnd === 'fixed' || bnd === 'free') {
      const sign = bnd === 'fixed' ? -1 : 1;
      // Redam lembut pantulan saat mendekati tangan kiri (x -> 0) agar terserap tangan & tidak menggeser posisi tangan
      const absorb = xc >= 0.55 ? 1 : smoothRamp(xc, 0.55);
      const ref = sign * absorb * this.sampleHistory(st, S - (2 * this.L - xc));
      return inc + ref;
    }
    return inc;
  }

  evalVelocity(levelId, x) {
    const st = this.states[levelId];
    if (!st) return 0;
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    const v = phys.v;
    const xc = Math.max(0, Math.min(this.L, x));
    const S = st.totalDist;
    const vInc = xc === 0 ? st.handVel : v * this.sampleHistorySlope(st, S - xc);

    const bnd = appState.endBoundary;
    if (bnd === 'fixed' || bnd === 'free') {
      const sign = bnd === 'fixed' ? -1 : 1;
      const absorb = xc >= 0.55 ? 1 : smoothRamp(xc, 0.55);
      const vRef = sign * absorb * v * this.sampleHistorySlope(st, S - (2 * this.L - xc));
      return vInc + vRef;
    }
    return vInc;
  }

  computeEnergy(levelId) {
    const st = this.states[levelId];
    if (!st) return 0;
    const phys = levelId === 1 ? transversePhysics : longitudinalPhysics;
    const refMass = levelId === 1 ? 0.2 : 4.0;
    const rho = refMass / this.L;
    const v2 = phys.v * phys.v;
    const segs = 65;
    const dx = this.L / segs;
    let sum = 0;
    let prevU = this.evalDisplacement(levelId, 0);
    for (let i = 1; i <= segs; i++) {
      const xm = i * dx;
      const curU = this.evalDisplacement(levelId, xm);
      const vi = this.evalVelocity(levelId, xm - dx * 0.5);
      const dudx = (curU - prevU) / dx;
      sum += 0.5 * rho * (vi * vi + v2 * dudx * dudx) * dx;
      prevU = curU;
    }
    return sum;
  }
}

const manualRuntime = new ManualWaveEngine();

function getActivePhysics() {
  return appState.activeLevel === 1 ? transversePhysics : longitudinalPhysics;
}
