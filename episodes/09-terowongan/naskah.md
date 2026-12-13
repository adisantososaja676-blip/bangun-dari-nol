# Ep. 09: Terowongan tembus gunung

**Judul/hook:** Bikin terowongan tembus gunung, bisa nggak?
**Asal ide:** antrean `IDE-VIDEO.md` #6 (dipilih pemilik, sesi 6). Menggantikan ep. 09 lama (Rel kereta, batal, diarsip di `episodes/x-rel-kereta`).
**Durasi target:** ±73 detik (1.121 karakter)
**Sumber teks kebenaran:** [`script.json`](script.json). File ini versi baca + catatan riset.
**Status:** ✍️ naskah v2 (sudah direview subagent, koreksi diterapkan), menunggu "OK" pemilik.

## Naskah

> Bikin terowongan tembus gunung, bisa nggak?
> Pak Bero langsung gali bukitnya pakai sekop.
> Masalahnya, di atas lubang itu ada berton-ton tanah. Atapnya runtuh.
> Jadi lubangnya ditopang penyangga kayu, tiang di kiri kanan, balok di atas.
> Masalahnya, di dalam gunung itu lembap. Lama-lama kayunya lapuk, terus patah keberatan.
> Jadi dindingnya dilapis lengkung bata. Bentuk lengkung nyalurin tekanan dari atas ke kaki dinding di kiri kanan.
> Masalahnya, masang bata itu lama. Selama nunggu, batuan di atasnya keburu longgar dan berjatuhan.
> Jadi begitu digali, batuannya langsung dilapis beton semprot, terus dipaku baut panjang. Batuannya sendiri ikut jadi lengkung penahan.
> Masalahnya, kalau ketemu tanah lunak berair, galiannya bisa ambrol sebelum sempat dilapis.
> Jadi dipakai mesin bor terowongan. Kepalanya muter ngeruk tanah sambil nahan muka galian, badannya nahan dinding, dan di belakangnya langsung dipasang cincin beton.
> Sekarang terowongannya tembus.
> Oh iya, terowongan kereta terpanjang di dunia ada di Swiss. Panjangnya 57 kilometer nembus Pegunungan Alpen, dan dibangun selama 17 tahun.
> Habis ini, Pak Bero bangun apa lagi ya?

## Rantai evolusi solusi

| Tahap | Solusi | Masalah | Istilah |
|---|---|---|---|
| 1 | Gali pakai sekop | Beban tanah di atas → atap runtuh | |
| 2 | Penyangga kayu (tiang + balok) | Lembap → kayu lapuk → patah | penyangga kayu |
| 3 | Lengkung bata | Pasangnya lama → batuan di atas keburu longgar & berjatuhan | lengkung bata |
| 4 | Beton semprot + baut batuan, langsung setelah digali (batuan ikut menahan) | Tanah lunak berair → muka galian ambrol sebelum dilapis | beton semprot |
| 5 | Mesin bor terowongan (TBM): kepala bor menahan muka galian + perisai + cincin segmen beton | Tembus | mesin bor terowongan |
| Fakta | Terowongan Dasar Gotthard, Swiss: 57 km, ±17 tahun | | |

## Cek fakta

| Klaim di naskah | Status | Sumber |
|---|---|---|
| Lubang di tanah lepas tanpa penopang bisa runtuh oleh beban di atasnya | Ya (prinsip dasar; dasar semua sistem penyangga terowongan) | [Prelini, *Tunneling: A Practical Treatise* (Gutenberg)](https://gutenberg.org/files/60043/old/60043-h/60043-h.htm) |
| Dulu terowongan ditopang kayu, lalu dilapis pasangan bata/batu | Ya: "support unstable rock or loose soil with timbering followed by a masonry lining" | [Wiley: sampel bab 1 buku terowongan](https://application.wiley-vch.de/books/sample/3433030480_c01.pdf), [Prelini](https://gutenberg.org/files/60043/old/60043-h/60043-h.htm) |
| Kayu penyangga lapuk lalu gagal menahan beban | Ya: kasus Daly Judge Tunnel (Utah), kayu tiang & balok gagal karena lapuk (dry rot), diganti baja. (Catatan: sumber ini soal iklim kering; dipakai hanya untuk "lapuk → patah") | [CIM Bulletin 2006: Daly Judge Tunnel](https://store.cim.org/en/inspection-and-rehabilitation-of-the-daly-judge-tunnel-park-city-utah) |
| Lembap mempercepat lapuk: jamur pembusuk kayu butuh kadar air kayu tinggi (±20% ke atas) | Ya | [USDA FPL: Carll & Highley](https://webarchive.library.unt.edu/eot2008/20090115200555/http:/www.fpl.fs.fed.us/documnts/pdf1999/carll99a.pdf), [USDA FPL: Morrell 2002](https://www.fpl.fs.usda.gov/documnts/pdf2002/morri02a.pdf) |
| Lengkung menyalurkan tekanan dari atas ke kaki dinding di kiri kanan (tekan) | Ya (prinsip lengkung, sudah dibahas ep. 04) | lihat `episodes/04-jembatan-lengkung/naskah.md` |
| Memasang lapisan bata/pasangan batu lambat; galian yang dibiarkan terbuka membuat batuan di atasnya melonggar & jatuh. Karena itu NATM memasang penyangga *segera* setelah galian maju | Ya: inti NATM = penyangga tipis segera setelah galian, sebelum batuan sempat melonggar | [UBC EOSC 547: Sequential excavation](https://www.eoas.ubc.ca/courses/eosc547/lecture-material/Topic6-SequentialExcavation&Squeezing.pdf), [Palmström on NATM](https://fenix.ciencias.ulisboa.pt/downloadFile/844562369085872/39_Palmstrom_on_NATM.pdf), [Wikipedia: NATM](https://en.wikipedia.org/wiki/New_Austrian_tunneling_method) |
| Beton semprot langsung setelah digali + baut batuan; batuan sekitar ikut jadi lengkung/cincin penahan (NATM) | Ya: shotcrete tipis segera setelah galian maju, baut batuan; "self-supporting arch" di batuan | [Wikipedia: NATM](https://en.wikipedia.org/wiki/New_Austrian_tunneling_method), [UBC EOSC 547: Sequential excavation](https://www.eoas.ubc.ca/courses/eosc547/lecture-material/Topic6-SequentialExcavation&Squeezing.pdf), [Palmström on NATM](https://fenix.ciencias.ulisboa.pt/downloadFile/844562369085872/39_Palmstrom_on_NATM.pdf) |
| Di tanah lunak/berair, metode ini rawan; muka galian bisa ambrol | Ya: di tanah lemah baut kurang mencengkeram; keruntuhan Heathrow Express (1994) memicu pertanyaan soal NATM di tanah lunak | [Wikipedia: NATM](https://en.wikipedia.org/wiki/New_Austrian_tunneling_method), [UBC: Soft ground tunnelling](https://www.eoas.ubc.ca/courses/eosc547/lecture-material/Topic4-SoftGroundTunnellingMethods.pdf) |
| TBM: kepala bor berputar sambil menahan muka galian (tekanan tanah/lumpur), perisai menahan dinding; di belakang dipasang cincin segmen beton | Ya: EPB menahan muka galian dengan tanah galian bertekanan; erector memasang segmen beton pracetak per cincin di belakang perisai | [UBC: Soft ground tunnelling](https://www.eoas.ubc.ca/courses/eosc547/lecture-material/Topic4-SoftGroundTunnellingMethods.pdf), [MDOT: tekanan muka TBM cegah kehilangan tanah](https://www.michigan.gov/documents/line5/MDOT_Question_on_Collapses_in_Terms_of_Loss_of_Face_Control_Jan_2021_714696_7.pdf), [Colorado School of Mines: segmental lining](https://inside.mines.edu/UserFiles/File/earthMechanics/seminar/06_segmental_concrete_lining_design_and_installation.pdf), [detik: MRT Jakarta, 1 cincin = 6 segmen, lebar ±1,5 m](https://inet.detik.com/fotoinet/d-6573330/menelusuri-terowongan-stasiun-monas-mrt-fase-2?zoom=1) |
| Terowongan kereta terpanjang di dunia: Gotthard Base Tunnel, Swiss, 57 km, menembus Alpen | Ya: 57,09 km, diresmikan 1 Juni 2016, juga terdalam (±2.300 m batuan di atasnya) | [Guinness World Records](https://guinnessworldrecords.com/world-records/longest-rail-tunnel), [UIC](https://uic.org/com/enews/nr/502/article/the-world-s-longest-and-deepest-railway-tunnel-officially-inaugurated-in), [NPR](https://www.npr.org/sections/thetwo-way/2016/06/01/480255088/sound-the-alphorns-worlds-longest-deepest-tunnel-is-officially-open) |
| Dibangun ±17 tahun | Ya: konstruksi resmi mulai 4 Nov 1999, diresmikan 1 Juni 2016 | [HuffPost UK](https://www.huffingtonpost.co.uk/amp/entry/gotthard-base-tunnel-opens-in-swiss-alps-after-17-years-of-construction_uk_574e927be4b026d1d87c2c7a/), [Physics Today](https://physicstoday.aip.org/news/record-long-rail-tunnel-opens-in-switzerland) |

**Catatan akurasi (minta pemilik cek):**
- **Urutan tahap = cerita evolusi, bukan sejarah persis.** Kayu, bata, beton semprot, dan TBM sempat dipakai bersamaan di era berbeda; TBM juga tidak selalu lebih baik (di batuan keras, bor-ledak + beton semprot masih umum).
- **Masalah tahap 3 diganti (review v2)**: versi 1 bilang bata "merembes" lalu solusinya beton semprot, padahal beton semprot tidak kedap air (perlu membran + beton dalam). Diganti jadi "pasang bata lama → batuan keburu longgar", yang memang dijawab beton semprot (dipasang segera). Sumber kedap air: [Shotcrete Magazine 2007](https://shotcrete.org/wp-content/uploads/2020/05/2007Fal_ShotcreteCorner.pdf).
- **"Ambrol"** dilunakkan jadi "bisa ambrol": NATM tetap dipakai di tanah lunak dengan penyangga awal & pengeringan air, tapi risikonya lebih tinggi.
- **Gotthard** dibangun dengan kombinasi TBM (±80%) dan bor-ledak; naskah tidak mengklaim metodenya ([admin.ch](https://www.newsd.admin.ch/newsd/message/attachments/39644.pdf)).
- **"57 kilometer"**: panjang resmi 57,09 km (Guinness menulis 57 km).
- **Alternatif fakta lokal** (kalau mau ganti): Sasaksaat (Bandung Barat, 949 m, 1902–1903) = terowongan kereta aktif terpanjang di Indonesia ([iNews](https://www.inews.id/news/nasional/sejarah-sasaksaat-terowongan-terpanjang-di-indonesia-yang-masih-aktif-hingga-kini/1), [Wikipedia](https://en.wikipedia.org/wiki/Sasaksaat_railway_tunnel)); atau TBM "Antareja" MRT Jakarta ([CNN Indonesia](https://www.cnnindonesia.com/ekonomi/20150921112223-78-79982/mengenal-antareja-bor-raksasa-asal-jepang-andalan-proyek-mrt/)).
- Tidak ada tragedi nyata yang disebut. Runtuhan hanya menimpa terowongan kosong; Pak Bero selalu lolos.

## Arah visual: lebih bagus dari ep. 01–08

Permintaan pemilik: **visual harus lebih bagus dari sebelumnya.** Rencana peningkatan (pakai panduan skill `motion-design-studio`):

1. **Kontras cahaya**: luar gunung sore hangat, dalam terowongan gelap. Cahaya datang dari lampu di kacamata Pak Bero dan lampu gantung (sorot kerucut tembus pandang + titik debu melayang di dalam sorot). Episode sebelumnya semuanya terang rata.
2. **Gunung potongan berlapis**: diorama gunung dibelah, lapisan batuan berwarna (tanah atas, batu retak, batu keras, lensa tanah lunak berair), jadi penonton melihat terowongan dari samping *dan* dari dalam.
3. **Gerak bertahap** (antisipasi → aksi → benturan → diam): sebelum runtuh, butiran kecil jatuh dulu dan balok berderit (sedikit melendut), baru runtuh. Setiap benturan ada kepulan debu + guncang kamera kecil yang cepat reda.
4. **Kamera mengalir**: perpindahan kamera pakai kurva halus (smoothstep), dorong masuk ke mulut terowongan, potongan lewat wipe (lingkaran gelap → terang), bukan lompat.
5. **TBM detail**: kepala bor dengan pisau cakram berputar, lumpur masuk ke ban berjalan, lengan pemasang menaruh 6 segmen beton satu per satu (bunyi "klak" visual: segmen sedikit memantul lalu diam), dongkrak mendorong mesin maju.
6. **Material lebih kaya**: tekstur bata dengan siar mortar, beton semprot terlihat kasar dan basah, rembesan air mengalir di dinding (garis air + noda gelap melebar), kayu dengan serat yang menghitam saat lapuk.
7. **Satu siluet penampang** yang sama di semua tahap (lubang kasar → rangka kayu → lengkung bata → beton semprot → cincin segmen) dengan transisi cepat, plus panah beban tanah yang sama: menembus (gagal) vs dibelokkan (berhasil).
8. **Format 9:16**: adegan utama pakai **potongan melintang** (penampang terowongan di bawah, lapisan tanah/batuan menjulang di atas, pas untuk layar tegak). Potongan samping hanya untuk `ambrol` & `tbm`.
9. **Batas teknis render** (SwiftShader): maks. 1 SpotLight berbayangan (lampu kacamata), lampu gantung tanpa bayangan, sorot = kerucut transparan additive, debu instanced. Ambient ≥0,4 di dalam & latar gelap hangat (bukan hitam) supaya tidak banding setelah kompresi TikTok/Shorts. Semua acak dari `rng(seed)` saat build; wipe lingkaran pakai overlay `clip-path` = f(t).
10. **Cek kualitas**: lembar kontak still per baris + still di tiap benturan sebelum preview.

## Rencana adegan per baris

Dunia: bukit/gunung hijau di tanah lapang (`buildField`), mulut terowongan menghadap kamera. Aset baru (bisa dipakai lagi): `engine/mountain.js` (gunung potongan berlapis), `engine/tbm.js` (mesin bor terowongan).

| id | Visual | Label / panah |
|---|---|---|
| hook | Kamera terbang dari jauh ke gunung, kereta keluar dari mulut terowongan beton yang sudah jadi (kilas maju) | |
| intro | Pak Bero (lampu di kacamata) menggali mulut lubang dengan sekop; tanah terlempar dengan debu | Pak Bero |
| runtuh | Potongan samping: panah berat tanah dari atas; butiran jatuh dulu, atap melendut, lalu runtuh, debu mengepul; Pak Bero lompat keluar | Runtuh (merah), panah beban |
| kayu | Tiang + balok kayu dipasang per rangka (muncul dengan pantulan kecil), lampu gantung menyala, sorot debu | Penyangga kayu |
| lapuk | Kartu waktu (bulan ke-1..6), kayu menggelap + jamur, tetesan air; balok melendut, retak, patah | Lapuk (merah) |
| bata | Lengkung bata tumbuh per baris dari kaki ke puncak; panah tekanan membelok ke samping mengikuti lengkung | Lengkung bata |
| longgar | Kartu waktu (hari ke-1..5), bata naik pelan per baris di belakang; di depan galian yang masih terbuka retak menjalar di batuan atap, bongkah kecil jatuh satu-satu + debu | Longgar (merah) |
| semprot | Galian maju 1 langkah, nosel menyemprot beton (partikel abu), lalu baut panjang ditembakkan ke batuan; cincin batuan di sekitar menyala tipis (lengkung penahan) | Beton semprot (baut tanpa label kuning) |
| ambrol | Galian masuk lensa tanah lunak berair (cokelat gelap mengilap); muka galian melorot sebelum nosel sempat; lumpur mengalir | Ambrol (merah) |
| tbm | Wipe ke mesin bor (potongan samping): kepala berputar menempel muka galian (panah tekanan menahan tanah lunak), perisai; lalu kamera di belakang mesin agak tinggi: 2–3 cincin sudah jadi, 1 cincin baru dipasang 6 segmen × ±0,4 dtk (memantul lalu diam), dongkrak mendorong | Mesin bor terowongan |
| berdiri | Kepala bor menembus sisi lain gunung, cahaya sore menyembur masuk (bloom palsu: sprite additive), debu; kereta lewat di terowongan bercincin; Pak Bero melambai | Tembus |
| fakta | Lokasi lain (x=300): pegunungan Alpen bersalju (3–4 puncak), kamera tinggi miring, garis terowongan menyala diagonal di bawahnya | Kartu: "Gotthard, Swiss · 57 km · ±17 tahun" |
| outro | Kembali ke mulut terowongan, Pak Bero melambai | |

## Caption (draf)

Bikin terowongan tembus gunung, bisa nggak? 🦫⛰️ Atap runtuh, kayu lapuk, batuan longgar... sampai akhirnya pakai bor raksasa yang masang cincin beton sendiri! + terowongan 57 km di Swiss 🤯 Komen: habis ini bangun apa? 👇 #terowongan #tekniksipil #mrt #edukasi #faktaunik
