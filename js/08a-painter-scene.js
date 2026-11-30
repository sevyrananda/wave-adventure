/* Painter kanvas 2D: langit, bukit, sungai, tebing, tiang kayu */
'use strict';

const INK = '#2C1E16';

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCloud(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(-58, 18);
  ctx.bezierCurveTo(-72, 18, -74, -4, -52, -8);
  ctx.bezierCurveTo(-48, -32, -14, -36, -2, -18);
  ctx.bezierCurveTo(14, -36, 48, -28, 48, -4);
  ctx.bezierCurveTo(70, -4, 72, 18, 52, 18);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -34, 0, 20);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#e7f5ff');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(130, 178, 212, 0.55)';
  ctx.stroke();
  ctx.restore();
}

function drawSkyAndClouds(ctx, w, h, time) {
  // Langit gradasi cerah persis sama dengan halaman Home (#75C2F6 -> #CBE8FF)
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#75C2F6');
  sky.addColorStop(0.62, '#A8DCFD');
  sky.addColorStop(1, '#CBE8FF');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const clouds = [
    { base: 0.08, y: 0.14, s: 1.05, spd: 8 },
    { base: 0.36, y: 0.09, s: 0.85, spd: 5.5 },
    { base: 0.72, y: 0.17, s: 1.15, spd: 7 },
    { base: 0.92, y: 0.34, s: 1.25, spd: 4.5 },
  ];
  clouds.forEach((c) => {
    const span = w + 260;
    const x = ((c.base * w + time * c.spd) % span) - 130;
    drawCloud(ctx, x, h * c.y, c.s * Math.min(1.1, Math.max(0.65, w / 1000)));
  });

  // Gugusan awan kumulus lembut di cakrawala kanan-kiri persis halaman Home
  ctx.save();
  const horizonY = h * 0.6;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.bezierCurveTo(w * 0.04, horizonY - 95, w * 0.14, horizonY - 85, w * 0.18, horizonY - 24);
  ctx.bezierCurveTo(w * 0.24, horizonY - 58, w * 0.34, horizonY - 40, w * 0.38, horizonY);
  ctx.lineTo(w * 0.72, horizonY);
  ctx.bezierCurveTo(w * 0.76, horizonY - 72, w * 0.85, horizonY - 96, w * 0.9, horizonY - 122);
  ctx.bezierCurveTo(w * 0.95, horizonY - 155, w * 1.0, horizonY - 135, w, horizonY - 110);
  ctx.lineTo(w, horizonY + 14);
  ctx.lineTo(0, horizonY + 14);
  ctx.closePath();
  const cumGrad = ctx.createLinearGradient(0, horizonY - 140, 0, horizonY + 12);
  cumGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
  cumGrad.addColorStop(1, 'rgba(234, 246, 255, 0.85)');
  ctx.fillStyle = cumGrad;
  ctx.fill();
  ctx.restore();
}

function drawHillsAndRiver(ctx, w, h, time, includeRiver) {
  const horizonY = h * 0.59;

  // Padang rumput hijau landai (#9BE063 -> #7AC448) tanpa pohon/gunung
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 8);
  ctx.quadraticCurveTo(w * 0.28, horizonY - 14, w * 0.54, horizonY - 2);
  ctx.quadraticCurveTo(w * 0.82, horizonY + 10, w, horizonY - 6);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const farHill = ctx.createLinearGradient(0, horizonY - 16, 0, h);
  farHill.addColorStop(0, '#9BE063');
  farHill.addColorStop(1, '#7AC448');
  ctx.fillStyle = farHill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#529434';
  ctx.stroke();

  if (includeRiver) {
    const riverY = h * 0.68;
    const riverH = Math.max(22, h * 0.068);

    // Tepi tanah cokelat sungai (#9A6E47) dengan outline #2C1E16
    ctx.beginPath();
    ctx.moveTo(0, riverY - 4);
    ctx.bezierCurveTo(w * 0.3, riverY - 12, w * 0.68, riverY + 12, w, riverY - 2);
    ctx.lineTo(w, riverY + riverH + 6);
    ctx.bezierCurveTo(w * 0.68, riverY + riverH + 14, w * 0.3, riverY + riverH - 6, 0, riverY + riverH + 4);
    ctx.closePath();
    ctx.fillStyle = '#9A6E47';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Aliran air sungai biru cerah (#53AEED -> #3B9AE1 -> #2B7EC4)
    ctx.beginPath();
    ctx.moveTo(0, riverY + 2);
    ctx.bezierCurveTo(w * 0.3, riverY - 6, w * 0.68, riverY + 16, w, riverY + 4);
    ctx.lineTo(w, riverY + riverH);
    ctx.bezierCurveTo(w * 0.68, riverY + riverH + 8, w * 0.3, riverY + riverH - 10, 0, riverY + riverH - 2);
    ctx.closePath();
    const riverGrad = ctx.createLinearGradient(0, riverY, 0, riverY + riverH);
    riverGrad.addColorStop(0, '#53AEED');
    riverGrad.addColorStop(0.55, '#3B9AE1');
    riverGrad.addColorStop(1, '#2B7EC4');
    ctx.fillStyle = riverGrad;
    ctx.fill();

    // Riak air putih tipis beranimasi
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const rx = ((i * 150 + time * 24) % (w + 120)) - 60;
      const ry = riverY + riverH * (0.32 + (i % 3) * 0.22);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 38 + (i % 2) * 18, ry);
      ctx.stroke();
    }
  }

  // Hamparan rumput depan (#8CD156 -> #68B944)
  const fgY = includeRiver ? h * 0.755 : h * 0.72;
  ctx.beginPath();
  ctx.moveTo(0, fgY + 8);
  ctx.quadraticCurveTo(w * 0.34, fgY - 8, w * 0.68, fgY + 6);
  ctx.quadraticCurveTo(w * 0.88, fgY + 12, w, fgY - 4);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const fgHill = ctx.createLinearGradient(0, fgY - 8, 0, h);
  fgHill.addColorStop(0, '#8CD156');
  fgHill.addColorStop(1, '#68B944');
  ctx.fillStyle = fgHill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#48872C';
  ctx.stroke();
}

function drawFlower(ctx, x, y, petalColor, size, sway) {
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = petalColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * size * 0.65, Math.sin(a) * size * 0.65, size * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd659';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGrassyCliff(ctx, x, topY, width, height, side, time) {
  ctx.save();
  const isLeft = side === 'left';

  ctx.beginPath();
  if (isLeft) {
    ctx.moveTo(x, topY + 14);
    ctx.lineTo(x + width - 16, topY + 14);
    ctx.quadraticCurveTo(x + width + 4, topY + height * 0.45, x + width - 22, topY + height);
    ctx.lineTo(x, topY + height);
  } else {
    ctx.moveTo(x + 16, topY + 14);
    ctx.lineTo(x + width, topY + 14);
    ctx.lineTo(x + width, topY + height);
    ctx.lineTo(x + 22, topY + height);
    ctx.quadraticCurveTo(x - 4, topY + height * 0.45, x + 16, topY + 14);
  }
  ctx.closePath();

  const dirtGrad = ctx.createLinearGradient(0, topY, 0, topY + height);
  dirtGrad.addColorStop(0, '#A46D48');
  dirtGrad.addColorStop(0.55, '#8D5B3C');
  dirtGrad.addColorStop(1, '#6B4229');
  ctx.fillStyle = dirtGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Tekstur retakan tebing vertikal seperti gaya ilustrasi referensi
  ctx.strokeStyle = 'rgba(59, 35, 20, 0.35)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const r1 = isLeft ? x + width * 0.48 : x + width * 0.52;
  const r2 = isLeft ? x + width * 0.72 : x + width * 0.28;
  ctx.moveTo(r1, topY + 32);
  ctx.lineTo(r1 - 5, topY + 72);
  ctx.lineTo(r1 + 4, topY + height - 10);
  ctx.moveTo(r2, topY + 38);
  ctx.lineTo(r2 + 6, topY + 84);
  ctx.stroke();

  // Semak daun bergerigi organik cel-shaded (bukan lingkaran polos)
  const drawBush = (bx, by, s) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(s, s);
    // Lapisan dasar daun gelap
    ctx.beginPath();
    ctx.moveTo(-42, 16);
    ctx.bezierCurveTo(-44, -8, -28, -20, -14, -14);
    ctx.bezierCurveTo(-8, -32, 14, -32, 20, -14);
    ctx.bezierCurveTo(34, -18, 46, -4, 42, 16);
    ctx.closePath();
    ctx.fillStyle = '#4E9133';
    ctx.fill();
    ctx.lineWidth = 2.8 / s;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Highlight daun cel-shaded atas
    ctx.beginPath();
    ctx.moveTo(-32, 14);
    ctx.bezierCurveTo(-32, -2, -20, -10, -10, -6);
    ctx.bezierCurveTo(-4, -20, 12, -20, 16, -6);
    ctx.bezierCurveTo(26, -8, 34, 2, 32, 14);
    ctx.closePath();
    ctx.fillStyle = '#6BB346';
    ctx.fill();
    ctx.restore();
  };
  if (isLeft) {
    drawBush(x + width + 22, topY + height - 10, 0.92);
    drawBush(x + 18, topY + 2, 0.72);
  } else {
    drawBush(x - 18, topY + height - 10, 0.78);
  }

  ctx.beginPath();
  if (isLeft) {
    ctx.moveTo(x - 6, topY + 20);
    ctx.quadraticCurveTo(x + width * 0.48, topY - 14, x + width + 4, topY + 14);
    ctx.quadraticCurveTo(x + width - 8, topY + 34, x + width * 0.72, topY + 26);
    ctx.quadraticCurveTo(x + width * 0.42, topY + 38, x - 6, topY + 26);
  } else {
    ctx.moveTo(x - 4, topY + 14);
    ctx.quadraticCurveTo(x + width * 0.52, topY - 14, x + width + 6, topY + 20);
    ctx.lineTo(x + width + 6, topY + 28);
    ctx.quadraticCurveTo(x + width * 0.55, topY + 38, x + width * 0.25, topY + 26);
    ctx.quadraticCurveTo(x + 8, topY + 34, x - 4, topY + 14);
  }
  ctx.closePath();

  const grassGrad = ctx.createLinearGradient(0, topY - 12, 0, topY + 36);
  grassGrad.addColorStop(0, '#A4E268');
  grassGrad.addColorStop(1, '#68B944');
  ctx.fillStyle = grassGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const sway = Math.sin(time * 2.1) * 2.2;
  const f1x = isLeft ? x + width * 0.16 : x + width * 0.72;
  const f2x = isLeft ? x + width * 0.24 : x + width * 0.52;
  const f3x = isLeft ? x + width * 0.78 : x + width * 0.24;
  const f4x = isLeft ? x + width * 0.44 : x + width * 0.64;

  drawFlower(ctx, f1x, topY + 24, '#ffe17d', 5.5, sway * 0.6);
  drawFlower(ctx, f2x, topY + 62, '#ffb3c6', 6.5, sway);
  drawFlower(ctx, f4x, topY + 74, '#d4b2ff', 5.4, -sway * 0.5);
  drawFlower(ctx, f3x, topY + 18, '#ffffff', 4.5, -sway * 0.7);
  ctx.restore();
}

function drawWoodenPost(ctx, x, baseY, postHeight) {
  ctx.save();
  const pw = 22;
  const topY = baseY - postHeight;

  ctx.fillStyle = 'rgba(42, 74, 22, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, baseY + 2, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  drawRoundedRect(ctx, x - pw / 2, topY, pw, postHeight, 8);
  const wood = ctx.createLinearGradient(x - pw / 2, 0, x + pw / 2, 0);
  wood.addColorStop(0, '#be814c');
  wood.addColorStop(0.55, '#965d30');
  wood.addColorStop(1, '#73421e');
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}
