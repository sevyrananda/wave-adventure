/* Template HTML terpisah (tetap jalan di file:// tanpa server) */
'use strict';
(() => {
  const el = document.getElementById('modal-backdrop');
  if (el) el.innerHTML = `
      <!-- MODAL: CARA BERMAIN -->
      <div id="modal-howto" class="modal-card cream-card" role="dialog" aria-modal="true" aria-labelledby="howto-title"
        hidden>
        <div class="modal-header">
          <h2 id="howto-title" class="wood-pill">Cara Bermain</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <div class="howto-cards">
            <div class="howto-card">
              <div class="howto-card-ico"><span class="step-num">1</span></div>
              <div class="howto-card-body">
                <strong>Pilih Jenis Gelombang</strong>
                <p><span class="howto-key">Topik 1: Tali</span> atau <span class="howto-key">Topik 2: Pegas</span> → ikuti pengenalan singkat sebelum masuk simulasi.</p>
              </div>
            </div>

            <div class="howto-card">
              <div class="howto-card-ico"><span class="step-num">2</span></div>
              <div class="howto-card-body">
                <strong>Manual, Osilasi, Pulsa &amp; Probe</strong>
                <p>Goyangkan tangan langsung di <span class="howto-key">Manual</span>, atur <span class="howto-key">A</span> <span class="howto-key">f</span> <span class="howto-key">v</span> di <span class="howto-key">Osilasi</span>, kirim 1 <span class="howto-key">Pulsa</span>, atau bidik gelombang pakai <span class="howto-key">Probe ⊕</span>.</p>
              </div>
            </div>

            <div class="howto-card">
              <div class="howto-card-ico"><span class="step-num">3</span></div>
              <div class="howto-card-body">
                <strong>Selesaikan 3 Misi per Topik</strong>
                <p>Atur parameter → jalankan gelombang → raih hingga <strong>★★★</strong> di tiap misi (3 misi/topik).</p>
              </div>
            </div>

            <div class="howto-card">
              <div class="howto-card-ico"><span class="step-num">4</span></div>
              <div class="howto-card-body">
                <strong>Materi, Rumus &amp; Pintasan Cepat</strong>
                <p>Buka <span class="howto-key">Bandingkan</span>, <span class="howto-key">Buku Materi</span>, &amp; <span class="howto-key">Rumus KaTeX</span>. Pintasan simulasi: <span class="howto-key">Spasi</span> Play/Pause, <span class="howto-key">P</span> Probe, <span class="howto-key">R</span> Reset.</p>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--green" data-action="close-modal">Mengerti!</button>
        </div>
      </div>

      <!-- MODAL: TENTANG GAME -->
      <div id="modal-about" class="modal-card cream-card" role="dialog" aria-modal="true" aria-labelledby="about-title"
        hidden>
        <div class="modal-header">
          <h2 id="about-title" class="wood-pill">Tentang Game</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body about-body">
          <div class="about-banner">
            <img src="assets/character-wave.png" alt="Karakter Wave Adventure" class="about-banner-char" />
            <div class="about-banner-info">
              <span class="about-pill-tag">Game Edukasi Fisika 2D</span>
              <h3>WAVE ADVENTURE</h3>
              <p class="about-sub">Petualangan Dunia Gelombang</p>
              <p class="about-tagline">Belajar gelombang transversal &amp; longitudinal lewat eksperimen langsung dan misi interaktif.</p>
            </div>
          </div>

          <div class="about-stats-row">
            <div class="about-stat">
              <strong>2 Topik</strong>
              <span>Tali &amp; Pegas</span>
            </div>
            <div class="about-stat">
              <strong>4 Mode</strong>
              <span>Manual, Osilasi, Pulsa, Misi</span>
            </div>
            <div class="about-stat">
              <strong>6 Misi</strong>
              <span>3 Misi / Topik</span>
            </div>
          </div>

          <div class="about-meta-card">
            <div class="about-meta-row">
              <span class="about-meta-label">Pembuat</span>
              <span class="about-meta-val"><strong>Sevyra Nanda Octavianti</strong> • NIM F11202600253</span>
            </div>
            <div class="about-meta-row">
              <span class="about-meta-label">Teknologi</span>
              <div class="about-tech-tags">
                <span class="howto-key">HTML5</span>
                <span class="howto-key">CSS3</span>
                <span class="howto-key">Vanilla JS</span>
                <span class="howto-key">Canvas 2D</span>
                <span class="howto-key">KaTeX</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--amber" data-action="close-modal">Tutup</button>
        </div>
      </div>

      <!-- MODAL: PENGATURAN SUARA -->
      <div id="modal-sound" class="modal-card cream-card" role="dialog" aria-modal="true" aria-labelledby="sound-title"
        hidden>
        <div class="modal-header">
          <h2 id="sound-title" class="wood-pill">Pengaturan Suara</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <div class="sound-setting-row">
            <div>
              <strong>Suara Utama (Master)</strong>
              <p class="setting-hint">Aktifkan atau bisukan seluruh efek suara game.</p>
            </div>
            <button type="button" class="btn btn--blue btn--sm" id="btn-master-mute">
              <svg class="ui-ico ui-ico--xs"><use href="#ico-sound"></use></svg> Aktif
            </button>
          </div>

          <div class="sound-slider-group">
            <div class="control-row">
              <label for="sound-sfx">Volume Efek Suara (SFX)</label>
              <span class="control-value" id="sound-sfx-val">80%</span>
            </div>
            <input type="range" id="sound-sfx" min="0" max="100" value="80" />
          </div>

          <div class="sim-info-box">
            Mengatur volume efek klik tombol, dentingan lonceng misi, ping sensor, serta bunyi hentakan tali dan
            dorongan slinky (Web Audio API).
          </div>
        </div>
        <div class="modal-footer modal-footer--between">
          <button type="button" class="btn btn--cream btn--sm" id="btn-test-sfx"><svg class="ui-ico ui-ico--xs"><use href="#ico-sound"></use></svg> Uji Efek Suara</button>
          <button type="button" class="btn btn--green" data-action="close-modal">Simpan &amp; Tutup</button>
        </div>
      </div>

      <!-- MODAL: RUMUS & SUBSTITUSI (KaTeX) -->
      <div id="modal-formula" class="modal-card modal-card--wide cream-card" role="dialog" aria-modal="true"
        aria-labelledby="formula-title" hidden>
        <div class="modal-header">
          <h2 id="formula-title" class="wood-pill">Rumus &amp; Substitusi Gelombang</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <p class="formula-intro">
            Seluruh animasi tali/pegas dan gerakan partikel di kanvas dihitung langsung dari persamaan gelombang
            berjalan berikut menggunakan parameter aktif saat ini:
          </p>
          <div class="formula-main-box">
            <span class="formula-tag" id="formula-main-tag">Persamaan Gelombang Berjalan</span>
            <div id="katex-wave-eq" class="katex-display-slot"></div>
            <div id="katex-wave-sub" class="katex-sub-slot"></div>
            <div id="katex-coil-pos" class="katex-sub-slot" hidden></div>
          </div>
          <div class="formula-grid">
            <div class="formula-item">
              <span class="formula-tag">Panjang Gelombang (<span class="js-katex-auto"
                  data-tex="\\lambda">λ</span>)</span>
              <div id="katex-lambda" class="katex-slot"></div>
            </div>
            <div class="formula-item">
              <span class="formula-tag">Periode (<span class="js-katex-auto" data-tex="T">T</span>)</span>
              <div id="katex-period" class="katex-slot"></div>
            </div>
            <div class="formula-item">
              <span class="formula-tag">Bilangan Gelombang (<span class="js-katex-auto" data-tex="k">k</span>)</span>
              <div id="katex-k" class="katex-slot"></div>
            </div>
            <div class="formula-item">
              <span class="formula-tag">Frekuensi Sudut (<span class="js-katex-auto" data-tex="\\omega">ω</span>)</span>
              <div id="katex-omega" class="katex-slot"></div>
            </div>
            <div class="formula-item">
              <span class="formula-tag">Cepat Rambat (<span class="js-katex-auto" data-tex="v = \\lambda f">v =
                  λf</span>)</span>
              <div id="katex-v-lf" class="katex-slot"></div>
            </div>
            <div class="formula-item">
              <span class="formula-tag">Cepat Rambat (<span class="js-katex-auto" data-tex="v = \\frac{\\omega}{k}">v =
                  ω/k</span>)</span>
              <div id="katex-v-wk" class="katex-slot"></div>
            </div>
            <div class="formula-item formula-item--full">
              <span class="formula-tag">Energi Gelombang (<span class="js-katex-auto"
                  data-tex="E = \\frac{1}{2} m \\omega^2 A^2">E = ½ m ω² A²</span>)</span>
              <div id="katex-energy" class="katex-slot"></div>
            </div>
          </div>
          <div class="sim-info-box">
            <strong>Catatan fisika:</strong> cepat rambat <span class="js-katex-auto" data-tex="v">v</span> ditentukan oleh <em>medium</em> (tali:
            <span class="js-katex-auto" data-tex="v = \\sqrt{\\frac{F}{\\mu}}">v = √(F/μ)</span>; pegas:
            <span class="js-katex-auto" data-tex="v = L\\sqrt{\\frac{k}{m}}">v = L√(k/m)</span>), sedangkan frekuensi
            <span class="js-katex-auto" data-tex="f">f</span> ditentukan oleh <em>sumber</em>. Di game, slider <span class="js-katex-auto" data-tex="v">v</span> berarti
            mengganti tegangan tali / kekakuan pegas. Nilai energi <span class="js-katex-auto" data-tex="E">E</span> dihitung untuk segmen bermassa
            <span class="js-katex-auto" data-tex="m = 0{,}2\\;\\text{kg}">m = 0,2 kg</span> (tali) atau <span class="js-katex-auto" data-tex="m = 4{,}0\\;\\text{kg}">m = 4,0 kg</span> (slinky) guna memperlihatkan sifat <span class="js-katex-auto" data-tex="E \\propto A^2 f^2">E ∝ A² f²</span>.
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--blue" data-action="close-modal">Kembali ke Simulasi</button>
        </div>
      </div>

      <!-- MODAL: HASIL MISI (FASE HASIL) -->
      <div id="modal-mission-result" class="modal-card modal-card--result cream-card" role="dialog" aria-modal="true"
        aria-labelledby="result-modal-title" hidden>
        <div class="modal-header">
          <h2 id="result-modal-title" class="wood-pill">Misi Selesai!</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body result-body">
          <div class="result-hero">
            <div class="result-char-wrap" id="result-char-wrap">
              <img id="result-char-img" src="assets/character-wave.png" alt="Karakter Wave Adventure"
                class="result-char-img" />
              <span class="result-thought-bubble" id="result-thought-bubble" hidden>💭</span>
            </div>
            <div class="result-stars-block">
              <div class="result-stars" id="result-stars" aria-label="Perolehan Bintang">★★★</div>
              <h3 class="result-verdict" id="result-verdict">Luar Biasa!</h3>
              <p class="result-mission-name" id="result-mission-name">Misi 1 – Bunyikan Lonceng</p>
            </div>
          </div>

          <div class="result-box result-box--summary" id="result-explanation">
            <!-- Penjelasan hasil fisika aktual -->
          </div>

          <div class="result-box result-box--hint" id="result-fail-hint" hidden>
            <!-- Petunjuk spesifik berdasarkan kesalahan parameter jika gagal -->
          </div>

          <div class="result-box result-box--insight" id="result-insight">
            <!-- Insight fisika -->
          </div>
        </div>
        <div class="modal-footer modal-footer--between">
          <button type="button" class="btn btn--amber" id="btn-result-retry" data-action="mission-retry">
            ↻ COBA LAGI
          </button>
          <button type="button" class="btn btn--green" id="btn-result-next" data-action="mission-next">
            MISI BERIKUTNYA →
          </button>
        </div>
      </div>

      <!-- MODAL: BANDINGKAN GELOMBANG (TRANSVERSAL VS LONGITUDINAL) -->
      <div id="modal-compare" class="modal-card modal-card--compare cream-card" role="dialog" aria-modal="true"
        aria-labelledby="compare-title" hidden>
        <div class="modal-header">
          <h2 id="compare-title" class="wood-pill">Bandingkan Gelombang</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <div class="compare-grid">
            <!-- TRANSVERSAL -->
            <div class="compare-card">
              <div class="compare-card-head">
                <span class="level-badge level-badge--transversal">TRANSVERSAL</span>
                <span class="compare-rel-pill">Getar ⊥ Rambat (90°)</span>
              </div>
              <div class="compare-canvas-wrap">
                <canvas id="compare-canvas-transverse" width="380" height="150"
                  aria-label="Animasi Gelombang Transversal pada Tali"></canvas>
              </div>
              <ul class="compare-points">
                <li><strong>Media:</strong> Tali / permukaan air.</li>
                <li><strong>Arah getar:</strong> Naik-turun (vertikal), <strong>tegak lurus</strong> terhadap arah
                  rambat (horizontal).</li>
                <li><strong>Ciri utama:</strong> Memiliki <strong>Puncak (Crest)</strong> dan <strong>Lembah
                    (Trough)</strong>.</li>
                <li><strong>1 λ:</strong> Jarak 1 puncak + 1 lembah (atau puncak ke puncak berikutnya).</li>
              </ul>
            </div>

            <!-- LONGITUDINAL -->
            <div class="compare-card">
              <div class="compare-card-head">
                <span class="level-badge level-badge--longitudinal">LONGITUDINAL</span>
                <span class="compare-rel-pill">Getar ∥ Rambat (Sejajar)</span>
              </div>
              <div class="compare-canvas-wrap">
                <canvas id="compare-canvas-longitudinal" width="380" height="150"
                  aria-label="Animasi Gelombang Longitudinal pada Slinky"></canvas>
              </div>
              <ul class="compare-points">
                <li><strong>Media:</strong> Pegas (slinky) / udara (bunyi).</li>
                <li><strong>Arah getar:</strong> Maju-mundur (horizontal), <strong>sejajar</strong> dengan arah rambat.
                </li>
                <li><strong>Ciri utama:</strong> Memiliki <strong>Rapatan</strong> (<span class="js-katex-auto"
                    data-tex="\\Delta x < \\Delta x_0">Δx &lt; Δx₀</span>) dan <strong>Renggangan</strong> (<span
                    class="js-katex-auto" data-tex="\\Delta x > \\Delta x_0">Δx &gt; Δx₀</span>).</li>
                <li><strong><span class="js-katex-auto" data-tex="1\\,\\lambda">1 λ</span>:</strong> Jarak pusat rapatan
                  ke pusat rapatan berikutnya.</li>
              </ul>
            </div>
          </div>

          <div class="sim-info-box">
            <strong>Persamaan Penting Keduanya:</strong> Baik gelombang transversal maupun longitudinal sama-sama
            merambatkan energi tanpa memindahkan materi secara permanen, serta memenuhi <span class="js-katex-auto"
              data-tex="v = \\lambda f">v = λf</span> dan <span class="js-katex-auto" data-tex="T = \\frac{1}{f}">T =
              1/f</span>.
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--green" data-action="close-modal">Mengerti!</button>
        </div>
      </div>

      <!-- MODAL: MATERI & KONSEP GELOMBANG (Diakses dari Ikon Buku di Topbar) -->
      <div id="modal-edu" class="modal-card modal-card--compare cream-card" role="dialog" aria-modal="true"
        aria-labelledby="edu-modal-title" hidden>
        <div class="modal-header">
          <h2 id="edu-modal-title" class="wood-pill">Materi Gelombang</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <div class="edu-modal-summary">
            <svg class="ui-ico ui-ico--amber" aria-hidden="true">
              <use href="#ico-bulb"></use>
            </svg>
            <span id="edu-summary-text">
              Gelombang membawa energi dari satu tempat ke tempat lain tanpa memindahkan materi secara keseluruhan.
            </span>
          </div>
          <div class="edu-tabs-row" role="tablist" aria-label="Kategori Materi Edukasi">
            <button type="button" class="edu-tab edu-tab--active" id="edu-tab-how" data-action="set-edu-tab"
              data-edu-tab="how">
              Cara Kerja
            </button>
            <button type="button" class="edu-tab" id="edu-tab-examples" data-action="set-edu-tab"
              data-edu-tab="examples">
              Contoh Nyata
            </button>
            <button type="button" class="edu-tab" id="edu-tab-points" data-action="set-edu-tab" data-edu-tab="points">
              Poin &amp; Insight
            </button>
            <button type="button" class="edu-tab" id="edu-tab-formula" data-action="set-edu-tab" data-edu-tab="formula">
              Rumus &amp; Simbol
            </button>
          </div>
          <div class="edu-visual-grid" id="edu-drawer-content">
            <!-- Populated dynamically per level & active tab -->
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn--green" data-action="close-modal">Tutup Materi</button>
        </div>
      </div>

      <!-- MODAL: KONFIRMASI MULAI DARI AWAL -->
      <div id="modal-reset-game" class="modal-card cream-card" role="dialog" aria-modal="true"
        aria-labelledby="reset-game-title" hidden>
        <div class="modal-header">
          <h2 id="reset-game-title" class="wood-pill">Mulai dari Awal?</h2>
          <button type="button" class="btn btn--cream btn--icon modal-close" data-action="close-modal"
            aria-label="Tutup">✕</button>
        </div>
        <div class="modal-body">
          <p class="about-desc">
            Semua progres bintang misi, status topik, dan panduan tips interaktif akan diatur ulang seperti pertama kali bermain.
          </p>
          <div class="sim-info-box">
            Setelah diatur ulang, <strong>panduan highlight tips 5 langkah</strong> akan muncul kembali secara otomatis saat kamu masuk ke simulasi.
          </div>
        </div>
        <div class="modal-footer modal-footer--between">
          <button type="button" class="btn btn--cream" data-action="close-modal">Batal</button>
          <button type="button" class="btn btn--amber" data-action="confirm-reset-game">
            <svg class="ui-ico ui-ico--xs"><use href="#ico-reset"></use></svg> Ya, Mulai dari Awal
          </button>
        </div>
      </div>
`;
})();
