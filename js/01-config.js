/* Data murni: LEVEL_DATA (dialog, materi) & MISSIONS_DATA (6 misi)
   Dimuat sebagai script klasik berurutan (lihat index.html); semua nama top-level bersifat global bersama. */
'use strict';

/* ------------------------------------------------------------------------
   1. DATA LEVEL, DIALOG PENGENALAN & MATERI EDUKASI
   ------------------------------------------------------------------------ */
const LEVEL_DATA = {
  1: {
    id: 1,
    code: 'TOPIK 1',
    title: 'Topik 1 – Gelombang Transversal',
    shortTitle: 'Gelombang Transversal',
    summary:
      'Gelombang membawa energi dari satu tempat ke tempat lain tanpa memindahkan materi secara keseluruhan.',
    introDialogs: [
      {
        title: 'Halo, Petualang Sains!',
        text: 'Selamat datang di Topik 1! Di bukit berangin ini, kita akan melakukan eksperimen Gelombang Transversal menggunakan seutas tali petualangan.',
        tags: ['Topik 1', 'Media: Tali', 'Simulasi & Mode Misi'],
      },
      {
        title: 'Apa itu Gelombang Transversal?',
        text: 'Saat tanganku menggerakkan ujung tali naik dan turun, energi gelombang akan merambat ke kanan! Partikel tali hanya bergerak vertikal, tegak lurus terhadap arah rambat gelombang.',
        tags: ['Getar: Naik-Turun', 'Rambat: Ke Kanan', 'Tegak Lurus (90°)'],
      },
      {
        title: 'Eksplorasi & Tantangan Misi!',
        text: 'Kamu bisa bereksperimen bebas di mode Eksplorasi, lalu menguji pemahamanmu pada 3 tantangan nyata di ⭐ Mode Misi. Ayo mulai!',
        tags: ['Puncak (Crest)', 'Lembah (Trough)', '3 Misi Petualangan'],
      },
    ],
    eduTabs: {
      how: [
        { icon: '✋', tone: 'mint', title: 'Getar Naik-Turun', text: 'Tangan menggerakkan ujung tali ke atas & bawah.', chips: ['Arah Getar ↑↓'] },
        { icon: '🌊', tone: 'sky', title: 'Energi Merambat', text: 'Tarikan antar bagian tali mendorong energi ke kanan.', chips: ['Arah Rambat →', 'Tegak Lurus 90°'] },
        { icon: '🔴', tone: 'amber', title: 'Partikel Di Tempat', text: 'Titik warna hanya naik-turun, tidak ikut pindah ke kanan.', chips: ['Energi Pindah ✓', 'Materi Tetap ✓'] },
      ],
      examples: [
        { icon: '🪢', tone: 'amber', title: 'Tali & Lompat Tali', text: 'Ayunan tangan membentuk puncak & lembah berjalan.', chips: ['Gelombang Mekanik'] },
        { icon: '💧', tone: 'sky', title: 'Riak Air Kolam', text: 'Batu jatuh membuat permukaan air naik-turun menyebar.', chips: ['Permukaan Air'] },
        { icon: '🎸', tone: 'lav', title: 'Senar Gitar & Cahaya', text: 'Senar dipetik bergetar melintang; cahaya juga transversal.', chips: ['Bunyi Senar', 'Elektromagnetik'] },
      ],
      points: [
        { icon: '⚡', tone: 'amber', title: 'Energi Gelombang', text: 'Amplitudo & frekuensi besar menghasilkan energi lebih tinggi!', chips: [{ tex: 'E = \\frac{1}{2} m \\omega^2 A^2', fallback: 'E = ½ m ω² A²' }] },
        { icon: '📏', tone: 'sky', title: 'Hubungan Panjang Gelombang', text: 'Frekuensi makin tinggi → panjang gelombang makin rapat.', chips: [{ tex: '\\lambda = \\frac{v}{f}', fallback: 'λ = v / f' }, 'f ↑ maka λ ↓'] },
        { icon: '🔒', tone: 'mint', title: 'Pantulan Ujung', text: 'Ujung terikat memantul terbalik; ujung bebas memantul searah.', chips: ['Terikat vs Bebas'] },
        { icon: '🧵', tone: 'sky', title: 'v Ditentukan Medium', text: 'Cepat rambat bergantung tegangan & massa tali, bukan frekuensi. Slider v = mengganti tegangan tali.', chips: [{ tex: 'v = \\sqrt{\\frac{F}{\\mu}}', fallback: 'v = √(F/μ)' }, 'f ↑ → λ ↓ (v tetap)'] },
      ],
      formula: [
        { icon: '📐', tone: 'sky', title: 'Persamaan Gelombang', tex: 'y(x,t) = A\\sin(kx - \\omega t + \\varphi_0)', fallback: 'y(x,t) = A sin(kx − ωt + φ₀)', chips: [{ tex: 'v = \\lambda f', fallback: 'v = λf' }, { tex: 'T = \\frac{1}{f}', fallback: 'T = 1/f' }] },
        { icon: '🔤', tone: 'mint', title: 'Simbol Utama', text: 'A: Amplitudo (m) • f: Frekuensi (Hz) • v: Cepat rambat (m/s)', chips: [{ tex: '\\lambda = \\frac{v}{f}', fallback: 'λ = v/f' }, 'T: Periode (s)'] },
        { icon: '🧭', tone: 'lav', title: 'Besaran Sudut', tex: 'k = \\frac{2\\pi}{\\lambda},\\quad \\omega = 2\\pi f', fallback: 'k = 2π/λ, ω = 2πf', chips: [{ tex: 'v = \\frac{\\omega}{k}', fallback: 'v = ω/k' }] },
      ],
    },
  },
  2: {
    id: 2,
    code: 'TOPIK 2',
    title: 'Topik 2 – Gelombang Longitudinal',
    shortTitle: 'Gelombang Longitudinal',
    summary:
      'Pada gelombang longitudinal, arah getaran pegas sejajar dengan arah perambatan gelombang sehingga membentuk rapatan dan renggangan.',
    introDialogs: [
      {
        title: 'Lanjut ke Petualangan Pegas!',
        text: 'Hebat! Sekarang kita tiba di Topik 2. Kali ini kita menggunakan pegas spiral (slinky) untuk menjalankan simulasi Gelombang Longitudinal secara langsung.',
        tags: ['Topik 2', 'Media: Pegas (Slinky)', 'Simulasi & Mode Misi'],
      },
      {
        title: 'Getar Maju-Mundur yang Sejajar',
        text: 'Saat tanganku mendorong dan menarik ujung slinky maju-mundur, setiap lilitan hanya bergetar di sekitar posisi keseimbangannya, sementara pola gelombang merambat ke kanan!',
        tags: ['Getar: Maju-Mundur', 'Rambat: Ke Kanan', 'Sejajar (Searah)'],
      },
      {
        title: 'Amati Rapatan, Renggangan & Selesaikan Misi!',
        text: 'Lilitan yang saling mendekat membentuk Rapatan, sedangkan yang menjauh membentuk Renggangan. Coba Eksplorasi bebas maupun ⭐ Mode Misi!',
        tags: ['Rapatan', 'Renggangan', '3 Misi Petualangan'],
      },
    ],
    eduTabs: {
      how: [
        { icon: '👐', tone: 'mint', title: 'Dorong Maju-Mundur', text: 'Tangan mendorong & menarik ujung slinky secara horizontal.', chips: ['Arah Getar ←→'] },
        { icon: '🟠', tone: 'amber', title: 'Rapatan & Renggangan', text: 'Lilitan saling mendekat (rapatan) lalu menjauh (renggangan).', chips: [{ tex: '\\Delta x < \\Delta x_0\\text{ (Rapat)}', fallback: 'Δx < Δx₀: Rapat' }, { tex: '\\Delta x > \\Delta x_0\\text{ (Renggang)}', fallback: 'Δx > Δx₀: Renggang' }] },
        { icon: '➡️', tone: 'sky', title: 'Sejajar Arah Rambat', text: 'Pola rapatan merambat ke kanan searah dorongan tangan.', chips: ['Getar ∥ Rambat'] },
      ],
      examples: [
        { icon: '🌀', tone: 'sky', title: 'Pegas Slinky', text: 'Dorongan di satu ujung merambat sebagai rapatan lilitan.', chips: ['Media Pegas'] },
        { icon: '🔊', tone: 'amber', title: 'Gelombang Bunyi', text: 'Suara merapatkan & merenggangkan molekul udara ke telinga.', chips: ['Bunyi di Udara'] },
        { icon: '🏥', tone: 'lav', title: 'USG & Gempa (P-Wave)', text: 'Ultrasonik medis & gelombang primer gempa bersifat longitudinal.', chips: ['Teknologi & Alam'] },
      ],
      points: [
        { icon: '⚡', tone: 'amber', title: 'Energi Dorongan', text: 'Dorongan kuat (A besar) & cepat (f besar) menghasilkan energi tinggi.', chips: [{ tex: 'E = \\frac{1}{2} m \\omega^2 A^2', fallback: 'E ∝ A² · f²' }] },
        { icon: '📏', tone: 'sky', title: '1 λ = Rapatan ke Rapatan', text: 'Jarak dua pusat rapatan berurutan adalah 1 panjang gelombang.', chips: [{ tex: '\\lambda = \\frac{v}{f}', fallback: 'λ = v / f' }] },
        { icon: '🌀', tone: 'sky', title: 'v Ditentukan Medium', text: 'Cepat rambat bergantung kekakuan & massa pegas, bukan frekuensi. Slider v = mengganti pegas.', chips: [{ tex: 'v = L\\sqrt{\\frac{k}{m}}', fallback: 'v = L√(k/m)' }, 'f ↑ → λ ↓ (v tetap)'] },
        { icon: '🔴', tone: 'mint', title: 'Lilitan Tetap Di Tempat', text: 'Tiap lilitan hanya bergeser maju-mundur di sekitar titik keseimbangan.', chips: [{ tex: 'x_i(t) = x_{0i} + \\xi', fallback: 'xᵢ = x₀ᵢ + ξ' }] },
      ],
      formula: [
        { icon: '📐', tone: 'sky', title: 'Posisi Lilitan', tex: '\\xi(x,t) = A\\sin(kx - \\omega t + \\varphi_0)', fallback: 'ξ(x,t) = A sin(kx − ωt + φ₀)', chips: [{ tex: 'x_i(t) = x_{0i} + \\xi(x_{0i},t)', fallback: 'xᵢ(t) = x₀ᵢ + ξ' }] },
        { icon: '🔤', tone: 'mint', title: 'Simbol Utama', text: 'ξ: Simpangan horizontal • Δx₀: Jarak normal antar lilitan', chips: [{ tex: '\\lambda = \\frac{v}{f}', fallback: 'λ = v/f' }, { tex: 'T = \\frac{1}{f}', fallback: 'T = 1/f' }] },
        { icon: '🧭', tone: 'lav', title: 'Besaran Sudut', tex: 'k = \\frac{2\\pi}{\\lambda},\\quad \\omega = 2\\pi f', fallback: 'k = 2π/λ, ω = 2πf', chips: [{ tex: 'v = \\frac{\\omega}{k}', fallback: 'v = ω/k' }, { tex: 'A \\cdot k < 1', fallback: 'A·k < 1' }] },
      ],
    },
  },
};

/* ------------------------------------------------------------------------
   1B. DATA MODE MISI (3 MISI LEVEL 1 + 3 MISI LEVEL 2)
   ------------------------------------------------------------------------ */
const MISSIONS_DATA = {
  1: [
    {
      index: 0,
      id: 'l1-m1',
      shortName: 'Misi 1',
      title: 'Misi 1 – Bunyikan Lonceng',
      story: 'Di ujung jembatan terdapat lonceng petualangan. Kirim gelombang melalui tali agar lonceng aktif!',
      objective: `Buat puncak tali menyentuh pemukul lonceng (${tex('y \\ge 1{,}4\\;\\text{m}', 'y ≥ 1,4 m')}) di jarak ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} dan membunyikannya minimal 2 kali.`,
      targetText: `Target: ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} • Tinggi ${tex('y \\ge 1{,}4\\;\\text{m}', 'y ≥ 1,4 m')} • Min. 2 dentingan`,
      hint: `<ul><li><strong>Langkah 1:</strong> Lonceng tergantung di tinggi <strong>1,4 m</strong>. Atur <strong>Amplitudo</strong> ${tex('A \\ge 1{,}4\\;\\text{m}', 'A ≥ 1,4 m')} agar puncak tali menyentuh pemukulnya.</li><li><strong>Langkah 2:</strong> Atur <strong>Frekuensi</strong> ${tex('f \\ge 1{,}0\\;\\text{Hz}', 'f ≥ 1,0 Hz')} agar puncak datang cukup sering (minimal 2 dentingan).</li><li><em>Tips 3★:</em> Coba ${tex('A = 1{,}5\\;\\text{m}', 'A = 1,5 m')} dan ${tex('f = 1{,}4\\;\\text{Hz}', 'f = 1,4 Hz')}!</li></ul>`,
      insight: `Amplitudo (${tex('A', 'A')}) menentukan tinggi maksimum simpangan tali (puncak), sedangkan frekuensi (${tex('f', 'f')}) menentukan jumlah puncak yang datang per detik.`,
      actionLabel: 'KIRIM GELOMBANG!',
      editable: ['A', 'f'],
      initial: { A: 0.8, f: 0.7, v: 2.5 },
      targetDist: 5.0,
      bellHeight: 1.4,
      minStrikes: 2,
    },
    {
      index: 1,
      id: 'l1-m2',
      shortName: 'Misi 2',
      title: 'Misi 2 – Tiba Tepat Waktu',
      story: 'Pos penjaga di seberang jembatan menunggu sinyal gelombang tepat dalam 2,00 detik!',
      objective: `Atur cepat rambat (${tex('v', 'v')}) agar ujung depan gelombang tiba di jarak ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} tepat pada ${tex('t = 2{,}00\\;\\text{s}', 't = 2,00 s')}.`,
      targetText: `Target: ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} • ${tex('t = 2{,}00\\;\\text{s}', 't = 2,00 s')} (${tex('t = \\frac{d}{v}', 't = d / v')})`,
      hint: `<ul><li><strong>Rumus:</strong> ${tex('t = \\frac{d}{v} \\Rightarrow v = \\frac{d}{t}', 't = d / v → v = d / t')}.</li><li><strong>Hitung:</strong> ${tex('v = \\frac{5{,}0}{2{,}00} = 2{,}5\\;\\text{m/s}', 'v = 5,0 / 2,00 = 2,5 m/s')}.</li><li><em>Catatan:</em> Frekuensi (${tex('f', 'f')}) tidak mengubah waktu tiba gelombang!</li></ul>`,
      insight: `Waktu tempuh gelombang bergantung langsung pada jarak dan cepat rambatnya: ${tex('t = \\frac{d}{v}', 't = d / v')} (dengan ${tex('v = \\lambda f', 'v = λf')}). Mengubah frekuensi pada ${tex('v', 'v')} tetap tidak mengubah waktu tiba gelombang!`,
      actionLabel: 'KIRIM SINYAL!',
      editable: ['f', 'v'],
      initial: { A: 1.0, f: 1.0, v: 1.5 },
      targetDist: 5.0,
      targetTime: 2.0,
    },
    {
      index: 2,
      id: 'l1-m3',
      shortName: 'Misi 3',
      title: 'Misi 3 – Panjang Gelombang Tepat',
      story: 'Dua pilar pengukur di atas jembatan berjarak tepat 2,00 m. Atur gelombang agar jarak antar puncaknya pas!',
      objective: `Atur cepat rambat (${tex('v', 'v')}) dan frekuensi (${tex('f', 'f')}) agar panjang gelombang ${tex('\\lambda = \\frac{v}{f} = 2{,}00\\;\\text{m}', 'λ = v / f = 2,00 m')}.`,
      targetText: `Target: ${tex('\\lambda = \\frac{v}{f} = 2{,}00\\;\\text{m}', 'λ = v / f = 2,00 m')}`,
      hint: `<ul><li><strong>Rumus:</strong> ${tex('\\lambda = \\frac{v}{f}', 'λ = v / f')}. Kita butuh hasil bagi ${tex('\\frac{v}{f} = 2{,}00\\;\\text{m}', 'v / f = 2,00 m')}.</li><li><strong>Contoh pasangan pas:</strong> ${tex('v = 2{,}0\\;\\text{m/s}', 'v = 2,0 m/s')} &amp; ${tex('f = 1{,}0\\;\\text{Hz}', 'f = 1,0 Hz')}, atau ${tex('v = 3{,}0\\;\\text{m/s}', 'v = 3,0 m/s')} &amp; ${tex('f = 1{,}5\\;\\text{Hz}', 'f = 1,5 Hz')}.</li><li>Pantau nilai ${tex('\\lambda', 'λ')} di kartu atas kanan saat menggeser slider!</li></ul>`,
      insight: `Panjang gelombang (${tex('\\lambda = \\frac{v}{f}', 'λ = v / f')}) berbanding lurus dengan cepat rambat (${tex('v', 'v')}) dan berbanding terbalik dengan frekuensi (${tex('f', 'f')}). Banyak kombinasi ${tex('v', 'v')} dan ${tex('f', 'f')} yang menghasilkan ${tex('\\lambda', 'λ')} yang sama!`,
      actionLabel: 'UJI GELOMBANG!',
      editable: ['f', 'v'],
      initial: { A: 1.1, f: 0.8, v: 3.2 },
      pillarX1: 2.1,
      pillarX2: 4.1,
      targetLambda: 2.0,
    },
  ],
  2: [
    {
      index: 0,
      id: 'l2-m1',
      shortName: 'Misi 1',
      title: 'Misi 1 – Kirim Rapatan',
      story: 'Sensor tekanan di ujung lintasan hanya aktif jika menerima rapatan slinky yang cukup kuat!',
      objective: `Dorong slinky agar rapatan merambat ke ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} dan memadatkan jarak lilitan hingga ${tex('\\frac{\\Delta x}{\\Delta x_0} \\le 68\\%', 'Δx/Δx₀ ≤ 68%')}.`,
      targetText: `Target: ${tex('d = 5{,}0\\;\\text{m}', 'd = 5,0 m')} • Kepadatan ${tex('\\frac{\\Delta x}{\\Delta x_0} \\le 68\\%', 'Δx/Δx₀ ≤ 68%')}`,
      hint: `<ul><li><strong>Prinsip:</strong> Kerapatan lilitan ditentukan oleh besar dorongan (${tex('A', 'A')}) dan seberapa cepat didorong (${tex('f', 'f')}).</li><li><strong>Langkah:</strong> Naikkan ${tex('A \\ge 0{,}16\\;\\text{m}', 'A ≥ 0,16 m')} dan ${tex('f \\ge 1{,}0\\;\\text{Hz}', 'f ≥ 1,0 Hz')} agar jarak antar lilitan menyusut ≤ 68% di sensor.</li><li><em>Tips 3★:</em> Coba ${tex('A = 0{,}18\\;\\text{m}', 'A = 0,18 m')} dan ${tex('f = 1{,}2\\;\\text{Hz}', 'f = 1,2 Hz')}!</li></ul>`,
      insight: `Tingkat kerapatan gelombang longitudinal bergantung pada regangan maksimum ${tex('A \\cdot k', 'A·k')} (dengan ${tex('k = \\frac{2\\pi f}{v}', 'k = 2πf/v')}). Semakin besar ${tex('A', 'A')} atau ${tex('f', 'f')}, semakin rapat lilitan pada zona rapatan!`,
      actionLabel: 'DORONG SLINKY!',
      editable: ['A', 'f'],
      initial: { A: 0.08, f: 0.7, v: 2.5 },
      targetDist: 5.0,
      targetRatio: 0.68,
    },
    {
      index: 1,
      id: 'l2-m2',
      shortName: 'Misi 2',
      title: 'Misi 2 – Atur Ritme Pegas',
      story: 'Metronom laboratorium membutuhkan getaran slinky dengan ritme periode tepat 0,80 detik!',
      objective: `Atur frekuensi dorongan (${tex('f', 'f')}) agar periode getaran pegas ${tex('T = \\frac{1}{f} = 0{,}80\\;\\text{s}', 'T = 1 / f = 0,80 s')}.`,
      targetText: `Target: ${tex('T = \\frac{1}{f} = 0{,}80\\;\\text{s}', 'T = 1 / f = 0,80 s')}`,
      hint: `<ul><li><strong>Rumus:</strong> ${tex('T = \\frac{1}{f} \\Rightarrow f = \\frac{1}{T}', 'T = 1 / f → f = 1 / T')}.</li><li><strong>Hitung:</strong> ${tex('f = \\frac{1}{0{,}80} = 1{,}25\\;\\text{Hz}', 'f = 1 / 0,80 = 1,25 Hz')}.</li><li>Geser slider <strong>Frekuensi (${tex('f', 'f')})</strong> hingga angka Periode (${tex('T', 'T')}) di atas menunjukkan 0,80 s!</li></ul>`,
      insight: `Periode (${tex('T', 'T')}) adalah waktu untuk satu getaran penuh dan merupakan kebalikan dari frekuensi: ${tex('T = \\frac{1}{f}', 'T = 1 / f')}. Semakin tinggi frekuensi, semakin singkat periodenya.`,
      actionLabel: 'JALANKAN RITME!',
      editable: ['f'],
      freqStep: 0.05,
      initial: { A: 0.16, f: 0.7, v: 2.5 },
      targetDist: 4.5,
      targetPeriod: 0.8,
    },
    {
      index: 2,
      id: 'l2-m3',
      shortName: 'Misi 3',
      title: 'Misi 3 – Atur Jarak Rapatan',
      story: 'Dua gerbang sensor rapatan dipasang berjarak 2,50 m. Atur pegas agar jarak antar rapatan pas!',
      objective: `Atur cepat rambat (${tex('v', 'v')}) dan frekuensi (${tex('f', 'f')}) agar jarak antar pusat rapatan ${tex('\\lambda = \\frac{v}{f} = 2{,}50\\;\\text{m}', 'λ = v / f = 2,50 m')}.`,
      targetText: `Target: ${tex('\\lambda = \\frac{v}{f} = 2{,}50\\;\\text{m}', 'λ = v / f = 2,50 m')}`,
      hint: `<ul><li><strong>Rumus:</strong> Jarak antar pusat rapatan adalah ${tex('\\lambda = \\frac{v}{f}', 'λ = v / f')}.</li><li><strong>Contoh pasangan pas (2,50 m):</strong> ${tex('v = 2{,}5\\;\\text{m/s}', 'v = 2,5 m/s')} &amp; ${tex('f = 1{,}0\\;\\text{Hz}', 'f = 1,0 Hz')}, atau ${tex('v = 5{,}0\\;\\text{m/s}', 'v = 5,0 m/s')} &amp; ${tex('f = 2{,}0\\;\\text{Hz}', 'f = 2,0 Hz')}.</li><li>Cocokkan angka ${tex('\\lambda', 'λ')} di kotak readout atas kanan sampai 2,50 m!</li></ul>`,
      insight: `Pada gelombang longitudinal, 1 panjang gelombang (${tex('\\lambda', 'λ')}) sama dengan jarak dari satu pusat rapatan ke pusat rapatan berikutnya, dan tetap memenuhi ${tex('\\lambda = \\frac{v}{f}', 'λ = v / f')}.`,
      actionLabel: 'UJI RAPATAN!',
      editable: ['f', 'v'],
      initial: { A: 0.16, f: 1.6, v: 2.4 },
      gateX1: 1.8,
      gateX2: 4.3,
      targetLambda: 2.5,
    },
  ],
};
