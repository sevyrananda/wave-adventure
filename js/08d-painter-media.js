/* Painter kanvas 2D & model fisika autentik untuk 4 simulasi penerapan nyata:
   1. Air Kolam (riak 2-arah simetris dari batu + perahu kertas naik-turun di tempat + kedalaman v = √gh)
   2. Senar Gitar 3 Senar (Bas/Tebal, Sedang, Tipis -> Hukum Melde v = √(F/μ) + 2 ujung terikat mati)
   3. Gelombang Bunyi (uji nada pendek 0,5s Bass/Sedang/Tinggi tanpa bunyi "ngung" bising + meter dB)
   4. Sonar Kapal Selam / USG (kapal sonar + karang bawah laut geser + pulsa & gema terpadu d = v·Δt/2) */
'use strict';

const GUITAR_STRINGS = [
  { idx: 0, name: 'Bas (Tebal)', dy: -32, thick: 5.4, v: 2.6, hz: 146.8, note: 'D3', color: '#e6a84c' },
  { idx: 1, name: 'Sedang', dy: 0, thick: 3.6, v: 3.9, hz: 220.0, note: 'A3', color: '#ffd666' },
  { idx: 2, name: 'Tipis', dy: 32, thick: 2.1, v: 5.2, hz: 329.6, note: 'E4', color: '#fff0b3' },
];

const mediaLab = {
  water: {
    depth: 'medium', // 'shallow' (h=0.25m, v=1.6) | 'medium' (h=0.65m, v=2.5) | 'deep' (h=1.85m, v=4.3)
    stones: [], // { xM, canvasX, y, vy, splashed, splashT }
    ripples: [], // { x0, age, amp, v }
    oscDropTimer: 0,
    startX: 76,
    endX: 700,
    eqY: 260,
  },
  guitar: {
    activeString: 1, // 0=Bas(Tebal), 1=Sedang, 2=Tipis
    harmonic: 1, // 1 | 2 | 3
    draggingPluck: false,
    pluckX: 3.25,
    pluckY: 0,
    stringEnv: [0, 0, 0],
    stringPhase: [0, 0, 0],
    stasionerAudioTimer: 0,
    startX: 96,
    endX: 700,
    eqY: 260,
    pxPerMeter: 28,
  },
  sound: {
    preset: 'mid', // 'low' | 'mid' | 'high'
    pulseGlow: 0,
  },
  ultrasonic: {
    targetDist: 4.5, // meter (1.8 .. 6.0), bisa di-drag kiri-kanan!
    draggingTarget: false,
    pulses: [], // { age, v, d, halfWidth, amp, hitTarget, done }
    echoActive: false,
    echoElapsed: 0,
    echoHit: false,
    measuredDt: null,
    measuredDist: null,
    targetCanvasX: 520,
    eqY: 240,
    startX: 140,
    endX: 700,
  },
};

const WATER_DEPTH_PRESETS = {
  shallow: { label: 'Dangkal', h: 0.25, v: 1.6, floorOffset: 76, isDeep: false, cTop: 'rgba(92, 218, 238, 0.84)', cMid: 'rgba(46, 178, 216, 0.88)', cBot: 'rgba(26, 134, 178, 0.92)' },
  medium: { label: 'Sedang', h: 0.65, v: 2.5, floorOffset: 132, isDeep: false, cTop: 'rgba(56, 192, 232, 0.88)', cMid: 'rgba(28, 136, 198, 0.92)', cBot: 'rgba(14, 82, 138, 0.96)' },
  deep: { label: 'Dalam', h: 1.85, v: 4.3, floorOffset: 999, isDeep: true, cTop: 'rgba(34, 152, 214, 0.90)', cMid: 'rgba(14, 88, 154, 0.95)', cBot: 'rgba(6, 36, 76, 0.99)' },
};

/* ========================================================================
   EVALUATOR FISIKA TERPADU UNTUK 4 MEDIA PENERAPAN (RENDER + PROBE ⊕)
   ======================================================================== */
function evalWaterRippleAt(xM) {
  const L = transversePhysics.ropeLength;
  const ripples = mediaLab.water.ripples;
  let sum = 0;
  for (let i = 0; i < ripples.length; i++) {
    const rp = ripples[i];
    const distTravel = rp.v * rp.age;
    const damp = Math.exp(-0.36 * rp.age);
    if (damp < 0.015) continue;

    // Panjang gelombang riak ikut memanjang saat air makin dalam (λ ∝ v = √gh)
    const lambdaR = Math.max(0.75, Math.min(2.6, rp.v * 0.54));
    const kLocal = (2 * Math.PI) / lambdaR;
    const wPacket = lambdaR * 0.58;
    const fadeIn = Math.min(1, rp.age / 0.14);

    // Cekungan awal saat batu menumbuk permukaan air (menekan ke bawah dulu secara alami)
    const r0 = Math.abs(xM - rp.x0);
    const impactDip = -0.95 * Math.exp(-rp.age * 5.2) * Math.exp(-(r0 * r0) / 0.14);

    const evalPacket = (r) => {
      const dr = r - distTravel;
      if (Math.abs(dr) > wPacket * 3.0) return 0;
      return -Math.exp(-(dr * dr) / (2 * wPacket * wPacket)) * Math.cos(kLocal * dr);
    };

    let val = impactDip + fadeIn * evalPacket(r0);
    const sign = appState.endBoundary === 'fixed' ? -1 : 1;
    val += 0.45 * fadeIn * sign * evalPacket(xM + rp.x0);
    val += 0.45 * fadeIn * sign * evalPacket(2 * L - xM - rp.x0);
    sum += rp.amp * damp * val;
  }
  const maxAmp = mediaLab.water.depth === 'shallow' ? 1.15 : 1.55;
  return Math.max(-maxAmp, Math.min(maxAmp, sum));
}

function evalWaterVelocityAt(xM) {
  const eps = 0.015;
  const ripples = mediaLab.water.ripples;
  if (ripples.length === 0) return 0;
  for (let i = 0; i < ripples.length; i++) ripples[i].age += eps;
  const yPlus = evalWaterRippleAt(xM);
  for (let i = 0; i < ripples.length; i++) ripples[i].age -= eps * 2;
  const yMinus = evalWaterRippleAt(xM);
  for (let i = 0; i < ripples.length; i++) ripples[i].age += eps;
  return (yPlus - yMinus) / (2 * eps);
}

function evalGuitarStringAt(xM, sIdx = mediaLab.guitar.activeString) {
  const L = transversePhysics.ropeLength;
  const g = mediaLab.guitar;
  const xc = Math.max(0, Math.min(L, xM));
  if (xc <= 0.001 || xc >= L - 0.001) return 0;

  if (g.draggingPluck && sIdx === g.activeString) {
    const px = Math.max(0.5, Math.min(L - 0.5, g.pluckX));
    return xc <= px ? g.pluckY * (xc / px) : g.pluckY * ((L - xc) / (L - px));
  }

  const n = g.harmonic || 1;
  if (appState.simMode === 'explore' && sIdx === g.activeString) {
    const t = transversePhysics.simTime;
    if (t === 0 && !transversePhysics.playing) return 0;
    const omega = 2 * Math.PI * transversePhysics.f;
    return transversePhysics.A * Math.sin((n * Math.PI * xc) / L) * Math.cos(omega * t);
  }

  const env = g.stringEnv[sIdx] || 0;
  if (env <= 0.003) return 0;
  const phase = g.stringPhase[sIdx] || 0;
  const baseAmp = env * Math.max(0.55, Math.min(1.1, transversePhysics.A * 0.78));
  return baseAmp * (Math.sin((n * Math.PI * xc) / L) * Math.cos(phase) + 0.18 * Math.sin(((n + 1) * Math.PI * xc) / L) * Math.cos(phase * 1.9));
}

function evalGuitarVelocityAt(xM, sIdx = mediaLab.guitar.activeString) {
  const L = transversePhysics.ropeLength;
  const g = mediaLab.guitar;
  const xc = Math.max(0, Math.min(L, xM));
  if (xc <= 0.001 || xc >= L - 0.001 || (g.draggingPluck && sIdx === g.activeString)) return 0;
  const n = g.harmonic || 1;
  const omega = 2 * Math.PI * transversePhysics.f;
  if (appState.simMode === 'explore' && sIdx === g.activeString) {
    if (transversePhysics.simTime === 0 && !transversePhysics.playing) return 0;
    return -transversePhysics.A * omega * Math.sin((n * Math.PI * xc) / L) * Math.sin(omega * transversePhysics.simTime);
  }
  const env = g.stringEnv[sIdx] || 0;
  if (env <= 0.003) return 0;
  const baseAmp = env * Math.max(0.55, Math.min(1.1, transversePhysics.A * 0.78));
  return -baseAmp * omega * Math.sin((n * Math.PI * xc) / L) * Math.sin(g.stringPhase[sIdx] || 0);
}

function evalUltrasonicAt(xM) {
  const us = mediaLab.ultrasonic;
  const d = us.targetDist;
  if (xM > d) return 0;

  if (appState.simMode === 'explore') {
    const p = longitudinalPhysics;
    if (p.simTime === 0 && !p.playing) return 0;
    const wf = p.frontX || 0;
    if (xM > wf) return 0;
    const env = smoothRamp(wf - xM, 0.35);
    const refEnv = smoothRamp(wf - (2 * d - xM), 0.45);
    const inc = p.A * Math.sin(p.k * xM - p.omega * p.simTime);
    const sign = appState.endBoundary === 'free' ? 1 : -1;
    const ref = sign * p.A * Math.sin(p.k * (2 * d - xM) - p.omega * p.simTime);
    return env * 0.58 * (inc + refEnv * ref);
  }

  let sum = 0;
  for (let i = 0; i < us.pulses.length; i++) {
    const p = us.pulses[i];
    const xc = p.v * p.age - p.halfWidth;
    const distOut = xM - xc;
    if (Math.abs(distOut) <= p.halfWidth) {
      sum += p.amp * 0.5 * (1 + Math.cos((Math.PI * distOut) / p.halfWidth));
    }
    const sign = appState.endBoundary === 'free' ? 1 : -1;
    const distRef = (2 * p.d - xM) - xc;
    if (Math.abs(distRef) <= p.halfWidth) {
      sum += sign * p.amp * 0.5 * (1 + Math.cos((Math.PI * distRef) / p.halfWidth));
    }
  }
  return sum;
}

function evalUltrasonicVelocityAt(xM) {
  const us = mediaLab.ultrasonic;
  if (xM > us.targetDist) return 0;
  if (appState.simMode === 'explore') {
    const p = longitudinalPhysics;
    if (p.simTime === 0 && !p.playing) return 0;
    const wf = p.frontX || 0;
    if (xM > wf) return 0;
    const vInc = -p.A * p.omega * Math.cos(p.k * xM - p.omega * p.simTime);
    const sign = appState.endBoundary === 'free' ? 1 : -1;
    const refEnv = smoothRamp(wf - (2 * us.targetDist - xM), 0.45);
    const vRef = -sign * p.A * p.omega * Math.cos(p.k * (2 * us.targetDist - xM) - p.omega * p.simTime);
    return 0.58 * (vInc + refEnv * vRef);
  }
  let sum = 0;
  for (let i = 0; i < us.pulses.length; i++) {
    const p = us.pulses[i];
    const xc = p.v * p.age - p.halfWidth;
    const distOut = xM - xc;
    if (Math.abs(distOut) <= p.halfWidth) {
      sum += p.amp * 0.5 * (Math.PI / p.halfWidth) * p.v * Math.sin((Math.PI * distOut) / p.halfWidth);
    }
    const sign = appState.endBoundary === 'free' ? 1 : -1;
    const distRef = (2 * p.d - xM) - xc;
    if (Math.abs(distRef) <= p.halfWidth) {
      sum += sign * p.amp * 0.5 * (Math.PI / p.halfWidth) * p.v * Math.sin((Math.PI * distRef) / p.halfWidth);
    }
  }
  return sum;
}

function evalActiveMediaDisp(xM, waveFrontX) {
  if (appState.simMode === 'mission') {
    const mediaId = getCurrentMediaMeta().id;
    const raw = getActivePhysics().displacementAt(xM, getActivePhysics().simTime, waveFrontX);
    if (mediaId === 'water') {
      const scale = mediaLab.water.depth === 'shallow' ? 0.68 : 0.88;
      return raw * scale;
    }
    return raw;
  }
  const mediaId = getCurrentMediaMeta().id;
  if (mediaId === 'water') {
    if (appState.simMode === 'explore' && transversePhysics.playing) {
      const scale = mediaLab.water.depth === 'shallow' ? 0.68 : 0.88;
      return transversePhysics.displacementAt(xM, transversePhysics.simTime, waveFrontX) * scale;
    }
    return evalWaterRippleAt(xM);
  }
  if (mediaId === 'guitar') return evalGuitarStringAt(xM, mediaLab.guitar.activeString);
  if (mediaId === 'ultrasonic') return evalUltrasonicAt(xM);
  return getActivePhysics().displacementAt(xM, getActivePhysics().simTime, waveFrontX);
}

function evalActiveMediaVel(xM, waveFrontX) {
  if (appState.simMode === 'mission') {
    const mediaId = getCurrentMediaMeta().id;
    const raw = appState.activeLevel === 1
      ? transversePhysics.verticalVelocityAt(xM, transversePhysics.simTime, waveFrontX)
      : longitudinalPhysics.horizontalVelocityAt(xM, longitudinalPhysics.simTime, waveFrontX);
    if (mediaId === 'water') {
      const scale = mediaLab.water.depth === 'shallow' ? 0.68 : 0.88;
      return raw * scale;
    }
    return raw;
  }
  const mediaId = getCurrentMediaMeta().id;
  if (mediaId === 'water') {
    if (appState.simMode === 'explore' && transversePhysics.playing) {
      const scale = mediaLab.water.depth === 'shallow' ? 0.68 : 0.88;
      return transversePhysics.verticalVelocityAt(xM, transversePhysics.simTime, waveFrontX) * scale;
    }
    return evalWaterVelocityAt(xM);
  }
  if (mediaId === 'guitar') return evalGuitarVelocityAt(xM, mediaLab.guitar.activeString);
  if (mediaId === 'ultrasonic') return evalUltrasonicVelocityAt(xM);
  return appState.activeLevel === 1
    ? transversePhysics.verticalVelocityAt(xM, transversePhysics.simTime, waveFrontX)
    : longitudinalPhysics.horizontalVelocityAt(xM, longitudinalPhysics.simTime, waveFrontX);
}

function stepSpecialMediaPhysics(dt) {
  const mediaId = getCurrentMediaMeta().id;
  const d = Math.min(dt, 0.05) * appState.animSpeed;

  if (mediaId === 'water') {
    const wLab = mediaLab.water;
    const L = transversePhysics.ropeLength;
    for (let i = wLab.stones.length - 1; i >= 0; i--) {
      const st = wLab.stones[i];
      if (!st.splashed) {
        st.vy += 1.65;
        st.y += st.vy;
        if (st.y >= wLab.eqY) {
          st.splashed = true;
          st.splashT = 0;
          wLab.ripples.push({
            x0: st.xM,
            age: 0,
            amp: Math.max(0.55, transversePhysics.A * 0.88),
            v: transversePhysics.v,
          });
          audio.playWaterDrop();
        }
      } else {
        st.splashT += d * 2.4;
        if (st.splashT >= 1) wLab.stones.splice(i, 1);
      }
    }
    // Mode explore (Aliran Deras) langsung mengalirkan pancuran kontinu ke permukaan air (bukan tetes satu-satu!)
    for (let i = wLab.ripples.length - 1; i >= 0; i--) {
      wLab.ripples[i].age += d;
      wLab.ripples[i].v = transversePhysics.v;
      if (wLab.ripples[i].age > 7.5) wLab.ripples.splice(i, 1);
    }
  } else if (mediaId === 'guitar') {
    const g = mediaLab.guitar;
    for (let s = 0; s < 3; s++) {
      if (g.draggingPluck && s === g.activeString) continue;
      if (g.stringEnv[s] > 0.002) {
        const sSpeed = 1.6 + s * 1.1; // senar tipis bergetar lebih cepat sesuai Hukum Melde!
        g.stringPhase[s] += 2 * Math.PI * sSpeed * d;
        g.stringEnv[s] *= Math.exp(-1.1 * d);
        if (g.stringEnv[s] < 0.003) g.stringEnv[s] = 0;
      }
    }
    // Di mode Stasioner (PLAY), tempo petikan mengikuti periode T = 1/f, volume mengikuti Amplitudo A, & nada mengikuti v & harmonik!
    if (appState.simMode === 'explore' && transversePhysics.playing) {
      g.stasionerAudioTimer += d;
      const pluckInterval = Math.max(0.38, Math.min(1.8, 1 / Math.max(0.3, transversePhysics.f)));
      if (g.stasionerAudioTimer >= pluckInterval) {
        g.stasionerAudioTimer = 0;
        const ampScale = Math.max(0.3, Math.min(1.25, transversePhysics.A / 1.1));
        audio.playGuitarPluck(getGuitarAudioInfo(g.activeString).hz, ampScale);
      }
    } else {
      g.stasionerAudioTimer = 0;
    }
  } else if (mediaId === 'sound') {
    if (mediaLab.sound.pulseGlow > 0) {
      mediaLab.sound.pulseGlow = Math.max(0, mediaLab.sound.pulseGlow - d * 1.8);
    }
  } else if (mediaId === 'ultrasonic') {
    const us = mediaLab.ultrasonic;
    for (let i = us.pulses.length - 1; i >= 0; i--) {
      const p = us.pulses[i];
      p.age += d;
      const travel = p.v * p.age;
      if (!p.hitTarget && travel >= p.d) {
        p.hitTarget = true;
        us.echoHit = true;
        audio.playUiClick(820);
      }
      if (!p.done && travel >= 2 * p.d) {
        p.done = true;
        us.echoActive = false;
        us.measuredDt = (2 * p.d) / p.v;
        us.measuredDist = (p.v * us.measuredDt) / 2;
        audio.playSensorPing();
        renderMediaLabStrip();
      }
      if (travel > 2 * p.d + p.halfWidth * 2.5) {
        us.pulses.splice(i, 1);
      }
    }
    if (us.echoActive) {
      us.echoElapsed += d;
      const badge = document.getElementById('us-echo-badge');
      if (badge) badge.textContent = `⏱ Mengukur gema... Δt = ${fmtId(us.echoElapsed, 2)} s`;
    }
  }
}

function getGuitarAudioInfo(sIdx = mediaLab.guitar.activeString) {
  const st = GUITAR_STRINGS[sIdx] || GUITAR_STRINGS[1];
  const n = mediaLab.guitar.harmonic || 1;
  // Nada ikut naik/turun saat Cepat Rambat v (tegangan senar) diubah sesuai fₙ = n·v/(2L)
  const vRatio = sIdx === mediaLab.guitar.activeString ? Math.max(0.5, Math.min(2.0, transversePhysics.v / st.v)) : 1;
  const hz = Math.round(st.hz * n * vRatio);
  return { hz, note: n === 1 ? st.note : `${st.note} (H${n})`, name: st.name };
}

function getSoundAudioInfo() {
  const fNorm = Math.max(0, Math.min(1, (longitudinalPhysics.f - 0.4) / 1.6));
  const aNorm = Math.max(0, Math.min(1, (longitudinalPhysics.A - 0.04) / 0.24));
  const freqHz = Math.round(140 + fNorm * 520);
  const db = Math.round(45 + aNorm * 50);
  const pitchLbl = freqHz < 260 ? 'Rendah (Bass)' : freqHz > 460 ? 'Tinggi' : 'Sedang';
  return { freqHz, db, pitchLbl, aNorm };
}

function dropWaterStone(canvasX = null) {
  const wLab = mediaLab.water;
  const L = transversePhysics.ropeLength;
  const span = Math.max(10, wLab.endX - wLab.startX);
  const faucetX = wLab.startX + 26;
  const dropCanvasX = canvasX !== null ? Math.max(wLab.startX + 12, Math.min(wLab.endX - 12, canvasX)) : faucetX;
  const xM = Math.max(0.3, Math.min(L - 0.3, ((dropCanvasX - wLab.startX) / span) * L));
  const startY = canvasX !== null ? Math.max(84, wLab.eqY - 76) : wLab.eqY - 62;
  wLab.stones.push({ xM, canvasX: dropCanvasX, y: startY, vy: 1.1, splashed: false, splashT: 0 });
}

function setWaterDepth(depthKey) {
  const preset = WATER_DEPTH_PRESETS[depthKey];
  if (!preset) return;
  mediaLab.water.depth = depthKey;
  transversePhysics.v = preset.v;
  if (typeof recordPhysicsEffect === 'function') {
    recordPhysicsEffect(['h', 'v'], `Kedalaman ${preset.label} (${tex(`h = ${fmtId(preset.h, 2)}\\;\\text{m}`, `h = ${fmtId(preset.h, 2)} m`)}) → sesuai ${tex('v = \\sqrt{g\\,h}', 'v = √(gh)')}, riak merambat ${depthKey === 'deep' ? 'paling cepat & lebar' : depthKey === 'shallow' ? 'lebih lambat & sempit' : 'sedang'}!`);
  }
  updateLivePhysicsUI();
  renderMediaLabStrip();
}

function selectGuitarString(sIdx, pluckNow = true) {
  const idx = Math.max(0, Math.min(2, Number(sIdx) || 0));
  const st = GUITAR_STRINGS[idx];
  mediaLab.guitar.activeString = idx;
  transversePhysics.v = st.v;
  const n = mediaLab.guitar.harmonic || 1;
  transversePhysics.f = Number(((n * st.v) / (2 * transversePhysics.ropeLength)).toFixed(1));
  if (typeof recordPhysicsEffect === 'function') {
    recordPhysicsEffect(['mu', 'v', 'f'], `Senar ${st.name} dipilih → Hukum Melde ${tex('v = \\sqrt{\\frac{F}{\\mu}}', 'v = √(F/μ)')} menghasilkan ${tex(`v = ${fmtId(st.v, 1)}\\;\\text{m/s}`, `v = ${fmtId(st.v, 1)} m/s`)} & nada ${st.note} (${Math.round(st.hz * n)} Hz)!`);
  }
  if (pluckNow) pluckGuitarCenter(1.0, idx);
  updateLivePhysicsUI();
  renderMediaLabStrip();
}

function applyGuitarHarmonic(n) {
  const harm = Math.max(1, Math.min(3, Number(n) || 1));
  const st = GUITAR_STRINGS[mediaLab.guitar.activeString] || GUITAR_STRINGS[1];
  mediaLab.guitar.harmonic = harm;
  appState.endBoundary = 'fixed';
  transversePhysics.v = st.v;
  transversePhysics.f = Number(((harm * st.v) / (2 * transversePhysics.ropeLength)).toFixed(1));
  transversePhysics.A = 1.0;
  if (typeof recordPhysicsEffect === 'function') {
    recordPhysicsEffect(['n', 'f'], `Harmonik ${tex(`n = ${harm}`, `n = ${harm}`)} → frekuensi ${tex('f_n = \\frac{n\\,v}{2L}', 'fₙ = nv/2L')} naik menjadi ${harm}× nada dasar & jumlah perut bertambah!`);
  }
  setSimMode('explore');
  transversePhysics.playing = true;
  audio.playGuitarPluck(getGuitarAudioInfo(mediaLab.guitar.activeString).hz);
  updateLivePhysicsUI();
  renderMediaLabStrip();
}

function pluckGuitarCenter(ampScale = 1.0, sIdx = mediaLab.guitar.activeString) {
  const idx = Math.max(0, Math.min(2, Number(sIdx)));
  const g = mediaLab.guitar;
  g.activeString = idx;
  g.stringEnv[idx] = Math.max(0.55, Math.min(1.25, ampScale));
  g.stringPhase[idx] = 0;
  audio.playGuitarPluck(getGuitarAudioInfo(idx).hz);
}

function playSoundPreset(presetKey) {
  // Tombol uji bunyi pendek 0,55 detik (tidak bising terus-menerus!) + langsung memperlihatkan perubahan rapatan udara!
  const presets = {
    low: { f: 0.6, A: 0.18 },
    mid: { f: 1.1, A: 0.18 },
    high: { f: 1.7, A: 0.15 },
  };
  if (presets[presetKey]) {
    mediaLab.sound.preset = presetKey;
    longitudinalPhysics.f = presets[presetKey].f;
    longitudinalPhysics.A = presets[presetKey].A;
    longitudinalPhysics.enforceSafeAmplitude();
  }
  const sInfo = getSoundAudioInfo();
  mediaLab.sound.pulseGlow = 1.0;
  audio.playSoundSample(sInfo.freqHz, sInfo.aNorm);
  if (typeof recordPhysicsEffect === 'function') {
    recordPhysicsEffect(['f', 'A'], `Uji Nada ${sInfo.pitchLbl} (${sInfo.freqHz} Hz, ${sInfo.db} dB) — f mengatur tinggi nada, A mengatur kekerasan bunyi!`);
  }
  if (appState.simMode === 'explore') {
    longitudinalPhysics.playing = true;
  } else if (appState.simMode === 'pulse') {
    longitudinalPhysics.playing = true;
    pulseRuntime.launch(2);
  }
  updateLivePhysicsUI();
  renderMediaLabStrip();
}

function triggerUltrasonicEcho() {
  const us = mediaLab.ultrasonic;
  const p = longitudinalPhysics;
  us.pulses = [{
    age: 0,
    v: p.v,
    d: us.targetDist,
    halfWidth: Math.max(0.45, Math.min(0.85, p.lambda * 0.3)),
    amp: Math.min(0.22, Math.max(0.14, p.A)),
    hitTarget: false,
    done: false,
  }];
  us.echoActive = true;
  us.echoElapsed = 0;
  us.echoHit = false;
  us.measuredDt = null;
  us.measuredDist = null;
  if (appState.simMode === 'explore') {
    setSimMode('pulse');
  }
  p.playing = true;
  audio.playSensorPing();
  if (typeof recordPhysicsEffect === 'function') {
    const dtEst = (2 * us.targetDist) / Math.max(0.5, p.v);
    recordPhysicsEffect(['d', 'dt'], `Pulsa sonar ditembakkan ke ${tex(`d = ${fmtId(us.targetDist, 2)}\\;\\text{m}`, `d = ${fmtId(us.targetDist, 2)} m`)} → gema balik butuh ${tex(`\\Delta t = \\frac{2d}{v} = ${fmtId(dtEst, 2)}\\;\\text{s}`, `Δt = ${fmtId(dtEst, 2)} s`)}!`);
  }
  updateLivePhysicsUI();
  renderMediaLabStrip();
}

function renderMediaLabStrip() {
  const strip = document.getElementById('media-lab-strip');
  if (!strip) return;
  if (appState.simMode === 'mission') {
    strip.hidden = true;
    return;
  }
  const media = getCurrentMediaMeta();
  if (media.id === 'rope' || media.id === 'slinky') {
    strip.hidden = true;
    return;
  }
  strip.hidden = false;

  if (media.id === 'water') {
    const cur = mediaLab.water.depth;
    const p = WATER_DEPTH_PRESETS[cur];
    strip.innerHTML = `
      <span class="lab-strip-label">💧 Kedalaman (${tex('v = \\sqrt{g\\,h}', 'v = √gh')}):</span>
      <button type="button" class="lab-pill ${cur === 'shallow' ? 'lab-pill--active' : ''}" data-action="water-depth" data-depth="shallow">Dangkal</button>
      <button type="button" class="lab-pill ${cur === 'medium' ? 'lab-pill--active' : ''}" data-action="water-depth" data-depth="medium">Sedang</button>
      <button type="button" class="lab-pill ${cur === 'deep' ? 'lab-pill--active' : ''}" data-action="water-depth" data-depth="deep">Dalam</button>
      <button type="button" class="lab-pill lab-pill--action" data-action="water-drop">💧 Teteskan Air</button>
      <span class="lab-readout-badge">${tex(`h = ${fmtId(p.h, 2)}\\;\\text{m}`, `h = ${fmtId(p.h, 2)} m`)}</span>
    `;
  } else if (media.id === 'guitar') {
    const sIdx = mediaLab.guitar.activeString;
    const h = mediaLab.guitar.harmonic;
    const info = getGuitarAudioInfo(sIdx);
    strip.innerHTML = `
      <span class="lab-strip-label">🎸 Senar:</span>
      <button type="button" class="lab-pill ${sIdx === 0 ? 'lab-pill--active' : ''}" data-action="guitar-string" data-string="0">Bas (Tebal)</button>
      <button type="button" class="lab-pill ${sIdx === 1 ? 'lab-pill--active' : ''}" data-action="guitar-string" data-string="1">Sedang</button>
      <button type="button" class="lab-pill ${sIdx === 2 ? 'lab-pill--active' : ''}" data-action="guitar-string" data-string="2">Tipis</button>
      <button type="button" class="lab-pill ${h === 2 ? 'lab-pill--active' : ''}" data-action="guitar-harmonic" data-harm="${h === 2 ? 1 : 2}">Harmonik ${tex(`n=${h}`, `n=${h}`)}</button>
      <span class="lab-readout-badge" id="guitar-note-badge">♪ ${info.note} (${info.hz} Hz)</span>
    `;
  } else if (media.id === 'sound') {
    const sInfo = getSoundAudioInfo();
    const cur = mediaLab.sound.preset;
    strip.innerHTML = `
      <span class="lab-strip-label">🔊 Uji Nada (0,5s):</span>
      <button type="button" class="lab-pill ${cur === 'low' ? 'lab-pill--active' : ''}" data-action="sound-preset" data-preset="low">Bass</button>
      <button type="button" class="lab-pill ${cur === 'mid' ? 'lab-pill--active' : ''}" data-action="sound-preset" data-preset="mid">Sedang</button>
      <button type="button" class="lab-pill ${cur === 'high' ? 'lab-pill--active' : ''}" data-action="sound-preset" data-preset="high">Tinggi</button>
      <button type="button" class="lab-pill lab-pill--action" data-action="sound-preset" data-preset="current">🎵 Dengar</button>
      <span class="lab-readout-badge" id="sound-live-badge">${sInfo.db} dB • ${sInfo.freqHz} Hz</span>
    `;
  } else if (media.id === 'ultrasonic') {
    const us = mediaLab.ultrasonic;
    const readout = us.measuredDist !== null
      ? `${tex(`\\Delta t = ${fmtId(us.measuredDt, 2)}\\;\\text{s} \\Rightarrow d = \\frac{v\\cdot\\Delta t}{2} = ${fmtId(us.measuredDist, 2)}\\;\\text{m}`, `Δt = ${fmtId(us.measuredDt, 2)} s → d = ${fmtId(us.measuredDist, 2)} m`)}`
      : us.echoActive
        ? `⏱ Mengukur gema... ${tex(`\\Delta t = ${fmtId(us.echoElapsed, 2)}\\;\\text{s}`, `Δt = ${fmtId(us.echoElapsed, 2)} s`)}`
        : `Objek di ${tex(`d = ${fmtId(us.targetDist, 2)}\\;\\text{m}`, `d = ${fmtId(us.targetDist, 2)} m`)} (geser ↔)`;
    strip.innerHTML = `
      <button type="button" class="lab-pill lab-pill--action" data-action="us-measure">📡 Pancarkan Sonar</button>
      <span class="lab-readout-badge" id="us-echo-badge">${readout}</span>
    `;
  }
  renderAutoKaTeX(strip);
}

/* ------------------------------------------------------------------------
   TOPIK 1 – MEDIA 2: AIR KOLAM (PERAHU KERTAS + RIAK 2-ARAH + KEDALAMAN)
   ------------------------------------------------------------------------ */
function drawWaterPondSimulation(ctx, w, h, time, waveFrontX) {
  drawSkyAndClouds(ctx, w, h, time);
  drawHillsAndRiver(ctx, w, h, time, false);

  const L = transversePhysics.ropeLength;
  const opts = appState.visualOpts;
  const startX = Math.max(76, w * 0.09);
  const endX = w - Math.max(76, w * 0.09);
  const span = Math.max(200, endX - startX);
  const eqY = h * 0.48;
  const pxPerMeter = Math.min(28, Math.max(18, h * 0.056));
  const depthCfg = WATER_DEPTH_PRESETS[mediaLab.water.depth] || WATER_DEPTH_PRESETS.medium;
  const floorY = depthCfg.isDeep ? h + 14 : Math.min(h - 32, eqY + depthCfg.floorOffset);

  mediaLab.water.startX = startX;
  mediaLab.water.endX = endX;
  mediaLab.water.eqY = eqY;

  const xToCanvas = (xm) => startX + (xm / L) * span;
  const yToCanvas = (ym) => eqY - ym * pxPerMeter;

  // 1. Bibir belakang kolam: tepian rumput hijau alami, batu kali & alang-alang (TANPA biru statis di belakang ombak!)
  ctx.save();
  const farRimY = eqY - 20;

  // Tepian tanah & rumput hijau di seberang belakang kolam (di belakang ombak air, supaya lembah ombak tidak memperlihatkan air statis palsu!)
  ctx.beginPath();
  ctx.moveTo(startX - 14, eqY + 24);
  ctx.lineTo(startX - 14, eqY - 2);
  ctx.quadraticCurveTo(w * 0.5, farRimY - 12, endX + 14, eqY - 2);
  ctx.lineTo(endX + 14, eqY + 24);
  ctx.closePath();
  const farBankGrad = ctx.createLinearGradient(0, farRimY - 12, 0, eqY + 20);
  farBankGrad.addColorStop(0, '#72c456');
  farBankGrad.addColorStop(0.55, '#549e3d');
  farBankGrad.addColorStop(1, '#7c5a3a');
  ctx.fillStyle = farBankGrad;
  ctx.fill();

  // Garis tepi atas tanggul belakang kolam
  ctx.beginPath();
  ctx.moveTo(startX - 14, eqY - 2);
  ctx.quadraticCurveTo(w * 0.5, farRimY - 12, endX + 14, eqY - 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Batu-batu kali alami berjajar di bibir belakang kolam
  const rimStones = [0.12, 0.24, 0.38, 0.62, 0.76, 0.88];
  rimStones.forEach((u, idx) => {
    const sx = startX + u * span;
    const arch = 4 * u * (1 - u);
    const sy = eqY - 4 - arch * 16;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 14 + (idx % 3) * 4, 6.5 + (idx % 2) * 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = idx % 2 === 0 ? '#a8b2ad' : '#8d9993';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  });

  // Tanaman air / alang-alang di tepi belakang kiri & kanan
  const drawReeds = (rx, ry, dir) => {
    const sway = Math.sin(time * 2.2 + rx * 0.05) * 3;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(rx + b * 7, ry + 4);
      ctx.quadraticCurveTo(rx + b * 9 + sway * 0.6, ry - 20, rx + b * 12 + dir * 6 + sway, ry - 38 - Math.abs(b) * 5);
      ctx.strokeStyle = '#3f872b';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // Bulir cokelat (cattail)
    ctx.beginPath();
    ctx.ellipse(rx + dir * 5 + sway, ry - 32, 3.6, 8.5, dir * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#7c4a26';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  };
  drawReeds(startX + 14, eqY - 12, 1);
  drawReeds(endX - 18, eqY - 12, -1);

  // 2. Dasar pasir/kerikil kolam (Dangkal & Sedang; saat Dalam air membentang penuh sampai dasar kanvas!)
  if (!depthCfg.isDeep) {
    const sandGrad = ctx.createLinearGradient(0, floorY, 0, h);
    sandGrad.addColorStop(0, '#dfc08d');
    sandGrad.addColorStop(1, '#b58d58');
    ctx.fillStyle = sandGrad;
    ctx.fillRect(startX - 16, floorY, span + 32, h - floorY + 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(startX - 14, floorY);
    ctx.lineTo(endX + 14, floorY);
    ctx.stroke();

    for (let k = 0; k < 9; k++) {
      const px = startX + 34 + (k / 8) * (span - 68);
      const py = floorY + 12 + (k % 3) * 6;
      ctx.beginPath();
      ctx.ellipse(px, py, 9 + (k % 3) * 3, 4.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? '#a88459' : '#967652';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(59,35,20,0.45)';
      ctx.stroke();
    }
  }
  ctx.restore();

  const isMission = appState.simMode === 'mission';
  const isContinuousStream = appState.simMode === 'explore' && transversePhysics.playing;
  const getWaterY = (xm) => {
    if (isMission || isContinuousStream) {
      return transversePhysics.displacementAt(xm, transversePhysics.simTime, waveFrontX) * (depthCfg.label === 'Dangkal' ? 0.68 : 0.88);
    }
    return evalWaterRippleAt(xm);
  };

  const samples = 170;
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const xm = (i / samples) * L;
    const ym = getWaterY(xm);
    pts.push({ xm, ym, x: xToCanvas(xm), y: Math.min(floorY - 6, yToCanvas(ym)) });
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(startX - 6, floorY);
  ctx.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.lineTo(endX + 6, floorY);
  ctx.closePath();

  const waterGrad = ctx.createLinearGradient(0, eqY - 36, 0, Math.min(h, floorY));
  waterGrad.addColorStop(0, depthCfg.cTop);
  waterGrad.addColorStop(0.5, depthCfg.cMid);
  waterGrad.addColorStop(1, depthCfg.cBot);
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Sinar cahaya bawah air halus khusus mode Dalam agar benar-benar terasa dalam
  if (depthCfg.isDeep) {
    ctx.save();
    ctx.fillStyle = 'rgba(186, 238, 255, 0.08)';
    for (let r = 0; r < 3; r++) {
      const rx = startX + span * (0.2 + r * 0.28);
      ctx.beginPath();
      ctx.moveTo(rx - 18, eqY + 8);
      ctx.lineTo(rx + 18, eqY + 8);
      ctx.lineTo(rx + 64, h);
      ctx.lineTo(rx - 44, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Kilau permukaan air cair (bukan garis pipa tebal seperti tali!)
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y + 8) : ctx.lineTo(p.x, p.y + 8)));
  ctx.strokeStyle = 'rgba(210, 248, 255, 0.28)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y + 18) : ctx.lineTo(p.x, p.y + 18)));
  ctx.strokeStyle = 'rgba(186, 240, 255, 0.16)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y + 1.5) : ctx.lineTo(p.x, p.y + 1.5)));
  ctx.strokeStyle = 'rgba(224, 250, 255, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = 'rgba(14, 74, 110, 0.68)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const depthX = endX - 34;
  const depthEndY = depthCfg.isDeep ? h - 54 : floorY - 4;
  drawArrow(ctx, depthX, eqY + 6, depthX, depthEndY, 'rgba(255,255,255,0.9)', true, 2);
  ctx.font = '700 11.5px Fredoka, Nunito, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(
    depthCfg.isDeep ? `h=${fmtId(depthCfg.h, 2)}m (Dalam)` : `h=${fmtId(depthCfg.h, 2)}m`,
    depthX - 8,
    (eqY + depthEndY) * 0.5 + 4
  );
  ctx.restore();

  // Tepi kolam alami melengkung (tanah berumput + batu kali bulat di kiri & kanan) agar air jelas berada DI DALAM KOLAM!
  ctx.save();
  const bankTop = eqY - 22;
  const drawPondBank = (isLeft) => {
    const edgeX = isLeft ? startX : endX;
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(-10, bankTop);
      ctx.quadraticCurveTo(edgeX * 0.72, bankTop - 4, edgeX + 4, eqY + 4);
      ctx.quadraticCurveTo(edgeX - 10, eqY + 72, edgeX - 4, h + 10);
      ctx.lineTo(-10, h + 10);
    } else {
      ctx.moveTo(w + 10, bankTop);
      ctx.quadraticCurveTo(w - (w - edgeX) * 0.72, bankTop - 4, edgeX - 4, eqY + 4);
      ctx.quadraticCurveTo(edgeX + 10, eqY + 72, edgeX + 4, h + 10);
      ctx.lineTo(w + 10, h + 10);
    }
    ctx.closePath();
    const earthGrad = ctx.createLinearGradient(0, bankTop, 0, h);
    earthGrad.addColorStop(0, '#9c6e46');
    earthGrad.addColorStop(0.45, '#7c5332');
    earthGrad.addColorStop(1, '#583920');
    ctx.fillStyle = earthGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Lapisan rumput hijau melengkung di atas tepi kolam
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(-10, bankTop - 6);
      ctx.quadraticCurveTo(edgeX * 0.6, bankTop - 14, edgeX + 6, eqY - 2);
      ctx.quadraticCurveTo(edgeX * 0.5, bankTop + 12, -10, bankTop + 12);
    } else {
      ctx.moveTo(w + 10, bankTop - 6);
      ctx.quadraticCurveTo(w - (w - edgeX) * 0.6, bankTop - 14, edgeX - 6, eqY - 2);
      ctx.quadraticCurveTo(w - (w - edgeX) * 0.5, bankTop + 12, w + 10, bankTop + 12);
    }
    ctx.closePath();
    ctx.fillStyle = '#6ec254';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Batu kali bulat besar di bibir air
    const bx = isLeft ? edgeX - 4 : edgeX + 4;
    ctx.beginPath();
    ctx.ellipse(bx, eqY + 2, 16, 10, isLeft ? 0.15 : -0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa59e';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  };
  drawPondBank(true);
  drawPondBank(false);

  // Daun teratai & bunga teratai kecil mengapung di tepi kiri & kanan kolam (ikut naik-turun bersama riak!)
  const drawLilyPad = (xm, withFlower) => {
    const lx = xToCanvas(xm);
    const ly = Math.min(floorY - 10, yToCanvas(evalWaterRippleAt(xm)));
    ctx.save();
    ctx.translate(lx, ly + 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 5.5, 0, 0.25, Math.PI * 2 - 0.15);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#48a842';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    if (withFlower) {
      ctx.beginPath();
      ctx.arc(-4, -5, 4.5, 0, Math.PI * 2);
      ctx.arc(4, -5, 4.5, 0, Math.PI * 2);
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f9a8d4';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -6, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();
    }
    ctx.restore();
  };
  drawLilyPad(0.75, true);
  drawLilyPad(5.85, false);
  ctx.restore();

  // Ikan koi oranye kecil berenang tenang di dalam kolam (membuat kolam terasa hidup & nyata!)
  ctx.save();
  const fishPhase = (time * 0.22) % 2;
  const fishDir = fishPhase < 1 ? 1 : -1;
  const fishU = fishDir === 1 ? fishPhase : 2 - fishPhase;
  const fishX = startX + 46 + fishU * (span - 92);
  const fishY = Math.min(floorY - 18, eqY + (depthCfg.isDeep ? 86 : 44) + Math.sin(time * 2.6) * 5);
  ctx.translate(fishX, fishY);
  ctx.scale(fishDir, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fb923c';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-18, -5.5);
  ctx.lineTo(-18, 5.5);
  ctx.closePath();
  ctx.fillStyle = '#fdba74';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6, -1.5, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();

  // Keran Air 2D Kartun Klasik (flens pipa, badan melengkung halus, kerah bertingkat, & putaran kupu-kupu merah!)
  ctx.save();
  const faucetX = startX + 26;
  const nozzleY = eqY - 72;
  const wallX = Math.max(12, startX - 28);
  const bankGrassY = eqY - 14;
  const bodyMidY = nozzleY - 26;
  const valveX = Math.round((wallX + faucetX) * 0.52);

  // 1. Tiang pipa pendek di tepi kolam tempat flens keran menempel
  const pipeGrad = ctx.createLinearGradient(wallX - 7, 0, wallX + 7, 0);
  pipeGrad.addColorStop(0, '#64748b');
  pipeGrad.addColorStop(0.4, '#cbd5e1');
  pipeGrad.addColorStop(1, '#475569');
  drawRoundedRect(ctx, wallX - 7, bodyMidY - 14, 14, bankGrassY - (bodyMidY - 14) + 4, 4);
  ctx.fillStyle = pipeGrad;
  ctx.fill();
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Flens dinding logam tempat pangkal keran terpasang
  drawRoundedRect(ctx, wallX + 2, bodyMidY - 12, 8.5, 24, 3.5);
  const flangeGrad = ctx.createLinearGradient(0, bodyMidY - 12, 0, bodyMidY + 12);
  flangeGrad.addColorStop(0, '#f1f5f9');
  flangeGrad.addColorStop(0.5, '#cbd5e1');
  flangeGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = flangeGrad;
  ctx.fill();
  ctx.stroke();

  // 2. Badan keran melengkung halus dengan perut membulat di bawah katup & moncong ke bawah
  ctx.beginPath();
  ctx.moveTo(wallX + 10, bodyMidY - 7);
  ctx.lineTo(valveX - 9, bodyMidY - 7);
  ctx.lineTo(valveX - 9, bodyMidY - 14);
  ctx.lineTo(valveX + 9, bodyMidY - 14);
  ctx.lineTo(valveX + 9, bodyMidY - 7);
  ctx.bezierCurveTo(faucetX - 1, bodyMidY - 7, faucetX + 7, bodyMidY - 1, faucetX + 7, nozzleY - 3);
  ctx.lineTo(faucetX - 6, nozzleY - 3);
  ctx.bezierCurveTo(faucetX - 6, bodyMidY + 7, valveX + 12, bodyMidY + 5, valveX + 6, bodyMidY + 10);
  ctx.bezierCurveTo(valveX - 2, bodyMidY + 15, wallX + 16, bodyMidY + 9, wallX + 10, bodyMidY + 7);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(0, bodyMidY - 14, 0, nozzleY);
  bodyGrad.addColorStop(0, '#e2e8f0');
  bodyGrad.addColorStop(0.45, '#94a3b8');
  bodyGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Kilap putih halus di punggung lengkungan moncong keran
  ctx.beginPath();
  ctx.moveTo(valveX + 11, bodyMidY - 4);
  ctx.bezierCurveTo(faucetX - 2, bodyMidY - 4, faucetX + 3, bodyMidY + 1, faucetX + 3, nozzleY - 7);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 3. Cincin mulut keran (ujung bawah)
  drawRoundedRect(ctx, faucetX - 8.5, nozzleY - 5, 18, 7, 3.5);
  const tipGrad = ctx.createLinearGradient(faucetX - 8.5, 0, faucetX + 9.5, 0);
  tipGrad.addColorStop(0, '#cbd5e1');
  tipGrad.addColorStop(0.45, '#f1f5f9');
  tipGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = tipGrad;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // 4. Kerah katup bertingkat & batang putaran
  drawRoundedRect(ctx, valveX - 13, bodyMidY - 19, 26, 6.5, 3);
  ctx.fillStyle = flangeGrad;
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(ctx, valveX - 8, bodyMidY - 23.5, 16, 4.5, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(valveX - 3.5, bodyMidY - 30, 7, 6.5);
  ctx.strokeRect(valveX - 3.5, bodyMidY - 30, 7, 6.5);

  // Tutup baut atas tipis di ujung batang katup
  drawRoundedRect(ctx, valveX - 4, bodyMidY - 41, 8, 4, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();
  ctx.stroke();

  // 5. Tuas putar kupu-kupu MERAH ikonik (persis gaya keran 2D klasik!)
  const handleY = bodyMidY - 34;
  ctx.beginPath();
  ctx.moveTo(valveX - 4, handleY - 4);
  ctx.bezierCurveTo(valveX - 13, handleY - 7, valveX - 21, handleY - 7, valveX - 21, handleY);
  ctx.bezierCurveTo(valveX - 21, handleY + 7, valveX - 13, handleY + 7, valveX - 4, handleY + 4);
  ctx.lineTo(valveX + 4, handleY + 4);
  ctx.bezierCurveTo(valveX + 13, handleY + 7, valveX + 21, handleY + 7, valveX + 21, handleY);
  ctx.bezierCurveTo(valveX + 21, handleY - 7, valveX + 13, handleY - 7, valveX + 4, handleY - 4);
  ctx.closePath();
  const redGrad = ctx.createLinearGradient(0, handleY - 7, 0, handleY + 7);
  redGrad.addColorStop(0, '#f87171');
  redGrad.addColorStop(0.45, '#dc2626');
  redGrad.addColorStop(1, '#991b1b');
  ctx.fillStyle = redGrad;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Bagian tengah pegangan kupu-kupu merah
  drawRoundedRect(ctx, valveX - 5.5, handleY - 5.5, 11, 11, 4);
  ctx.fillStyle = redGrad;
  ctx.fill();
  ctx.stroke();

  // Pancuran air mengalir DERAS kontinu saat mode Aliran Deras (explore + PLAY)
  if (isContinuousStream) {
    const streamTop = nozzleY + 2;
    const impactY = Math.min(floorY - 6, yToCanvas(getWaterY(0.25)));
    const streamW = 6 + Math.sin(time * 18) * 1.1;
    const sGrad = ctx.createLinearGradient(faucetX - streamW, 0, faucetX + streamW, 0);
    sGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
    sGrad.addColorStop(0.5, 'rgba(224, 247, 255, 0.96)');
    sGrad.addColorStop(1, 'rgba(14, 165, 233, 0.88)');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.moveTo(faucetX - streamW * 0.72, streamTop);
    ctx.lineTo(faucetX + streamW * 0.72, streamTop);
    ctx.lineTo(faucetX + streamW * 1.18, impactY);
    ctx.lineTo(faucetX - streamW * 1.18, impactY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(12, 74, 110, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Busa & cipratan deras terus-menerus di titik jatuh pancuran
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(faucetX, impactY, 16 + Math.sin(time * 14) * 3, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let k = -2; k <= 2; k++) {
      const pu = (time * 3.2 + (k + 2) * 0.21) % 1;
      const dx = k * (6 + pu * 11);
      const dy = -Math.sin(pu * Math.PI) * 18;
      ctx.beginPath();
      ctx.arc(faucetX + dx, impactY + dy, 2.6 * (1 - pu) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Tetesan air jatuh dari keran, cipratan tetes air ke udara, & cincin riak permukaan 3D
  if (mediaLab.water.stones.length > 0) {
    ctx.save();
    for (let i = 0; i < mediaLab.water.stones.length; i++) {
      const st = mediaLab.water.stones[i];
      if (!st.splashed) {
        // Bentuk tetesan air biru berkilau (teardrop)
        ctx.beginPath();
        ctx.moveTo(st.canvasX, st.y - 10);
        ctx.bezierCurveTo(st.canvasX + 8, st.y, st.canvasX + 7, st.y + 8, st.canvasX, st.y + 8);
        ctx.bezierCurveTo(st.canvasX - 7, st.y + 8, st.canvasX - 8, st.y, st.canvasX, st.y - 10);
        ctx.closePath();
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.lineWidth = 2.1;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(st.canvasX - 2, st.y + 1, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
      } else {
        const alpha = Math.max(0, 1 - st.splashT);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(st.canvasX, eqY - 2, 12 + st.splashT * 52, 4 + st.splashT * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(186, 244, 255, ${alpha.toFixed(2)})`;
        for (let d = -2; d <= 2; d++) {
          const dx = d * (8 + st.splashT * 18);
          const dy = -Math.sin(Math.min(1, st.splashT * 1.15) * Math.PI) * (28 - Math.abs(d) * 5);
          ctx.beginPath();
          ctx.arc(st.canvasX + dx, eqY + dy, 3.2 * alpha + 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  if (opts.masterLabels && opts.showEq) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(255, 252, 235, 0.62)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(startX, eqY);
    ctx.lineTo(endX, eqY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Perahu kertas di kanan (hanya naik-turun & miring di tempat — membuktikan energi pindah, materi tetap!)
  const boatX = xToCanvas(4.7);
  const boatYM = getWaterY(4.7);
  const boatY = Math.min(floorY - 14, yToCanvas(boatYM));
  const slope = (getWaterY(4.82) - getWaterY(4.58)) / 0.24;
  const tilt = Math.max(-0.35, Math.min(0.35, -slope * 0.25));

  ctx.save();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(boatX, eqY - 42);
  ctx.lineTo(boatX, Math.min(floorY - 4, eqY + 34));
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(boatX, boatY);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.lineTo(22, -2);
  ctx.lineTo(14, 10);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(0, -19);
  ctx.lineTo(10, -2);
  ctx.closePath();
  ctx.fillStyle = '#fef08a';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2 Pelampung daun teratai di kiri & tengah
  [1.6, 3.25].forEach((bxM, idx) => {
    const bx = xToCanvas(bxM);
    const by = Math.min(floorY - 10, yToCanvas(getWaterY(bxM)));
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(bx, by + 2, 12, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#53b859';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, by - 5, 5.8, 0, Math.PI * 2);
    ctx.fillStyle = idx === 0 ? '#ff6b6b' : '#9b72ef';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  if (!isMission && !isContinuousStream && mediaLab.water.ripples.length === 0 && mediaLab.water.stones.length === 0) {
    drawCalloutPill(ctx, w * 0.54, eqY - 62, '🚰 Klik keran (1 Tetes) atau pilih Aliran Deras + PLAY untuk pancuran kontinu!', '#fffaf0', INK);
  }

  return { startX, endX, eqY, scalePx: pxPerMeter, grabX: -999, grabY: -999 };
}

/* ------------------------------------------------------------------------
   TOPIK 1 – MEDIA 3: GITAR 3 SENAR (HUKUM MELDE v = √(F/μ) + 2 UJUNG TERIKAT)
   ------------------------------------------------------------------------ */
function drawGuitarStringSimulation(ctx, w, h, time, waveFrontX) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fff3db');
  bg.addColorStop(1, '#f0d7ad');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const L = transversePhysics.ropeLength;
  const opts = appState.visualOpts;
  const startX = Math.max(96, w * 0.12);
  const endX = w - Math.max(76, w * 0.095);
  const span = Math.max(180, endX - startX);
  const eqY = h * 0.54;
  const pxPerMeter = Math.min(28, Math.max(17, h * 0.056));

  mediaLab.guitar.startX = startX;
  mediaLab.guitar.endX = endX;
  mediaLab.guitar.eqY = eqY;
  mediaLab.guitar.pxPerMeter = pxPerMeter;

  const xToCanvas = (xm) => startX + (xm / L) * span;

  const noteInfo = getGuitarAudioInfo(mediaLab.guitar.activeString);
  const badge = document.getElementById('guitar-note-badge');
  if (badge) badge.textContent = `♪ ${noteInfo.note} (${noteInfo.hz} Hz)`;

  ctx.save();
  const bodyEndX = startX + span * 0.48;
  const bodyGrad = ctx.createLinearGradient(0, eqY - 134, 0, eqY + 134);
  bodyGrad.addColorStop(0, '#e8b66f');
  bodyGrad.addColorStop(0.5, '#d6974c');
  bodyGrad.addColorStop(1, '#b5742c');
  drawRoundedRect(ctx, startX - 64, eqY - 128, bodyEndX - (startX - 64), 256, 86);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const holeX = startX + span * 0.27;
  ctx.beginPath();
  ctx.arc(holeX, eqY, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#361e11';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f6d186';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(holeX, eqY, 68, 0, Math.PI * 2);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const neckTop = eqY - 56;
  const neckH = 112;
  drawRoundedRect(ctx, bodyEndX - 18, neckTop, endX - bodyEndX + 46, neckH, 10);
  ctx.fillStyle = '#4e3120';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  for (let f = 1; f <= 8; f++) {
    const fx = bodyEndX + ((endX - bodyEndX) * f) / 9;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(fx, neckTop + 3);
    ctx.lineTo(fx, neckTop + neckH - 3);
    ctx.stroke();
    if (f === 3 || f === 5 || f === 7) {
      ctx.beginPath();
      ctx.arc(fx - (endX - bodyEndX) / 18, eqY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#f8ebd0';
      ctx.fill();
    }
  }

  // Bridge (kiri) & Nut (kanan)
  drawRoundedRect(ctx, startX - 24, eqY - 60, 26, 120, 8);
  ctx.fillStyle = '#4a2b1a';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  drawRoundedRect(ctx, startX - 5, eqY - 52, 7, 104, 3);
  ctx.fillStyle = '#fff5dc';
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(ctx, endX - 4, neckTop - 2, 12, neckH + 4, 4);
  ctx.fillStyle = '#fff5dc';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();

  // Gambar KE-3 SENAR GITAR berbeda ketebalan (Bas/Tebal, Sedang, Tipis) — semuanya interaktif & terikat di 2 ujung!
  const isGuitarMission = appState.simMode === 'mission';
  GUITAR_STRINGS.forEach((st, sIdx) => {
    const baseY = eqY + st.dy;
    const isAct = sIdx === mediaLab.guitar.activeString;
    const samples = 120;
    const evalStrY = (xm) => (isGuitarMission && isAct
      ? transversePhysics.displacementAt(xm, transversePhysics.simTime, waveFrontX)
      : evalGuitarStringAt(xm, sIdx));

    ctx.save();
    // Efek selubung getaran senar gitar asli (blur transparan atas-bawah saat senar bergetar!)
    const vibStrength = isGuitarMission && isAct
      ? (transversePhysics.playing ? transversePhysics.A * 0.65 : 0)
      : (mediaLab.guitar.stringEnv[sIdx] || (appState.simMode === 'explore' && isAct && transversePhysics.playing ? transversePhysics.A * 0.75 : 0));
    if (vibStrength > 0.04 && !mediaLab.guitar.draggingPluck) {
      const harmN = mediaLab.guitar.harmonic || 1;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const xm = (i / 64) * L;
        const envY = vibStrength * Math.abs(Math.sin((harmN * Math.PI * xm) / L)) * pxPerMeter * 0.85;
        if (i === 0) ctx.moveTo(xToCanvas(xm), baseY - envY);
        else ctx.lineTo(xToCanvas(xm), baseY - envY);
      }
      for (let i = 64; i >= 0; i--) {
        const xm = (i / 64) * L;
        const envY = vibStrength * Math.abs(Math.sin((harmN * Math.PI * xm) / L)) * pxPerMeter * 0.85;
        ctx.lineTo(xToCanvas(xm), baseY + envY);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 224, 130, 0.28)';
      ctx.fill();
    }

    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const xm = (i / samples) * L;
      const ym = evalStrY(xm);
      const px = xToCanvas(xm);
      const py = baseY - ym * pxPerMeter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    if (isAct) {
      ctx.strokeStyle = 'rgba(255, 214, 96, 0.34)';
      ctx.lineWidth = st.thick + 9;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = st.thick + 3.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = st.color;
    ctx.lineWidth = st.thick;
    ctx.stroke();

    // Label singkat di sisi kiri tiap senar (Bas / Sedang / Tipis)
    ctx.font = isAct ? '800 10.5px Fredoka, Nunito, sans-serif' : '700 10px Nunito, sans-serif';
    ctx.fillStyle = isAct ? '#7c2d12' : 'rgba(59, 35, 20, 0.72)';
    ctx.textAlign = 'right';
    ctx.fillText(st.note, startX - 28, baseY + 4);
    ctx.restore();
  });

  // Not balok musik (♪ ♫) melayang keluar dari lubang suara gitar saat senar bergetar!
  const anyGuitarVib = mediaLab.guitar.stringEnv.some((e) => e > 0.04) || ((appState.simMode === 'explore' || isGuitarMission) && transversePhysics.playing);
  if (anyGuitarVib) {
    ctx.save();
    const notes = ['♪', '♫', '♪'];
    notes.forEach((glyph, idx) => {
      const u = (time * 0.75 + idx * 0.33) % 1;
      const nx = startX + span * 0.22 + Math.sin(time * 3 + idx * 2) * 16 + idx * 14;
      const ny = eqY - 20 - u * 92;
      const alpha = Math.sin(u * Math.PI);
      ctx.font = '700 20px Fredoka, Nunito, sans-serif';
      ctx.fillStyle = `rgba(180, 83, 9, ${alpha.toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText(glyph, nx, ny);
    });
    ctx.restore();
  }

  // Pik gitar oranye pada senar aktif
  const activeSt = GUITAR_STRINGS[mediaLab.guitar.activeString] || GUITAR_STRINGS[1];
  const actBaseY = eqY + activeSt.dy;
  const pickX = xToCanvas(mediaLab.guitar.draggingPluck ? mediaLab.guitar.pluckX : L * 0.36);
  const pickY = mediaLab.guitar.draggingPluck
    ? actBaseY - mediaLab.guitar.pluckY * pxPerMeter
    : actBaseY - evalGuitarStringAt(L * 0.36, mediaLab.guitar.activeString) * pxPerMeter;

  ctx.save();
  ctx.translate(pickX, pickY - 12);
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(-11, -5, -6, -12);
  ctx.quadraticCurveTo(0, -16, 6, -12);
  ctx.quadraticCurveTo(11, -5, 0, 12);
  ctx.closePath();
  ctx.fillStyle = '#f97316';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();

  if (appState.simMode === 'manual' && !mediaLab.guitar.draggingPluck && mediaLab.guitar.stringEnv.every((e) => e < 0.02)) {
    drawCalloutPill(ctx, w * 0.52, eqY - 82, '🎸 Klik / tarik salah satu dari 3 senar (Bas, Sedang, Tipis) untuk memetik!', '#fffaf0', INK);
  }

  return { startX, endX, eqY: actBaseY, scalePx: pxPerMeter, grabX: -999, grabY: -999 };
}

/* ------------------------------------------------------------------------
   TOPIK 2 – MEDIA 2: GELOMBANG BUNYI (BUSUR TEKANAN + 1 BARIS MOLEKUL + GRAFIK ΔP)
   ------------------------------------------------------------------------ */
function drawSoundAirSimulation(ctx, w, h, time, waveFrontX) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#eef7ff');
  bg.addColorStop(1, '#d8ecfc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const L = longitudinalPhysics.slinkyLength;
  const opts = appState.visualOpts;
  const startX = Math.max(126, w * 0.165);
  const endX = w - Math.max(108, w * 0.135);
  const span = Math.max(180, endX - startX);
  const eqY = h * 0.44;
  const chamberHalfH = Math.min(76, Math.max(54, h * 0.145));
  const pxPerMeterX = span / L;
  const xToCanvas = (xm) => startX + (xm / L) * span;

  const sInfo = getSoundAudioInfo();
  const sBadge = document.getElementById('sound-live-badge');
  if (sBadge) sBadge.textContent = `${sInfo.db} dB • ${sInfo.freqHz} Hz`;

  const { coils, gaps, compressions, rarefactions } = longitudinalPhysics.computeCoilStates(waveFrontX);

  // 1. Busur Gelombang Bunyi Melengkung (Rapatan = busur oranye tebal, Renggangan = zona biru sejuk)
  ctx.save();
  // Kerucut rambat bunyi halus dari Speaker menuju Penerima
  ctx.beginPath();
  ctx.moveTo(startX - 4, eqY - 34);
  ctx.lineTo(endX, eqY - chamberHalfH - 8);
  ctx.lineTo(endX, eqY + chamberHalfH + 8);
  ctx.lineTo(startX - 4, eqY + 34);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let i = 0; i < gaps.length; i++) {
    const g = gaps[i];
    const xMid = xToCanvas((g.xLeft + g.xRight) * 0.5);
    const frac = Math.max(0.18, (xMid - startX) / Math.max(10, span));
    const arcHalfH = 30 + frac * (chamberHalfH - 22);
    const bow = 10 + frac * 14;
    if (g.ratio < 0.94) {
      const strength = Math.min(1, (0.97 - g.ratio) * 2.6);
      ctx.beginPath();
      ctx.moveTo(xMid - bow * 0.45, eqY - arcHalfH);
      ctx.quadraticCurveTo(xMid + bow, eqY, xMid - bow * 0.45, eqY + arcHalfH);
      ctx.strokeStyle = `rgba(245, 130, 32, ${(0.22 + strength * 0.65).toFixed(2)})`;
      ctx.lineWidth = 3 + strength * 6.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else if (g.ratio > 1.06) {
      const strength = Math.min(1, (g.ratio - 1.03) * 2.2);
      ctx.beginPath();
      ctx.moveTo(xMid - bow * 0.4, eqY - arcHalfH * 0.85);
      ctx.quadraticCurveTo(xMid + bow * 0.85, eqY, xMid - bow * 0.4, eqY + arcHalfH * 0.85);
      ctx.strokeStyle = `rgba(56, 152, 236, ${(0.14 + strength * 0.34).toFixed(2)})`;
      ctx.lineWidth = 2.5 + strength * 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2. Satu Baris Molekul Udara Bersih di Sumbu Tengah (agar langsung terlihat getar ←→ di tempat tanpa penuh titik!)
  const markerCols = longitudinalPhysics.markerCoilIndices;
  const markerColsColor = longitudinalPhysics.markerColors;
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(44, 30, 22, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(startX, eqY);
  ctx.lineTo(endX, eqY);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < coils.length; i++) {
    const c = coils[i];
    const px = xToCanvas(c.xActual);
    const isHighlight = markerCols.includes(i);
    if (isHighlight) {
      const mIdx = markerCols.indexOf(i);
      const eqPx = xToCanvas(c.x0);
      drawArrow(ctx, eqPx - 16, eqY - 15, eqPx + 16, eqY - 15, '#9a3412', true, 1.8);
      ctx.beginPath();
      ctx.arc(px, eqY, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = markerColsColor[mIdx % markerColsColor.length];
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(px, eqY, 4.0, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }
  ctx.restore();

  // 3. Grafik Tekanan Udara Real-Time (ΔP) di bawah agar langsung terlihat hubungan f (rapat) & A (tinggi)!
  ctx.save();
  const gTop = eqY + chamberHalfH + 22;
  const gH = Math.min(58, Math.max(40, h - gTop - 52));
  if (gH >= 36) {
    const gMidY = gTop + gH * 0.5;
    drawRoundedRect(ctx, startX, gTop, span, gH, 10);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.45)';
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(startX + 8, gMidY);
    ctx.lineTo(endX - 8, gMidY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    const gSamples = 110;
    const maxAmpPx = gH * 0.36;
    for (let i = 0; i <= gSamples; i++) {
      const xm = (i / gSamples) * L;
      const ratio = longitudinalPhysics.localDensityRatioAt(xm, longitudinalPhysics.simTime, waveFrontX);
      const pNorm = Math.max(-1, Math.min(1, (1 - ratio) * 2.3));
      const gx = xToCanvas(xm);
      const gy = gMidY - pNorm * maxAmpPx;
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    }
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.font = '700 10px Fredoka, Nunito, sans-serif';
    ctx.fillStyle = '#9a3412';
    ctx.textAlign = 'left';
    ctx.fillText('Grafik Tekanan Bunyi (ΔP): Puncak = Rapatan, Lembah = Renggangan', startX + 10, gTop + 13);
  }
  ctx.restore();

  // 4. Speaker DIAM di kiri; hanya membran pusat yang bergetar halus saat bunyi aktif
  const xi0M = longitudinalPhysics.displacementAt(0, longitudinalPhysics.simTime, waveFrontX);
  const diaphragmVib = longitudinalPhysics.playing ? Math.max(-4.5, Math.min(4.5, xi0M * pxPerMeterX * 0.28)) : 0;

  ctx.save();
  drawRoundedRect(ctx, startX - 92, eqY - 56, 60, 112, 14);
  ctx.fillStyle = '#3b4252';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(startX - 34, eqY - 24);
  ctx.lineTo(startX - 6, eqY - 50);
  ctx.lineTo(startX - 6, eqY + 50);
  ctx.lineTo(startX - 34, eqY + 24);
  ctx.closePath();
  ctx.fillStyle = '#64748b';
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(startX - 10 + diaphragmVib, eqY, 7.5, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = mediaLab.sound.pulseGlow > 0.05 ? '#22c55e' : '#f59e0b';
  ctx.fill();
  ctx.stroke();

  // 5. Penerima (Telinga / Mikrofon + Meter Desibel dB) di kanan
  const meterX = endX + 20;
  const meterW = 24;
  const meterH = chamberHalfH * 1.6;
  const meterTop = eqY - meterH * 0.5;
  drawRoundedRect(ctx, meterX, meterTop, meterW, meterH, 10);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const liveLevel = longitudinalPhysics.playing ? Math.max(0.15, sInfo.aNorm) : 0.08;
  const fillH = Math.max(8, (meterH - 8) * liveLevel);
  const dbGrad = ctx.createLinearGradient(0, meterTop + meterH, 0, meterTop);
  dbGrad.addColorStop(0, '#4ade80');
  dbGrad.addColorStop(0.55, '#facc15');
  dbGrad.addColorStop(1, '#ef4444');
  drawRoundedRect(ctx, meterX + 4, meterTop + meterH - 4 - fillH, meterW - 8, fillH, 6);
  ctx.fillStyle = dbGrad;
  ctx.fill();

  ctx.font = '700 11px Fredoka, Nunito, sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(`${longitudinalPhysics.playing ? sInfo.db : 0} dB`, meterX + meterW * 0.5, meterTop - 8);
  ctx.font = '700 10.5px Fredoka, Nunito, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('👂 Pendengar', meterX + meterW * 0.5, meterTop + meterH + 16);
  ctx.restore();

  if (opts.masterLabels && waveFrontX > 0.1 && opts.showCrest) {
    const vc = compressions.find((c) => c.midX >= 0.5 && c.midX <= Math.min(L - 0.5, waveFrontX - 0.2));
    const vr = rarefactions.find((r) => r.midX >= 0.5 && r.midX <= Math.min(L - 0.5, waveFrontX - 0.2));
    if (vc) drawCalloutPill(ctx, xToCanvas(vc.midX), Math.max(62, eqY - chamberHalfH - 18), 'Rapatan (Tekanan ↑)', '#fff0cf', '#8c4c08');
    if (vr) drawCalloutPill(ctx, xToCanvas(vr.midX), Math.max(62, eqY - chamberHalfH - 18), 'Renggangan (Tekanan ↓)', '#dff0ff', '#1b4f82');
  }

  return { startX, endX, eqY, scalePx: chamberHalfH * 0.72, handEqX: startX, pxPerMeterX, grabX: -999, grabY: -999 };
}

/* ------------------------------------------------------------------------
   TOPIK 2 – MEDIA 3: SONAR KAPAL SELAM / USG (VISUAL BAWAH LAUT + GEMA d=vΔt/2)
   ------------------------------------------------------------------------ */
function drawUltrasonicSimulation(ctx, w, h, time, waveFrontX) {
  // Latar laut dalam 2D kartun (permukaan laut cerah di atas, laut biru-toska di bawah)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e6e94');
  bg.addColorStop(0.25, '#124e6e');
  bg.addColorStop(1, '#0b2d42');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const L = longitudinalPhysics.slinkyLength;
  const startX = Math.max(136, w * 0.175);
  const endX = w - Math.max(70, w * 0.09);
  const span = Math.max(180, endX - startX);
  const eqY = h * 0.54;
  const beamHalfH = Math.min(86, Math.max(58, h * 0.165));
  const pxPerMeterX = span / L;
  const xToCanvas = (xm) => startX + (xm / L) * span;

  const us = mediaLab.ultrasonic;
  us.startX = startX;
  us.endX = endX;
  us.eqY = eqY;
  us.targetDist = Math.max(1.8, Math.min(6.0, us.targetDist));
  const targetX = xToCanvas(us.targetDist);
  us.targetCanvasX = targetX;

  // Dasar laut berpasir di bawah + gelembung halus
  ctx.save();
  ctx.fillStyle = '#c4a472';
  ctx.fillRect(0, h - 54, w, 58);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, h - 54);
  ctx.lineTo(w, h - 54);
  ctx.stroke();

  // Skala jarak meter sonar
  ctx.strokeStyle = 'rgba(130, 236, 224, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.font = '700 10.5px Nunito, sans-serif';
  ctx.fillStyle = 'rgba(204, 248, 252, 0.85)';
  ctx.textAlign = 'center';
  for (let m = 1; m <= 6; m++) {
    const mx = xToCanvas(m);
    ctx.beginPath();
    ctx.moveTo(mx, eqY - beamHalfH - 8);
    ctx.lineTo(mx, eqY + beamHalfH + 8);
    ctx.stroke();
    ctx.fillText(`${m}m`, mx, eqY + beamHalfH + 22);
  }
  ctx.restore();

  // Kerucut berkas sonar air laut
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(startX - 4, eqY - 26);
  ctx.lineTo(targetX, eqY - beamHalfH);
  ctx.lineTo(targetX, eqY + beamHalfH);
  ctx.lineTo(startX - 4, eqY + 26);
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 1 gelombang ultrasonik terpadu (atau gelombang misi saat Mode Misi 3!)
  const isSonarMission = appState.simMode === 'mission';
  const cols = 32;
  const maxReach = isSonarMission ? L : us.targetDist;
  const dx0 = maxReach / cols;
  const ptsX = [];
  for (let i = 0; i <= cols; i++) {
    const x0 = i * dx0;
    const xi = isSonarMission
      ? longitudinalPhysics.displacementAt(x0, longitudinalPhysics.simTime, waveFrontX)
      : evalUltrasonicAt(x0);
    ptsX.push({ x0, xAct: Math.max(0, Math.min(maxReach - 0.05, x0 + xi)) });
  }

  const returning = us.echoHit && us.echoActive;
  for (let i = 0; i < cols; i++) {
    const ratio = (ptsX[i + 1].xAct - ptsX[i].xAct) / Math.max(0.01, dx0);
    if (ratio < 0.96) {
      const x1 = xToCanvas(ptsX[i].xAct);
      const x2 = xToCanvas(ptsX[i + 1].xAct);
      const frac = Math.max(0.25, (x1 - startX) / Math.max(10, targetX - startX));
      const halfY = 24 + frac * (beamHalfH - 28);
      const intensity = Math.min(0.85, (0.98 - ratio) * 2.3);
      ctx.fillStyle = returning
        ? `rgba(253, 224, 71, ${intensity.toFixed(2)})`
        : `rgba(56, 242, 214, ${intensity.toFixed(2)})`;
      ctx.fillRect(x1, eqY - halfY, Math.max(2, x2 - x1), halfY * 2);
    }
  }

  // Partikel air laut di dalam berkas sonar
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i <= cols; i++) {
      const px = xToCanvas(ptsX[i].xAct);
      const frac = Math.max(0.2, (px - startX) / Math.max(10, targetX - startX));
      const halfY = 20 + frac * (beamHalfH - 32);
      const rowY = eqY - halfY + (halfY * 2 * r) / (rows - 1);
      const isMarker = r === 2 && (i === 8 || i === 16 || i === 24);
      ctx.beginPath();
      ctx.arc(px, rowY, isMarker ? 4.8 : 2.3, 0, Math.PI * 2);
      ctx.fillStyle = isMarker ? '#fbbf24' : 'rgba(224, 252, 255, 0.85)';
      ctx.fill();
    }
  }
  ctx.restore();

  // Kapal Selam Mini Sonar 2D Kartun di kiri
  const xi0M = evalUltrasonicAt(0);
  const subX = startX - 54 + xi0M * pxPerMeterX * 0.4;
  ctx.save();
  // Menara periskop kapal selam
  drawRoundedRect(ctx, subX - 10, eqY - 46, 22, 22, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Badan kapal selam kuning
  ctx.beginPath();
  ctx.ellipse(subX, eqY, 46, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.stroke();

  // Jendela bulat kapal selam
  ctx.beginPath();
  ctx.arc(subX + 8, eqY, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#bae6fd';
  ctx.fill();
  ctx.stroke();

  // Moncong transduser sonar di depan kapal selam
  drawRoundedRect(ctx, startX - 10, eqY - 14, 12, 28, 5);
  ctx.fillStyle = '#5efce8';
  ctx.fill();
  ctx.stroke();

  // Gelembung udara naik dari buritan kapal selam
  for (let b = 0; b < 4; b++) {
    const bu = (time * 0.45 + b * 0.25) % 1;
    const bx = subX - 50 - b * 4 + Math.sin(time * 3 + b) * 4;
    const by = eqY - bu * 90;
    ctx.beginPath();
    ctx.arc(bx, by, 2.5 + (b % 2) * 1.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(186, 230, 253, ${((1 - bu) * 0.65).toFixed(2)})`;
    ctx.fill();
  }

  // Objek Karang / Batu Bawah Laut yang bisa di-drag kiri–kanan (khusus Simulasi)
  if (!isSonarMission) {
    ctx.beginPath();
    ctx.moveTo(targetX - 16, eqY + beamHalfH - 6);
    ctx.quadraticCurveTo(targetX - 24, eqY, targetX - 6, eqY - beamHalfH + 14);
    ctx.quadraticCurveTo(targetX + 20, eqY - beamHalfH + 10, targetX + 24, eqY + beamHalfH - 6);
    ctx.closePath();
    ctx.fillStyle = us.echoHit ? '#fde047' : us.draggingTarget ? '#7dd3fc' : '#94a3b8';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();

    drawCalloutPill(ctx, targetX, eqY - beamHalfH - 18, `↔ Karang (${fmtId(us.targetDist, 2)} m)`, '#fffaf0', INK);

    // Monitor Osiloskop Sonar Mini (Tx → Rx) di pojok kanan bawah
    const monW = 148;
    const monH = 54;
    const monX = w - monW - 14;
    const monY = h - monH - 58;
    drawRoundedRect(ctx, monX, monY, monW, monH, 10);
    ctx.fillStyle = 'rgba(7, 24, 36, 0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    const baseLineY = monY + monH - 14;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(monX + 8, baseLineY);
    // Puncak Tx (pulsa keluar)
    ctx.lineTo(monX + 20, baseLineY);
    ctx.lineTo(monX + 24, baseLineY - 24);
    ctx.lineTo(monX + 28, baseLineY);
    // Puncak Rx (gema balik sesuai jarak target d)
    const rxFrac = (us.targetDist - 1.8) / 4.2;
    const rxX = monX + 48 + rxFrac * 80;
    ctx.lineTo(rxX - 4, baseLineY);
    ctx.lineTo(rxX, baseLineY - (us.echoHit || us.measuredDist !== null ? 20 : 12));
    ctx.lineTo(rxX + 4, baseLineY);
    ctx.lineTo(monX + monW - 8, baseLineY);
    ctx.stroke();

    ctx.font = '700 9.5px Fredoka, Nunito, sans-serif';
    ctx.fillStyle = '#5efce8';
    ctx.textAlign = 'left';
    ctx.fillText('Tx', monX + 16, monY + 13);
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText('Rx', rxX, monY + 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'right';
    const dtShow = us.measuredDt !== null ? us.measuredDt : (2 * us.targetDist) / Math.max(0.5, longitudinalPhysics.v);
    ctx.fillText(`Δt=${fmtId(dtShow, 2)}s`, monX + monW - 7, monY + 13);
  }
  ctx.restore();

  return { startX, endX, eqY, scalePx: beamHalfH * 0.72, handEqX: startX, pxPerMeterX, grabX: -999, grabY: -999 };
}
