# Plan Enhancement Visual — Lompatan Gaya Sinematik (Resep Visual v2)

Dokumen ini adalah plan lengkap peningkatan visual seri **Bangun dari Nol** berdasarkan
audit kode `origin/main` (`5a520ce`) dan 10 keputusan pemilik. Eksekusinya dipandu
`rencana/MEGAPROMPT-EP10.md`, pilotnya episode 10 "Kapal besi mengapung".

Semua klaim kondisi sekarang di dokumen ini memakai bukti `path:baris` dari audit.
Angka yang belum terukur ditandai **belum terverifikasi** dan wajib diukur di tahap
yang disebut, bukan ditebak.

---

## 1. Masalah, dengan angka

Seri sudah jalan: ep. 01–06 tayang, ep. 07–09 stok siap upload, target posting harian
18.00–19.00 WIB, stok dijaga ≥3, evaluasi setelah 12 video. Masalahnya bukan produksi
macet — masalahnya **tampilan tertinggal dari ambisi**: dari 9 teknik visual yang
diminta pemilik, 4 sudah kuat, 2 tipis, 3 belum ada sama sekali.

### 1.1 Gap 9 teknik (hasil audit)

| # | Teknik | Status sekarang | Bukti |
|---|---|---|---|
| 1 | Procedural geometry | **Kuat** — 100% bentuk dari kode, displacement tebing ter-seed | `engine/kit.js:150-157`, `buildValley` `kit.js:139`, `buildField` `kit.js:245` |
| 2 | Shadow mapping | **Baik** — PCFSoft 2048×2048, frustum ±22 m, matahari mengikuti lokasi aktif | `engine/kit.js:93-98`, `kit.js:124-131`, `episodes/08-candi/scene.js:186` |
| 3 | Procedural texture | **Sangat tipis** — hanya 2 CanvasTexture di seluruh repo (langit gradasi 4×256, keramik kolam 64×64); tanah/batu/beton/kayu = warna datar palet `PAL` | `engine/kit.js:104-107`, `episodes/06-kolam-renang/scene.js:84-87`, `kit.js:6-17` |
| 4 | Normal mapping | **Belum ada** — 0 `normalMap`/`bumpMap`/`roughnessMap`, 0 `vertexColors` | grep engine+episodes = 0 |
| 5 | Weathering | **Sebagian** — variasi warna per-instance batu/bata/balas, retak geometri; belum ada lumut/noda/karat berbasis tekstur | `setColorAt` hanya 4 tempat di seluruh repo |
| 6 | Instancing | **Baik, belum tuntas** — `makeInstances` dipakai 49×, maks 1.800 kerikil balas; tapi pohon/semak/bukit masih mesh satuan ≈ **316 draw call dekorasi** + digambar ulang di shadow pass | `engine/kit.js:78-90`, `episodes/09-rel-kereta/scene.js:38` |
| 7 | Atmospheric fog | **Ada** — fog linear 40→140 m sinkron warna langit; midground 20–40 m nyaris tanpa atmosfer | `engine/kit.js:108,120` |
| 8 | Color grading | **Belum ada** — renderer tanpa `toneMapping` (`NoToneMapping`), highlight >1.0 terpotong putih, tidak ada grade di ffmpeg | `engine/kit.js:93-98`, `tools/render.mjs:61-86` |
| + | Planar reflection | **Belum ada** — air = box `MeshStandardMaterial` transparan roughness 0,15–0,25 tanpa `envMap`/refleksi apa pun | `engine/kit.js:173` |

### 1.2 Angka biaya yang mengikat semua keputusan

- **Waktu render adalah mata uang utama.** Preview 540×960 ±4–6 menit, final
  1080×1920 ±11–15 menit per episode, ±3,2 frame/detik di final
  (ep. 07: 2.390 frame / 12,5 menit). Render = screenshot JPEG q92 per frame via
  Playwright → pipe ffmpeg libx264 30 fps, CRF 17 final / 21 preview, AAC 192k
  (`tools/render.mjs:61-86`), SwiftShader dipaksa (`tools/render.mjs:39`).
- **Kredit TTS:** ElevenLabs Chris via KIE ±24 kredit/episode; saldo terakhir
  tercatat 814,86 kredit (28 Nov) — cukup ±33 episode, tapi tetap jalur uang yang
  tidak boleh boros (jangan TTS ulang hanya untuk uji visual).
- **Waktu pemilik:** <5 jam/minggu, budget ~0 di luar TTS. Enhancement tidak boleh
  menambah beban review pemilik; preview harus tetap ≤±6 menit agar review tidak macet.
- **Stok:** ep. 07–09 = bantalan 3 hari pada posting harian. Enhancement berjalan
  **tanpa menghentikan produksi harian**; ep. 10–12 adalah jendela uji sebelum
  evaluasi 12 video.

### 1.3 Titik rapuh yang ditemukan audit

- **Playwright tidak tercatat di `package.json`** padahal `tools/render.mjs:38`
  me-`require('playwright')` — render bergantung instalasi di luar repo. Di
  mesin/akun baru, pipeline bisa langsung mati. Risiko reproduksibilitas nyata.
- **Import map hanya memetakan `three`**, tanpa `three/addons`
  (`engine/index.html:50-52`) — EffectComposer/UnrealBloomPass/SMAAPass saat ini
  tidak bisa diimpor sama sekali.
- **Three.js terkunci 0.170.0 persis** (`package.json` menulis `^0.170.0`, untuk
  three 0.x caret hanya mengizinkan patch). Versi terbaru r188; `PCFSoftShadowMap`
  deprecated sejak r182 — upgrade punya jebakan nyata di `engine/kit.js:98`.
- **Musik/SFX tidak ada sama sekali; LUFS audio belum pernah diukur**
  (**belum terverifikasi** berapa LUFS hasil TTS sekarang). Target platform
  short-form ≈ -14 LUFS, true peak ≤ -1 dBTP.
- **Draw call total per frame belum terverifikasi** (tidak ada `renderer.info`
  dicatat). Biaya nyata composer/bloom/llvmpipe di lingkungan pemilik juga
  **belum terverifikasi** — semua wajib benchmark sebelum dikunci (§6).

### 1.4 Aset yang sudah kuat dan tidak boleh dirusak

- **Determinisme:** `Math.random` = 0 di engine/episodes/tools; semua acak lewat
  `rng(seed)` mulberry32 (`engine/kit.js:26-28`); `renderAt(t)` fungsi murni
  (`engine/main.js:35-39`). Render ulang harus identik.
- **Material dasar tunggal** `MeshStandardMaterial({flatShading:true,
  roughness:0.85, metalness:0})` dengan cache (`engine/kit.js:30-34`) — 38
  pemakaian Standard, 19 Basic. Satu resep = satu tempat mengubah semuanya.
- **Overlay DOM** (`engine/overlay.js`): subtitle Nunito 900 per kata, label pil
  putih proyeksi 3D, watermark dari `brand.json`. Post-processing WebGL tidak
  menyentuh subtitle (tetap tajam — keuntungan), grade ffmpeg menyentuh semua
  (alasan grading dipilih di renderer, keputusan #2).
- **Timing dari jeda audio** (`tools/timing.mjs:80-146`) terbukti jalan 9 episode;
  `tools/align.py` (faster-whisper) terblokir unduh model — bukan kebutuhan
  mendesak, jangan jadikan ketergantungan plan ini.

---

## 2. Sepuluh keputusan pemilik (final, tidak ditawar ulang)

1. **Lompatan gaya sinematik**, bukan evolusi halus. Stok lama boleh terlihat
   "versi lama"; render ulang mungkin.
2. **Color grading via tone mapping sinematik di renderer.** ACES vs AgX dipilih
   lewat uji still berdampingan. Subtitle tetap tajam (DOM, di luar WebGL).
3. **Tetap Three.js 0.170.** Upgrade bertahap adalah pekerjaan terpisah nanti.
4. **Refleksi air: envMap prosedural + foam.** Tanpa Reflector (render scene 2×
   per frame terlalu mahal di ±3,2 fps final).
5. **EffectComposer + bloom tipis + SMAA**, dengan gerbang benchmark detik/frame
   dan jalur mundur bila preview >±6 menit.
6. **Audio: SFX prosedural kecil + loudnorm -14 LUFS.** Tanpa musik latar
   (budget 0, tanpa risiko lisensi).
7. **Uji llvmpipe/lavapipe DULU** sebelum enhancement berat dikunci. Dilaporkan
   3–4× lebih cepat dari SwiftShader (butuh Xvfb + Mesa) — **belum terverifikasi**
   di lingkungan pemilik, makanya diuji paling awal.
8. **Pilot di ep. 10.** Render ulang stok ep. 07–09 diputuskan setelah resep
   visual v2 terkunci.
9. **Ep. 10 = "Kapal besi mengapung"** — menguji envMap+foam air, karat
   weathering, fog laut: gap terbesar teruji semua dalam satu episode.
10. **Bump kasar selektif + weathering tekstur** (batu/beton/tanah/lambung kapal).
    Gaya low-poly tetap; normal map halus penuh ditolak karena merusak gaya kartun.

---

## 3. Perubahan per bagian

Prinsip umum: semua enhancement masuk lewat helper yang sudah ada (§3.12), dibuat
sekali di `build()`/inisialisasi — **tidak pernah per frame** — dan semua keacakan
lewat `rng(seed)` yang ada. Tidak ada `Math.random`, tidak ada state antar-frame.

### 3.1 `engine/kit.js` — renderer & cahaya

- Tambah `toneMapping` sinematik (keputusan #2): kandidat `ACESFilmicToneMapping`
  vs `AgXToneMapping`, dipilih dari still berdampingan (§6.2). `NeutralToneMapping`
  ikut sebagai pembanding kontrol (paling setia palet), tapi keputusan pemilik
  adalah ACES vs AgX. Atur `toneMappingExposure` sebagai satu konstanta resep
  (mulai 1.0, tuning dari still).
- Material yang warnanya tidak boleh bergeser (mis. label 3D, matahari bola dari
  19 pemakaian Basic) di-opt-out `toneMapped=false` bila still menunjukkan
  pergeseran mengganggu.
- Cahaya dasar dipertahankan: Hemisphere 1.5 + Directional `#fff1d6` 2.6
  (`kit.js:124-131`), shadow 2048 frustum ±22 m. Intensitas boleh di-tuning
  **setelah** tone mapping masuk (tone mapping mengubah respons highlight),
  satu variabel per uji still. Mode badai sun 1.1 (`kit.js:121`) dicek ulang.
- `outputColorSpace` ditulis eksplisit (sekarang default sRGB sejak r152) agar
  resep tidak bergantung default versi.

### 3.2 Material & tekstur prosedural ter-seed

Gap visual terbesar yang murah (§1.1 #3). Bangun generator tekstur canvas
ter-seed di kit, sekali buat per material, di-cache seperti material sekarang:

- Generator: height field dari noise ter-seed (`rng(seed)` yang ada) → canvas
  512×512 (bake 512² cukup; 2048 terlalu berat di page load) → `CanvasTexture`
  dengan `wrapS/wrapT = RepeatWrapping`.
- Tekstur warna: `colorSpace = SRGBColorSpace` (wajib). Tekstur bump/roughness:
  **linear, tanpa colorSpace** (wajib — salah di sini = relief terlihat salah).
- Set tekstur awal (dipakai ep. 10 + dunia bersama): tanah/pasir, batu, beton,
  kayu dek, baja lambung, karat. Tiap tekstur = variasi warna dasar dari `PAL`
  (`kit.js:6-17`) + belang skala besar + grain skala kecil, bukan foto.
- Resep material dasar (`kit.js:30-34`) diperluas: `mat(color, opts)` menerima
  `map`/`bumpMap`/`bumpScale` opsional; cache key memasukkan nama tekstur.
  `flatShading:true, roughness:0.85, metalness:0` tetap default gaya.

### 3.3 Bump kasar selektif + weathering (keputusan #10)

- Bump dari height field yang sama dengan tekstur warna (satu bake, dua canvas):
  relief kasar skala besar untuk batu/beton/tanah/lambung. `bumpScale` kecil,
  di-tuning dari still — tujuannya menangkap cahaya matahari, bukan realisme.
- Weathering berbasis tekstur: lumut di zona lembap, noda/garis air di lambung,
  karat menetes dari titik baut/pelat, belang tanah, gradasi kotor di kaki
  dinding (AO palsu). Semua digambar ke canvas tekstur dengan seed tetap.
- Weathering per-instance yang sudah ada (`setColorAt`, 4 tempat) dipertahankan
  dan diperluas polanya untuk kontainer/pelat lambung ep. 10 — variasi warna
  antar-salinan tetap cara termurah memecah keseragaman.
- Retak geometri yang sudah ada (house, ep. 02/05) tidak diubah.

### 3.4 Air: envMap prosedural + foam (keputusan #4)

- `envMap` dari gradasi langit yang sudah ada (`kit.js:104-107`): render gradasi
  langit (+ matahari) ke PMREM sekali di inisialisasi, pasang sebagai
  `scene.environment` dengan intensitas rendah **atau** `envMap` hanya pada
  material air/baja — dipilih dari still (environment global mengubah semua
  material sekaligus; mulai dari yang sempit: air + lambung).
- Material air (`kit.js:173`) di-tuning: roughness turun, `envMapIntensity`
  diatur agar kilau matahari terbaca sinematik tanpa membakar subtitle.
- Foam: tekstur prosedural busa di garis air/lambung + partikel cipratan
  InstancedMesh yang sudah ada polanya (posisi fungsi `t` modulo). Foam
  mengikuti gelombang dari `t`, deterministik.
- **Tanpa Reflector** — keputusan #4 final. Pantulan nyata tidak dikejar.

### 3.5 Fog tuning

- Fog linear 40→140 m (`kit.js:108,120`) di-tuning untuk dunia laut ep. 10:
  near ditarik lebih dekat agar midground dapat atmosfer, far disesuaikan agar
  subjek edukasi tidak kabur. Warna fog tetap sinkron langit via `setSky`
  (wajib — seam horizon adalah kegagalan klasik).
- `FogExp2` boleh diuji sebagai pembanding di still, tapi linear adalah default
  karena near/far eksplisit dan sudah terbukti 9 episode. Keputusan dari still,
  dicatat di resep v2.

### 3.6 Tone mapping (keputusan #2) — lihat §3.1

Dipisah sebagai tahap rilis sendiri (§7 tahap 2) karena mengubah **semua warna
sekaligus**, termasuk cover dan konsistensi stok. Tidak digabung dengan perubahan
lain dalam satu uji still.

### 3.7 Composer + bloom + SMAA + import map addons (keputusan #5)

- Tambah pemetaan `three/addons/` ke import map (`engine/index.html:50-52`)
  menunjuk folder addons three 0.170 yang terpasang. Tanpa ini composer tidak
  bisa diimpor sama sekali.
- Rantai: `RenderPass` → `UnrealBloomPass` tipis (threshold tinggi: hanya
  matahari, kilau air, percikan las yang bloom; strength rendah) →
  `SMAAPass` → `OutputPass`.
- Konsekuensi yang wajib ditangani: dengan composer, tone mapping pindah ke
  `OutputPass` dan AA bawaan renderer hilang — SMAA menggantikannya. Still
  wajib membuktikan tepi diagonal tidak lebih bergerigi dari resep v1.
- **Gerbang benchmark (§6.1) menentukan hidup/mati tahap ini.** Bloom ~1–2 ms/frame
  di GPU menengah 1080p; di SwiftShader (CPU) biayanya **belum terukur** untuk
  scene ini. Jalur mundur berurutan: (a) bloom setengah resolusi internal,
  (b) bloom hanya shot tertentu, (c) tanpa composer — vignette/grade lewat
  ffmpeg, nol risiko AA. Keputusan dari angka benchmark, bukan selera.

### 3.8 Instancing dekorasi: pohon/semak/bukit

- Pohon/semak/bukit di `buildField`/`buildValley` (`kit.js:245`, `kit.js:139`)
  dipindah ke `makeInstances` yang sudah ada (`kit.js:78-90`): target memangkas
  ±316 draw call dekorasi + shadow pass-nya jadi segelintir InstancedMesh
  (batang, tajuk, semak, bukit) dengan `setColorAt` untuk variasi.
- `castShadow` dekorasi jauh dimatikan selektif (di luar frustum shadow ±22 m
  bayangannya tidak pernah terlihat) — penghematan shadow pass langsung.
- Ini bukan cuma kecepatan: draw call yang bebas adalah ruang napas untuk
  composer/bloom di §3.7. Urutan rilis menaruhnya sebelum composer (§7).

### 3.9 Awan prosedural

- Awan = gumpalan icosahedron instanced (pola partikel yang sudah ada), posisi
  ter-seed, melayang pelan sebagai fungsi murni `t`. Material Basic/Standard
  terang dengan fog yang sama agar menyatu horizon.
- Sekali buat di kit, dipakai semua episode. Versi C/OpenMP dari pipeline
  referensi **ditolak** (overkill total untuk kebutuhan ini); versi JS-nya yang
  diambil. Gunung/bukit displaced-noise boleh menyusul dari displacement tebing
  yang sudah ada (`kit.js:150-157`) bila still ep. 10 memintanya.

### 3.10 `tools/render.mjs` — llvmpipe + benchmark harness (keputusan #7)

- Tambah flag memilih backend: `--angle swiftshader` (default sekarang,
  `render.mjs:39`) vs `--angle gl` (Mesa llvmpipe, butuh Xvfb + Mesa di
  container). Dilaporkan 3–4× lebih cepat untuk screenshot WebGL headless —
  **belum terverifikasi** di lingkungan pemilik; tahap 1 (§7) membuktikannya
  dengan angka atau menolaknya dengan angka.
- Benchmark harness: perintah tetap yang me-render N still baku (frame yang sama
  dari ep. 09 + ep. 10) per konfigurasi dan mencetak detik/frame + estimasi
  menit preview/final. Dipakai di **setiap** gerbang tahap, hasil dicatat di
  PR tahap itu.
- Catat `renderer.info` (draw call, segitiga) di mode still agar angka yang
  sekarang **belum terverifikasi** (§1.3) jadi terukur sejak tahap 0.

### 3.11 SFX prosedural + loudnorm (keputusan #6)

- SFX kecil digenerate prosedural (Python/NumPy atau Node — pilih yang sudah ada
  di lingkungan; tanpa aset berlisensi): jedug lambung, ciprat air, jeglek,
  desis uap, klakson kapal. Dipicu dari id baris naskah yang sama dengan animasi
  (satu sumber kebenaran `script.json`), dicampur di ffmpeg.
- Loudnorm 2-pass ffmpeg (ukur lalu terapkan), target **-14 LUFS, true peak
  ≤ -1 dBTP**, wajib paksa `-ar 48000`. LUFS sebelum/sesudah dicatat sebagai
  bukti (§6.4) — angka sekarang **belum terverifikasi**, tahap ini mengukurnya.
- Tanpa musik latar — keputusan #6 final, tidak ada risiko klaim hak cipta.

### 3.12 Pemetaan pakai-ulang (jangan bikin dobel)

| Kebutuhan baru | Pakai yang sudah ada | Bukti |
|---|---|---|
| Keacakan tekstur/weathering/awan | `rng(seed)` mulberry32 | `engine/kit.js:26-28` |
| Warna dasar semua tekstur | Palet `PAL` | `engine/kit.js:6-17` |
| Cache material + tekstur | Resep `mat()` + cache, diperluas opts | `engine/kit.js:30-34` |
| Instancing pohon/semak/bukit/awan/foam | `makeInstances` + `setColorAt` | `engine/kit.js:78-90` |
| Sinkron fog/langit/badain | `setSky` | `engine/kit.js:108,120` |
| Gradasi langit untuk envMap | CanvasTexture langit yang ada | `engine/kit.js:104-107` |
| Displacement bukit | Pola displacement tebing ter-seed | `engine/kit.js:150-157` |
| Partikel cipratan/foam | Pola InstancedMesh fungsi `t` modulo | partikel hujan/buih yang ada |
| Pemicu SFX | Id baris `script.json` (sama dengan animasi) | pipeline episode yang ada |
| Timing subtitle/animasi | Timing jeda audio | `tools/timing.mjs:80-146` |
| Render + pipe ffmpeg | `tools/render.mjs` diperluas flag, bukan ditulis ulang | `tools/render.mjs:61-86` |

Yang benar-benar baru hanya: generator tekstur/bump canvas ter-seed, rantai
composer, flag backend render + benchmark harness, generator SFX, langkah
loudnorm. Sisanya perluasan helper yang ada.

### 3.13 `playwright` masuk devDependencies

- Kunci versi Playwright yang terbukti jalan ke `devDependencies` `package.json`
  (+ lockfile) di tahap 0, sebelum kompleksitas baru masuk. Three tetap 0.170.0
  persis (keputusan #3).

---

## 4. Migrasi

Tidak ada database. Migrasi yang ada adalah **resep visual v1 → v2**:

- **Resep v1** = kondisi 9 episode sekarang (NoToneMapping, warna datar, tanpa
  composer). **Resep v2** = hasil plan ini setelah terkunci di pilot ep. 10.
- Resep v2 ditulis sebagai konstanta bernama di kit (tone mapping + exposure,
  fog near/far, bloom threshold/strength, intensitas envMap) agar satu tempat
  mengubah dan satu tempat membaca "resep yang berlaku".
- **Stok ep. 07–09:** tidak disentuh selama pilot. Setelah resep v2 terkunci,
  pemilik memutuskan render ulang final + cover ketiganya (keputusan #8) —
  biayanya ±3× render final + 3 cover pada kecepatan backend yang menang di
  tahap 1. Selama belum diputuskan, stok v1 tetap layak upload (bantalan
  jadwal tidak boleh kosong).
- **Cover:** judul cover hidup di 15–80% tinggi frame; tone mapping/grade baru
  mengubah kontras di belakang judul — cover ep. 10 dan cover hasil render
  ulang wajib dicek still-nya (§5).
- **Episode lama yang sudah tayang (01–06):** tidak di-render ulang. Lompatan
  gaya berarti perbedaan itu diterima dan terlihat sebagai perkembangan seri
  (keputusan #1).
- **Upgrade Three.js** bukan bagian migrasi ini (keputusan #3): tetap 0.170,
  jebakan `PCFSoftShadowMap` deprecated r182 dicatat untuk pekerjaan terpisah.

## 5. UI / overlay di atas grade baru

Overlay adalah DOM (`engine/overlay.js`), jadi composer/grade WebGL tidak
menyentuhnya — tapi **kontras latar di belakang teks berubah** begitu tone
mapping + tekstur + bloom masuk. Wajib uji ulang:

- Subtitle Nunito 900 per kata (kuning = istilah teknis, merah = kata kegagalan)
  tetap terbaca di atas laut/langit/lambung resep v2, termasuk saat bloom
  matahari/air di belakangnya.
- Label pil putih proyeksi 3D tetap kontras; watermark `brand.json` tetap
  terbaca tapi tidak mencuri perhatian.
- Kartu info + dim tetap bekerja di atas scene yang lebih gelap/kontras.
- **Bukti wajib:** still nyata 9:16 pada ukuran final (1080×1920) **dan**
  pratinjau ukuran HP (540×960) untuk frame subtitle tersibuk ep. 10, sebelum
  dan sesudah resep v2, dikirim ke pemilik. Tampilan akhir diputuskan dengan
  skill UI yang berlaku di sesi eksekusi (oil-ui-pro sebagai penentu akhir,
  skill UI lain ikut dipakai — lihat megaprompt).

## 6. Test — "merah dulu" untuk jalur biaya

Di proyek ini jalur uangnya adalah **menit render** dan **kredit TTS**. Aturan
test-nya: ukur dulu, kunci kemudian. Tidak ada teknik yang dikunci ke resep v2
sebelum angkanya ada.

### 6.1 Benchmark detik/frame per teknik (gerbang wajib)

- Baseline tahap 0: detik/frame still baku ep. 09 resep v1 di SwiftShader +
  `renderer.info` (draw call yang sekarang belum terverifikasi).
- Tiap teknik berat (llvmpipe, tekstur+bump, envMap, instancing dekorasi,
  composer+bloom+SMAA) diukur sendiri-sendiri terhadap baseline dengan harness
  §3.10, sebelum digabung.
- **Ambang lolos:** preview ep. 10 ≤±6 menit dan final ≤±15 menit pada backend
  pemenang. Lewat ambang = jalur mundur tahap itu dijalankan (§3.7 untuk
  composer; teknik lain diturunkan resolusi/intensitasnya), bukan ambang yang
  digeser diam-diam.

### 6.2 Still sebelum/sesudah

- Frame baku yang sama dirender resep v1 vs v2 berdampingan: pilihan ACES vs
  AgX (keputusan #2), fog linear vs FogExp2, envMap sempit vs global, bloom
  nyala vs mati. Pemilik memilih dari still, bukan dari deskripsi.
- Still ep. lama (satu frame ep. 09) ikut dirender resep v2 agar pemilik melihat
  persis seberapa jauh lompatan gaya sebelum memutuskan render ulang stok.

### 6.3 Determinisme render ulang identik

- Render still yang sama dua kali → file identik (hash sama). Tekstur/weathering/
  awan/foam/SFX semua ter-seed; satu saja memakai `Math.random` = gagal test.
- `update(t)` tetap fungsi murni; tidak ada state antar-frame yang masuk render.

### 6.4 Audio terukur

- LUFS + true peak sebelum loudnorm dicatat (mengisi angka yang sekarang belum
  terverifikasi), sesudah loudnorm wajib -14 LUFS ±0,5 dan true peak ≤ -1 dBTP,
  `-ar 48000` terverifikasi di file hasil.
- SFX tidak menutupi narasi: cek dengar preview oleh pemilik adalah gerbangnya.

### 6.5 Kredit TTS

- Ep. 10 satu kali TTS (±24 kredit). Uji visual memakai still/preview tanpa
  audio atau audio yang sama — **tidak ada TTS ulang untuk urusan visual**.
  Audio >90 detik dipangkas `tools/trim-pauses.py`, bukan di-generate ulang.

## 7. Urutan rilis bertahap

Setiap tahap = satu branch + satu PR + update `PROGRESS.md`, dengan bukti §8.
Tahap berikutnya tidak mulai sebelum gerbang tahap ini lolos. Produksi/posting
harian jalan terus di sela-selanya; stok ≥3 tidak boleh jebol karena plan ini.

| Tahap | Isi | Gerbang lolos |
|---|---|---|
| **0. Kunci reproduksibilitas + baseline** | Playwright masuk devDependencies (§3.13); benchmark harness + `renderer.info` (§3.10); baseline detik/frame & draw call ep. 09 resep v1 | Render still ep. 09 jalan dari instalasi bersih; angka baseline tercatat di PR |
| **1. Uji llvmpipe/lavapipe** (keputusan #7) | Flag `--angle gl` + Xvfb/Mesa; benchmark still baku SwiftShader vs llvmpipe | Angka perbandingan tercatat; backend pemenang dipilih dari angka. Gagal jalan = tetap SwiftShader, dicatat, lanjut |
| **2. Tone mapping + tekstur + bump + weathering** | §3.1–3.3, §3.6; still ACES vs AgX vs Neutral kontrol | Pemilik memilih tone mapping dari still; preview tetap ≤±6 menit |
| **3. EnvMap/foam + fog + awan + instancing dekorasi** | §3.4, §3.5, §3.8, §3.9 | Draw call dekorasi turun terukur; still laut ep. 10 disetujui arahnya |
| **4. Composer + bloom + SMAA** | §3.7 termasuk import map addons | Benchmark detik/frame lolos ambang §6.1, atau jalur mundur dijalankan dan dicatat |
| **5. SFX + loudnorm** | §3.11 | LUFS/true peak terukur sesuai §6.4 |
| **6. Ep. 10 pilot penuh** | Naskah + cek fakta + TTS + scene kapal resep v2 + preview → persetujuan pemilik → final + cover + upload kit | Preview disetujui pemilik; final ≤±15 menit; still sebelum/sesudah terkirim |
| **7. Keputusan render ulang stok** | Pemilik memutuskan ep. 07–09 render ulang resep v2 atau tayang apa adanya (keputusan #8) | Keputusan tercatat di `PROGRESS.md`; resep v2 dinyatakan terkunci atau direvisi |

## 8. Bukti yang harus dihasilkan tiap tahap

- Angka benchmark (detik/frame, estimasi menit preview/final, draw call) di
  badan PR tahap itu — bukan "terasa lebih cepat".
- Still sebelum/sesudah frame baku yang sama, berdampingan, untuk tiap
  perubahan visual (§6.2); still 9:16 final + ukuran HP untuk overlay (§5).
- Hash still render-ulang identik (§6.3) untuk tahap yang menyentuh keacakan.
- LUFS/true peak sebelum/sesudah untuk tahap 5 (§6.4).
- Saldo kredit TTS sebelum/sesudah ep. 10 untuk tahap 6.
- `PROGRESS.md` terupdate di PR yang sama, sesuai aturan repo.

## 9. Batasan

- **Determinisme mutlak:** `update(t)` fungsi murni, acak hanya `rng(seed)`,
  tekstur/weathering/awan dibuat sekali di inisialisasi.
- **Budget ~0** di luar TTS: tidak ada aset/tekstur/musik berlisensi, tidak ada
  layanan berbayar baru.
- **Waktu pemilik <5 jam/minggu:** review pemilik hanya still pilihan +
  preview ep. 10; tidak ada beban baru per episode setelah resep terkunci.
- **Stok ≥3 dan jadwal harian tidak berhenti** karena enhancement.
- **Orisinalitas vs @ngekepoyuk.id:** format boleh mirip, identitas tidak —
  tanpa helm kuning, rompi oranye, pohon pinus, label kotak kuning. Lompatan
  gaya sinematik justru menjauhkan dari referensi; palet/maskot Pak Bero
  dipertahankan sebagai identitas.
- **Three.js tetap 0.170** (keputusan #3); semua teknik plan ini bisa di 0.170.
- **Cek fakta:** setiap klaim naskah ep. 10 punya sumber di tabel cek fakta
  `naskah.md`, seperti 9 episode sebelumnya.

## 10. Pengaman biaya

- **Kredit TTS:** ±24 kredit untuk ep. 10, satu kali. Saldo terakhir tercatat
  814,86 kredit (28 Nov) — cek saldo sebelum TTS, catat sesudahnya. Uji visual
  tidak pernah memicu TTS ulang (§6.5).
- **Menit render:** ambang preview ≤±6 menit, final ≤±15 menit per episode
  (§6.1). Tiap tahap punya jalur mundur tertulis sebelum dimulai; yang paling
  mahal (composer) punya tiga tingkat mundur (§3.7).
- **Gerbang mundur tiap tahap:** tahap yang gagal gerbangnya tidak memaksa tahap
  berikutnya menanggungnya — teknik diturunkan/dimatikan, resep v2 tetap bisa
  terkunci tanpa teknik itu, dan kegagalannya dicatat dengan angka.
- **Stok sebagai pengaman jadwal:** ep. 07–09 tidak disentuh sampai tahap 7,
  jadi kegagalan enhancement apa pun tidak mengosongkan antrean posting.

## 11. Risiko & yang belum terverifikasi

| Risiko / belum terverifikasi | Mitigasi di plan ini |
|---|---|
| Biaya composer+bloom+SMAA di SwiftShader belum terukur; bisa meledakkan menit render | Benchmark gerbang §6.1 + tiga jalur mundur §3.7; llvmpipe diuji dulu (tahap 1) |
| llvmpipe/lavapipe belum terverifikasi jalan di lingkungan pemilik (butuh Xvfb+Mesa) | Tahap 1 khusus membuktikan/menolak dengan angka; gagal = tetap SwiftShader |
| Tone mapping menggeser warna brand/subtitle kuning-merah | Still berdampingan ACES/AgX/Neutral §6.2; opt-out `toneMapped=false` selektif §3.1 |
| Bump/weathering merusak gaya low-poly kartun | Bump kasar selektif saja (keputusan #10), intensitas dari still, bukan default |
| Draw call total & ms/frame per komponen belum terverifikasi | Diukur tahap 0 via `renderer.info` + harness §3.10 |
| LUFS audio sekarang belum terverifikasi | Diukur tahap 5 sebelum loudnorm §6.4 |
| Playwright di luar `package.json` = pipeline rapuh di mesin baru | Dikunci tahap 0 (§3.13) sebelum kompleksitas baru |
| Stok ep. 07–09 terlihat "versi lama" setelah lompatan gaya | Diterima keputusan #1; render ulang diputuskan tahap 7 dengan still pembanding |
| `align.py` faster-whisper terblokir unduh model | Bukan ketergantungan plan; timing jeda audio yang terbukti tetap dipakai |
| Handle akun final di `brand.json` masih `@pakbero.id` (placeholder tercatat di audit) | Di luar plan ini; watermark mengikuti `brand.json` apa adanya sampai pemilik mengonfirmasi |

---

*Plan ini disusun dari audit `origin/main` `5a520ce` + 10 keputusan pemilik.
Eksekusi: `rencana/MEGAPROMPT-EP10.md`. Perubahan plan hanya dengan persetujuan
pemilik, sama seperti `PLAN.md`.*
