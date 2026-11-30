/* Helper umum: KaTeX inline, skala pantulan tampilan, ramp halus
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* Faktor skala TAMPILAN untuk jumlah gelombang datang + pantul (Eksplorasi, ujung Terikat/Bebas).
   Fisika nyata: amplitudo di perut = 2A. Skala ini hanya agar simpangan muat di kanvas / lilitan tidak saling melewati. */
const REFLECT_SCALE = {
  transverse: 0.62,
  longitudinal: { fixed: 0.55, free: 0.68 },
};

/* Ramp halus 0→1 untuk mengaktifkan gelombang pantul hanya setelah muka gelombang pantul tiba di posisi x */
function smoothRamp(u, width) {
  if (u <= 0) return 0;
  if (u >= width) return 1;
  const t = u / width;
  return t * t * (3 - 2 * t);
}

function reflectionNote(isL1, bnd) {
  const phys = isL1 ? transversePhysics : longitudinalPhysics;
  const s = isL1 ? REFLECT_SCALE.transverse : REFLECT_SCALE.longitudinal[bnd];
  return ` <em>Amplitudo perut sebenarnya 2A = ${fmtId(2 * phys.A, isL1 ? 1 : 2)} m (tampilan diskalakan ${fmtId(s, 2)}× agar muat).</em>`;
}

/* Helper KaTeX inline untuk seluruh rumus di UI dinamis */
function tex(latex, fallback) {
  const safeTex = String(latex).replace(/"/g, '&quot;');
  return `<span class="js-katex-auto" data-tex="${safeTex}">${fallback || latex}</span>`;
}

function renderAutoKaTeX(root = document) {
  if (!root || !window.katex || typeof window.katex.render !== 'function') return;
  root.querySelectorAll('.js-katex-auto[data-tex]').forEach((el) => {
    try {
      window.katex.render(el.dataset.tex, el, { throwOnError: false, displayMode: false });
    } catch {
      // Pertahankan fallback teks jika gagal render
    }
  });
}
