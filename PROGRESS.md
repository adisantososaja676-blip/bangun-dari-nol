# Progres

_Update file ini di setiap PR. Paling baru di atas._

## Status sekarang

| Item | Status |
|---|---|
| Plan & strategi | ✅ `PLAN.md` |
| Maskot Pak Bero (3D) | ✅ `engine/bero.js`, spek di `desain/MASKOT.md` |
| Scene kit (lembah sungai, hujan, panah, label, subtitle) | ✅ `engine/` |
| Pipeline render (Three.js → Chromium headless → ffmpeg) | ✅ `tools/render.mjs` |
| Ep. 01 Bendungan: naskah + cek fakta | ✅ `episodes/01-bendungan/naskah.md` |
| Ep. 01 Bendungan: animasi | ✅ versi 1, disinkronkan ke audio |
| Suara TTS | ✅ KIE → ElevenLabs Multilingual v2, suara Chris, speed 1.1 (`tools/tts.mjs`) |
| Ep. 01 Bendungan: audio + sinkron | ✅ `episodes/01-bendungan/audio.mp3` (89 dtk), timing dari jeda audio |
| Handle akun | ✅ `@pakbero.id` (IG sudah dibuat + foto profil + bio; belum ada postingan) |
| Foto profil | ✅ `desain/avatar-*.png` (`tools/avatar.mjs`) |
| Banner YouTube | ✅ `desain/banner-youtube.png` (`tools/banner.mjs`) |
| Akun | ✅ IG `@pakbero.id` · TikTok · YouTube (handle alternatif) · Facebook Page "Pak Bero Bangun dari Nol" (sambungkan ke IG) |
| SOP produksi & upload | ✅ `SOP.md` |
| Ep. 01: upload kit (caption 4 platform) + cover | ✅ `episodes/01-bendungan/upload.md`, cover via `tools/cover.mjs` |
| Ep. 01: render final 1080x1920 | ✅ dikirim ke pemilik (27 MB; file video tidak di-commit, render ulang dengan `--scale 2`) |
| **Ep. 01: TAYANG** | ✅ diunggah pemilik ke IG, TikTok, YouTube, Facebook (23 Nov 2026) |
| Ep. 02 Rumah tahan gempa: naskah + cek fakta + audio + animasi | ✅ `episodes/02-rumah-gempa/` (81 dtk), preview dikirim ke pemilik |
| Ep. 02: upload kit + render final + cover | ✅ final 1080x1920 & cover dikirim. **TAYANG** |
| Dunia "tanah lapang" + helper gempa | ✅ `buildField`, `quake` di `engine/kit.js` (bisa dipakai ep. 03–05) |
| Ep. 03 Pondasi di tanah lembek: naskah + cek fakta + audio + animasi | ✅ `episodes/03-pondasi-lembek/` (81,5 dtk), preview disetujui pemilik ("OK gas") |
| Ep. 03: upload kit + render final + cover | ✅ final 1080x1920 & cover (frame t=1.5) dikirim. **TAYANG** |
| Aset baru: rumah & diorama potongan tanah | ✅ `engine/house.js` (`createHouse`), `engine/soil.js` (`buildDiorama`) |
| Ep. 04 Jembatan lengkung (request penonton): naskah + cek fakta + audio + animasi | ✅ `episodes/04-jembatan-lengkung/` (85,8 dtk), disetujui pemilik ("OK") |
| Ep. 04: upload kit + render final + cover | ✅ final 1080x1920 (27 MB) + cover (frame t=62.5, jembatan baja) dikirim. **Siap upload** |
| Aset baru: mobil low-poly | ✅ `engine/car.js` (`createCar`, roda berputar, efek guncang) |
| Ep. 05 Jalan raya: naskah + cek fakta + audio + animasi | ✅ `episodes/05-jalan-raya/` (83,1 dtk), naskah & preview disetujui ("OK") |
| Ep. 05: upload kit + render final + cover | ✅ final 1080x1920 + cover (frame t=2, mobil hampir masuk lubang) dikirim. **Siap upload** |
| Aset baru: truk, skrip pangkas jeda | ✅ `engine/truck.js` (`createTruck`, `setLoad` 0–2), `tools/trim-pauses.py` |
| Ep. 06 Kolam renang (request penonton): naskah + cek fakta + audio + animasi | ✅ `episodes/06-kolam-renang/` (79,3 dtk), naskah & preview disetujui ("ok") |
| Ep. 06: upload kit + render final + cover | ✅ final 1080x1920 + cover (frame t=1.2, kolam biru + pelampung) dikirim. **Siap upload** |
| Ep. 07 Gedung vs angin: naskah + cek fakta + audio + animasi | ✅ `episodes/07-gedung-angin/` (79,7 dtk), naskah disetujui ("OK"), preview dikirim |
| Ep. 07: upload kit + render final + cover | ✅ final 1080x1920 (50 MB) + cover (frame t=26.5, rangka melengkung kena angin) dikirim. **TAYANG** |
| Aset baru: gedung rangka baja bergoyang | ✅ `engine/tower.js` (`createTower`: rangka, pengaku silang, inti beton, kaca kotak/bertangga, goyangan geser per lantai) |
| Ep. 08 Candi tanpa semen: naskah + cek fakta + audio + animasi | ✅ `episodes/08-candi/` (73,7 dtk), naskah disetujui ("OK"), preview dikirim |
| Ep. 08: upload kit + render final + cover | ✅ final 1080x1920 + cover (frame t=1.5, candi 3 teras + gapura) dikirim. **TAYANG** |
| ~~Ep. 09 Rel kereta~~ **BATAL** (sesi 6, diarsip `episodes/x-rel-kereta`): naskah + cek fakta + audio + animasi | ✅ `episodes/09-rel-kereta/` (72,5 dtk), naskah disetujui ("ok"), preview dikirim |
| Ep. 09: upload kit + render final + cover | ✅ final 1080x1920 + cover (frame t=34.8, rel melengkung) dikirim. **Siap upload** |
| Aset baru: kereta | ✅ `engine/train.js` (`createTrain`: lokomotif, gerbong datar & boks, `place(x,{yAt,zAt,bob,roll})`, `top(i)`) |
| Ep. 09 Terowongan (pengganti): naskah + cek fakta + audio + animasi | ✅ `episodes/09-terowongan/` (69,5 dtk), naskah v2 disetujui ("ok"), preview v2 (dipoles) disetujui ("OK") |
| Ep. 09 Terowongan: upload kit + render final + cover | ✅ final 1080x1920 + cover (frame t=1.2, gunung potongan + kereta keluar terowongan) dikirim. **Siap upload** |
| Aset baru: terowongan, TBM, efek sinematik, efek suara | ✅ `engine/tunnel.js`, `engine/tbm.js`, `engine/post.js`, wipe/flash di overlay, `tools/sfx.py` (efek suara sintetis) |
| Ep. 10 dst | ⬜ antrean di `IDE-VIDEO.md` |

## Langkah berikutnya

> **Serah-terima sesi 5:** lihat bagian "Serah-terima akhir sesi 5" di paling bawah `KONTEKS.md` (alur kerja, saldo KIE, jebakan teknis).

> Jadwal target: **posting harian** jam 18.00–19.00 WIB. Ep. 01–08 sudah tayang (dikonfirmasi pemilik, sesi 6, 13 Des 2026). **Stok siap upload: ep. 09 Terowongan.** Ep. 09 Rel kereta dibatalkan pemilik (diarsip).

1. ✅ Ep. 02 & 03 sudah diunggah pemilik.
2. ✅ Komentar request "Buat jembatan" dibalas. Nama penonton **tidak** ditampilkan di video.
3. **Pemilik:** pantau komentar ep. 01–03 untuk request topik berikutnya.
4. **Pemilik:** upload ep. 04 (video, cover, `upload.md` sudah dikirim) + balas komentar request.
5. **Pemilik:** upload ep. 05 (video, cover, `upload.md` sudah dikirim). Stok siap upload: ep. 04 + ep. 05.
6. **Pemilik:** upload ep. 06 + balas komentar request. Stok siap upload: ep. 04, 05, 06.
   ✅ Ep. 07 Gedung vs angin diproduksi (sesi 5).
   ✅ Ep. 08 Candi tanpa semen diproduksi (sesi 5).
   ✅ Ep. 09 Rel kereta diproduksi (sesi 5, tanpa request penonton).
   ✅ Ep. 09 Terowongan diproduksi ulang (sesi 6) menggantikan Rel kereta.
   **Claude:** ep. 10: cek request penonton dulu; cadangan: Kapal besi mengapung, Tower crane. Pakai standar visual ep. 09 (`enablePost`, efek suara, kamera hidup, wipe).
7. **Pemilik:** kabari handle YouTube final, lalu catat di `KONTEKS.md`.
8. Setelah 12 video: evaluasi (retensi 3 dtk, % ditonton, komentar).

✅ API key KIE tersimpan sebagai **network secret** environment (host `api.kie.ai`). Key sesi 3 **kedaluwarsa 24 Nov 2026** → disimpan ulang di sesi 4. Kalau 401 "expired", minta pemilik isi formulir aman lagi. TTS: `KIE_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1 node tools/tts.mjs episodes/<ep>`. Cek saldo: `curl -s -H "Authorization: Bearer x" https://api.kie.ai/api/v1/chat/credit` (sisa **862,86** kredit setelah TTS ep. 07, sesi 5). Key kedaluwarsa lagi 26 Nov → disimpan ulang sesi 5 (key KIE tampaknya berumur ±2 hari).

## Catatan teknis / kendala yang diketahui

- Kamera di lembah sempit gampang tertutup tebing. Taruh kamera di atas alur sungai (|x| < 3.5) atau di diagram potongan.
- Panah gaya pakai `depthTest:false` supaya terlihat menembus air.
- Durasi ep. 01: ±90 dtk (mengikuti audio).
- Render preview 540x960 ±6–9 menit di container cloud; final 1080x1920 ±15 menit (ep. 03, 81 dtk).
- WebFetch ke situs sumber riset diblokir jaringan container; pakai WebSearch silang, dan minta pemilik cek langsung untuk klaim berisiko.
- Narasi dibaca satu tarikan; bagian Situ Gintung belum dibuat lebih pelan (TTS satu task). Bisa dipecah jadi beberapa task kalau perlu.

## Log

### 2026-12-13: Ep. 09 Terowongan (naskah → final, sesi 6)
- Naskah v2 setelah review subagent (bata→"longgar" bukan "merembes"; TBM nahan muka galian). TTS KIE 24 kredit (sisa **778,86**): **gagal kalau stability/similarity_boost/style dikirim**, berhasil tanpa itu. 73,1 → 68,4 dtk (trim-pauses), timing 69,5 dtk.
- Aset: gunung potongan + terowongan (`tunnel.js`), TBM (`tbm.js`). Lokasi A gunung potongan (kayu/bata/beton semprot/lumpur), B potongan samping TBM, D Alpen.
- Feedback pemilik "visualnya nggak berubah" → dipilih "Kartun dipoles total": `post.js` (bloom, grading, vignette, butiran), 109 efek suara sintetis diredam di bawah narasi (`sfx.mjs` + `tools/sfx.py` → `mix.wav`), kamera handheld + guncang/zoom saat benturan, transisi wipe + flash. Motion blur **belum** (render ±4x lebih lama).
- Preview v2 disetujui ("OK") → final 1080x1920 + cover t=1.2 + `upload.md`.

### 2026-12-13: Skill tambahan (sesi 6)
- Dipasang di `.claude/skills/`: `motion-design-studio` (unggahan pemilik) + 14 skill `remotion-*` dari `remotion-dev/skills`. Library lain dari daftar pemilik (motion-canvas, manim, lottie-web, konva, blender, dll.) **tidak** dipasang: bukan skill, pasang per kebutuhan.
- Status dari pemilik: terakhir diposting ep. 08 (ep. 01–08 tayang).
- Ep. 09 Rel kereta **dibatalkan** pemilik → diarsip ke `episodes/x-rel-kereta`. Ep. 09 baru: **Terowongan**; naskah + cek fakta ditulis, pemilik minta visual lebih bagus dari sebelumnya.

### 2026-11-28: Serah-terima sesi 5
- PR #7 (ep. 09) di-merge atas permintaan pemilik (sesi akan dihapus). Catatan serah-terima lengkap di `KONTEKS.md`. Stok siap upload: ep. 07, 08, 09.

### 2026-11-28: Ep. 09 final
- Preview disetujui ("ok") → final 1080x1920 + cover t=34.8 ("Bikin rel|*kereta*?") + `upload.md` dikirim.

### 2026-11-28: Ep. 09 Rel kereta (naskah → preview)
- Belum ada request penonton → pemilik pilih "Rel kereta". Riset: UMY (fungsi balas, rel panjang min. 325–450 m, satuan rel 25 m), Ruangguru/Okezone (batu bersudut), Rail stressing & FRA (suhu netral, sun kink), ProQuest/FRA/TRID (celah → ujung rel aus, sambungan titik lemah), paten CWR (dijepit ke bantalan), Xinhua (Whoosh slab track CRTS III), 350 km/jam.
- TTS 24 kredit (sisa **814,86**), 78,0 → 72,5 dtk.
- `scene.js`: rel = segmen instanced (bisa melendut, berkelok, bercelah, aus), bantalan instanced (bisa geser), 1.800 kerikil balas instanced, tanah becek, matahari + rel berpendar, celah + pelat sambung + label "Jeglek!", gerbong bergoyang, percikan las menutup celah satu per satu + klip penjepit, Whoosh-like di jalan layang + pelat beton (x=300).
- Aset baru: `engine/train.js`.

### 2026-11-28: Ep. 08 final
- Preview disetujui ("OK") → final 1080x1920 + cover t=1.5 ("Bikin candi tanpa|*semen*?") + `upload.md` dikirim.

### 2026-11-28: Ep. 08 Candi tanpa semen (naskah → preview)
- Pemilik pilih "Candi tanpa semen". Riset: detik (4 sambungan Borobudur: ekor burung, takikan, alur-lidah, purus; bukan putih telur), corbel arch candi, 100 jaladwara (laporan pemugaran), UNESCO (air meresap → dinding melesak & miring), pemugaran 1973–1983 (drainase + beton), NatGeo (±1 juta batu dibongkar & dipasang lagi).
- TTS 24 kredit (sisa **838,86**; key masih berlaku), 79,7 → 73,7 dtk.
- `scene.js`: dinding uji batu instanced (gempa → batu atas meluncur & jatuh), demo ekor burung (Extrude) & takikan, ambang batu melendut → retak → patah, lengkung semu tumbuh per baris + panah beban, candi rekaan 3 teras (inti tanah, dinding batu instanced, pagar langkan, stupa lonceng, tangga), hujan + genangan di lorong, 12 jaladwara + pancuran air, potongan: inti basah + rembesan + dinding samping miring, pemugaran: dinding diangkat, lapisan kedap biru + pipa, dinding kembali. Borobudur (x=300): 6 teras bujur sangkar + 3 teras lingkaran (32/24/16 stupa) + stupa induk; batu terbang keluar ke halaman lalu kembali.

### 2026-11-28: Ep. 07 final
- Preview disetujui ("OK") → final 1080x1920 (50 MB, 79,7 dtk) + cover t=26.5 ("Gedung tinggi tahan|*angin*?") + `upload.md` dikirim.

### 2026-11-28: Ep. 07 Gedung pencakar langit vs angin (naskah → preview)
- Pemilik pilih "Gedung vs angin" dari 4 usulan. Riset silang: Monadnock 1891 (dinding bawah ±1,8 m), kenyamanan penghuni (sopite syndrome, batas milli-g), vortex shedding & resonansi (Physics Today), sudut bertangga Taipei 101 (STRUCTURE 2006), peredam 660 ton lantai 87–92 & ayunan 1 m saat topan Soudelor 2015 (Guinness). Angka 25%/40% sengaja tidak dipakai.
- Key KIE kedaluwarsa lagi (26 Nov) → disimpan ulang lewat formulir aman. TTS 24 kredit (sisa **862,86**), 86,1 → 79,7 dtk setelah `trim-pauses.py`.
- `scene.js`: menara bata instanced (dinding menebal, ruangan menyempit, dinding depan dibuka), rangka baja tumbuh per lantai, angin = garis partikel, goyang (Pak Bero pusing di puncak), pengaku X + inti beton, tampak atas jalan pusaran bergantian + panah samping, kaca kotak → bertangga (pusaran berantakan), topan + hujan, bola peredam berayun berlawanan, Taipei 101 (x=300, 8 segmen + pita emas lantai 87–92), ruang peredam (x=600, bola 5,5 m, 8 kabel, piston, penggaris 1 m).
- Aset baru: `engine/tower.js`.

### 2026-11-25: Ep. 05 Jalan raya (naskah → preview)
- Pemilik pilih jalan raya ("pastikan risetnya akurat"). Riset silang: FHWA (batu pecah vs kerikil bulat), TxDOT (lapisan menyebar beban), APWA/PennDOT (lubang = air + beban), sejarah tarmac (debu), AASHO (pangkat 4, hati-hati: analisis ulang ≈ pangkat 3), Buton (Badan Geologi 792,5 juta ton sumber daya). Naskah OK pemilik.
- TTS 24 kredit (sisa 910,86), 87,3 → 83,1 dtk setelah `tools/trim-pauses.py`.
- `scene.js`: diorama dipotong di garis tengah jalan (lapisan terlihat di muka depan, ujung kanan = potongan melintang untuk cembung + selokan). Tanah → lumpur (mobil terjebak) → kerikil bulat menggelinding → batu pecah berlapis → segitiga sebaran beban → debu & batu lepas → aspal → retak + air meresap → lubang tumbuh tiap mobil lewat → cembung + selokan + tambalan → truk kelebihan muatan + kartu AASHO → Pulau Buton (x=300).

### 2026-11-25: Ep. 06 final
- Preview disetujui → final 1080x1920 + cover t=1.2 ("Bikin kolam|*renang*?") + `upload.md` dikirim.

### 2026-11-25: Ep. 06 Kolam renang (naskah → preview)
- Request penonton. Riset: Orenda/Wacker (beton berpori, keramik tidak kedap), CDC (klorin, bilas 1 menit), paten + Aqua Magazine (kolam kosong terangkat, katup pelepas tekanan), World Aquatics (kedalaman min. baru 2,5 m → naskah "kalau dalamnya 2 meter"), galon 19 L.
- TTS 24 kredit (sisa 886,86), 85,6 → 79,3 dtk.
- `scene.js`: tanah dibangun dari balok di sekitar lubang (bukan `buildDiorama` utuh) supaya bisa digali; dipotong di tengah kolam. Gali → meresap → tulangan + beton → retak & merembes → membran + keramik (tekstur kanvas) → hijau (kartu hari ke-1..3) → pompa/filter/pipa + aliran + pelampung klorin → shower → dikuras, muka air tanah naik (bidang biru di muka potongan), kolam terangkat → katup terbuka, air tanah masuk, kolam turun → kolam Olimpiade (x=300) + tumpukan galon.

### 2026-11-25: Ep. 05 final
- Preview disetujui → final 1080x1920 + cover t=2 ("Jalan nggak gampang|*bolong*?") + `upload.md` dikirim. PR #5 berisi ep. 04 + ep. 05 (satu branch sesi).

### 2026-11-25: Ep. 04 final
- Disetujui pemilik → final 1080x1920 (27 MB) + cover t=62.5 ("Bikin jembatan|*lengkung*?") + `upload.md` dikirim.

### 2026-11-25: Ep. 04 Jembatan lengkung (produksi)
- Pemilik: "lanjut ep 4". Key KIE kedaluwarsa → disimpan ulang. TTS Chris 24 kredit (1.412 karakter), audio asli 91,6 dtk.
- Jeda antar-kalimat > 0,5 dtk dipangkas ke 0,5 dtk (ffmpeg `aselect`, 31 jeda, −7 dtk) → **84,5 dtk** audio, video 85,8 dtk. Timing dari jeda audio (42/46 cocok).
- `scene.js`: lembah ep. 01 (W=9). Lempeng batu melendut → retak dari bawah → patah (Pak Bero lompat balik). Lengkung batu baji tersusun (panah tekan), makin landai → panah dorongan membesar; tepi bergeser (tebing digeser keluar) → panjang busur tetap → lengkung turun → runtuh. Pangkal batu → membesar jadi raksasa di tanah lunak. Lengkung baja terikat (rusuk, penggantung batang tegak, jalan menyala = batang pengikat). Matahari + pemuaian (dilebih-lebihkan, poros di perletakan kiri), dikunci → pangkal retak, perletakan rol + siar muai jari-jari, mobil lewat "Gludak!". Fabricius (x=300, dua lengkung + lubang pilar, pejalan kaki), Kalikuto (x=600, dua setengah lengkung tegak lalu direbahkan).
- Aset baru: `engine/car.js`.

### 2026-11-23: Ep. 04 Jembatan lengkung (dokumen)
- Request penonton (YouTube ep. 01). Naskah + cek fakta 13 klaim, direview & dikoreksi pemilik, rencana adegan per baris. Produksi ditunda (keputusan pemilik).

### 2026-11-23: Ep. 03 Pondasi di tanah lembek
- Preview disetujui → final 1080x1920 (24 MB) + cover t=1.5 dikirim & diunduh pemilik.
- Naskah + cek fakta dari pemilik (hasil sesi sebelumnya) dimasukkan ke repo.
- Key KIE lama ditolak (401) → pemilik simpan ulang lewat formulir aman. Saldo sebelum TTS: 982,86 kredit.
- TTS Chris (24 kredit, 1.295 karakter), timing dari jeda audio (38/40 jeda cocok), 81,5 dtk.
- `scene.js`: diorama potongan tanah rawa, rumah amblas → pondasi telapak → air pori keluar (konsolidasi) → miring & retak → tiang pancang dipukul sampai tanah keras (panah ujung + gesekan). Menara Pisa (miring 5,5° → berkurang 0,5° lewat penggalian sisi tinggi) di x=300, menara listrik + cakar ayam di x=600.
- Aset baru: `engine/house.js`, `engine/soil.js`.

### 2026-11-23: Ep. 02 Rumah tahan gempa
- Riset + naskah + cek fakta (BMKG 2024, rumah tembokan terkekang, gaya inersia atap, Omo Hada Nias 2005).
- TTS Chris (24 kredit, 1.280 karakter), timing dari jeda audio (44/48 jeda cocok).
- `scene.js`: bata instanced (2 tata letak), runtuh balistik, rangka beton bertulang transparan → padat, 3 varian atap, goyang geser, Omo Hada di x=300.
- Kit baru: `buildField` (tanah lapang) & `quake` (goyangan tanah).

### 2026-11-23: Ep. 01 tayang + arsip konteks
- Pemilik mengunggah ep. 01 ke 4 platform. Semua konteks chat diarsipkan di `KONTEKS.md`.

### 2026-11-23: Perbaikan render
- Render macet di akhir karena `-shortest` membuat ffmpeg berhenti saat audio (89,2 dtk) lebih pendek dari video (90,45 dtk). Diperbaiki dengan `apad` + deteksi ffmpeg tertutup + coba ulang per frame.

### 2026-11-23: Suara TTS via KIE
- Dibandingkan dengan Gemini TTS di KIE: **2.5 Pro** jalan (sangat murah, ±1 kredit per 14 dtk, hasil `.wav` dari `file.aiquickdraw.com`); **3.1 Flash & 3.8 Flash gagal** ("generate task timeout", 3x percobaan, tanpa biaya). Pemilik tetap memilih **ElevenLabs Chris**.
- Tes ulang 3.8 Flash (4 variasi, termasuk teks Inggris): semua gagal kode 524 dalam ±7 dtk → masalah di sisi KIE. 3.8 Flash-Lite berhasil. **Keputusan final: ElevenLabs Chris.**
- Format input Gemini: `speakers[{speaker_id:"Speaker 1", voice_name, accent:"Neutral", style, pace, audio_profile}]` + `dialogue_turns[{speaker_id, text}]` + `sample_context`/`scene` sebagai arahan gaya.
- `tools/tts.mjs`, penyelarasan jeda audio di `tools/timing.mjs`, suara Chris dipilih pemilik dari 4 sampel (Liam, Will, Chris, Jessica).

### 2026-11-23: Pilot "Bendungan" v1
- Engine 3D, maskot, pipeline render, naskah + riset, preview tanpa suara.

### 2026-11-23: Plan awal
- `PLAN.md`, `IDE-VIDEO.md`, analisis video referensi.
