# WAVE ADVENTURE – Panduan Pribadi & Catatan Presentasi Progres

Dokumen ini disiapkan sebagai **pegangan pribadi untuk presentasi progres** proyek **WAVE ADVENTURE – Petualangan Dunia Gelombang** (tugas mata kuliah Fisika Dasar).

---

## 1. Elevator Pitch (Pembukaan 30 Detik)

> *"Wave Adventure adalah game edukasi fisika 2D berbasis web murni (HTML5, CSS3, Vanilla JavaScript, Inline SVG, dan Canvas 2D) yang dirancang untuk membantu memahami konsep **Gelombang Mekanik** — khususnya **Gelombang Transversal** pada tali dan **Gelombang Longitudinal** pada pegas/slinky — secara visual, interaktif, dan akurat secara matematis."*

**Keunggulan utama yang bisa ditonjolkan:**
- **Zero dependency / tanpa instalasi:** cukup buka `index.html` langsung di browser (`file://`), jalan 60 fps.
- **Fisika akurat + KaTeX:** setiap rumus, substitusi angka real-time, dan batas validitas model (termasuk $A \cdot k < 1$ dan pantulan ujung terikat/bebas) tampil rapi dengan notasi matematika KaTeX.
- **Pembelajaran aktif lewat 3 mode:** *Eksplorasi Bebas*, *Kirim Pulsa Tunggal*, dan *6 Misi Berbintang (1–3★)* dengan analisis kesalahan otomatis.

---

## 2. Alur Demo Presentasi yang Disarankan (3–5 Menit)

Ikuti urutan ini saat *live demo* supaya semua fitur terbaik langsung terlihat:

1. **Halaman Home (30 detik)**
   - Tunjukkan tampilan visual 2D kartun, karakter 2K HD, dan tombol **Mulai Petualangan** (atau **Lanjutkan Petualangan** + **Dari Awal** jika sudah ada progres di `localStorage`).
   - Klik sekilas **Cara Bermain** atau **Tentang Game** bila ingin menunjukkan dokumentasi internal.

2. **Pilih Jenis Gelombang (`TOPIK 1` & `TOPIK 2`) (20 detik)**
   - Jelaskan bahwa materi dibagi menjadi 2 topik utama dengan preview animasi gelombang langsung dan pelacakan progres bintang (`0/9★` per topik).

3. **Pengenalan Beranimasi (30 detik)**
   - Tunjukkan 3 langkah pengenalan interaktif bergaya visual-novel dengan ilustrasi gelombang live dan ekspresi karakter yang berubah sesuai konteks materi.

4. **Simulasi Topik 1 – Gelombang Transversal (Tali) (1 menit)**
   - **Mode Eksplorasi:** Klik **PLAY**, geser slider **Amplitudo ($A$)**, **Frekuensi ($f$)**, dan **Cepat Rambat ($v$)** sambil menunjuk perubahan real-time pada $\lambda$, $T$, dan indikator **Energi ($E$)**.
   - Tunjukkan tombol **Rumus** (substitusi angka langsung via KaTeX) dan toggle **Ujung Terikat vs Bebas**.
   - **Mode Pulsa:** Klik **Kirim Pulsa Tali** untuk memperlihatkan pantulan terbalik ($180^\circ$) pada ujung terikat vs searah ($0^\circ$) pada ujung bebas.
   - **Mode Misi:** Pilih salah satu misi (misal *Misi 2: Tepat Waktu $t = d/v$*), tunjukkan slider tidak relevan terkunci (`Tetap`), klik **Uji Misi**, lalu lihat pop-up bintang & analisis fisika.

5. **Simulasi Topik 2 – Gelombang Longitudinal (Pegas / Slinky 3D) (1 menit)**
   - Tunjukkan pegas heliks 3D kontinu 33 lilitan dengan pewarnaan otomatis **Rapatan (oranye)** dan **Renggangan (biru)** serta animasi tangan menarik-mendorong pegas (2-bone IK).
   - Jelaskan batas aman $A \cdot k < 1$ yang otomatis menjaga lilitan tidak pernah bertabrakan/saling melewati.

6. **Penutup – Modal Bandingkan & Buku Materi (30 detik)**
   - Buka **Bandingkan Gelombang** untuk menampilkan Transversal vs Longitudinal berjalan bersamaan (*side-by-side*), lalu tutup dengan **Buku Materi** (4 tab ringkasan konsep + rumus KaTeX).

---

## 3. Daftar Progres & Peningkatan yang Sudah Dikerjakan

Jika dosen/penguji menanyakan *"apa saja progres pengembangannya?"*, poin-poin ini merangkum seluruh pekerjaan:

### A. Mesin Fisika & Validitas Matematis
- Implementasi penuh persamaan gelombang berjalan transversal $y(x,t) = A\sin(kx - \omega t + \varphi_0)$ dan longitudinal $\xi(x,t) = A\sin(kx - \omega t + \varphi_0)$.
- Penambahan **syarat aman pegas** $A \le 0{,}72/k$ sehingga rasio celah minimum lilitan selalu positif (`29,2%` di seluruh kondisi ekstrem, nol inversi/tabrakan).
- **Mode Pulsa Terlokalisasi** (*raised-cosine*) dengan pemantulan realistis: **Ujung Terikat** (terbalik $180^\circ$, simpul) dan **Ujung Bebas** (searah $0^\circ$, perut).
- Penjelasan pedagogis eksplisit di UI mengenai cepat rambat ditentukan medium ($v = \sqrt{F/\mu}$ untuk tali, $v = L\sqrt{k/m}$ untuk pegas), faktor skala tampilan pantulan (`REFLECT_SCALE`), dan massa segmen acuan pada meter Energi ($E = \frac{1}{2}m\omega^2 A^2$).
- Seluruh rumus di Modal Rumus, Buku Materi, Bandingkan, Misi, dan Tur dirender menggunakan **KaTeX**.

### B. Visual, Animasi & Pengalaman Pengguna (UX)
- **Remaster Karakter 2K HD:** seluruh 9 aset karakter tajam tanpa blur di semua scene, dilengkapi bayangan pijakan (*contact shadow*) di halaman Home.
- **Animasi Lengan 2-Bone IK:** tubuh karakter, lengan jaket hijau, dan tangan penggenggam dipisah sehingga lengan ikut mengayun saat menghentak tali dan menekuk-mundur halus saat menarik/mendorong pegas tanpa celah.
- **Pegas Heliks 3D Kontinu:** menggantikan cincin oval terpisah menjadi spiral 3D menyambung utuh dengan highlight & bayangan bawah.
- **Layout Bersih & Responsif:** topbar seragam di semua scene, halaman Pilih Topik tanpa scroll, tab misi *sticky*, badge `Tetap` pada slider terkunci, tooltip kartun 2D kustom, serta tur sorot interaktif 5 langkah untuk pengguna baru.
- **Audio & Penyimpanan Progres:** efek suara prosedural via Web Audio API (tanpa file mp3) dan penyimpanan progres otomatis di `localStorage` dengan migrasi `schemaVersion`.

### C. Arsitektur Kode & Pengujian Otomatis
- **Refactor Modular (Tanpa Bundler):** `index.html` diringkas ke ~720 baris dengan memisahkan template SVG/modal ke `js/templates/`, logika dipisah ke 14 modul terurut di `js/`, dan gaya dipisah ke 6 modul di `css/`.
- **3 Suite Pengujian Otomatis (`tools/`):**
  1. `tools/audit.js` — memeriksa 101 DOM ID, 26 aksi tombol, 7 modal, 9 aset aktif, dan rasio celah lilitan pegas (lulus **0 error**).
  2. `tools/physics-test.js` — 7 unit test fisika murni + verifikasi semua 6 misi dapat meraih **3★** (lulus **7/7**).
  3. `tools/smoke-test.js` — simulasi headless **7.234 frame** lintas scene, mode, dan kondisi ujung (lulus **0 exception**).

---

## 4. Ringkasan Struktur Proyek

```text
index.html                  Halaman utama 4 scene
PRD.md                      Product Requirements Document (v1.1 — sinkron)
README.md                   Panduan pribadi & catatan presentasi ini
assets/                     9 sprite karakter 2K HD aktif (sudah dibersihkan dari aset tak terpakai)
css/                        6 file CSS modular (00-base s.d. 05-redesigns)
js/
  templates/                Template SVG ikon, latar Home, dan 8 modal
  00-helpers.js .. 11-main.js   14 modul JS klasik (fisika, audio, misi, painter 2D, UI, loop)
tools/                      Skrip verifikasi otomatis (audit, physics-test, smoke-test)
```

**Cara menjalankan:**
- Buka [index.html](file:///c:/Users/Dell/Downloads/crypty/index.html) langsung di browser modern (Chrome/Edge/Firefox).
- Untuk menjalankan ulang seluruh tes otomatis via terminal (opsional, butuh Node.js):
  ```powershell
  node tools\audit.js
  node tools\physics-test.js
  node tools\smoke-test.js
  ```

---

## 5. Cheat Sheet Tanya-Jawab Presentasi (FAQ)

| Pertanyaan yang Mungkin Muncul | Jawaban Singkat & Tepat |
|---|---|
| **Kenapa ada slider Cepat Rambat ($v$), padahal $v$ ditentukan medium?** | Betul. Di UI dan Buku Materi sudah dijelaskan bahwa $v$ ditentukan sifat medium ($v = \sqrt{F/\mu}$ pada tali dan $v = L\sqrt{k/m}$ pada pegas), sehingga menggeser slider $v$ merepresentasikan perubahan tegangan tali atau kekakuan pegas. |
| **Bagaimana mencegah lilitan pegas saling bertabrakan saat amplitudo besar?** | Secara fisika, gelombang longitudinal valid selama regangan $A \cdot k < 1$. Di kode (`js/02-physics.js`), amplitudo maksimum pegas otomatis dibatasi $A_{\max} = \min(0{,}28;\; 0{,}72/k)$, dan diverifikasi di `tools/audit.js` (celah minimum `29,2%`). |
| **Kenapa amplitudo pantulan di Eksplorasi memakai `REFLECT_SCALE`?** | Secara teoritis superposisi di perut mencapai $2A$. Faktor skala visual `REFLECT_SCALE` dipakai agar gelombang stasioner tetap muat di kanvas dan pegas tidak bertabrakan, sementara nilai teoritis $2A$ tetap ditulis jelas di kotak penjelasan. |
| **Dari mana angka Energi ($E$) dihitung?** | Menggunakan energi osilasi harmonik $E = \frac{1}{2}m\omega^2 A^2$ pada segmen massa acuan tetap ($m = 0{,}2\text{ kg}$ tali / $4{,}0\text{ kg}$ slinky) agar hubungan $E \propto A^2 f^2$ mudah diamati saat slider digeser. |
| **Kenapa tidak memakai React / bundler?** | Agar proyek sangat ringan, portabel untuk dikumpulkan dan dipresentasikan dari folder lokal (`file://`) tanpa perlu `npm install` atau server lokal, namun struktur kodenya tetap modular (14 file JS + 6 file CSS) dan teruji otomatis. |
