/* Format angka & rumus KaTeX (modal Rumus)
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   6. FORMATTER & KATEX RENDERER
   ------------------------------------------------------------------------ */
function fmtId(num, decimals = 2) {
  return num.toFixed(decimals).replace('.', ',');
}

function renderStarsText(stars) {
  return '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
}

function renderMath(elId, latex, fallbackText) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (window.katex && typeof window.katex.render === 'function') {
    try {
      window.katex.render(latex, el, { throwOnError: false, displayMode: false });
      return;
    } catch {
      // Fallback ke teks
    }
  }
  el.textContent = fallbackText;
}

function updateFormulaModal() {
  const isL1 = appState.activeLevel === 1;
  const media = typeof getCurrentMediaMeta === 'function' ? getCurrentMediaMeta() : { id: isL1 ? 'rope' : 'slinky', fullTitle: '' };
  const phys = getActivePhysics();
  const A = phys.A;
  const f = phys.f;
  const v = phys.v;
  const lam = phys.lambda;
  const T = phys.period;
  const k = phys.k;
  const w = phys.omega;
  const vwk = phys.vFromOmegaK;
  const L = isL1 ? transversePhysics.ropeLength : longitudinalPhysics.slinkyLength;

  document.getElementById('formula-title').textContent = `Rumus ${media.fullTitle || (isL1 ? 'Gelombang Transversal' : 'Gelombang Longitudinal')} (KaTeX)`;

  const mainTagEl = document.getElementById('formula-main-tag');
  const coilPosEl = document.getElementById('katex-coil-pos');
  const introEl = document.getElementById('formula-intro-text');
  const noteEl = document.getElementById('formula-physics-note');

  if (media.id === 'guitar') {
    const n = (typeof mediaLab !== 'undefined' && mediaLab.guitar.harmonic) || 1;
    const sInfo = typeof getGuitarAudioInfo === 'function' ? getGuitarAudioInfo() : { name: 'Sedang', hz: 220, note: 'A3' };
    const fn = (n * v) / (2 * L);
    if (mainTagEl) mainTagEl.textContent = `Gelombang Stasioner Senar Gitar • ${sInfo.name} (${sInfo.note})`;
    if (introEl) introEl.textContent = 'Getaran senar gitar yang terikat di kedua ujung (bridge & nut) membentuk gelombang stasioner dengan frekuensi harmonik berikut:';
    if (noteEl) {
      noteEl.innerHTML = `<strong>Catatan fisika (Senar Gitar):</strong> Sesuai <em>Hukum Melde</em> ${tex('v = \\sqrt{\\frac{F}{\\mu}}', 'v = √(F/μ)')}, senar yang lebih tipis memiliki massa per panjang (${tex('\\mu', 'μ')}) lebih kecil sehingga cepat rambat ${tex('v', 'v')} lebih besar dan nada dasar ${tex('f_1 = \\frac{v}{2L}', 'f₁ = v/2L')} makin tinggi. Harmonik ke-${tex('n', 'n')} memiliki ${tex('n', 'n')} perut dan ${tex('n+1', 'n+1')} simpul.`;
    }
    renderMath('katex-wave-eq', 'y(x,t) = A \\sin\\!\\left(\\frac{n\\pi x}{L}\\right)\\cos(\\omega t)', 'y(x,t) = A sin(nπx/L) cos(ωt)');
    renderMath(
      'katex-wave-sub',
      `y(x,t) = ${A.toFixed(1)}\\,\\sin\\!\\left(\\frac{${n}\\pi x}{${L.toFixed(1)}}\\right)\\cos(${w.toFixed(2)}t)\\;\\text{m}`,
      `y(x,t) = ${fmtId(A, 1)} sin(${n}πx/${fmtId(L, 1)}) cos(${fmtId(w, 2)}t) m`
    );
    if (coilPosEl) {
      coilPosEl.hidden = false;
      renderMath(
        'katex-coil-pos',
        `v = \\sqrt{\\frac{F}{\\mu}},\\quad f_${n} = \\frac{n\\,v}{2L} = \\frac{${n} \\times ${v.toFixed(1)}}{2(${L.toFixed(1)})} = ${fn.toFixed(2)}\\;\\text{Hz}`,
        `v = √(F/μ), f_${n} = nv / 2L = ${fmtId(fn, 2)} Hz`
      );
    }
  } else if (media.id === 'water') {
    const depthCfg = (typeof WATER_DEPTH_PRESETS !== 'undefined' && typeof mediaLab !== 'undefined')
      ? (WATER_DEPTH_PRESETS[mediaLab.water.depth] || WATER_DEPTH_PRESETS.medium)
      : { label: 'Sedang', h: 0.65, v };
    if (mainTagEl) mainTagEl.textContent = `Gelombang Permukaan Air Kolam (${depthCfg.label})`;
    if (introEl) introEl.textContent = 'Tetesan air dari keran memicu riak permukaan kolam dengan cepat rambat yang ditentukan oleh kedalaman kolam (h):';
    if (noteEl) {
      noteEl.innerHTML = `<strong>Catatan fisika (Air Kolam):</strong> Untuk gelombang air dangkal, cepat rambat memenuhi ${tex('v = \\sqrt{g\\,h}', 'v = √(gh)')} dengan ${tex('g = 9{,}8\\;\\text{m/s}^2', 'g = 9,8 m/s²')}. Makin dalam kolam (${tex('h \\uparrow', 'h ↑')}), riak merambat makin cepat (${tex('v \\uparrow', 'v ↑')}) dan makin lebar (${tex('\\lambda \\uparrow', 'λ ↑')}). Perahu kertas hanya naik-turun di tempat karena gelombang memindahkan <em>energi</em>, bukan airnya.`;
    }
    renderMath('katex-wave-eq', 'y(x,t) = A \\sin(kx - \\omega t + \\varphi_0)', 'y(x,t) = A sin(kx - ωt + φ₀)');
    renderMath(
      'katex-wave-sub',
      `y(x,t) = ${A.toFixed(1)}\\,\\sin\\!(${k.toFixed(2)}x - ${w.toFixed(2)}t)\\;\\text{m}`,
      `y(x,t) = ${fmtId(A, 1)} sin(${fmtId(k, 2)}x - ${fmtId(w, 2)}t) m`
    );
    if (coilPosEl) {
      coilPosEl.hidden = false;
      renderMath(
        'katex-coil-pos',
        `v = \\sqrt{g\\,h} = \\sqrt{9{,}8 \\times ${depthCfg.h.toFixed(2)}} \\approx ${Math.sqrt(9.8 * depthCfg.h).toFixed(1)}\\;\\text{m/s}`,
        `v = √(g·h) = √(9,8 × ${fmtId(depthCfg.h, 2)}) ≈ ${fmtId(Math.sqrt(9.8 * depthCfg.h), 1)} m/s`
      );
    }
  } else if (media.id === 'ultrasonic') {
    const d = typeof mediaLab !== 'undefined' ? mediaLab.ultrasonic.targetDist : 4.5;
    const dtEcho = (2 * d) / v;
    if (mainTagEl) mainTagEl.textContent = 'Pengukuran Jarak Gema Sonar Kapal Selam';
    if (introEl) introEl.textContent = 'Sonar kapal selam memancarkan pulsa gelombang longitudinal di air laut lalu menghitung jarak karang (d) dari waktu gema bolak-balik (Δt):';
    if (noteEl) {
      noteEl.innerHTML = `<strong>Catatan fisika (Sonar):</strong> Rumus ${tex('d = \\frac{v \\cdot \\Delta t}{2}', 'd = v·Δt/2')} dibagi <strong>2</strong> karena pulsa menempuh jarak bolak-balik ${tex('2d', '2d')} (pergi ke karang lalu memantul kembali ke kapal selam). Di air laut nyata, ${tex('v_{\\text{air}} \\approx 1500\\;\\text{m/s}', 'v_air ≈ 1500 m/s')} dan di simulasi diperlambat agar rambatan pulsa &amp; gema mudah diamati.`;
    }
    renderMath('katex-wave-eq', 'd = \\frac{v \\cdot \\Delta t}{2}, \\quad \\xi(x,t) = A \\sin(kx - \\omega t)', 'd = v · Δt / 2');
    renderMath(
      'katex-wave-sub',
      `d = \\frac{${v.toFixed(1)} \\times ${dtEcho.toFixed(2)}}{2} = ${d.toFixed(2)}\\;\\text{m}`,
      `d = (${fmtId(v, 1)} × ${fmtId(dtEcho, 2)}) / 2 = ${fmtId(d, 2)} m`
    );
    if (coilPosEl) {
      coilPosEl.hidden = false;
      renderMath(
        'katex-coil-pos',
        `\\Delta t_{\\text{gema}} = \\frac{2d}{v} = \\frac{2(${d.toFixed(2)})}{${v.toFixed(1)}} = ${dtEcho.toFixed(2)}\\;\\text{s}`,
        `Δt = 2d / v = ${fmtId(dtEcho, 2)} s`
      );
    }
  } else if (isL1) {
    if (mainTagEl) mainTagEl.textContent = 'Persamaan Gelombang Transversal (Tali)';
    if (introEl) introEl.textContent = 'Seluruh animasi tali dan gerakan partikel naik-turun di kanvas dihitung langsung dari persamaan gelombang berjalan berikut:';
    if (noteEl) {
      noteEl.innerHTML = `<strong>Catatan fisika (Tali):</strong> Cepat rambat ${tex('v', 'v')} ditentukan oleh sifat <em>medium</em> (${tex('v = \\sqrt{\\frac{F}{\\mu}}', 'v = √(F/μ)')}), sedangkan frekuensi ${tex('f', 'f')} ditentukan oleh <em>sumber</em>. Nilai energi ${tex('E = \\frac{1}{2}m\\omega^2 A^2', 'E = ½mω²A²')} dihitung untuk segmen tali ${tex('m = 0{,}2\\;\\text{kg}', 'm = 0,2 kg')} guna memperlihatkan ${tex('E \\propto A^2 f^2', 'E ∝ A²f²')}.`;
    }
    renderMath('katex-wave-eq', 'y(x,t) = A \\sin(kx - \\omega t + \\varphi_0)', 'y(x,t) = A sin(kx - ωt + φ₀)');
    renderMath(
      'katex-wave-sub',
      `y(x,t) = ${A.toFixed(1)}\\,\\sin\\!(${k.toFixed(2)}x - ${w.toFixed(2)}t + 0)\\;\\text{m}`,
      `y(x,t) = ${fmtId(A, 1)} sin(${fmtId(k, 2)}x - ${fmtId(w, 2)}t + 0) m`
    );
    if (coilPosEl) coilPosEl.hidden = true;
  } else {
    if (mainTagEl) {
      mainTagEl.textContent = media.id === 'sound'
        ? 'Persamaan Gelombang Bunyi & Pergeseran Molekul Udara'
        : 'Persamaan Simpangan & Posisi Lilitan Pegas (Slinky)';
    }
    if (introEl) {
      introEl.textContent = media.id === 'sound'
        ? 'Getaran membran speaker merapatkan dan merenggangkan molekul udara sejajar arah rambat sesuai persamaan longitudinal berikut:'
        : 'Dorongan maju-mundur pada pegas (slinky) menggeser posisi tiap lilitan di sekitar titik setimbangnya sesuai persamaan berikut:';
    }
    if (noteEl) {
      noteEl.innerHTML = media.id === 'sound'
        ? `<strong>Catatan fisika (Gelombang Bunyi):</strong> Di udara suhu ruang, cepat rambat bunyi ${tex('v_{\\text{udara}} \\approx 340\\;\\text{m/s}', 'v_udara ≈ 340 m/s')} (di simulasi diperlambat agar rapatan &amp; renggangan molekul terlihat jelas). <strong>Amplitudo (${tex('A', 'A')})</strong> mengatur kenyaringan bunyi (${tex('\\text{dB}', 'dB')}), sedangkan <strong>Frekuensi (${tex('f', 'f')})</strong> mengatur tinggi rendahnya nada (${tex('\\text{Hz}', 'Hz')}).`
        : `<strong>Catatan fisika (Pegas Slinky):</strong> Cepat rambat pegas ditentukan oleh kekakuan &amp; massa pegas (${tex('v = L\\sqrt{\\frac{k}{m}}', 'v = L√(k/m)')}), bukan oleh frekuensi dorongan. Nilai energi ${tex('E = \\frac{1}{2}m\\omega^2 A^2', 'E = ½mω²A²')} dihitung untuk segmen massa ${tex('m = 4{,}0\\;\\text{kg}', 'm = 4,0 kg')} guna memperlihatkan ${tex('E \\propto A^2 f^2', 'E ∝ A²f²')}.`;
    }
    renderMath('katex-wave-eq', '\\xi(x,t) = A \\sin(kx - \\omega t + \\varphi_0)', 'ξ(x,t) = A sin(kx - ωt + φ₀)');
    renderMath(
      'katex-wave-sub',
      `\\xi(x,t) = ${A.toFixed(2)}\\,\\sin\\!(${k.toFixed(2)}x - ${w.toFixed(2)}t + 0)\\;\\text{m}`,
      `ξ(x,t) = ${fmtId(A, 2)} sin(${fmtId(k, 2)}x - ${fmtId(w, 2)}t + 0) m`
    );
    if (coilPosEl) {
      coilPosEl.hidden = false;
      if (media.id === 'sound') {
        renderMath(
          'katex-coil-pos',
          `v_{\\text{udara}} = \\lambda f \\approx 340\\;\\text{m/s}\\;\\text{(skala nyata)},\\quad \\Delta x_0 = ${phys.dx0.toFixed(2)}\\;\\text{m}`,
          `v_udara = λf ≈ 340 m/s (skala nyata)`
        );
      } else {
        renderMath(
          'katex-coil-pos',
          `x_i(t) = x_{0i} + \\xi(x_{0i}, t),\\quad \\Delta x_0 = ${phys.dx0.toFixed(2)}\\;\\text{m}`,
          `xᵢ(t) = x₀ᵢ + ξ(x₀ᵢ, t), Δx₀ = ${fmtId(phys.dx0, 2)} m`
        );
      }
    }
  }

  const refMass = isL1 ? 0.2 : 4.0;
  const energyJ = 0.5 * refMass * w * w * A * A;
  const aFixed = isL1 ? A.toFixed(1) : A.toFixed(2);

  renderMath('katex-lambda', `\\lambda = \\frac{v}{f} = \\frac{${v.toFixed(1)}}{${f.toFixed(2)}} = ${lam.toFixed(2)}\\;\\text{m}`, `λ = ${fmtId(lam, 2)} m`);
  renderMath('katex-period', `T = \\frac{1}{f} = \\frac{1}{${f.toFixed(2)}} = ${T.toFixed(2)}\\;\\text{s}`, `T = ${fmtId(T, 2)} s`);
  renderMath('katex-k', `k = \\frac{2\\pi}{\\lambda} = \\frac{2\\pi}{${lam.toFixed(2)}} = ${k.toFixed(2)}\\;\\text{rad/m}`, `k = ${fmtId(k, 2)} rad/m`);
  renderMath('katex-omega', `\\omega = 2\\pi f = 2\\pi(${f.toFixed(2)}) = ${w.toFixed(2)}\\;\\text{rad/s}`, `ω = ${fmtId(w, 2)} rad/s`);
  renderMath('katex-v-lf', `v = \\lambda f = ${lam.toFixed(2)} \\times ${f.toFixed(2)} = ${(lam * f).toFixed(2)}\\;\\text{m/s}`, `v = ${fmtId(lam * f, 2)} m/s`);
  renderMath('katex-v-wk', `v = \\frac{\\omega}{k} = \\frac{${w.toFixed(2)}}{${k.toFixed(2)}} = ${vwk.toFixed(2)}\\;\\text{m/s}`, `v = ${fmtId(vwk, 2)} m/s`);
  renderMath('katex-energy', `E = \\frac{1}{2} m \\omega^2 A^2 = \\frac{1}{2}(${refMass.toFixed(1)})(${w.toFixed(2)})^2(${aFixed})^2 = ${energyJ.toFixed(2)}\\;\\text{J}`, `E = ${fmtId(energyJ, 2)} J`);
  renderAutoKaTeX(document.getElementById('modal-formula'));
}
