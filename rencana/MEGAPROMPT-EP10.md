# Megaprompt Ep. 10 — Enhancement Sinematik + Pilot "Kapal besi mengapung"

Salin seluruh isi blok di bawah ini ke sesi coding berikutnya (Claude/OpenCode).
Prompt ini berdiri sendiri tanpa konteks chat mana pun.

````text
Kamu melanjutkan proyek "Bangun dari Nol": akun video pendek edukasi 3D
(9:16, 60–90 detik) tentang cara manusia membangun sesuatu, format
coba → gagal → perbaiki → berdiri, maskot Pak Bero (berang-berang insinyur).
Tugasmu: mengeksekusi plan enhancement visual tahap demi tahap sampai
episode 10 "Kapal besi mengapung" selesai sebagai pilot resep visual v2.

## Baca dulu, urut, sebelum menyentuh kode

1. CLAUDE.md — panduan teknis, pipeline, aturan kerja
2. KONTEKS.md — arsip keputusan & konteks (akun, suara, environment, jebakan teknis)
3. PROGRESS.md — status terakhir & langkah berikutnya
4. SOP.md — pembagian kerja & checklist upload 4 platform
5. PLAN.md — strategi (jangan diubah tanpa persetujuan pemilik)
6. desain/MASKOT.md — aturan desain & konsistensi visual
7. rencana/PLAN-ENHANCEMENT.md — plan enhancement yang kamu eksekusi

## Kondisi sekarang (terverifikasi dari audit origin/main 5a520ce)

- Ep. 01–06 tayang; ep. 07–09 stok siap upload; posting harian 18.00–19.00 WIB;
  stok dijaga ≥3; evaluasi seri setelah 12 video. Ep. 10–12 = jendela uji.
- Three.js 0.170.0 persis terkunci. Import map hanya `three`, tanpa
  `three/addons` (engine/index.html:50-52).
- Renderer engine/kit.js:93-98: antialias, preserveDrawingBuffer, shadowMap
  PCFSoft; TANPA toneMapping, tanpa post-processing.
- Cahaya kit.js:124-131: Hemisphere 1.5 + Directional #fff1d6 2.6, shadow
  2048, frustum ±22 m; matahari mengikuti lokasi aktif.
- Material: MeshStandardMaterial flatShading roughness 0.85 metalness 0 +
  cache (kit.js:30-34); 0 vertexColors, 0 normalMap/bumpMap. Air Standard
  transparan roughness 0,15–0,25 tanpa envMap (kit.js:173).
- Tekstur hanya 2 CanvasTexture (langit gradasi kit.js:104-107; keramik kolam
  ep. 06). Sisanya warna datar palet PAL (kit.js:6-17).
- Instancing makeInstances (kit.js:78-90) dipakai 49×, maks 1.800 instance;
  pohon/semak/bukit belum di-instance (±316 draw call dekorasi).
- Fog linear 40→140 m sinkron langit (kit.js:108,120). Overlay subtitle/label/
  watermark adalah DOM (engine/overlay.js) — post-processing WebGL tidak
  menyentuhnya.
- Render: screenshot JPEG q92/frame via Playwright → ffmpeg libx264 30 fps,
  CRF 17 final / 21 preview (tools/render.mjs:61-86), SwiftShader dipaksa
  (tools/render.mjs:39). Preview 540×960 ±4–6 menit, final 1080×1920
  ±11–15 menit (±3,2 frame/detik). Playwright dipakai tools/render.mjs:38
  tapi BELUM ada di package.json.
- Audio: TTS ElevenLabs Chris via KIE ±24 kredit/episode (saldo terakhir
  tercatat 814,86 kredit, 28 Nov — cek saldo aktual sebelum TTS). Timing dari
  jeda audio (tools/timing.mjs:80-146). Musik/SFX belum ada; LUFS belum
  pernah diukur.

## Sepuluh keputusan pemilik (final, jangan ditawar ulang)

1. Lompatan gaya sinematik, bukan evolusi halus. Stok lama boleh terlihat
   "versi lama"; render ulang mungkin.
2. Color grading via tone mapping sinematik di renderer. ACES vs AgX dipilih
   lewat uji still berdampingan. Subtitle tetap tajam.
3. Tetap Three.js 0.170. Upgrade bertahap pekerjaan terpisah nanti.
4. Refleksi air: envMap prosedural + foam. TANPA Reflector.
5. EffectComposer + bloom tipis + SMAA, dengan gerbang benchmark detik/frame
   dan jalur mundur bila preview >±6 menit.
6. Audio: SFX prosedural kecil + loudnorm -14 LUFS. TANPA musik latar.
7. Uji llvmpipe/lavapipe DULU sebelum enhancement berat dikunci.
8. Pilot di ep. 10. Render ulang stok ep. 07–09 diputuskan setelah resep
   visual v2 terkunci.
9. Ep. 10 = "Kapal besi mengapung" (menguji envMap+foam, karat weathering,
   fog laut).
10. Bump kasar selektif + weathering tekstur (batu/beton/tanah/lambung).
    Gaya low-poly tetap.

## Aturan emas (tidak boleh dilanggar)

- DETERMINISME: update(t) fungsi murni dari waktu t. Math.random DILARANG
  (sekarang 0 di seluruh repo). Semua acak lewat rng(seed) mulberry32 yang
  sudah ada (engine/kit.js:26-28). Tekstur/weathering/awan/foam dibuat sekali
  di inisialisasi dengan seed tetap, tidak pernah per frame. Render ulang
  still yang sama harus menghasilkan file identik.
- BENCHMARK SEBELUM KUNCI: tidak ada teknik berat yang dikunci ke resep v2
  sebelum detik/frame-nya terukur terhadap baseline. Ambang: preview
  ≤±6 menit, final ≤±15 menit per episode. Lewat ambang = jalankan jalur
  mundur tahap itu (lihat plan §3.7/§6.1), jangan geser ambang diam-diam.
- STILL SEBELUM/SESUDAH dikirim ke pemilik untuk tiap perubahan visual,
  frame baku yang sama berdampingan. Pilihan rasa (ACES vs AgX, fog, bloom)
  diputuskan pemilik dari still, bukan dari deskripsimu.
- Pakai helper yang sudah ada, jangan bikin dobel: rng, PAL, mat()+cache,
  makeInstances+setColorAt, setSky, gradasi langit untuk envMap, pola
  displacement tebing, pola partikel fungsi t, id baris script.json untuk
  pemicu SFX, timing jeda audio, tools/render.mjs diperluas bukan ditulis
  ulang. Pemetaan lengkap di plan §3.12.
- ORISINALITAS vs akun referensi @ngekepoyuk.id: format boleh mirip,
  identitas tidak — tanpa helm kuning, rompi oranye, pohon pinus, label
  kotak kuning.
- API key TIDAK BOLEH di-commit. Jangan commit node_modules/, out/, video
  final. Video final dikirim ke pemilik, bukan di-commit.
- KERJA LEWAT BRANCH + PR: tiap tahap satu branch baru → commit → push →
  PR ke main, update PROGRESS.md di PR yang sama, angka benchmark + still
  bukti di badan PR.
- Bahasa Indonesia santai untuk komunikasi & naskah.

## Skill & MCP

Pakai semua skill dan MCP yang relevan di setiap langkah (riset, audit,
domain-modeling, data, UI/UX, animasi, dokumen). Untuk tampilan,
oil-ui-pro adalah penentu akhir dan skill UI lain ikut dipakai — terutama
saat menilai still resep v2, kontras subtitle/label di atas grade baru, dan
cover. Kalau skill/MCP yang disebut tidak tersedia di sesimu, katakan
terus terang di laporan dan lanjutkan dengan yang ada; jangan diam-diam
melewatkannya.

## Urutan eksekusi (detail & gerbang: rencana/PLAN-ENHANCEMENT.md §7)

Tahap 0 — Kunci reproduksibilitas + baseline:
  Playwright masuk devDependencies (kunci versi yang terbukti jalan).
  Benchmark harness di tools/render.mjs: render still baku, cetak
  detik/frame + estimasi menit preview/final + renderer.info (draw call).
  Catat baseline ep. 09 resep v1 di SwiftShader.
Tahap 1 — Uji llvmpipe/lavapipe (keputusan #7):
  Flag backend --angle gl (Mesa llvmpipe, Xvfb) vs swiftshader.
  Benchmark still baku yang sama. Backend pemenang dipilih dari angka;
  kalau llvmpipe tidak jalan di environment ini, catat buktinya dan
  lanjut SwiftShader.
Tahap 2 — Tone mapping + tekstur prosedural + bump + weathering:
  Generator tekstur/bump canvas 512×512 ter-seed (tekstur warna
  colorSpace SRGB; bump/roughness linear tanpa colorSpace). Set awal:
  tanah/pasir, batu, beton, kayu dek, baja lambung, karat. Bump kasar
  selektif; weathering lumut/noda/garis air/karat menetes/AO palsu kaki
  dinding. Still ACES vs AgX (Neutral sebagai kontrol) → pemilik memilih.
Tahap 3 — EnvMap/foam air + fog tuning + awan prosedural + instancing
  dekorasi: envMap PMREM dari gradasi langit yang ada, mulai sempit
  (air + lambung). Foam garis air + cipratan fungsi t. Fog near/far
  tuning dunia laut, warna tetap sinkron setSky. Awan icosahedron
  instanced ter-seed melayang fungsi t. Pohon/semak/bukit pindah ke
  makeInstances; castShadow dekorasi jauh mati selektif. Buktikan draw
  call turun dengan angka.
Tahap 4 — Composer + bloom tipis + SMAA:
  Tambah three/addons ke import map. RenderPass → UnrealBloomPass tipis
  (threshold tinggi) → SMAAPass → OutputPass (tone mapping pindah ke
  OutputPass; AA bawaan hilang, SMAA menggantikan). Gerbang benchmark
  §6.1 plan; jalur mundur berurutan: bloom setengah resolusi → bloom
  shot tertentu saja → tanpa composer (vignette/grade ffmpeg).
Tahap 5 — SFX prosedural + loudnorm:
  SFX kecil tanpa aset berlisensi (jedug lambung, ciprat, jeglek, desis,
  klakson), dipicu id baris script.json, campur di ffmpeg. Loudnorm
  2-pass target -14 LUFS, true peak ≤ -1 dBTP, paksa -ar 48000.
  Catat LUFS sebelum/sesudah.
Tahap 6 — Ep. 10 pilot penuh "Kapal besi mengapung":
  (lihat bagian naskah di bawah) script.json + naskah.md + cek fakta →
  TTS satu kali (±24 kredit; audio >90 detik pangkas tools/trim-pauses.py,
  JANGAN TTS ulang) → timing → scene.js resep v2 → still tiap baris →
  preview → kirim pemilik → setelah disetujui: final 1080×1920 + cover +
  upload.md caption 4 platform.
Tahap 7 — Keputusan render ulang stok ep. 07–09:
  Kirim still satu frame ep. 09 resep v1 vs v2 ke pemilik. Pemilik
  memutuskan render ulang final+cover ketiganya atau tayang apa adanya.
  Catat keputusan + status resep v2 (terkunci/direvisi) di PROGRESS.md.

Produksi/posting harian jalan terus di sela tahap; stok ≥3 tidak boleh
jebol karena pekerjaan ini. Stok ep. 07–09 tidak disentuh sebelum tahap 7.

## Naskah ep. 10 "Kapal besi mengapung"

Ikuti rumus PLAN.md §3 persis:
1. Hook 0–3 detik: tantangan. Contoh arah: "Kapal dari besi kok nggak
   tenggelam?"
2. Solusi 1 paling sederhana (balok besi padat) → "Masalahnya, …" → gagal
   visual (tenggelam). Ulangi 3–4 tahap: lambung berongga → bocor satu
   ruang → sekat kedap → ballast & stabilitas → karat & perawatan.
   Satu istilah teknis baru per tahap, diberi label di layar.
3. Fakta kejutan sejarah/dunia nyata (mis. kapal baja terbesar, sekat
   kedap pasca-Titanic — verifikasi sumbernya, jangan karang).
4. Hasil akhir berlayar → tutup "Habis ini, bangun apa lagi ya?"
Teks layar: subtitle per kata, kuning = istilah teknis, merah = kata
kegagalan (penanda *kuning* dan !merah! di script.json).

CEK FAKTA WAJIB: setiap klaim naskah punya sumber di tabel "Cek fakta"
naskah.md. Topik yang wajib diverifikasi dengan sumber nyata sebelum
naskah dikunci: prinsip Archimedes/gaya apung (berat air yang dipindah =
berat kapal), kenapa lambung berongga mengapung (densitas rata-rata),
sekat kedap air (watertight bulkhead) dan batasnya, ballast dan
stabilitas (titik berat vs titik apung, kapal oleng), karat baja di air
laut dan perlindungannya (cat, anoda korban). Angka apa pun di naskah
(tonase, ukuran, tahun) harus dari sumber yang dicantumkan; yang tidak
bisa diverifikasi, jangan dipakai. Topik tragedi nyata ditulis hati-hati
dan visualnya tenang.

Scene ep. 10 wajib menguji resep v2 secara nyata: laut envMap+foam,
lambung baja bump+karat weathering, fog laut, awan prosedural, bloom
kilau matahari/air. Pak Bero tetap maskotnya; aset baru yang bisa dipakai
episode lain masuk engine/, khusus kapal boleh di scene.js.

## Bukti & laporan

Tiap tahap menghasilkan: angka benchmark di PR, still sebelum/sesudah,
hash render-ulang identik untuk tahap yang menyentuh keacakan, LUFS
sebelum/sesudah (tahap 5), saldo kredit TTS sebelum/sesudah (tahap 6),
PROGRESS.md terupdate. Yang belum terverifikasi ditulis eksplisit
"belum terverifikasi" — jangan mengarang angka.

Laporan akhir singkat, bahasa sederhana: apa yang berubah, angka
sebelum/sesudah (menit render, draw call, LUFS, kredit), still pilihan
yang butuh keputusan pemilik, dan langkah berikutnya.
````
