/* Painter kanvas 2D: callout, target misi, tali, slinky, preview level */
'use strict';

function drawCalloutPill(ctx, x, y, text, bgColor = '#fdf5e2', textColor = INK) {
  ctx.save();
  ctx.font = '700 12.5px Fredoka, Nunito, sans-serif';
  const padX = 10;
  const textW = ctx.measureText(text).width;
  const boxW = textW + padX * 2;
  const boxH = 25;

  drawRoundedRect(ctx, x - boxW / 2, y - boxH / 2, boxW, boxH, 12.5);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawArrow(ctx, x1, y1, x2, y2, color = INK, doubleHead = false, width = 2.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = 8.5;
  const drawHead = (hx, hy, a) => {
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx - headLen * Math.cos(a - 0.46), hy - headLen * Math.sin(a - 0.46));
    ctx.lineTo(hx - headLen * Math.cos(a + 0.46), hy - headLen * Math.sin(a + 0.46));
    ctx.closePath();
    ctx.fill();
  };
  drawHead(x2, y2, angle);
  if (doubleHead) drawHead(x1, y1, angle + Math.PI);
  ctx.restore();
}

/* ------------------------------------------------------------------------
   TARGET VISUAL OBJEK MODE MISI DI KANVAS 2D
   ------------------------------------------------------------------------ */
function drawMissionTargetOverlay(ctx, startX, endX, midY, pxPerMeterY, time) {
  if (appState.simMode !== 'mission') return;
  const m = getCurrentMission();
  const phys = getActivePhysics();
  const L = appState.activeLevel === 1 ? transversePhysics.ropeLength : longitudinalPhysics.slinkyLength;
  const span = endX - startX;
  const xToCanvas = (xM) => startX + (xM / L) * span;

  // HUD Stopwatch & Wavefront saat Fase Eksekusi
  if (missionRuntime.phase === 'running' || missionRuntime.phase === 'result') {
    const shownT = m.id === 'l1-m2' && missionRuntime.arrivalTimeActual !== null
      ? missionRuntime.arrivalTimeActual
      : phys.simTime;
    drawCalloutPill(ctx, (startX + endX) * 0.5, 48, `⏱ t = ${fmtId(shownT, 2)} s`, '#fffaf0', INK);
  }

  if (m.id === 'l1-m1') {
    // LONCENG PETUALANGAN di (d = 5.0 m, y = 1.4 m)
    const bx = xToCanvas(m.targetDist);
    const strikeY = midY - m.bellHeight * pxPerMeterY;
    const bellTopY = strikeY - 36;

    ctx.save();
    // Garis jarak & ketinggian target
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(180, 102, 10, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, midY);
    ctx.lineTo(bx, strikeY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Gantungan kayu kecil
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, bellTopY - 22);
    ctx.lineTo(bx, bellTopY);
    ctx.stroke();

    // Lonceng berayun saat terpukul tali
    const swingAngle = Math.sin(time * 24) * missionRuntime.bellSwing * 0.38;
    ctx.translate(bx, bellTopY);
    ctx.rotate(swingAngle);

    // Gelombang bunyi emas saat berdenting
    if (missionRuntime.bellRingPulse > 0.05) {
      const p = 1 - missionRuntime.bellRingPulse;
      ctx.beginPath();
      ctx.arc(0, 18, 22 + p * 34, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(245, 178, 36, ${missionRuntime.bellRingPulse.toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    // Badan lonceng emas
    ctx.beginPath();
    ctx.moveTo(-16, 26);
    ctx.quadraticCurveTo(-15, 2, 0, 0);
    ctx.quadraticCurveTo(15, 2, 16, 26);
    ctx.closePath();
    const bellGrad = ctx.createLinearGradient(-14, 0, 14, 26);
    bellGrad.addColorStop(0, '#ffe27a');
    bellGrad.addColorStop(0.6, '#f3b32c');
    bellGrad.addColorStop(1, '#c97e12');
    ctx.fillStyle = bellGrad;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Pemukul bawah lonceng
    ctx.beginPath();
    ctx.arc(0, 31, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c97e12';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawCalloutPill(
      ctx,
      bx,
      bellTopY - 34,
      `🔔 Lonceng (${missionRuntime.bellStrikes}/${m.minStrikes}) • d=5m`,
      missionRuntime.bellStrikes >= m.minStrikes ? '#dff6e4' : '#fff0cf',
      missionRuntime.bellStrikes >= m.minStrikes ? '#1c5a29' : '#8c4c08'
    );
  } else if (m.id === 'l1-m2') {
    // SENSOR WAKTU TIBA di d = 5.0 m
    const sx = xToCanvas(m.targetDist);
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = missionRuntime.sensorActivated ? '#2f8a42' : '#2a72b5';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sx, midY - 78);
    ctx.lineTo(sx, midY + 62);
    ctx.stroke();
    ctx.restore();

    const tTxt = missionRuntime.arrivalTimeActual !== null
      ? `Tiba: ${fmtId(missionRuntime.arrivalTimeActual, 2)} s`
      : 'Target: 2,00 s';
    drawCalloutPill(
      ctx,
      sx,
      midY - 90,
      `🚩 d = 5,0 m • ${tTxt}`,
      missionRuntime.sensorActivated ? '#dff6e4' : '#dff0ff',
      missionRuntime.sensorActivated ? '#1c5a29' : '#1b4f82'
    );
  } else if (m.id === 'l1-m3' || m.id === 'l2-m3') {
    // DUA PILAR / GERBANG PENGUKUR PANJANG GELOMBANG λ
    const x1 = xToCanvas(m.pillarX1 || m.gateX1);
    const x2 = xToCanvas(m.pillarX2 || m.gateX2);
    const targetLam = m.targetLambda;

    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = 'rgba(42, 114, 181, 0.72)';
    ctx.lineWidth = 2.5;
    [x1, x2].forEach((gx) => {
      ctx.beginPath();
      ctx.moveTo(gx, midY - 76);
      ctx.lineTo(gx, midY + 64);
      ctx.stroke();
    });
    ctx.restore();

    drawArrow(ctx, x1, midY - 68, x2, midY - 68, '#2a72b5', true, 2.6);
    drawCalloutPill(
      ctx,
      (x1 + x2) * 0.5,
      midY - 88,
      `🎯 Target λ = ${fmtId(targetLam, 2)} m`,
      '#dff0ff',
      '#1b4f82'
    );
  } else if (m.id === 'l2-m1') {
    // SENSOR TEKANAN RAPATAN di d = 5.0 m
    const sx = xToCanvas(m.targetDist);
    const active = missionRuntime.sensorActivated;
    ctx.save();
    drawRoundedRect(ctx, sx - 16, midY - 56, 32, 112, 12);
    ctx.fillStyle = active ? 'rgba(108, 194, 88, 0.25)' : 'rgba(248, 184, 70, 0.2)';
    ctx.fill();
    ctx.strokeStyle = active ? '#2b7a3b' : '#b56e10';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    const bestPct = Math.round(missionRuntime.minRatioAtTarget * 100);
    drawCalloutPill(
      ctx,
      sx,
      midY - 72,
      `🎯 Sensor d=5m • Δx: ${bestPct}% (≤68%)`,
      active ? '#dff6e4' : '#fff0cf',
      active ? '#1c5a29' : '#8c4c08'
    );
  } else if (m.id === 'l2-m2') {
    // SENSOR RITME PERIODE di d = 4.5 m
    const sx = xToCanvas(m.targetDist);
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#7c4dc9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, midY - 68);
    ctx.lineTo(sx, midY + 60);
    ctx.stroke();
    ctx.restore();

    drawCalloutPill(
      ctx,
      sx,
      midY - 82,
      `⏱ Target T = 0,80 s (Saat ini: ${fmtId(phys.period, 2)} s)`,
      '#f0e6ff',
      '#4c2785'
    );
  }
}

/* ------------------------------------------------------------------------
   RENDERER SIMULASI LEVEL 1 (TRANSVERSAL) & LEVEL 2 (LONGITUDINAL)
   ------------------------------------------------------------------------ */
function drawLiveTransverseWave(ctx, startX, endX, midY, pxPerMeter, opts, canvasW, canvasH, waveFrontX, handY = null) {
  const L = transversePhysics.ropeLength;
  const span = endX - startX;
  const samples = 180;
  const points = [];

  const xToCanvas = (xMeters) => startX + (xMeters / L) * span;
  const yToCanvas = (yMeters) => midY - yMeters * pxPerMeter;
  const y0Raw = yToCanvas(transversePhysics.displacementAt(0, transversePhysics.simTime, waveFrontX));
  const yHandDelta = handY !== null ? handY - y0Raw : 0;

  for (let i = 0; i <= samples; i++) {
    const xMeters = (i / samples) * L;
    const yMeters = transversePhysics.displacementAt(xMeters, transversePhysics.simTime, waveFrontX);
    let yPx = yToCanvas(yMeters);
    if (yHandDelta !== 0 && xMeters < 0.42) {
      const u = xMeters / 0.42;
      yPx += yHandDelta * (1 - u * u * (3 - 2 * u));
    }
    points.push({ xMeters, yMeters, x: xToCanvas(xMeters), y: yPx });
  }

  if (opts.masterLabels && opts.showEq) {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX - 8, midY);
    ctx.lineTo(endX + 8, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 11px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(59, 35, 20, 0.55)';
    ctx.textAlign = 'center';
    for (let m = 1; m <= Math.floor(L); m += 1) {
      const mx = xToCanvas(m);
      ctx.beginPath();
      ctx.moveTo(mx, midY - 4);
      ctx.lineTo(mx, midY + 4);
      ctx.strokeStyle = 'rgba(59, 35, 20, 0.4)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillText(`${m}m`, mx, midY + 15);
    }
    ctx.restore();
  }

  const maxAmpPx = transversePhysics.A * pxPerMeter;
  ctx.save();
  transversePhysics.particlePositions.forEach((pxM) => {
    const px = xToCanvas(pxM);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, midY - maxAmpPx - 6);
    ctx.lineTo(px, midY + maxAmpPx + 6);
    ctx.stroke();
  });
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y + 9) : ctx.lineTo(p.x, p.y + 9)));
  ctx.strokeStyle = 'rgba(59, 35, 20, 0.14)';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 16;
  ctx.stroke();

  ctx.strokeStyle = '#c58f56';
  ctx.lineWidth = 10.5;
  ctx.stroke();

  ctx.beginPath();
  points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y + 2) : ctx.lineTo(p.x, p.y + 2)));
  ctx.strokeStyle = 'rgba(122, 68, 28, 0.45)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y - 2.2) : ctx.lineTo(p.x, p.y - 2.2)));
  ctx.strokeStyle = '#efd29e';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(84, 46, 18, 0.65)';
  ctx.lineWidth = 2.1;
  let accumDist = 0;
  for (let i = 2; i < points.length - 2; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    accumDist += Math.hypot(p1.x - p0.x, p1.y - p0.y);
    if (accumDist >= 10) {
      accumDist = 0;
      const dx = points[i + 1].x - p0.x;
      const dy = points[i + 1].y - p0.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const tx = dx / len;
      const ty = dy / len;
      ctx.beginPath();
      ctx.moveTo(p1.x - nx * 4.6 - tx * 2.2, p1.y - ny * 4.6 - ty * 2.2);
      ctx.lineTo(p1.x + nx * 4.6 + tx * 2.2, p1.y + ny * 4.6 + ty * 2.2);
      ctx.stroke();
    }
  }

  const endPoint = points[points.length - 1];
  const bnd = appState.simMode === 'mission' ? 'open' : appState.endBoundary;
  if (bnd === 'fixed') {
    // Simpul ikat mati (terikat diam pada tiang)
    for (let k = -1; k <= 1; k++) {
      drawRoundedRect(ctx, endX - 14, midY + k * 6 - 3, 28, 7, 3.5);
      ctx.fillStyle = '#a86f3a';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  } else if (bnd === 'free') {
    // Cincin logam perak yang bergerak bebas naik-turun di tiang
    drawRoundedRect(ctx, endX - 17, endPoint.y - 8, 34, 16, 8);
    ctx.fillStyle = '#dce5ec';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, endX - 15, endPoint.y - 7, 30, 14, 7);
    ctx.fillStyle = '#c58f56';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.restore();

  transversePhysics.particlePositions.forEach((pxM, idx) => {
    const px = xToCanvas(pxM);
    const pyM = transversePhysics.displacementAt(pxM, transversePhysics.simTime, waveFrontX);
    const py = yToCanvas(pyM);
    const vy = transversePhysics.verticalVelocityAt(pxM, transversePhysics.simTime, waveFrontX);
    const color = transversePhysics.particleColors[idx % transversePhysics.particleColors.length];

    if (opts.masterLabels && opts.showVib && Math.abs(vy) > 0.35 && pxM <= waveFrontX) {
      const dir = vy > 0 ? -1 : 1;
      drawArrow(ctx, px, py + dir * 10, px, py + dir * 24, color, false, 2.2);
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 7.2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px - 2.2, py - 2.2, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.restore();
  });

  if (!opts.masterLabels) return;

  // Saat Mode Misi di Fase Atur (waveFrontX === 0), tampilkan label ringkas saja
  if (waveFrontX <= 0.1) return;

  // Mode Manual: tampilkan arah getar, arah rambat, garis keseimbangan, dan puncak/lembah tertinggi dari goyangan tangan
  if (appState.simMode === 'manual') {
    if (opts.showVib) {
      const vibX = startX + 36;
      const vibTop = Math.max(54, midY - maxAmpPx - 58);
      drawCalloutPill(ctx, vibX + 18, vibTop, 'Goyang Tangan ↕', '#fdf5e2');
      drawArrow(ctx, vibX - 18, midY - 22, vibX - 18, midY + 22, '#8d5324', true, 2.6);
    }
    if (opts.showProp) {
      const propY = Math.max(58, midY - maxAmpPx - 64);
      drawCalloutPill(ctx, endX - 96, propY, `Arah Rambat (v = ${fmtId(transversePhysics.v, 1)} m/s)`, '#fdf5e2');
      drawArrow(ctx, endX - 170, propY + 22, endX - 24, propY + 22, INK, false, 2.8);
    }
    if (opts.showCrest) {
      let maxPt = null;
      let minPt = null;
      for (let i = 10; i < points.length - 10; i++) {
        const pt = points[i];
        if (pt.yMeters > 0.25 && (!maxPt || pt.yMeters > maxPt.yMeters)) maxPt = pt;
        if (pt.yMeters < -0.25 && (!minPt || pt.yMeters < minPt.yMeters)) minPt = pt;
      }
      if (maxPt) {
        const ly = Math.max(56, maxPt.y - 30);
        drawArrow(ctx, maxPt.x, ly + 12, maxPt.x, maxPt.y - 8, INK, false, 2);
        drawCalloutPill(ctx, maxPt.x, ly, 'Puncak', '#fff8e7');
      }
      if (minPt) {
        const ly = Math.min(canvasH - 24, minPt.y + 32);
        drawArrow(ctx, minPt.x, ly - 12, minPt.x, minPt.y + 8, INK, false, 2);
        drawCalloutPill(ctx, minPt.x, ly, 'Lembah', '#fff8e7');
      }
    }
    if (opts.showEq) {
      const eqLabelX = Math.min(canvasW - 95, startX + span * 0.72);
      const eqLabelY = Math.min(canvasH - 22, midY + 46);
      drawArrow(ctx, eqLabelX, eqLabelY - 13, eqLabelX, midY + 4, 'rgba(59, 35, 20, 0.7)', false, 1.8);
      drawCalloutPill(ctx, eqLabelX, eqLabelY, 'Garis Keseimbangan', '#f4ecd8');
    }
    return;
  }

  // Mode Pulsa: tampilkan callout yang menunjuk langsung pada puncak pulsa aktif (bukan gelombang periodik)
  if (appState.simMode === 'pulse') {
    if (opts.showVib) {
      const vibX = startX + 36;
      const vibTop = Math.max(54, midY - maxAmpPx - 58);
      drawCalloutPill(ctx, vibX + 18, vibTop, 'Getar Naik-Turun', '#fdf5e2');
      drawArrow(ctx, vibX - 18, midY - 20, vibX - 18, midY + 20, '#8d5324', true, 2.6);
    }
    if (opts.showProp) {
      const propY = Math.max(58, midY - maxAmpPx - 64);
      drawCalloutPill(ctx, endX - 96, propY, `Arah Rambat (v = ${fmtId(transversePhysics.v, 1)} m/s)`, '#fdf5e2');
      drawArrow(ctx, endX - 170, propY + 22, endX - 24, propY + 22, INK, false, 2.8);
    }
    const activePulses = pulseRuntime.pulses[1];
    if (activePulses.length > 0) {
      const p = activePulses[activePulses.length - 1];
      const xc = p.v * (transversePhysics.simTime - p.launchTime) - p.halfWidth;
      if (xc >= 0.3 && xc <= L - 0.3) {
        const cx = xToCanvas(xc);
        const cy = yToCanvas(p.A);
        if (opts.showCrest) {
          const labelY = Math.max(56, cy - 34);
          drawArrow(ctx, cx, labelY + 13, cx, cy - 8, INK, false, 2);
          drawCalloutPill(ctx, cx, labelY, 'Pulsa Tunggal', '#fff8e7');
        }
        if (opts.showAmp) {
          drawArrow(ctx, cx + 14, midY - 2, cx + 14, cy + 4, '#cc3d35', true, 2.6);
          drawCalloutPill(ctx, Math.max(startX + 46, cx - 44), midY - (midY - cy) * 0.5, `A = ${fmtId(p.A, 1)} m`, '#ffe8e5', '#99221c');
        }
      }
    }
    if (opts.showEq) {
      const eqLabelX = Math.min(canvasW - 95, startX + span * 0.72);
      const eqLabelY = Math.min(canvasH - 22, midY + 46);
      drawArrow(ctx, eqLabelX, eqLabelY - 13, eqLabelX, midY + 4, 'rgba(59, 35, 20, 0.7)', false, 1.8);
      drawCalloutPill(ctx, eqLabelX, eqLabelY, 'Garis Keseimbangan', '#f4ecd8');
    }
    return;
  }

  const maxVisX = Math.min(L - 0.35, waveFrontX - 0.25);
  const crests = maxVisX > 0.35 ? transversePhysics.getCrests(0.35, maxVisX) : [];
  const troughs = maxVisX > 0.35 ? transversePhysics.getTroughs(0.35, maxVisX) : [];
  const primaryCrestM = crests.length > 0 ? crests[0] : null;
  const secondCrestM = crests.length > 1 ? crests[1] : null;
  const primaryTroughM = troughs.length > 0 ? troughs[0] : null;

  if (opts.showVib) {
    const vibX = startX + 36;
    const vibTop = Math.max(54, midY - maxAmpPx - 58);
    drawCalloutPill(ctx, vibX + 18, vibTop, 'Getar Naik-Turun', '#fdf5e2');
    drawArrow(ctx, vibX - 18, midY - 20, vibX - 18, midY + 20, '#8d5324', true, 2.6);
  }

  if (opts.showProp && appState.simMode === 'explore') {
    const propY = Math.max(58, midY - maxAmpPx - 64);
    drawCalloutPill(ctx, endX - 96, propY, `Arah Rambat (v = ${fmtId(transversePhysics.v, 1)} m/s)`, '#fdf5e2');
    drawArrow(ctx, endX - 170, propY + 22, endX - 24, propY + 22, INK, false, 2.8);
  }

  if (primaryCrestM !== null) {
    const cx = xToCanvas(primaryCrestM);
    const cy = yToCanvas(transversePhysics.A);

    if (opts.showCrest && appState.simMode === 'explore') {
      const labelY = Math.max(56, cy - 34);
      drawArrow(ctx, cx, labelY + 13, cx, cy - 8, INK, false, 2);
      drawCalloutPill(ctx, cx, labelY, 'Puncak (Crest)', '#fff8e7');
    }

    if (opts.showAmp) {
      drawArrow(ctx, cx + 14, midY - 2, cx + 14, cy + 4, '#cc3d35', true, 2.6);
      const ampLabelX = Math.max(startX + 46, cx - 44);
      const ampLabelY = midY - (midY - cy) * 0.5;
      drawCalloutPill(ctx, ampLabelX, ampLabelY, `A = ${fmtId(transversePhysics.A, 1)} m`, '#ffe8e5', '#99221c');
    }
  }

  if (opts.showCrest && primaryTroughM !== null && appState.simMode === 'explore') {
    const tx = xToCanvas(primaryTroughM);
    const ty = yToCanvas(-transversePhysics.A);
    const labelY = Math.min(canvasH - 28, ty + 34);
    drawArrow(ctx, tx, labelY - 13, tx, ty + 8, INK, false, 2);
    drawCalloutPill(ctx, tx, labelY, 'Lembah (Trough)', '#fff8e7');
  }

  if (opts.showLambda && appState.simMode === 'explore') {
    let lx1 = null;
    let lx2 = null;
    if (primaryCrestM !== null && secondCrestM !== null) {
      lx1 = xToCanvas(primaryCrestM);
      lx2 = xToCanvas(secondCrestM);
    } else if (primaryCrestM !== null && primaryCrestM + transversePhysics.lambda <= L - 0.15) {
      lx1 = xToCanvas(primaryCrestM);
      lx2 = xToCanvas(primaryCrestM + transversePhysics.lambda);
    }
    if (lx1 !== null && lx2 !== null && lx2 - lx1 > 34) {
      const ly = Math.max(82, yToCanvas(transversePhysics.A) - 56);
      drawArrow(ctx, lx1, ly, lx2, ly, '#2a72b5', true, 2.6);
      drawCalloutPill(ctx, (lx1 + lx2) / 2, ly - 18, `λ = ${fmtId(transversePhysics.lambda, 2)} m`, '#dff0ff', '#1b4f82');
    }
  }

  if (opts.showEq && appState.simMode === 'explore') {
    const eqLabelX = Math.min(canvasW - 95, startX + span * 0.72);
    const eqLabelY = Math.min(canvasH - 22, midY + 46);
    drawArrow(ctx, eqLabelX, eqLabelY - 13, eqLabelX, midY + 4, 'rgba(59, 35, 20, 0.7)', false, 1.8);
    drawCalloutPill(ctx, eqLabelX, eqLabelY, 'Garis Keseimbangan', '#f4ecd8');
  }
}

/**
 * Menggambar pegas spiral 3D kontinu (heliks sesungguhnya: kawat belakang menyambung diagonal ke lilitan berikutnya,
 * kawat depan melintas di atasnya dengan kilap logam).
 */
function drawHelicalSpring(ctx, xs, midY, rx, ry, ratios = null, wireScale = 1) {
  const turns = xs.length - 1;
  if (turns < 1) return;
  const steps = 14;
  const backOutlineW = 7.0 * wireScale;
  const backFillW = 3.5 * wireScale;
  const frontOutlineW = 8.0 * wireScale;
  const frontFillW = 4.2 * wireScale;

  const traceHalf = (x0, x1, tStart, tEnd) => {
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const th = tStart + (s / steps) * (tEnd - tStart);
      const u = th / (Math.PI * 2);
      const px = x0 + (x1 - x0) * u + rx * Math.sin(th);
      const py = midY - ry * Math.cos(th);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  };

  // PASS 1: Bagian belakang heliks (θ: π → 2π, melengkung diagonal naik dari bawah ke puncak lilitan berikutnya)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Lead-in kiri dari tengah gagang ke puncak lilitan 0
  ctx.beginPath();
  ctx.moveTo(xs[0] - rx * 0.45, midY);
  ctx.quadraticCurveTo(xs[0] - rx * 0.6, midY - ry * 0.85, xs[0], midY - ry);
  ctx.strokeStyle = INK;
  ctx.lineWidth = backOutlineW;
  ctx.stroke();
  ctx.strokeStyle = '#5682a8';
  ctx.lineWidth = backFillW;
  ctx.stroke();

  for (let i = 0; i < turns; i++) {
    traceHalf(xs[i], xs[i + 1], Math.PI, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = backOutlineW;
    ctx.stroke();
    const r = ratios ? ratios[i] : 1;
    ctx.strokeStyle = r < 0.92 ? '#b88946' : '#5682a8';
    ctx.lineWidth = backFillW;
    ctx.stroke();
  }
  ctx.restore();

  // PASS 2: Bagian depan heliks (θ: 0 → π, melintas di depan kawat belakang dengan efek 3D & kilap logam)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < turns; i++) {
    const r = ratios ? ratios[i] : 1;
    let frontColor = '#93cdf4';
    if (r < 0.92) frontColor = '#f4c77b';
    else if (r > 1.08) frontColor = '#7fc2f5';

    traceHalf(xs[i], xs[i + 1], 0, Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = frontOutlineW;
    ctx.stroke();
    ctx.strokeStyle = frontColor;
    ctx.lineWidth = frontFillW;
    ctx.stroke();

    // Kilap logam di sisi depan-atas kawat
    traceHalf(xs[i], xs[i + 1], Math.PI * 0.12, Math.PI * 0.56);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6 * wireScale;
    ctx.stroke();
  }

  // Lead-out kanan dari puncak lilitan terakhir ke tengah penjepit/cincin kanan
  ctx.beginPath();
  ctx.moveTo(xs[turns], midY - ry);
  ctx.quadraticCurveTo(xs[turns] + rx * 0.75, midY - ry * 0.65, xs[turns] + rx * 0.55, midY);
  ctx.strokeStyle = INK;
  ctx.lineWidth = frontOutlineW;
  ctx.stroke();
  ctx.strokeStyle = '#93cdf4';
  ctx.lineWidth = frontFillW;
  ctx.stroke();
  ctx.restore();
}

function drawLiveLongitudinalSlinky(ctx, eqStartX, eqEndX, midY, coilRadius, opts, canvasW, canvasH, waveFrontX) {
  const L = longitudinalPhysics.slinkyLength;
  const span = eqEndX - eqStartX;
  const pxPerMeter = span / L;
  const xToCanvas = (xMeters) => eqStartX + xMeters * pxPerMeter;

  const { coils, gaps, compressions, rarefactions } = longitudinalPhysics.computeCoilStates(waveFrontX);

  if (opts.masterLabels && opts.showCrest) {
    ctx.save();
    const maxStrain = Math.max(0.08, longitudinalPhysics.A * longitudinalPhysics.k);
    gaps.forEach((g) => {
      const gx1 = xToCanvas(g.xLeft);
      const gx2 = xToCanvas(g.xRight);
      const gw = Math.max(1, gx2 - gx1);
      if (g.isCompression) {
        const strength = Math.min(1, (1 - g.ratio) / maxStrain);
        ctx.fillStyle = `rgba(244, 165, 52, ${(0.08 + strength * 0.24).toFixed(3)})`;
        ctx.fillRect(gx1, midY - coilRadius - 10, gw + 0.8, coilRadius * 2 + 20);
      } else if (g.isRarefaction) {
        const strength = Math.min(1, (g.ratio - 1) / maxStrain);
        ctx.fillStyle = `rgba(88, 174, 240, ${(0.06 + strength * 0.18).toFixed(3)})`;
        ctx.fillRect(gx1, midY - coilRadius - 10, gw + 0.8, coilRadius * 2 + 20);
      }
    });
    ctx.restore();
  }

  if (opts.masterLabels && opts.showEq) {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(eqStartX - 12, midY);
    ctx.lineTo(eqEndX + 12, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 11px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(59, 35, 20, 0.55)';
    ctx.textAlign = 'center';
    for (let m = 1; m <= Math.floor(L); m += 1) {
      const mx = xToCanvas(m);
      ctx.beginPath();
      ctx.moveTo(mx, midY - 5);
      ctx.lineTo(mx, midY + 5);
      ctx.strokeStyle = 'rgba(59, 35, 20, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillText(`${m}m`, mx, midY + coilRadius + 16);
    }
    ctx.restore();
  }

  ctx.save();
  coils.forEach((c) => {
    const cx = xToCanvas(c.xActual);
    ctx.fillStyle = 'rgba(42, 74, 22, 0.12)';
    ctx.beginPath();
    ctx.ellipse(cx, midY + coilRadius + 12, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  const rx = Math.max(7, Math.min(11, coilRadius * 0.3));
  const ry = coilRadius;

  const coilXs = coils.map((c) => xToCanvas(c.xActual));
  const gapRatios = gaps.map((g) => g.ratio);

  drawHelicalSpring(ctx, coilXs, midY, rx, ry, gapRatios, 1);

  ctx.save();
  const lastX = xToCanvas(coils[coils.length - 1].xActual);
  const bnd = appState.simMode === 'mission' ? 'open' : appState.endBoundary;

  if (bnd === 'fixed') {
    // UJUNG TERIKAT: pelat jepit besi berat + baut yang menahan lilitan terakhir diam mutlak (simpul)
    ctx.beginPath();
    ctx.moveTo(lastX + rx * 0.7, midY);
    ctx.lineTo(eqEndX, midY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.strokeStyle = '#7b8b99';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(ctx, eqEndX - 13, midY - 22, 26, 44, 6);
    ctx.fillStyle = '#6f7e8a';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // 2 baut pengunci
    [-12, 12].forEach((by) => {
      ctx.beginPath();
      ctx.arc(eqEndX, midY + by, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#d3dde6';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = INK;
      ctx.stroke();
    });
  } else if (bnd === 'free') {
    // UJUNG BEBAS: rel luncur horizontal + cincin perak yang bebas meluncur maju-mundur bersama lilitan terakhir
    const railLeft = eqEndX - 28;
    const railRight = eqEndX + 20;
    ctx.beginPath();
    ctx.moveTo(railLeft, midY);
    ctx.lineTo(railRight, midY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#d8e3ec';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Cincin luncur perak bergerak mengikuti lastX
    const ringX = Math.max(railLeft + 6, Math.min(railRight - 6, lastX + rx * 0.65));
    drawRoundedRect(ctx, ringX - 9, midY - 14, 18, 28, 7);
    ctx.fillStyle = '#f0f5f9';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  } else {
    // UJUNG MERAMBAT (TERBUKA): cincin kayu pemandu hangat (gelombang merambat terus tanpa pantulan)
    ctx.beginPath();
    ctx.moveTo(lastX + rx * 0.7, midY);
    ctx.lineTo(eqEndX, midY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#c58f56';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    drawRoundedRect(ctx, eqEndX - 12, midY - 12, 24, 24, 7);
    ctx.fillStyle = '#c58f56';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.restore();

  const maxAmpPx = longitudinalPhysics.A * pxPerMeter;
  longitudinalPhysics.markerCoilIndices.forEach((coilIdx, mIdx) => {
    const c = coils[coilIdx];
    if (!c) return;
    const eqPx = xToCanvas(c.x0);
    const actPx = xToCanvas(c.xActual);
    const vx = longitudinalPhysics.horizontalVelocityAt(c.x0, longitudinalPhysics.simTime, waveFrontX);
    const color = longitudinalPhysics.markerColors[mIdx % longitudinalPhysics.markerColors.length];
    const trackY = midY - ry - 12;

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(59, 35, 20, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(eqPx - maxAmpPx, trackY);
    ctx.lineTo(eqPx + maxAmpPx, trackY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(actPx, midY - ry, 6.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    if (opts.masterLabels && opts.showVib && Math.abs(vx) > 0.12 && c.x0 <= waveFrontX) {
      const dir = vx > 0 ? 1 : -1;
      drawArrow(ctx, actPx + dir * 8, midY - ry, actPx + dir * 22, midY - ry, color, false, 2.1);
    }
    ctx.restore();
  });

  if (!opts.masterLabels || waveFrontX <= 0.1) return;

  if (opts.showVib) {
    const vibX = eqStartX + 44;
    const vibY = Math.max(58, midY - ry - 66);
    drawCalloutPill(ctx, vibX + 12, vibY, 'Getar Maju-Mundur', '#fdf5e2');
    drawArrow(ctx, vibX - 30, vibY + 22, vibX + 54, vibY + 22, '#8d5324', true, 2.6);
  }

  if (opts.showProp && appState.simMode !== 'mission') {
    const propY = Math.max(58, midY - ry - 66);
    drawCalloutPill(ctx, eqEndX - 96, propY, `Arah Rambat (v = ${fmtId(longitudinalPhysics.v, 1)} m/s)`, '#fdf5e2');
    drawArrow(ctx, eqEndX - 170, propY + 22, eqEndX - 24, propY + 22, INK, false, 2.8);
  }

  const visibleComps = compressions.filter((c) => c.midX >= 0.4 && c.midX <= Math.min(L - 0.4, waveFrontX - 0.2));
  const visibleRares = rarefactions.filter((r) => r.midX >= 0.4 && r.midX <= Math.min(L - 0.4, waveFrontX - 0.2));

  if (opts.showCrest) {
    if (visibleComps.length > 0) {
      const cx = xToCanvas(visibleComps[0].midX);
      const labelY = Math.min(canvasH - 26, midY + ry + 48);
      drawArrow(ctx, cx, labelY - 13, cx, midY + ry + 6, '#9c5206', false, 2.1);
      drawCalloutPill(ctx, cx, labelY, 'Rapatan', '#fff0cf', '#8c4c08');
    }
    if (visibleRares.length > 0) {
      const rxPos = xToCanvas(visibleRares[0].midX);
      const labelY = Math.min(canvasH - 26, midY + ry + 48);
      drawArrow(ctx, rxPos, labelY - 13, rxPos, midY + ry + 6, '#1b5f9e', false, 2.1);
      drawCalloutPill(ctx, rxPos, labelY, 'Renggangan', '#dff0ff', '#1b4f82');
    }
  }

  if (opts.showLambda && appState.simMode === 'explore' && visibleComps.length > 0) {
    let lx1 = xToCanvas(visibleComps[0].midX);
    let lx2 = visibleComps.length > 1 ? xToCanvas(visibleComps[1].midX) : null;
    if (lx2 !== null && lx2 - lx1 > 34) {
      const ly = Math.max(88, midY - ry - 48);
      drawArrow(ctx, lx1, ly, lx2, ly, '#2a72b5', true, 2.6);
      drawCalloutPill(ctx, (lx1 + lx2) / 2, ly - 18, `λ = ${fmtId(longitudinalPhysics.lambda, 2)} m`, '#dff0ff', '#1b4f82');
    }
  }

  if (opts.showEq && appState.simMode !== 'mission') {
    const eqLabelX = Math.min(canvasW - 92, eqEndX - 74);
    const eqLabelY = Math.min(canvasH - 22, midY + ry + 48);
    drawArrow(ctx, eqLabelX, eqLabelY - 13, eqLabelX, midY + 6, 'rgba(59, 35, 20, 0.7)', false, 1.8);
    drawCalloutPill(ctx, eqLabelX, eqLabelY, 'Garis Keseimbangan', '#f4ecd8');
  }
}

const levelPreviewState = {
  1: { idx: 0, manualUntil: 0 },
  2: { idx: 0, manualUntil: 0 },
};

function setLevelPreviewIndex(levelId, idx, nowSec = performance.now() / 1000) {
  const st = levelPreviewState[levelId];
  if (!st) return;
  st.idx = ((Number(idx) || 0) % 3 + 3) % 3;
  st.manualUntil = nowSec + 8;
  syncLevelPreviewChips(levelId, st.idx);
}

function syncLevelPreviewChips(levelId, activeIdx) {
  document.querySelectorAll(`[data-action="preview-media"][data-level="${levelId}"]`).forEach((chip) => {
    chip.classList.toggle('level-media-chip--active', Number(chip.dataset.idx) === activeIdx);
  });
}

function renderLevelPreviews(time = 0) {
  const nowSec = performance.now() / 1000;
  [1, 2].forEach((lvl) => {
    const st = levelPreviewState[lvl];
    if (nowSec > st.manualUntil) {
      const autoIdx = Math.floor(time / 3.4) % 3;
      if (autoIdx !== st.idx) {
        st.idx = autoIdx;
        syncLevelPreviewChips(lvl, autoIdx);
      }
    }
  });

  const c1 = document.getElementById('preview-level-1');
  if (c1) {
    const info1 = resizeCanvasToDisplaySize(c1);
    if (info1) {
    const { ctx, w, h } = info1;
    const idx1 = levelPreviewState[1].idx;

    if (idx1 === 0) {
      // 1. Tali Transversal
      drawSkyAndClouds(ctx, w, h, time * 0.4 + 2);
      drawHillsAndRiver(ctx, w, h, time * 0.4 + 2, false);
      drawGrassyCliff(ctx, 0, h * 0.72, 84, h * 0.34, 'left', time);
      drawGrassyCliff(ctx, w - 76, h * 0.72, 76, h * 0.34, 'right', time);
      drawWoodenPost(ctx, w - 40, h * 0.74, 72);
      const span = w - 40 - 58;
      const midY = h * 0.49;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const x = 58 + u * span;
        const y = midY - Math.sin(u * 2.5 * Math.PI * 2 - time * 3.4) * 20;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10.5;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#c58f56';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
      drawCalloutPill(ctx, 84, 24, '🪢 Contoh 1: Tali', '#fff8e7');
    } else if (idx1 === 1) {
      // 2. Air Kolam + Keran Pendek + Perahu Kertas naik-turun di tempat
      drawSkyAndClouds(ctx, w, h, time * 0.4 + 3);
      drawHillsAndRiver(ctx, w, h, time * 0.4 + 3, false);
      const waterY = h * 0.6;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 90; i++) {
        const u = i / 90;
        const x = u * w;
        const y = waterY - Math.sin(u * 3.0 * Math.PI * 2 - time * 3.4) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      const wg = ctx.createLinearGradient(0, waterY - 10, 0, h);
      wg.addColorStop(0, '#38bdf8');
      wg.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Keran pendek di tepi kiri kolam + aliran air
      drawRoundedRect(ctx, 6, waterY - 46, 36, 12, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(186, 244, 255, 0.88)';
      ctx.fillRect(32, waterY - 34, 6, 34);

      // Perahu kertas naik-turun di tempat
      const bx = w * 0.68;
      const bu = bx / w;
      const by = waterY - Math.sin(bu * 3.0 * Math.PI * 2 - time * 3.4) * 10;
      ctx.translate(bx, by - 2);
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(10, 8);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.fillStyle = '#fffaf0';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(0, -13);
      ctx.lineTo(9, 0);
      ctx.closePath();
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawCalloutPill(ctx, 102, 24, '💧 Contoh 2: Air Kolam', '#e0f2fe', '#0c4a6e');
    } else {
      // 3. Gitar 3 Senar
      ctx.save();
      const wood = ctx.createLinearGradient(0, 0, 0, h);
      wood.addColorStop(0, '#b87236');
      wood.addColorStop(1, '#6f3e19');
      ctx.fillStyle = wood;
      ctx.fillRect(0, 0, w, h);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.54, 52, 0, Math.PI * 2);
      ctx.fillStyle = '#25150c';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f5d28c';
      ctx.stroke();

      const sY = [h * 0.34, h * 0.54, h * 0.74];
      const sCol = ['#e6a84c', '#ffd666', '#fff2c2'];
      const sW = [4.4, 3.0, 1.9];
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        const amp = s === 1 ? 15 * Math.cos(time * 7.5) : 6 * Math.cos(time * (5 + s * 2.5));
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = 28 + u * (w - 56);
          const y = sY[s] - amp * Math.sin(Math.PI * u);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = sCol[s];
        ctx.lineWidth = sW[s];
        ctx.stroke();
      }
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(20, 26, 12, h - 52);
      ctx.fillRect(w - 32, 26, 12, h - 52);
      ctx.restore();
      drawCalloutPill(ctx, 98, 22, '🎸 Contoh 3: Senar Gitar', '#fef3c7', '#78350f');
    }
    // Indikator titik 3 contoh di pojok kanan atas frame preview
    ctx.save();
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(w - 44 + d * 13, 20, d === idx1 ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = d === idx1 ? '#facc15' : 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();
    }
  }

  const c2 = document.getElementById('preview-level-2');
  if (c2) {
    const info2 = resizeCanvasToDisplaySize(c2);
    if (info2) {
    const { ctx, w, h } = info2;
    const idx2 = levelPreviewState[2].idx;

    if (idx2 === 0) {
      // 1. Pegas Slinky
      drawSkyAndClouds(ctx, w, h, time * 0.4 + 5);
      drawHillsAndRiver(ctx, w, h, time * 0.4 + 5, false);
      drawGrassyCliff(ctx, 0, h * 0.72, 84, h * 0.34, 'left', time);
      drawGrassyCliff(ctx, w - 76, h * 0.72, 76, h * 0.34, 'right', time);
      drawWoodenPost(ctx, w - 40, h * 0.74, 72);
      const startX = 58;
      const span = w - 40 - startX;
      const midY = h * 0.50;
      const xs = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        xs.push(startX + u * span + Math.sin(u * 2.2 * Math.PI * 2 - time * 3.4) * 10);
      }
      drawHelicalSpring(ctx, xs, midY, 6.2, 20, null, 0.7);
      drawCalloutPill(ctx, 90, 24, '🌀 Contoh 1: Pegas', '#dff0ff', '#1b4f82');
    } else if (idx2 === 1) {
      // 2. Gelombang Bunyi (Speaker + Busur Tekanan + 1 Baris Molekul + 👂 Pendengar)
      ctx.save();
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#eef7ff');
      bg.addColorStop(1, '#dbeafe');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      drawRoundedRect(ctx, 18, h * 0.34, 34, h * 0.42, 8);
      ctx.fillStyle = '#3b4252';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const cols = 18;
      const startX = 68;
      const span = w - 116;
      const dx0 = span / cols;
      const midY = h * 0.56;
      for (let i = 0; i < cols; i++) {
        const u = i / cols;
        const x0 = startX + i * dx0;
        const comp = -Math.cos(u * 2.2 * Math.PI * 2 - time * 3.6);
        if (comp > 0.25) {
          ctx.beginPath();
          ctx.moveTo(x0 - 3, midY - 30);
          ctx.quadraticCurveTo(x0 + 9, midY, x0 - 3, midY + 30);
          ctx.strokeStyle = `rgba(245, 130, 32, ${(comp * 0.65).toFixed(2)})`;
          ctx.lineWidth = 2.5 + comp * 3.5;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        const x = startX + i * dx0 + dx0 * 0.48 * Math.sin(u * 2.2 * Math.PI * 2 - time * 3.6);
        ctx.beginPath();
        ctx.arc(x, midY, i === 9 ? 5.2 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = i === 9 ? '#ef4444' : '#2563eb';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.font = '700 18px Fredoka, Nunito, sans-serif';
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText('👂', w - 26, midY + 6);
      ctx.restore();
      drawCalloutPill(ctx, 94, 24, '🔊 Contoh 2: Bunyi', '#fff0cf', '#8c4c08');
    } else {
      // 3. Sonar Kapal Selam / USG
      ctx.save();
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0e4a66');
      bg.addColorStop(1, '#08263a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Kapal selam mini
      drawRoundedRect(ctx, 20, h * 0.42, 54, 28, 14);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Karang target
      ctx.beginPath();
      ctx.ellipse(w - 42, h * 0.56, 18, 36, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      ctx.stroke();

      // Pulsa pergi & gema pulang
      const cyc = (time * 0.65) % 2;
      const going = cyc < 1;
      const u = going ? cyc : 2 - cyc;
      const px = 84 + u * (w - 152);
      ctx.strokeStyle = going ? '#5efce8' : '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, h * 0.56, 26, going ? -0.65 : Math.PI - 0.65, going ? 0.65 : Math.PI + 0.65);
      ctx.stroke();
      ctx.restore();
      drawCalloutPill(ctx, 102, 22, '🚢 Contoh 3: Sonar', '#dcfffb', '#0b4f4a');
    }
    // Indikator titik 3 contoh di pojok kanan atas frame preview
    ctx.save();
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(w - 44 + d * 13, 20, d === idx2 ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = d === idx2 ? '#facc15' : 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.restore();
    }
  }
}

/* ------------------------------------------------------------------------
   SENSOR PROBE TARGET (⊕) INTERAKTIF DI KANVAS SIMULASI
   ------------------------------------------------------------------------ */
function drawProbeSensorOverlay(ctx, startX, endX, eqY, scalePx, waveFrontX, time) {
  if (!appState.probe || !appState.probe.enabled) return;
  const isL1 = appState.activeLevel === 1;
  const phys = getActivePhysics();
  const L = isL1 ? transversePhysics.ropeLength : longitudinalPhysics.slinkyLength;
  const span = Math.max(10, endX - startX);

  probeRuntime.startX = startX;
  probeRuntime.endX = endX;
  probeRuntime.eqY = eqY;
  probeRuntime.scalePx = scalePx;
  probeRuntime.L = L;

  const tx = appState.probe.tx;
  const ty = appState.probe.ty;
  if (tx === null || ty === null) {
    appState.probe.locked = false;
    return;
  }

  // Cek apakah bidikan ⊕ sedang diarahkan ke area tali / pegas
  const inHorizRange = tx >= startX - 12 && tx <= endX + 12;
  const xM = Math.max(0, Math.min(L, ((tx - startX) / span) * L));
  const eqCanvasX = startX + (xM / L) * span;

  let waveX = eqCanvasX;
  let waveY = eqY;
  let inVertRange = false;

  if (isL1) {
    const yM = typeof evalActiveMediaDisp === 'function'
      ? evalActiveMediaDisp(xM, waveFrontX)
      : transversePhysics.displacementAt(xM, transversePhysics.simTime, waveFrontX);
    waveY = eqY - yM * scalePx;
    const distToRope = Math.abs(ty - waveY);
    const bandHalf = Math.max(30, phys.A * scalePx + 18);
    inVertRange = distToRope <= 28 || (phys.playing && Math.abs(ty - eqY) <= bandHalf);
  } else {
    const pxPerMeterX = span / L;
    const xiM = typeof evalActiveMediaDisp === 'function'
      ? evalActiveMediaDisp(xM, waveFrontX)
      : longitudinalPhysics.displacementAt(xM, longitudinalPhysics.simTime, waveFrontX);
    waveX = eqCanvasX + xiM * pxPerMeterX;
    inVertRange = Math.abs(ty - eqY) <= scalePx + 24;
  }

  const wasLocked = Boolean(appState.probe.locked);
  const locked = inHorizRange && inVertRange;
  if (locked && !wasLocked && typeof audio?.playProbeLock === 'function') {
    audio.playProbeLock();
  }
  appState.probe.locked = locked;
  appState.probe.x = xM;
  probeRuntime.pinX = waveX;
  probeRuntime.pinY = waveY;

  if (!locked) return;

  // Saat target ⊕ mengunci gelombang, tampilkan sorotan laser/titik ukur tepat pada partikel gelombang!
  ctx.save();

  // Garis penghubung halus dari pusat bidikan ⊕ ke partikel gelombang yang sedang diukur
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = 'rgba(14, 159, 146, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(waveX, waveY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Garis simpangan dari titik setimbang (eqCanvasX, eqY) ke posisi partikel saat ini
  if (Math.hypot(waveX - eqCanvasX, waveY - eqY) > 2) {
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(eqCanvasX, eqY);
    ctx.lineTo(waveX, waveY);
    ctx.stroke();
  }

  // Titik sensor aktif bercahaya tepat di tali / lilitan pegas
  const glowR = 11 + Math.sin(time * 7) * 1.5;
  ctx.beginPath();
  ctx.arc(waveX, waveY, glowR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(46, 230, 210, 0.32)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(waveX, waveY, 6.6, 0, Math.PI * 2);
  ctx.fillStyle = '#2ee6d2';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(waveX, waveY, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();
}

function drawManualHandHandle(ctx, hx, hy, isL1, isDragging, time) {
  ctx.save();
  const pulse = isDragging ? 1 : 0.85 + Math.sin(time * 5.2) * 0.15;
  const r = (isDragging ? 20 : 18) * pulse;

  // Lingkaran cahaya penanda bahwa tangan karakter bisa di-drag dengan mouse
  ctx.beginPath();
  ctx.arc(hx, hy, r + 5, 0, Math.PI * 2);
  ctx.fillStyle = isDragging ? 'rgba(82, 227, 212, 0.34)' : 'rgba(255, 198, 66, 0.32)';
  ctx.fill();

  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(hx, hy, r, 0, Math.PI * 2);
  ctx.strokeStyle = isDragging ? '#0d9488' : '#d97706';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.setLineDash([]);

  // Panah kecil penunjuk arah goyangan tangan (↕ untuk tali, ↔ untuk slinky)
  const col = isDragging ? '#0b5d56' : '#92400e';
  if (isL1) {
    drawArrow(ctx, hx - 24, hy - 18, hx - 24, hy + 18, col, true, 2.5);
  } else {
    drawArrow(ctx, hx - 18, hy - 26, hx + 18, hy - 26, col, true, 2.5);
  }
  ctx.restore();
}
