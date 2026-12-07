/* Renderer per scene & kanvas Bandingkan
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   10. PER-SCENE CANVAS RENDERERS
   ------------------------------------------------------------------------ */
function renderTitleCanvas(time) {
  const info = resizeCanvasToDisplaySize(canvases.title);
  if (!info) return;
  const { ctx, w, h } = info;
  drawSkyAndClouds(ctx, w, h, time);
  drawHillsAndRiver(ctx, w, h, time, true);
  const cliffW = Math.min(290, Math.max(180, w * 0.24));
  const cliffTopY = h * 0.725;
  drawGrassyCliff(ctx, 0, cliffTopY, cliffW, h - cliffTopY + 12, 'left', time);
  const charH = Math.min(280, Math.max(170, h * 0.45));
  drawCharacterSprite(ctx, assets.charWave, assets.loaded.charWave, Math.min(172, cliffW * 0.56), cliffTopY + 12, charH, time);
}

function renderLevelsCanvas(time) {
  const info = resizeCanvasToDisplaySize(canvases.levels);
  if (!info) return;
  const { ctx, w, h } = info;
  drawSkyAndClouds(ctx, w, h, time);
  drawHillsAndRiver(ctx, w, h, time, true);
}

function renderIntroCanvas(time) {
  const info = resizeCanvasToDisplaySize(canvases.intro);
  if (!info) return;
  const { ctx, w, h } = info;
  drawSkyAndClouds(ctx, w, h, time);
  drawHillsAndRiver(ctx, w, h, time, true);

  // Karakter lebih besar, menapak langsung di hamparan rumput hijau (tanpa gundukan tebing)
  const footX = Math.min(220, Math.max(120, w * 0.175));
  const footY = h * 0.915;
  const charH = Math.min(440, Math.max(270, h * 0.64));

  // Sedikit rumput & bunga kecil alami di sekitar pijakan kaki
  const sway = Math.sin(time * 2.1) * 2;
  drawFlower(ctx, footX - 88, footY - 8, '#ffe17d', 5.5, sway * 0.6);
  drawFlower(ctx, footX + 86, footY - 4, '#ffb3c6', 5.2, -sway * 0.6);
  drawFlower(ctx, footX - 54, footY + 12, '#ffffff', 4.2, sway * 0.4);

  // Pilih ekspresi karakter yang hidup sesuai langkah dialog:
  // Step 0: Ceria menyapa | Step 1: Menjelaskan fokus | Step 2: Semangat antusias (^ ^)
  let exprImg = assets.charWave;
  let exprLoaded = assets.loaded.charWave;
  let animRate = time;
  if (appState.introStep === 1 && assets.loaded.charExplain) {
    exprImg = assets.charExplain;
    exprLoaded = true;
    animRate = time * 0.85;
  } else if (appState.introStep === 2 && assets.loaded.charExcited) {
    exprImg = assets.charExcited;
    exprLoaded = true;
    animRate = time * 1.45;
  }

  drawCharacterSprite(ctx, exprImg, exprLoaded, footX, footY, charH, animRate);

  // Render papan animasi ilustrasi konsep sesuai level & langkah dialog
  renderIntroDemoCanvas(time);
}

function renderIntroDemoCanvas(time) {
  const c = document.getElementById('intro-demo-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width;
  const h = c.height;
  const isL1 = appState.activeLevel === 1;
  const step = appState.introStep;

  const captionEl = document.getElementById('intro-visual-caption');
  if (captionEl) {
    const captions = isL1
      ? ['Pratinjau: Gelombang pada Tali', 'Konsep: Arah Getar ⊥ Arah Rambat (90°)', 'Bagian Utama: Puncak, Lembah & λ']
      : ['Pratinjau: Gelombang pada Slinky', 'Konsep: Arah Getar ∥ Arah Rambat (Sejajar)', 'Bagian Utama: Rapatan, Renggangan & λ'];
    captionEl.textContent = captions[step] || captions[0];
  }

  drawSkyAndClouds(ctx, w, h, time * 0.5);
  drawHillsAndRiver(ctx, w, h, time * 0.5, false);

  const startX = 48;
  const endX = w - 48;
  const span = endX - startX;
  const midY = h * 0.56;

  // Garis keseimbangan
  ctx.save();
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = 'rgba(44, 30, 22, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(startX, midY);
  ctx.lineTo(endX, midY);
  ctx.stroke();
  ctx.restore();

  if (isL1) {
    const amp = 34;
    const k = (2 * Math.PI * 2.2) / span;
    const omega = 3.1;

    // Tali bertekstur animasi
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 110; i++) {
      const x = startX + (i / 110) * span;
      const y = midY - amp * Math.sin(k * (x - startX) - omega * time);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#c58f56';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = '#efd29e';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Partikel vertikal
    const px = startX + span * 0.32;
    const py = midY - amp * Math.sin(k * (px - startX) - omega * time);
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#e5524a';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (step === 1) {
      drawArrow(ctx, px, midY - amp - 12, px, midY + amp + 12, '#cc3d35', true, 2.6);
      drawCalloutPill(ctx, px + 76, 26, 'Getar Naik-Turun ↑↓', '#ffe8e5', '#99221c');
      drawArrow(ctx, endX - 160, 28, endX - 18, 28, INK, false, 2.8);
      drawCalloutPill(ctx, endX - 88, 52, 'Arah Rambat →', '#fdf5e2', INK);
    } else if (step === 2) {
      // Cari puncak & lembah berjalan
      const lamPx = span / 2.2;
      let crest1 = startX + (((Math.PI / 2 + omega * time) / k) % lamPx);
      if (crest1 < startX + 40) crest1 += lamPx;
      const trough1 = crest1 + lamPx * 0.5;
      drawCalloutPill(ctx, crest1, midY - amp - 24, 'Puncak (Crest)', '#fff8e7');
      if (trough1 < endX - 40) {
        drawCalloutPill(ctx, trough1, midY + amp + 24, 'Lembah (Trough)', '#fff8e7');
      }
      if (crest1 + lamPx < endX - 20) {
        drawArrow(ctx, crest1, 28, crest1 + lamPx, 28, '#2a72b5', true, 2.6);
        drawCalloutPill(ctx, crest1 + lamPx * 0.5, 52, '1 Panjang Gelombang (λ)', '#dff0ff', '#1b4f82');
      }
    }
  } else {
    // Level 2: Slinky animasi
    const N = 28;
    const dx0 = span / N;
    const ampPx = dx0 * 0.65;
    const k = (2 * Math.PI * 2.0) / span;
    const omega = 3.1;
    const xs = [];
    for (let i = 0; i <= N; i++) {
      const x0 = startX + i * dx0;
      xs.push(x0 + ampPx * Math.sin(k * (x0 - startX) - omega * time));
    }

    if (step >= 1) {
      for (let i = 0; i < N; i++) {
        const ratio = (xs[i + 1] - xs[i]) / dx0;
        if (ratio < 0.92) {
          ctx.fillStyle = 'rgba(244, 165, 52, 0.28)';
          ctx.fillRect(xs[i], midY - 34, xs[i + 1] - xs[i] + 1, 68);
        } else if (ratio > 1.08) {
          ctx.fillStyle = 'rgba(88, 174, 240, 0.22)';
          ctx.fillRect(xs[i], midY - 34, xs[i + 1] - xs[i] + 1, 68);
        }
      }
    }

    drawHelicalSpring(ctx, xs, midY, 8, 28, null, 0.85);

    const mIdx = 9;
    ctx.beginPath();
    ctx.arc(xs[mIdx], midY - 28, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e5524a';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (step === 1) {
      drawArrow(ctx, startX + 44, 28, startX + 148, 28, '#8d5324', true, 2.6);
      drawCalloutPill(ctx, startX + 96, 52, 'Getar Maju-Mundur ←→', '#fff0cf', '#8c4c08');
      drawArrow(ctx, endX - 160, 28, endX - 18, 28, INK, false, 2.8);
      drawCalloutPill(ctx, endX - 88, 52, 'Arah Rambat →', '#fdf5e2', INK);
    } else if (step === 2) {
      drawCalloutPill(ctx, startX + span * 0.28, 30, 'Rapatan (Lilitan Dekat)', '#fff0cf', '#8c4c08');
      drawCalloutPill(ctx, startX + span * 0.72, 30, 'Renggangan (Lilitan Jauh)', '#dff0ff', '#1b4f82');
    }
  }
}

function renderSimulationCanvas(time, dt) {
  const info = resizeCanvasToDisplaySize(canvases.simulation);
  if (!info) return;
  const { ctx, w, h } = info;

  if (appState.simMode === 'mission') {
    stepMissionPhysics(dt);
  } else if (appState.simMode === 'manual') {
    if (getActivePhysics().playing) {
      const scaledDt = Math.min(dt, 0.05) * appState.animSpeed;
      manualRuntime.step(appState.activeLevel, scaledDt);
      getActivePhysics().simTime += scaledDt;
    }
  } else {
    getActivePhysics().step(dt * appState.animSpeed);
    if (appState.simMode === 'pulse') {
      const prevCount = pulseRuntime.getActiveCount(appState.activeLevel);
      pulseRuntime.prune(appState.activeLevel);
      const curCount = pulseRuntime.getActiveCount(appState.activeLevel);
      const pill = document.getElementById('pulse-count-pill');
      if (pill) pill.textContent = `Pulsa aktif: ${curCount}`;
      if (prevCount > 0 && curCount === 0) {
        getActivePhysics().playing = false;
        updateLivePhysicsUI();
      }
    }
  }

  const phys = getActivePhysics();
  let waveFrontX = Infinity;
  if (appState.simMode === 'mission') {
    waveFrontX = missionRuntime.waveFrontX;
  } else if (appState.simMode === 'explore') {
    // Eksplorasi: gelombang menjalar keluar dari tangan; setelah semua pantulan tiba, kondisi tunak (tanpa batas muka)
    const reach = phys.slinkyLength || phys.ropeLength;
    const fx = phys.simTime === 0 ? 0 : phys.frontX || 0;
    waveFrontX = fx >= 2 * reach + 1 ? Infinity : fx;
  }

  drawSkyAndClouds(ctx, w, h, time);
  drawHillsAndRiver(ctx, w, h, time, true);

  const leftCliffW = Math.min(235, Math.max(150, w * 0.25));
  const rightCliffW = Math.min(130, Math.max(84, w * 0.14));
  const cliffTopY = h * 0.74;

  drawGrassyCliff(ctx, 0, cliffTopY, leftCliffW, h - cliffTopY + 12, 'left', time);
  drawGrassyCliff(ctx, w - rightCliffW, cliffTopY, rightCliffW, h - cliffTopY + 12, 'right', time);

  const charH = Math.min(232, Math.max(145, h * 0.45));
  const charFootX = Math.min(126, leftCliffW * 0.54);
  const charFootY = cliffTopY + 15;
  const postX = w - rightCliffW * 0.46;

  if (appState.activeLevel === 1) {
    const pxPerMeter = Math.min(34, Math.max(18, h * 0.068));
    const y0M = appState.simMode === 'explore'
      ? (transversePhysics.simTime === 0 ? 0 : transversePhysics.sourceDisplacement())
      : transversePhysics.displacementAt(0, transversePhysics.simTime, waveFrontX);
    const y0Px = y0M * pxPerMeter;
    const rig = computeTransverseCharacterRig(charFootX, charFootY, charH, y0Px);

    const postH = Math.max(150, cliffTopY - (rig.eqY - 2.1 * pxPerMeter) + 26);
    drawWoodenPost(ctx, postX, cliffTopY + 12, postH);

    drawLiveTransverseWave(ctx, rig.handX, postX, rig.eqY, pxPerMeter, appState.visualOpts, w, h, waveFrontX, rig.handY);
    drawMissionTargetOverlay(ctx, rig.handX - 2, postX, rig.eqY, pxPerMeter, time);
    drawProbeSensorOverlay(ctx, rig.handX, postX, rig.eqY, pxPerMeter, waveFrontX, time);
    drawAnimatedHoldingCharacter(ctx, charFootX, charFootY, charH, rig);
    if (appState.simMode === 'manual') {
      const mSt = manualRuntime.states[1];
      mSt.grabX = rig.handX;
      mSt.grabY = rig.handY;
      mSt.eqCoord = rig.eqY;
      mSt.pxPerM = pxPerMeter;
      drawManualHandHandle(ctx, rig.handX, rig.handY, true, mSt.dragging, time);
    }
  } else {
    const scale = charH / 239;
    const drawW = 123.2 * scale;
    const coilRadius = Math.min(36, Math.max(22, h * 0.075));
    const rx = Math.max(7, Math.min(11, coilRadius * 0.3));
    const handEqX = charFootX - drawW * 0.5 + 136 * scale;
    // Ujung kawat lilitan pertama (xs[0] - rx*0.45) masuk tepat ke gagang tangan karakter
    const eqStartX = handEqX + rx * 0.45;
    const eqEndX = postX - 12;
    const span = Math.max(160, eqEndX - eqStartX);
    const pxPerMeterX = span / longitudinalPhysics.slinkyLength;

    // Gunakan displacementAt(0) yang sama persis dengan coils[0] agar tangan 100% menempel di ujung pegas
    const xi0M = longitudinalPhysics.displacementAt(0, longitudinalPhysics.simTime, waveFrontX);
    const xi0Px = xi0M * pxPerMeterX;
    const rig = computeLongitudinalCharacterRig(charFootX, charFootY, charH, xi0Px);
    longitudinalHandX = rig.handX;

    const postH = Math.max(120, cliffTopY - (rig.eqY - coilRadius) + 28);
    drawWoodenPost(ctx, postX, cliffTopY + 12, postH);

    drawLiveLongitudinalSlinky(ctx, eqStartX, eqEndX, rig.eqY, coilRadius, appState.visualOpts, w, h, waveFrontX);
    drawMissionTargetOverlay(ctx, eqStartX, eqEndX, rig.eqY, coilRadius, time);
    drawProbeSensorOverlay(ctx, eqStartX, eqEndX, rig.eqY, coilRadius, waveFrontX, time);
    drawAnimatedHoldingCharacter(ctx, charFootX, charFootY, charH, rig);
    if (appState.simMode === 'manual') {
      const mSt = manualRuntime.states[2];
      mSt.grabX = rig.handX;
      mSt.grabY = rig.handY;
      mSt.eqCoord = handEqX;
      mSt.pxPerM = pxPerMeterX;
      drawManualHandHandle(ctx, rig.handX, rig.handY, false, mSt.dragging, time);
    }
  }

  // Petunjuk ramah di kanvas saat simulasi masih dalam kondisi diam/siap
  if (appState.simMode === 'manual') {
    const mSt = manualRuntime.states[appState.activeLevel];
    const pillEl = document.getElementById('manual-pos-pill');
    if (pillEl && mSt) {
      const sym = appState.activeLevel === 1 ? 'y₀' : 'ξ₀';
      const sign = mSt.handPos > 0.005 ? '+' : '';
      pillEl.textContent = `${sym} = ${sign}${fmtId(Math.abs(mSt.handPos) < 0.005 ? 0 : mSt.handPos, 2)} m`;
    }
    const energyJ = manualRuntime.computeEnergy(appState.activeLevel);
    const maxRefEnergy = appState.activeLevel === 1 ? 35 : 20;
    const energyPct = energyJ < 0.005 ? 0 : Math.max(4, Math.min(100, Math.round((energyJ / maxRefEnergy) * 100)));
    const energyEl = document.getElementById('energy-val');
    const energyBar = document.getElementById('energy-bar-fill');
    if (energyEl) energyEl.textContent = `${fmtId(energyJ, 2)} J`;
    if (energyBar) energyBar.style.width = `${energyPct}%`;

    if (mSt && !mSt.hasMoved) {
      const manualPrompt = appState.activeLevel === 1
        ? '✋ Tahan & goyangkan tangan karakter NAIK–TURUN pakai mouse!'
        : '✋ Tahan & goyangkan tangan karakter MAJU–MUNDUR pakai mouse!';
      drawCalloutPill(ctx, w * 0.54, 48, manualPrompt, '#fffaf0', INK);
    }
  } else if (appState.simMode === 'explore' && phys.simTime === 0 && !phys.playing) {
    drawCalloutPill(ctx, w * 0.54, 48, '▶ Klik PLAY di panel kanan untuk memulai osilasi gelombang', '#fffaf0', INK);
  } else if (appState.simMode === 'pulse' && pulseRuntime.getActiveCount(appState.activeLevel) === 0) {
    const pulsePrompt = appState.activeLevel === 1
      ? '⚡ Klik KIRIM PULSA TALI untuk mengirim satu getaran'
      : '⚡ Klik DORONG PULSA SLINKY untuk mengirim satu rapatan';
    drawCalloutPill(ctx, w * 0.54, 48, pulsePrompt, '#fffaf0', INK);
  }

  if (appState.probe && appState.probe.enabled) {
    updateProbeReadoutAndScope(waveFrontX);
  }
}

function updateProbeReadoutAndScope(waveFrontX) {
  const card = document.getElementById('probe-card');
  const xValEl = document.getElementById('probe-x-val');
  const dispValEl = document.getElementById('probe-disp-val');
  const velValEl = document.getElementById('probe-vel-val');
  const pillEl = document.getElementById('probe-state-pill');
  if (!card) return;

  const locked = Boolean(appState.probe.locked);
  card.classList.toggle('probe-gadget--locked', locked);

  // Saat bidikan ⊕ belum diarahkan ke gelombang, tampilkan status siaga "—" (persis seperti probe PhET!)
  if (!locked) {
    if (xValEl) xValEl.textContent = '—';
    if (dispValEl) dispValEl.textContent = '—';
    if (velValEl) velValEl.textContent = '—';
    if (pillEl) {
      pillEl.className = 'probe-status-pill';
      pillEl.textContent = 'Bidik gelombang';
    }
    return;
  }

  const isL1 = appState.activeLevel === 1;
  const phys = getActivePhysics();
  const L = isL1 ? transversePhysics.ropeLength : longitudinalPhysics.slinkyLength;
  const x = Math.max(0, Math.min(L, appState.probe.x));
  const tNow = phys.simTime;

  const disp = phys.displacementAt(x, tNow, waveFrontX);
  const vel = isL1
    ? transversePhysics.verticalVelocityAt(x, tNow, waveFrontX)
    : longitudinalPhysics.horizontalVelocityAt(x, tNow, waveFrontX);

  const fmtSigned = (n, dec = 2) => `${n > 0.004 ? '+' : ''}${fmtId(Math.abs(n) < 0.004 ? 0 : n, dec)}`;
  if (xValEl) xValEl.textContent = `${fmtId(x, 2)} m`;
  if (dispValEl) dispValEl.textContent = `${fmtSigned(disp, isL1 ? 2 : 3)} m`;
  if (velValEl) velValEl.textContent = `${fmtSigned(vel, 2)} m/s`;

  if (pillEl) {
    pillEl.className = 'probe-status-pill probe-status-pill--locked';
    const standingReady =
      appState.simMode === 'explore' &&
      tNow > 0 &&
      (waveFrontX === Infinity || waveFrontX >= 2 * L - x + 0.3);

    if (tNow === 0 && appState.simMode !== 'pulse') {
      pillEl.textContent = 'Terkunci • Diam';
    } else if (standingReady && (appState.endBoundary === 'fixed' || appState.endBoundary === 'free')) {
      const standFactor = appState.endBoundary === 'fixed'
        ? Math.abs(Math.sin(phys.k * (L - x)))
        : Math.abs(Math.cos(phys.k * (L - x)));
      if (standFactor < 0.09) {
        pillEl.textContent = 'Simpul (Diam)';
        pillEl.className = 'probe-status-pill probe-status-pill--node';
      } else if (standFactor > 0.96) {
        pillEl.textContent = 'Perut (Maks)';
        pillEl.className = 'probe-status-pill probe-status-pill--warm';
      } else if (!isL1) {
        const ratioPct = Math.round(longitudinalPhysics.localDensityRatioAt(x, tNow, waveFrontX) * 100);
        if (ratioPct <= 88) {
          pillEl.textContent = `Rapatan (${ratioPct}%)`;
          pillEl.className = 'probe-status-pill probe-status-pill--warm';
        } else if (ratioPct >= 112) {
          pillEl.textContent = `Renggangan (${ratioPct}%)`;
          pillEl.className = 'probe-status-pill probe-status-pill--cool';
        } else {
          pillEl.textContent = `Normal (${ratioPct}%)`;
        }
      } else if (disp > phys.A * 0.55) {
        pillEl.textContent = 'Puncak ▲';
        pillEl.className = 'probe-status-pill probe-status-pill--warm';
      } else if (disp < -phys.A * 0.55) {
        pillEl.textContent = 'Lembah ▼';
        pillEl.className = 'probe-status-pill probe-status-pill--cool';
      } else {
        pillEl.textContent = 'Terkunci ●';
      }
    } else if (!isL1) {
      const ratioPct = Math.round(longitudinalPhysics.localDensityRatioAt(x, tNow, waveFrontX) * 100);
      if (ratioPct <= 90) {
        pillEl.textContent = `Rapatan (${ratioPct}%)`;
        pillEl.className = 'probe-status-pill probe-status-pill--warm';
      } else if (ratioPct >= 110) {
        pillEl.textContent = `Renggangan (${ratioPct}%)`;
        pillEl.className = 'probe-status-pill probe-status-pill--cool';
      } else {
        pillEl.textContent = `Normal (${ratioPct}%)`;
      }
    } else if (disp > phys.A * 0.65) {
      pillEl.textContent = 'Puncak ▲';
      pillEl.className = 'probe-status-pill probe-status-pill--warm';
    } else if (disp < -phys.A * 0.65) {
      pillEl.textContent = 'Lembah ▼';
      pillEl.className = 'probe-status-pill probe-status-pill--cool';
    } else {
      pillEl.textContent = 'Terkunci ●';
    }
  }
}

/* ------------------------------------------------------------------------
   10B. LIVE ANIMATED RENDERER MODAL BANDINGKAN GELOMBANG
   ------------------------------------------------------------------------ */
function renderCompareCanvases(time) {
  const compareModal = document.getElementById('modal-compare');
  if (!compareModal || compareModal.hidden) return;

  // 1. Kanvas Transversal (Tali + Partikel Vertikal + Getar ⊥ Rambat)
  const ct = document.getElementById('compare-canvas-transverse');
  if (ct) {
    const ctx = ct.getContext('2d');
    const w = ct.width;
    const h = ct.height;
    drawSkyAndClouds(ctx, w, h, time * 0.5);
    drawHillsAndRiver(ctx, w, h, time * 0.5, false);

    const startX = 28;
    const endX = w - 28;
    const span = endX - startX;
    const midY = h * 0.55;
    const amp = 26;
    const k = (2 * Math.PI * 2.1) / span;
    const omega = 3.2;

    // Garis keseimbangan
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(startX, midY);
    ctx.lineTo(endX, midY);
    ctx.stroke();
    ctx.restore();

    // Tali bertekstur
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const x = startX + (i / 90) * span;
      const y = midY - amp * Math.sin(k * (x - startX) - omega * time);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#c58f56';
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.restore();

    // Partikel vertikal + panah arah getar & rambat
    const px = startX + span * 0.36;
    const py = midY - amp * Math.sin(k * (px - startX) - omega * time);
    drawArrow(ctx, px, midY - amp - 8, px, midY + amp + 8, '#cc3d35', true, 2.2);
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e5524a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    drawArrow(ctx, w - 110, 22, w - 26, 22, INK, false, 2.4);
    drawCalloutPill(ctx, 74, 22, 'Getar ↑↓', '#ffe8e5', '#99221c');
    drawCalloutPill(ctx, w - 70, 42, 'Rambat →', '#fdf5e2', INK);
  }

  // 2. Kanvas Longitudinal (Slinky Lilitan Individual + Rapatan & Renggangan + Getar ∥ Rambat)
  const cl = document.getElementById('compare-canvas-longitudinal');
  if (cl) {
    const ctx = cl.getContext('2d');
    const w = cl.width;
    const h = cl.height;
    drawSkyAndClouds(ctx, w, h, time * 0.5);
    drawHillsAndRiver(ctx, w, h, time * 0.5, false);

    const startX = 28;
    const endX = w - 28;
    const span = endX - startX;
    const midY = h * 0.56;
    const N = 24;
    const dx0 = span / N;
    const ampPx = dx0 * 0.62;
    const k = (2 * Math.PI * 2.0) / span;
    const omega = 3.2;

    const xs = [];
    for (let i = 0; i <= N; i++) {
      const x0 = startX + i * dx0;
      const xi = ampPx * Math.sin(k * (x0 - startX) - omega * time);
      xs.push(x0 + xi);
    }

    // Highlight rapatan & renggangan dari jarak lokal aktual
    for (let i = 0; i < N; i++) {
      const ratio = (xs[i + 1] - xs[i]) / dx0;
      if (ratio < 0.92) {
        ctx.fillStyle = 'rgba(244, 165, 52, 0.28)';
        ctx.fillRect(xs[i], midY - 26, xs[i + 1] - xs[i] + 1, 52);
      } else if (ratio > 1.08) {
        ctx.fillStyle = 'rgba(88, 174, 240, 0.2)';
        ctx.fillRect(xs[i], midY - 26, xs[i + 1] - xs[i] + 1, 52);
      }
    }

    // Lilitan slinky
    drawHelicalSpring(ctx, xs, midY, 6.5, 22, null, 0.72);

    // Penanda lilitan bergerak maju-mundur
    const mIdx = 9;
    ctx.beginPath();
    ctx.arc(xs[mIdx], midY - 22, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e5524a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    drawArrow(ctx, w - 110, 22, w - 26, 22, INK, false, 2.4);
    drawCalloutPill(ctx, 78, 22, 'Getar ←→', '#fff0cf', '#8c4c08');
    drawCalloutPill(ctx, w - 70, 42, 'Rambat →', '#fdf5e2', INK);
  }
}
