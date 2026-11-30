/* Painter kanvas 2D: rig & sprite karakter */
'use strict';

function drawCharacterSprite(ctx, img, isLoaded, footX, footY, targetH, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(42, 74, 22, 0.34)';
  ctx.beginPath();
  ctx.ellipse(footX, footY - 2, targetH * 0.25, targetH * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isLoaded && img.naturalWidth > 0) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;
    const breatheY = Math.sin(time * 2.6) * 2.2;
    ctx.drawImage(img, footX - drawW * 0.5, footY - drawH + breatheY, drawW, drawH);
  }
  ctx.restore();
}

function computeTransverseCharacterRig(footX, footY, charH, waveDispPx) {
  const origW = 123.2;
  const origH = 239;
  const scale = charH / origH;
  const drawW = origW * scale;

  // Sepatu karakter menapak mantap di atas rumput (tidak melayang!)
  const bodyLeft = footX - drawW * 0.5;
  const bodyTop = footY - charH;

  // Sendi bahu kanan pada sprite tubuh 2K HD (567x1100 -> 123.2x239)
  const shoulderX = bodyLeft + 90 * scale;
  const baseShoulderY = bodyTop + 107 * scale;

  const eqY = bodyTop + 105 * scale;

  // Panjang lengan proporsional (2-bone IK: lengan atas jaket + lengan bawah) bergerak alami di lintasan busur
  const armLen = 45 * scale;
  const rawDy = (eqY - waveDispPx) - baseShoulderY;
  const clampedDy = Math.max(-armLen * 0.78, Math.min(armLen * 0.78, rawDy));
  const armAngle = Math.asin(clampedDy / armLen);
  const handX = shoulderX + Math.cos(armAngle) * armLen;
  const handY = baseShoulderY + clampedDy;
  // Bahu ikut mengayun halus mengikuti hentakan tali agar gerak terlihat hidup & alami
  const shoulderY = baseShoulderY + clampedDy * 0.06;

  return {
    mode: 'transverse',
    scale,
    drawW,
    bodyLeft,
    bodyTop,
    shoulderX,
    shoulderY,
    eqY,
    handX,
    handY,
  };
}

function computeLongitudinalCharacterRig(footX, footY, charH, xi0Px) {
  const origW = 123.2;
  const origH = 239;
  const scale = charH / origH;
  const drawW = origW * scale;

  // Tubuh & kaki karakter menapak diam mantap di atas rumput; bahu sedikit condong mengikuti dorongan/tarikan pegas
  const bodyLeft = footX - drawW * 0.5;
  const bodyTop = footY - charH;

  const shoulderShiftX = Math.max(-4.5 * scale, Math.min(6 * scale, xi0Px * 0.22));
  const shoulderX = bodyLeft + 90 * scale + shoulderShiftX;
  const shoulderY = bodyTop + 107 * scale;

  const eqX = bodyLeft + 136 * scale;
  const eqY = bodyTop + 107 * scale;

  return {
    mode: 'longitudinal',
    scale,
    drawW,
    bodyLeft,
    bodyTop,
    shoulderX,
    shoulderY,
    eqX,
    eqY,
    handX: eqX + xi0Px,
    handY: eqY,
  };
}

function solveTwoBoneElbow(sx, sy, hx, hy, l1, l2, minDistRatio = 0.88) {
  const dx = hx - sx;
  const dy = hy - sy;
  const rawDist = Math.hypot(dx, dy) || 0.001;
  const baseAngle = Math.atan2(dy, dx);
  const maxReach = (l1 + l2) * 0.99;
  if (rawDist >= maxReach) {
    // Lengan lurus penuh searah tangan tanpa mengunci atau patah
    return {
      ex: sx + Math.cos(baseAngle) * l1,
      ey: sy + Math.sin(baseAngle) * l1,
      pullForeshorten: 0,
    };
  }
  // Batasi sudut tekukan siku agar tetap halus & alami (tidak melipat tajam 90° saat menarik pegas)
  const softMin = (l1 + l2) * minDistRatio;
  const dist = Math.max(softMin, rawDist);
  const pullForeshorten = Math.max(0, softMin - rawDist);
  const cosAngle = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
  // Siku menekuk lembut ke arah bawah (+angle di koordinat layar)
  const elbowAngle = baseAngle + Math.acos(cosAngle);
  // Saat tarikan dalam, siku ikut mundur halus mendekati tubuh (foreshortening 2D alami)
  const backShift = pullForeshorten * 0.45;
  return {
    ex: sx + Math.cos(elbowAngle) * l1 - Math.cos(baseAngle) * backShift,
    ey: sy + Math.sin(elbowAngle) * l1 - Math.sin(baseAngle) * backShift,
    pullForeshorten,
  };
}

function drawAnimatedHoldingCharacter(ctx, footX, footY, charH, rig) {
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = 'rgba(42, 74, 22, 0.34)';
  ctx.beginPath();
  ctx.ellipse(footX + (rig.bodyLeft - (footX - rig.drawW * 0.5)) * 0.5, footY - 2, charH * 0.25, charH * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();

  const isLong = rig.mode === 'longitudinal';
  const handImg = isLong ? assets.charHandSlinky : assets.charHandRope;
  const handLoaded = isLong ? assets.loaded.charHandSlinky : assets.loaded.charHandRope;

  if (assets.loaded.charHoldBody && handLoaded) {
    const s = rig.scale;
    const sx = rig.shoulderX;
    const sy = rig.shoulderY;
    const hx = rig.handX;
    const hy = rig.handY;

    // Untuk Level 1 (Tali): tali lewat penuh menembus celah genggaman lalu menjuntai vertikal bersimpul di bawah
    if (!isLong) {
      ctx.save();
      ctx.lineCap = 'round';
      // Isian tali di dalam kepalan agar tidak ada celah/bolong saat tangan terangkat
      ctx.beginPath();
      ctx.moveTo(hx + 3 * s, hy - 7 * s);
      ctx.lineTo(hx - 0.5 * s, hy + 3 * s);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 13.4 * s;
      ctx.stroke();
      ctx.strokeStyle = '#c58f56';
      ctx.lineWidth = 8.2 * s;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx + 1.2 * s, hy - 6.5 * s);
      ctx.quadraticCurveTo(hx - 1.2 * s, hy + 6 * s, hx - 1.5 * s, hy + 20 * s);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 12.6 * s;
      ctx.stroke();
      ctx.strokeStyle = '#c58f56';
      ctx.lineWidth = 7.4 * s;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(hx - 1.5 * s, hy + 17.8 * s, 4.4 * s, 3.2 * s, 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#b47b42';
      ctx.fill();
      ctx.lineWidth = Math.max(1.7, 2.1 * s);
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }

    // 2-Bone Inverse Kinematics dengan foreshortening lembut: bahu -> siku/manset jaket -> tangan
    const l1 = 22.5 * s;
    const l2 = 24.5 * s;
    const { ex, ey, pullForeshorten } = solveTwoBoneElbow(sx, sy, hx, hy, l1, l2, isLong ? 0.89 : 0.92);
    // Saat menarik pegas ke dalam, pangkal bahu lengan jaket ikut mundur halus di balik badan
    const sleeveOriginX = sx - (isLong ? pullForeshorten * 0.42 : 0);
    const sleeveOriginY = sy;
    const upperAngle = Math.atan2(ey - sleeveOriginY, ex - sleeveOriginX);
    const foreAngle = Math.atan2(hy - ey, hx - ex);
    const foreDist = Math.hypot(hx - ex, hy - ey);

    const handScale = 0.178 * s;
    // Koordinat pivot pangkal lengan & pusat genggaman pada sprite 331x265 / 331x251
    const pivotPxX = 37;
    const pivotPxY = isLong ? 228 : 214;
    const gripPxX = isLong ? 271 : 267;
    const gripPxY = isLong ? 73 : 53;
    const spriteBaseAngle = Math.atan2(gripPxY - pivotPxY, gripPxX - pivotPxX);

    // 1. Gambar lengan bawah & kepalan tangan dari siku ke tangan, diklip rapi 6*s di dalam ujung manset jaket
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(foreAngle);
    ctx.beginPath();
    ctx.rect(-foreDist - 6 * s, -80 * s, foreDist + 90 * s, 160 * s);
    ctx.clip();
    ctx.rotate(-spriteBaseAngle);
    ctx.drawImage(
      handImg,
      -gripPxX * handScale,
      -gripPxY * handScale,
      handImg.naturalWidth * handScale,
      handImg.naturalHeight * handScale
    );
    ctx.restore();

    // 2. Gambar lengan jaket hijau 2K HD dari bahu menuju siku sehingga manset menutup sambungan lengan bawah dengan mulus
    if ((assets.loaded.charHoldSleeve || assets.charHoldSleeve.complete) && assets.charHoldSleeve.naturalWidth > 0) {
      const sleeveScale = charH / 1100;
      const sleevePivotX = 47;
      const sleevePivotY = 108;
      const sleeveBaseAngle = -0.4558;
      const sleeveRot = upperAngle - sleeveBaseAngle;
      ctx.save();
      ctx.translate(sleeveOriginX, sleeveOriginY);
      ctx.rotate(sleeveRot);
      ctx.drawImage(
        assets.charHoldSleeve,
        -sleevePivotX * sleeveScale,
        -sleevePivotY * sleeveScale,
        assets.charHoldSleeve.naturalWidth * sleeveScale,
        assets.charHoldSleeve.naturalHeight * sleeveScale
      );
      ctx.restore();
    }

    // 3. Gambar badan karakter di atas sendi bahu sehingga pangkal lengan jaket tertutup sempurna
    ctx.drawImage(assets.charHoldBody, rig.bodyLeft, rig.bodyTop, rig.drawW, charH);
  } else if (assets.loaded.charHoldBody) {
    ctx.drawImage(assets.charHoldBody, rig.bodyLeft, rig.bodyTop, rig.drawW, charH);
  }
  ctx.restore();
}
