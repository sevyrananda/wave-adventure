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
  const phys = getActivePhysics();
  const A = phys.A;
  const f = phys.f;
  const v = phys.v;
  const lam = phys.lambda;
  const T = phys.period;
  const k = phys.k;
  const w = phys.omega;
  const vwk = phys.vFromOmegaK;

  document.getElementById('formula-title').textContent = isL1
    ? 'Rumus Gelombang Transversal (KaTeX)'
    : 'Rumus Gelombang Longitudinal (KaTeX)';
  document.getElementById('formula-main-tag').textContent = isL1
    ? 'Persamaan Gelombang Transversal'
    : 'Persamaan Simpangan & Posisi Lilitan Slinky';

  const coilPosEl = document.getElementById('katex-coil-pos');
  if (isL1) {
    renderMath('katex-wave-eq', 'y(x,t) = A \\sin(kx - \\omega t + \\varphi_0)', 'y(x,t) = A sin(kx - ωt + φ₀)');
    renderMath(
      'katex-wave-sub',
      `y(x,t) = ${A.toFixed(1)}\\,\\sin\\!(${k.toFixed(2)}x - ${w.toFixed(2)}t + 0)\\;\\text{m}`,
      `y(x,t) = ${fmtId(A, 1)} sin(${fmtId(k, 2)}x - ${fmtId(w, 2)}t + 0) m`
    );
    if (coilPosEl) coilPosEl.hidden = true;
  } else {
    renderMath('katex-wave-eq', '\\xi(x,t) = A \\sin(kx - \\omega t + \\varphi_0)', 'ξ(x,t) = A sin(kx - ωt + φ₀)');
    renderMath(
      'katex-wave-sub',
      `\\xi(x,t) = ${A.toFixed(2)}\\,\\sin\\!(${k.toFixed(2)}x - ${w.toFixed(2)}t + 0)\\;\\text{m}`,
      `ξ(x,t) = ${fmtId(A, 2)} sin(${fmtId(k, 2)}x - ${fmtId(w, 2)}t + 0) m`
    );
    if (coilPosEl) {
      coilPosEl.hidden = false;
      renderMath(
        'katex-coil-pos',
        `x_i(t) = x_{0i} + \\xi(x_{0i}, t),\\quad \\Delta x_0 = ${phys.dx0.toFixed(2)}\\;\\text{m}`,
        `xᵢ(t) = x₀ᵢ + ξ(x₀ᵢ, t), Δx₀ = ${fmtId(phys.dx0, 2)} m`
      );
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
