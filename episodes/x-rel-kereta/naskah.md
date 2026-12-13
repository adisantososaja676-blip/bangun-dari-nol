# Ep. 09: Rel kereta

**Judul/hook:** Bikin rel kereta sendiri, bisa nggak?
**Asal ide:** antrean `IDE-VIDEO.md` #9 (dipilih pemilik, sesi 5; belum ada request penonton).
**Durasi:** 72,5 detik (audio TTS 1.083 karakter; 78,0 → 72,5 dtk setelah jeda dipangkas maks. 0,5 dtk)
**Sumber teks kebenaran:** [`script.json`](script.json). File ini versi baca + catatan riset.
**Status:** ❌ **Batal** (sesi 6, keputusan pemilik): tidak diposting; slot ep. 09 diganti Terowongan. Folder diarsip sebagai `x-rel-kereta`, aset `engine/train.js` tetap bisa dipakai.

## Naskah

> Bikin rel kereta sendiri, bisa nggak?
> Pak Bero taruh dua batang besi langsung di atas tanah.
> Masalahnya, kereta itu berat banget. Relnya amblas ke tanah dan bengkok.
> Jadi di bawah rel dipasang bantalan melintang, biar beratnya disebar ke tanah yang lebih luas.
> Masalahnya, waktu hujan tanahnya becek. Bantalannya geser dan relnya nggak lurus lagi.
> Jadi bantalannya ditanam di kerikil balas. Batu pecahnya saling ngunci nahan bantalan, dan air hujan langsung turun.
> Masalahnya, siang hari besinya panas dan memuai. Relnya kepanjangan, terus melengkung ke samping.
> Jadi antar-rel dikasih celah sambungan buat ruang memuai. Ini asal bunyi jeglek jeglek di kereta.
> Masalahnya, roda ngehantam celah itu terus. Ujung relnya aus dan keretanya goyang.
> Jadi relnya dilas jadi panjang banget, terus dijepit kuat ke bantalan. Besinya mau memuai, tapi ditahan, jadi relnya tetap lurus.
> Sekarang keretanya melaju mulus.
> Oh iya, kereta cepat Whoosh malah nggak pakai kerikil. Relnya dipasang di atas pelat beton, buat kecepatan sampai 350 kilometer per jam.
> Habis ini, Pak Bero bangun apa lagi ya?

## Rantai evolusi solusi

| Tahap | Solusi | Masalah | Istilah |
|---|---|---|---|
| 1 | Rel langsung di tanah | Beban berat → amblas & bengkok | |
| 2 | Bantalan melintang (sebar beban) | Hujan → tanah becek → bantalan geser | bantalan |
| 3 | Kerikil balas (batu pecah) | Panas → rel memuai → melengkung ke samping | kerikil balas |
| 4 | Celah sambungan | Roda menghantam celah → ujung rel aus, kereta goyang | celah sambungan |
| 5 | Rel dilas panjang + dijepit ke bantalan | Melaju mulus | dilas |
| Fakta | Whoosh: rel di atas pelat beton (tanpa balas), 350 km/jam | | |

## Cek fakta

| Klaim di naskah | Status | Sumber |
|---|---|---|
| Rel langsung di tanah amblas; bantalan menyebarkan beban ke area lebih luas | Ya (prinsip dasar: rel → bantalan → balas → tanah dasar, tiap lapisan menyebar beban) | [UMY: Landasan teori jalan rel](https://repository.umy.ac.id/bitstream/handle/123456789/8496/BAB%20III%20Landasan%20Teori.pdf) |
| Balas: batu pecah bersudut saling ngunci menahan bantalan (tidak geser) & meloloskan air | Ya: "fungsi utama balas … meneruskan dan menyebarkan beban bantalan ke tanah dasar, mengokohkan kedudukan bantalan dan meluluskan air"; batu bersudut, batu bulat mudah meluncur | [UMY](https://repository.umy.ac.id/bitstream/handle/123456789/8496/BAB%20III%20Landasan%20Teori.pdf), [Ruangguru](https://www.ruangguru.com/blog/kerikil-di-rel-kereta), [Okezone](https://economy.okezone.com/read/2023/06/30/320/2839269/ternyata-ini-7-manfaat-batu-kerikil-di-rel-kereta-api?page=all) |
| Rel baja memuai saat panas; kalau tertahan bisa melengkung ke samping ("sun kink") | Ya: di atas suhu netral rel tertekan → bisa melengkung ke samping. Pemuaian 1 km rel bisa >3 cm untuk kenaikan 30°C | [Wikipedia: Rail stressing](https://en.wikipedia.org/wiki/Rail_stressing), [FRA: Track buckling prevention](https://railroads.dot.gov/sites/fra.dot.gov/files/2026-08/Track%20Buckling%20Prevention%20Mod%201_final-A.pdf), [UNESA: pembengkokan rel](https://mesin.ft.unesa.ac.id/post/fenomena-pembengkokan-rel-kereta-secara-tiba-tiba-penyebab-dan-solusi) |
| Rel bersambung diberi celah untuk ruang memuai; rel di Indonesia rata-rata 25 m per batang | Ya: ukuran celah tergantung jenis rel & suhu pemasangan; panjang satuan rel ±25 m | [UMY](https://repository.umy.ac.id/bitstream/handle/123456789/8496/BAB%20III%20Landasan%20Teori.pdf), [Ensiklopedia Stekom: Rel](https://p2k.stekom.ac.id/ensiklopedia/Rel) |
| Bunyi "jeglek-jeglek" berasal dari roda melewati celah sambungan | Ya (umum): celah di permukaan jalan roda menimbulkan beban kejut. Bunyi khasnya pengetahuan umum | [ProQuest: dish-bolted joints](https://www.proquest.com/docview/221094161) |
| Roda menghantam celah terus → ujung rel aus (rail end batter), sambungan titik lemah, perjalanan goyang | Ya: beban kejut di celah "batter the rail ends"; sebagian besar kerusakan rel terjadi di sambungan | [ProQuest](https://www.proquest.com/docview/221094161), [FRA: Methods for joining of rail (1977)](https://railroads.dot.gov/sites/fra.dot.gov/files/fra_net/14626/Methods%20for%20Joining%20of%20Rail%20Survey%20Report%20July%201977.pdf), [TRID: Rail end batter](https://trid.trb.org/view/18755) |
| Rel dilas panjang (rel panjang/CWR), dijepit kuat ke bantalan; pemuaian ditahan bantalan & balas | Ya: CWR "tightly clamped to the crossties so that thermal expansion and contraction is resisted by the crossties and ballast"; rel panjang min. 325–450 m (Indonesia) | [Paten AS 8934007](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8934007), [UMY](https://repository.umy.ac.id/bitstream/handle/123456789/8496/BAB%20III%20Landasan%20Teori.pdf), [Wikipedia: Rail stressing](https://en.wikipedia.org/wiki/Rail_stressing) |
| Whoosh tidak pakai balas: rel di atas pelat beton (slab track) | Ya: pelat jalur tanpa balas (CRTS III) selesai di seluruh jalur Feb 2023 | [People's Daily / Xinhua (2023)](https://en.people.cn/n3/2023/0216/c90000-10208447.html), [Wikipedia: High-speed rail in Indonesia](https://en.wikipedia.org/wiki/High-speed_rail_in_Indonesia) |
| Whoosh sampai 350 km/jam | Ya: kecepatan operasi hingga 350 km/jam | [The Rakyat Post](https://www.therakyatpost.com/?p=809116), [Wikipedia: Whoosh](https://en.wikipedia.org/wiki/Whoosh_(train)) |

**Catatan akurasi (minta pemilik cek):**
- **"Relnya kepanjangan, terus melengkung"**: disederhanakan. Rel tanpa celah yang ditahan bantalan akan tertekan; kalau penahannya kurang (balas longgar), bisa melengkung ke samping.
- **"Dijepit kuat"** = penambat (klip) + bantalan berat + balas padat. Rel panjang juga dipasang pada suhu tertentu (suhu netral); tidak disebut di naskah.
- **Rel panjang tetap punya sambungan** di ujung-ujungnya (dengan sambungan khusus/sambungan isolasi); naskah bilang "panjang banget", bukan "tanpa sambungan sama sekali".
- **Bunyi jeglek**: sekarang masih terdengar di jalur bersambung & wesel; di rel panjang jauh berkurang.
- Halaman sumber tidak bisa dibuka langsung dari container; kutipan diverifikasi lewat pencarian silang.
- Tidak ada tragedi nyata. Jangan tampilkan kereta anjlok dengan penumpang; cukup gerbong barang/lokomotif kosong goyang.

## Rencana adegan per baris

Dunia: tanah lapang (`buildField`), jalur rel lurus sepanjang sumbu x, kamera menyamping. Kereta = lokomotif + 1–2 gerbong low-poly (aset baru `engine/train.js`, bisa dipakai ep. lain).

| id | Visual | Label / panah |
|---|---|---|
| hook | Kereta melaju di rel balas, kamera rendah | |
| intro | Pak Bero menaruh dua batang rel di tanah | Pak Bero |
| amblas | Lokomotif lewat, rel melendut masuk tanah, bengkok di bawah roda | Amblas (merah) |
| bantalan | Bantalan beton melintang muncul satu-satu di bawah rel; panah beban menyebar | Bantalan |
| geser | Hujan, tanah gelap becek, bantalan bergeser & rel berkelok | Geser (merah) |
| balas | Kerikil balas tumpah memenuhi sekitar bantalan; air menetes turun di potongan | Kerikil balas |
| muai | Matahari terik, rel memanjang lalu melengkung ke samping (sun kink) | Memuai (merah) |
| celah | Rel dipotong per batang dengan celah + pelat sambung; zoom roda lewat celah, teks "jeglek" | Celah sambungan |
| aus | Ujung rel di celah tergerus/turun; gerbong bergoyang naik-turun | Aus (merah) |
| las | Percikan las menyambung rel, klip penjepit di tiap bantalan; panah muai ditahan | Dilas, Penjepit |
| berdiri | Kereta melaju mulus, Pak Bero melambai dari lokomotif | Melaju mulus |
| fakta | Lokasi lain (x=300): kereta cepat ramping di atas pelat beton abu-abu di jalan layang | Kartu: "Whoosh · rel di atas pelat beton · sampai 350 km/jam" |
| outro | Kembali ke jalur Pak Bero, melambai | |

## Caption (draf)

Bikin rel kereta sendiri, bisa nggak? 🦫🚆 Rel amblas, bantalan geser, besinya memuai sampai melengkung... ternyata ini asal bunyi "jeglek-jeglek" di kereta! + kenapa Whoosh nggak pakai kerikil 🤯 Komen: habis ini bangun apa? 👇 #kereta #relkereta #whoosh #tekniksipil #edukasi #faktaunik
