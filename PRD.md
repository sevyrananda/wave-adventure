# PRD – WAVE ADVENTURE: Petualangan Dunia Gelombang

Status: **v1.1 (Final — 100% sinkron dengan implementasi saat ini)**

## 1. Tujuan & Sasaran

**Tujuan produk:** game edukasi fisika 2D (HTML5 + CSS3 + JS murni + Inline SVG + Canvas 2D) untuk memahami konsep gelombang mekanik melalui eksperimen visual dan misi interaktif.

**Sasaran pengguna:** mahasiswa pada mata kuliah Fisika Dasar (topik gelombang mekanik) untuk keperluan tugas kuliah fisika; digunakan di laptop (mouse + keyboard) secara mandiri atau saat presentasi. Berbahasa Indonesia. Rumus dan notasi fisika ditampilkan lengkap menggunakan KaTeX dengan penjelasan visual yang ramah bagi pengguna awam.

**Capaian belajar (setelah menyelesaikan kedua topik, pengguna mampu):**
| ID | Capaian | Dilatih oleh |
|----|---------|--------------|
| CP1 | Membedakan gelombang transversal (getar ⊥ rambat) dan longitudinal (getar ∥ rambat) | Pengenalan, Modal Bandingkan, Eksplorasi |
| CP2 | Menjelaskan bahwa gelombang memindahkan energi tanpa memindahkan materi secara permanen | Penanda partikel berwarna, Mode Pulsa |
| CP3 | Mengenali puncak/lembah (Topik 1) dan rapatan/renggangan (Topik 2), serta panjang gelombang $\lambda$ | Label kanvas, Misi 3 tiap topik |
| CP4 | Menggunakan $v = \lambda f$, $T = 1/f$, $t = d/v$ untuk menghitung dan memprediksi | Misi L1-M2, L1-M3, L2-M2, L2-M3 |
| CP5 | Memahami peran amplitudo ($A$) dan frekuensi ($f$) terhadap energi ($E \propto A^2 f^2$) dan kerapatan rapatan | Misi L1-M1, L2-M1, meter Energi (E) |
| CP6 | Membedakan pantulan ujung terikat (terbalik $180^\circ$, simpul) dan ujung bebas (searah $0^\circ$, perut) | Mode Eksplorasi & Mode Pulsa (Ujung Terikat/Bebas) |

## 2. Cakupan

**Termasuk (in scope):**
- 4 scene utama dengan topbar seragam lebar penuh: **Home**, **Pilih Jenis Gelombang** (Topik 1 & Topik 2), **Pengenalan Beranimasi** (3 langkah + ilustrasi live + ekspresi karakter dinamis), dan **Simulasi**.
- **Topik 1 – Gelombang Transversal (Media: Tali)** dan **Topik 2 – Gelombang Longitudinal (Media: Pegas/Slinky 3D heliks kontinu)**.
- 3 mode di tiap topik: **Eksplorasi**, **Pulsa**, dan **Mode Misi** (6 misi berbintang 1–3 dengan petunjuk, fase atur/eksekusi/hasil, serta analisis kesalahan).
- 2 kondisi ujung kanan pada Eksplorasi & Pulsa: **Terikat** (default) dan **Bebas**.
- Kontrol kecepatan animasi (Slow-Mo `0.25×` – `1.5×`), meter **Energi (E)**, dan popover **Label** kanvas.
- 8 modal interaktif: *Cara Bermain*, *Tentang Game*, *Pengaturan Suara*, *Rumus & Substitusi (KaTeX)*, *Hasil Misi*, *Bandingkan Gelombang*, *Buku Materi* (4 tab), dan *Konfirmasi Mulai dari Awal*.
- Tur sorot interaktif 5 langkah (otomatis 1× untuk pengguna baru, dapat diulang via `?`), custom tooltip kartun 2D, efek suara Web Audio API, dan penyimpanan progres di `localStorage` (tombol **Lanjutkan Petualangan** & **Dari Awal** di Home).

**Di luar cakupan (out of scope) — batas yang disengaja:**
- Gelombang 2D/3D, interferensi dua sumber, difraksi, efek Doppler, simulasi bunyi/cahaya (hanya contoh di materi).
- Redaman, dispersi, medium tak seragam, gelombang tak linear.
- Alat ukur tambahan di kanvas (penggaris/stopwatch) — tidak digunakan karena readout $\lambda$ dan $T$ sudah tersedia langsung.
- Akun, server, leaderboard, multi-pemain, analitik.
- Asesmen/kuis terpisah di luar Mode Misi (6 misi berbintang sudah berfungsi sebagai kuis berskor).
- Mobile/sentuh sebagai target utama (laptop adalah target utama; layar kecil dijaga tetap terbaca).

## 3. Kebutuhan Fungsional

### 3.1 Simulasi
- **FR-1:** Topik 1 menampilkan tali transversal; Topik 2 menampilkan pegas spiral 3D heliks kontinu 33 lilitan ($N = 32$ segmen, $\Delta x_0 = L/N \approx 0{,}20\text{ m}$); panjang media $L = 6{,}5\text{ m}$.
- **FR-2:** Parameter yang dapat diatur dan rentangnya:

| Parameter | Topik 1 (Tali) | Topik 2 (Pegas / Slinky) |
|-----------|----------------|--------------------------|
| $A$ (m) | $0{,}2 - 2{,}0$ (step $0{,}1$) | $0{,}04 - \min(0{,}28;\; 0{,}72/k)$ (step $0{,}01$) |
| $f$ (Hz) | $0{,}3 - 3{,}0$ | $0{,}4 - 2{,}0$ |
| $v$ (m/s) | $1{,}0 - 6{,}0$ | $1{,}5 - 6{,}0$ |

- **FR-3:** Readout turunan tampil real-time: $\lambda$, $T$, $k$, $\omega$, $v = \lambda f = \omega/k$, dan $E$.
- **FR-4:** Mode Eksplorasi: gelombang menjalar keluar dari tangan dengan kecepatan $v$, Play/Reset, Slow-Mo `0.25×`–`1.5×`, pilihan ujung **Terikat** / **Bebas**, serta toggle label kanvas.
- **FR-5:** Mode Pulsa: satu klik mengirim satu pulsa terlokalisasi yang memantul sesuai pilihan ujung (*Terikat* terbalik / *Bebas* searah).
- **FR-6:** Mode Misi: tiga fase (`FASE ATUR` → `FASE EKSEKUSI` → `FASE HASIL`), tab misi sticky, parameter tidak relevan dikunci dengan badge `Tetap`, skor 1–3 bintang, petunjuk, dan analisis kesalahan.

### 3.2 Misi dan Penilaian

| Misi | Konsep | Syarat Sukses | Bintang |
|------|--------|---------------|---------|
| Topik 1 – Misi 1 | $A, f$ | Puncak $\ge 1{,}4\text{ m}$ di $d = 5{,}0\text{ m}$, $\ge 2$ dentingan | 3★ bila $\ge 3$ dentingan & $A \le 1{,}8\text{ m}$ |
| Topik 1 – Misi 2 | $t = d/v$ | $t = 2{,}00\text{ s}$ di $d = 5{,}0\text{ m}$ | galat $\le 5\% / 15\% / 22\%$ → 3/2/1★ |
| Topik 1 – Misi 3 | $\lambda = v/f$ | $\lambda = 2{,}00\text{ m}$ | idem |
| Topik 2 – Misi 1 | Rapatan | $\Delta x / \Delta x_0 \le 68\%$ di $d = 5{,}0\text{ m}$ | $\le 54\% / 61\% / 68\%$ → 3/2/1★ |
| Topik 2 – Misi 2 | $T = 1/f$ | $T = 0{,}80\text{ s}$ | galat $\le 5\% / 15\% / 22\%$ → 3/2/1★ |
| Topik 2 – Misi 3 | $\lambda = v/f$ | $\lambda = 2{,}50\text{ m}$ | idem |

### 3.3 Rumus & Progres
- **FR-7:** Semua rumus di modal Rumus, Buku Materi, Bandingkan, Misi, dan Tur dirender menggunakan KaTeX (dengan fallback teks jika offline) dan sinkron dengan perhitungan mesin.
- **FR-8:** Progres (status pengenalan/simulasi tiap topik, bintang terbaik tiap misi, status tur, pengaturan suara) disimpan di `localStorage` dengan migrasi skema otomatis (`schemaVersion`).
- **FR-9:** Halaman Home menampilkan **MULAI PETUALANGAN** bagi pengguna baru, serta **LANJUTKAN PETUALANGAN** + **Dari Awal** (reset progres & tur dengan konfirmasi) bagi pengguna yang sudah memiliki progres.

## 4. Model Fisika, Asumsi & Batas Validitas

Satuan SI, arah rambat ke kanan ($+x$):

| Besaran | Rumus | Catatan |
|---------|-------|---------|
| Simpangan Transversal | $y(x,t) = A\sin(kx - \omega t + \varphi_0)$ | Gelombang berjalan ke $+x$ |
| Simpangan Longitudinal | $\xi(x,t) = A\sin(kx - \omega t + \varphi_0)$ | Posisi lilitan $x_i = x_{0i} + \xi(x_{0i}, t)$ |
| Besaran Gelombang | $\lambda = \frac{v}{f},\; T = \frac{1}{f},\; k = \frac{2\pi}{\lambda},\; \omega = 2\pi f$ | $v = \lambda f = \frac{\omega}{k}$ |
| Kerapatan Pegas | $\text{rasio} = \frac{\Delta x_i}{\Delta x_0} \approx 1 + A k \cos(kx - \omega t)$ | Dihitung dari jarak lilitan aktual |
| Syarat Aman Pegas | $A \cdot k < 1$ (dibatasi $A \le 0{,}72/k$) | Mencegah lilitan saling melewati |
| Waktu Tempuh | $t = \frac{d}{v}$ | Dipakai pada Topik 1 – Misi 2 |
| Energi Osilasi | $E = \frac{1}{2} m \omega^2 A^2$ | Segmen massa acuan $m = 0{,}2\text{ kg}$ (tali) / $4{,}0\text{ kg}$ (slinky) |
| Pulsa Tunggal | Raised-cosine terlokalisasi | Lebar setengah $\text{clamp}(0{,}45\lambda;\; 0{,}55;\; 1{,}35)\text{ m}$ |
| Pantulan | Terikat: terbalik ($180^\circ$, simpul); Bebas: searah ($0^\circ$, perut) | Bayangan di $2L - x$; skala tampilan `REFLECT_SCALE` ($0{,}62$ / $0{,}55$ / $0{,}68$) dijelaskan di UI |

**Asumsi & penjelasan pedagogis yang tercantum di UI:**
1. Cepat rambat $v$ ditentukan oleh sifat medium ($v = \sqrt{F/\mu}$ pada tali, $v = L\sqrt{k/m}$ pada pegas), sedangkan $f$ ditentukan sumber; slider $v$ di game merepresentasikan pergantian tegangan tali / kekakuan pegas.
2. Pada pantulan stasioner di Eksplorasi, faktor skala tampilan (`REFLECT_SCALE`) dipakai agar amplitudo perut $2A$ tetap muat di kanvas dan lilitan pegas tidak bertabrakan; nilai perut sebenarnya $2A$ tetap ditampilkan di kotak insight.
3. Energi $E$ dihitung untuk segmen bermassa tetap ($0{,}2\text{ kg}$ tali / $4{,}0\text{ kg}$ slinky) agar sifat $E \propto A^2 f^2$ terlihat jelas.

## 5. Kebutuhan Non-Fungsional
- **NFR-1:** Pure HTML5 + CSS3 + Vanilla JS (tanpa framework/bundler; dapat langsung dibuka via `file://`), KaTeX via CDN dengan fallback teks.
- **NFR-2:** 60 fps pada laptop menengah menggunakan `requestAnimationFrame`.
- **NFR-3:** Panel kontrol kanan ringkas tanpa scroll berlebihan; topbar seragam di semua scene; ikon UI berupa SVG inline; tooltip kustom bergaya kartun 2D.
- **NFR-4:** Identitas karakter mempertahankan sprite referensi pengguna dalam resolusi 2K HD dengan rig lengan 2-bone IK pada kanvas simulasi; mendukung `prefers-reduced-motion` dan `aria-valuetext` pada slider.

## 6. Arsitektur Kode (Modular — Tanpa Bundler)

```
index.html                  Struktur utama 4 scene (±700 baris)
css/
  00-base.css               Token warna, reset, permukaan kartu, tombol
  01-scenes.css             Topbar seragam, Home dasar, Pilih Topik, Pengenalan
  02-simulation.css         Workspace simulasi, stage kanvas, panel kontrol
  03-modals.css             Modal, responsif dasar, Rumus KaTeX, UI Misi
  04-features.css           Pulsa, tab Materi, Bandingkan, HUD bawah, Tur, Ikon SVG
  05-redesigns.css          Home 2-kolom, Intro visual-novel, KaTeX inline, tooltip kartun, reduced-motion
js/
  templates/
    icons.js                Sprite ikon SVG inline
    home-bg.js              Ilustrasi SVG dunia 2D halaman Home
    modals.js               8 modal popup
  00-helpers.js             Helper KaTeX inline, skala pantulan, ramp halus
  01-config.js              Data murni: LEVEL_DATA & MISSIONS_DATA
  02-physics.js             TransverseWavePhysics, LongitudinalWavePhysics, PulseEngine
  03-storage.js             localStorage & migrasi skema (schemaVersion)
  04-audio.js               AudioManager (Web Audio API)
  05-assets.js              Pemuat aset sprite karakter
  06-formulas.js            Format angka & substitusi rumus KaTeX
  07-missions.js            Kontroler Mode Misi (atur, eksekusi, evaluasi, hasil)
  08a-painter-scene.js      Painter kanvas 2D: langit, bukit, sungai, tebing, tiang
  08b-painter-character.js  Painter kanvas 2D: rig & sprite karakter
  08c-painter-waves.js      Painter kanvas 2D: callout, target misi, tali, pegas heliks 3D, preview
  09-ui.js                  State aplikasi, scene, modal, kontrol, tur
  10-renderers.js           Renderer per scene & kanvas Bandingkan
  11-main.js                Loop animasi, event listener, custom tooltip, inisialisasi
tools/
  audit.js                  Audit DOM ID, data-action, modal, aset, & celah lilitan pegas
  physics-test.js           7 unit test fisika murni & verifikasi 3★ seluruh 6 misi
  smoke-test.js             Uji runtime headless 7.200+ frame lintas scene, mode, dan ujung
```

## 7. Kriteria Penerimaan (Terverifikasi)
- ✅ `node --check` seluruh file JS lulus tanpa error sintaks.
- ✅ `node tools/audit.js` lulus 0 error (101 DOM ID, 26 aksi, 7 modal, 9 aset aktif, rasio celah lilitan pegas minimum 29,2%).
- ✅ `node tools/physics-test.js` lulus 7/7 unit test fisika dan semua 6 misi mencapai 3★ dengan nilai petunjuk.
- ✅ `node tools/smoke-test.js` lulus 0 exception pada 7.234 frame simulasi.
