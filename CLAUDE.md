# CLAUDE.md: panduan untuk sesi Claude berikutnya

Repo ini adalah dapur produksi akun video pendek edukasi 3D **"Bangun dari Nol"** dengan maskot **Pak Bero** (berang-berang insinyur). Pemilik bisa pindah akun Claude; **semua konteks harus ada di repo ini**.

## Baca dulu (urut)

1. `KONTEKS.md`: **arsip keputusan & konteks chat awal** (akun sosmed, suara, environment, masalah teknis)
1. `PROGRESS.md`: status terakhir & langkah berikutnya (**selalu update di akhir sesi**)
1. `SOP.md`: pembagian kerja Claude vs pemilik per video + checklist upload
2. `PLAN.md`: strategi & keputusan (jangan diubah tanpa persetujuan pemilik)
3. `desain/MASKOT.md`: aturan desain (konsistensi visual)
4. `IDE-VIDEO.md`: antrean topik

## Aturan kerja

- **Bahasa:** komunikasi & naskah dalam Bahasa Indonesia santai.
- **Simpan progres lewat PR:** setiap hasil kerja → branch baru → commit → push → buat PR ke `main`. Update `PROGRESS.md` di PR yang sama.
- **Jangan commit:** `node_modules/`, `out/` (hasil render). Video final dikirim ke pemilik, bukan di-commit. Pengecualian: gambar desain kecil di `desain/`.
- **Fakta:** setiap klaim di naskah harus punya sumber di tabel "Cek fakta" pada `naskah.md`. Topik tragedi nyata ditulis hati-hati & visualnya tenang.
- **Orisinalitas:** format boleh mirip akun referensi (@ngekepoyuk.id), tapi karakter/gaya **tidak**: tanpa helm kuning, rompi oranye, pohon pinus, label kotak kuning.

## Pipeline produksi

```
episodes/<ep>/script.json   ← naskah (sumber kebenaran; *kuning* !merah!)
episodes/<ep>/naskah.md     ← versi baca + cek fakta + caption
episodes/<ep>/audio.mp3     ← dari pemilik (TTS berbayar)  [opsional]
episodes/<ep>/words.json    ← timestamp per kata (tools/align.py atau ekspor TTS) [opsional]
episodes/<ep>/timing.json   ← hasil tools/timing.mjs (estimasi kalau belum ada audio)
episodes/<ep>/scene.js      ← adegan 3D, diikat ke id baris naskah
```

Perintah:

```bash
npm install                                            # three + font
node tools/timing.mjs episodes/01-bendungan            # bikin timing.json
node tools/render.mjs --ep 01-bendungan --still 5,20   # cek frame (out/*.png)
node tools/render.mjs --ep 01-bendungan --scale 1      # preview 540x960 → out/
node tools/render.mjs --ep 01-bendungan --scale 2      # final 1080x1920 (+audio kalau ada)
node tools/render.mjs --serve                          # buka di browser, ?play=1 untuk putar
```

### Suara (TTS)

TTS memakai **KIE** (kie.ai) → model `elevenlabs/text-to-speech-multilingual-v2`, suara **Chris**, speed **1.1** (setelan di `brand.json` → `tts`; bisa ditimpa per episode lewat `"tts"` di `script.json`).

```bash
KIE_API_KEY=<key pemilik> NODE_USE_ENV_PROXY=1 node tools/tts.mjs episodes/<ep>   # → audio.mp3 + timing.json
```

- **API key tidak boleh di-commit.** Sudah tersimpan sebagai network secret environment (`api.kie.ai`): pakai `KIE_API_KEY=proxy-injected`.
- Jaringan environment harus mengizinkan: `api.kie.ai`, `kie.ai`, `tempfile.aiquickdraw.com`, `file.aiquickdraw.com` (hasil Gemini), `static.aiquickdraw.com` (contoh suara). Node butuh `NODE_USE_ENV_PROXY=1` di container cloud.
- Biaya: ±12 kredit per 1.000 karakter, minimal 12 kredit per task. 1 episode ≈ 24 kredit.
- Audio > 90 dtk? Jangan TTS ulang: `python3 tools/trim-pauses.py episodes/<ep>` (pangkas jeda > 0,5 dtk) lalu `node tools/timing.mjs episodes/<ep>`.
- KIE **tidak** mengembalikan timestamp per kata, jadi `tools/timing.mjs` menyelaraskan sendiri: jeda di audio (ffmpeg silencedetect) dicocokkan ke tanda baca naskah dengan DP yang menjaga kecepatan bicara konsisten. Cek hasilnya (`timing.json`) dan beberapa still sebelum render final.
- Alternatif lebih presisi: `python3 tools/align.py` (faster-whisper → `words.json`; perlu akses huggingface.co untuk unduh model).
- Contoh suara lain ada di `out/tts/` lokal (tidak di-commit). Daftar ID suara: `node kie-cli.mjs doc elevenlabs/text-to-speech-multilingual-v2`.

Animasi otomatis ikut waktu suara karena adegan diikat ke id baris naskah.

### Efek suara (mulai ep. 09)

KIE tidak punya model efek suara untuk akun ini, jadi efek dibuat sintetis (gratis, deterministik):

```bash
node episodes/<ep>/sfx.mjs                 # jadwal bunyi dari timing.json (rumus waktu sama dengan scene.js) → sfx.json
python3 tools/sfx.py episodes/<ep>         # sintesis 24 jenis bunyi + campur narasi → mix.wav (efek diredam saat narasi)
```

`tools/render.mjs` otomatis memakai `mix.wav` kalau ada. Butuh `pip install numpy scipy`. `mix.wav`/`sfx.wav` tidak di-commit (bisa dibuat ulang).

TTS catatan sesi 6: KIE gagal ("Internal Error") kalau `stability/similarity_boost/style` ikut dikirim; `tools/tts.mjs` sekarang hanya mengirim `voice` + `speed`.

## Engine (ringkas)

- `engine/house.js`: rumah Pak Bero (`createHouse`, retak `setCrack`). `engine/soil.js`: diorama potongan tanah (`buildDiorama`).
- `engine/kit.js`: renderer, palet `PAL`, lembah sungai `buildValley`, tanah lapang `buildField`, goyangan gempa `quake`, hujan, panah, partikel instanced, kamera `cameraAt(keys,t)`.
- `engine/bero.js`: model & pose Pak Bero.
- `engine/car.js` (`createCar`) & `engine/truck.js` (`createTruck`, `setLoad`): kendaraan low-poly.
- `engine/train.js` (`createTrain`): lokomotif + gerbong di rel sumbu x, `place(xFront,{yAt,zAt,bob,roll})`.
- `engine/tower.js` (`createTower`): gedung rangka baja per lantai, goyangan geser `update({sx,sz,...})`, pengaku silang, inti beton, kaca kotak/bertangga.
- `engine/overlay.js`: subtitle per kata, label 3D→2D, kartu, watermark.
- `engine/tunnel.js`: gunung potongan + terowongan (`buildMountain`, profil `horse`/`circle`), cincin segmen (`createRing`), partikel debu (`makeParticles`), sorot lampu (`makeBeam`), guncang kamera (`shake`).
- `engine/tbm.js` (`createTBM`): mesin bor terowongan (kepala berputar, perisai, dongkrak, lengan pemasang segmen, ban berjalan).
- `engine/post.js` (`enablePost(kit, {...})`): efek sinematik opt-in: tone mapping ACES, bloom, grading warna, vignette, butiran. (AO/GTAO dimatikan: muncul kotak hitam di SwiftShader.) Panggil `kit.post?.setTime(t)` di `update`.
- `engine/overlay.js` juga menerima `state.wipe` (0 tertutup → 1 terbuka, transisi lingkaran) & `state.flash` (kilat putih).
- `engine/main.js`: memuat episode & `window.renderAt(t)`.
- **Aturan emas:** `update(t)` harus fungsi murni dari waktu `t` (tanpa state yang menumpuk) supaya render frame-per-frame deterministik.
- Render memakai Chromium headless (SwiftShader). ±2–4 frame/detik di scale 1.

## Episode baru

1. Salin `episodes/01-bendungan` → `episodes/NN-topik`, tulis `script.json` & `naskah.md` (rumus di `PLAN.md` §3).
2. Tulis `scene.js` (pakai ulang kit; tambah aset baru ke `engine/` kalau bisa dipakai episode lain).
3. Cek still di setiap baris, lalu render preview, kirim ke pemilik, buat PR.
4. Setelah disetujui: render final + cover. Cover **wajib berjudul**: `--still <t> --scale 2 --clean` lalu `node tools/cover.mjs out/<ep>-t<t>.png "Judul|*kata kunci*?" "Bisa nggak?" out/<ep>-cover.jpg` (contoh di `KONTEKS.md`). Tulis `upload.md` (caption per platform, lihat ep. 01).

## Skill tambahan (`.claude/skills/`)

- `motion-design-studio`: panduan timing, kurva, suara, dan cek ekspor video pendek (contoh di `scripts/` pakai Python + skia-python).
- `remotion-*` (dari `remotion-dev/skills`): praktik terbaik Remotion (React → video). Pipeline kita **tidak** memakai Remotion; dipakai hanya kalau suatu saat pindah/menambah alat.
