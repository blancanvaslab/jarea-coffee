# Jarea Coffee — preview lokal

Website multipage HTML statis, CSS, dan JavaScript ringan tanpa dependency runtime atau backend transaksi. Semua konten utama telah dirender dalam HTML.

## Jalankan

```sh
npm run build
npm run dev
```

Buka http://127.0.0.1:4186. Jangan membuka HTML melalui file:// karena data interaksi dimuat dari JSON.

## Pengelolaan

- `content/site.json`: produk, menu, cabang, delivery, landmark, artikel, dan kanal resmi.
- `build.py`: template halaman dan generator HTML.
- `src/home.html`, `src/home.css`, `src/home.js`: beranda dan animasi scroll-nya.
- `src/tentang.html`, `src/tentang.css`, `src/tentang.js`: halaman Tentang & Lokasi.
- `src/img/`: gambar ilustrasi buatan MCP-Image (background sudah dipotong). Bukan foto asli Jarea.
- `src/shell.css`: header, penutup, tombol, dan transisi antar halaman.
- `letter.py`, `undangan.py`, `src/wedding.css`, `src/undangan.css`, `src/wedding.js`: halaman Coffee Wedding.
- Versi sebelum rombak beranda tersimpan di `../_backup/jarea-site-v1`.
- `src/`: CSS, interaksi, dan ilustrasi hero.
- `dist/`: hasil build lokal (14 halaman).
- `/catatan/`: sumber, hasil verifikasi, dan kebutuhan konten.

Edit data kemudian jalankan build. Struktur dapat dipetakan ke CMS berbasis Git (misalnya Decap) atau headless CMS kelak. Pemilihan layanan dan integrasi CMS belum dilakukan. Belum ada domain final; canonical, og:url, sitemap produksi, dan schema entitas lengkap sengaja ditunda. Preview dilindungi noindex dan robots Disallow. Tidak ada deployment.

## Undangan pop-up

Buku 3D di hero Coffee Wedding ditulis di `src/popup3d.js` (Three.js 0.187) dan dipakai dalam bentuk bundel `src/popup.min.js`. Setelah mengubah sumbernya, buat ulang bundelnya di folder yang punya paket `three@0.187` dan `esbuild`:

```bash
esbuild popup3d.js --bundle --minify --format=esm --target=es2022 --legal-comments=eof --outfile=src/popup.min.js
```

Bundel dimuat setelah halaman selesai. Tanpa WebGL, halaman memakai `wp-poster*.webp`, yaitu hasil render adegan yang sama. Kalau adegannya berubah, render ulang keempat poster itu.

Semua ilustrasi dan foto (`wp-`, `wf-`, `wc-`, `wu-`) dibuat dengan MCP-Image sebagai inspirasi, bukan dokumentasi acara Jarea. Nama, tanggal, dan desain pasangan hanya disimpan di `sessionStorage` tab itu.

## Halaman Tentang & Lokasi

Isi bagian (tahap kopi, empat waktu, asal, cabang) disusun di `about.py`, markup di `src/tentang.html`, interaksi di `src/tentang.js`. Geometri Jarea City (jalan, kedai, rute) ada di `src/kota.js` dan dipakai bersama oleh Beranda dan halaman ini: `build.py` menempelkannya di depan `home.js` dan `tentang.js`, jadi ubah jalannya di satu tempat itu saja.

Ilustrasi `rj-` dibuat dengan MCP-Image. Foto "Sehari di Jarea" (`rj-hari-*`, delapan foto, masing-masing dengan versi `-kecil`) sementara dari Pexels, bukan dokumentasi Jarea; nama fotografer dan tautannya tampil di halaman.

"Sehari di Jarea" (`/tentang/#sehari-di-jarea`): semua foto, alt, titik fokus, jam, dan kredit ada di `WAKTU` pada `about.py`, jadi mengganti foto tidak perlu menyentuh animasi. Di layar lebar dengan tetikus, scroll menjalankan harinya (kelas `.pin`); di HP, tablet, layar pendek, dan reduced motion dipakai tombol panah. Keduanya hanya mengubah satu nilai, `letak`, di `src/tentang.js`. Jam yang tampil cuma gambaran suasana, bukan jam buka.

"Sehari di Jarea" (`/tentang/#sehari-di-jarea`): semua foto, alt, titik fokus, jam, dan kredit ada di `WAKTU` pada `about.py`, jadi mengganti foto tidak perlu menyentuh animasi. Di layar lebar dengan tetikus, scroll menjalankan harinya (kelas `.pin`); di HP, tablet, layar pendek, dan reduced motion dipakai tombol panah. Keduanya hanya mengubah satu nilai, `letak`, di `src/tentang.js`. Jam yang tampil cuma gambaran suasana, bukan jam buka.

"Sehari di Jarea" (`/tentang/#sehari-di-jarea`): semua foto, alt, titik fokus, jam, dan kredit ada di `WAKTU` pada `about.py`, jadi mengganti foto tidak perlu menyentuh animasi. Di layar lebar dengan tetikus, scroll menjalankan harinya (kelas `.pin`); di HP, tablet, layar pendek, dan reduced motion dipakai tombol panah. Keduanya hanya mengubah satu nilai, `letak`, di `src/tentang.js`. Jam yang tampil cuma gambaran suasana, bukan jam buka.

## Halaman Menu Kedai

- Carousel di atas dan section "Menu lengkap" (`menu.py`, `src/menu.css`, `src/menu.js`) sama-sama membaca `menu` di `content/site.json`. Carousel hanya memuat `group: "kopi"`.
- Kolom data: `group` (kopi, nonkopi, camilan), `intensity` 1-5 (kopi: kekuatan rasa, nonkopi: tingkat manis), `order` (urutan bila nilainya sama), `note` (rasa camilan), dan `photo` (`file`, `width` = lebar terhadap satuan `--u` di `src/menu.css`, `base` = letak dan lebar alas untuk bayangan, dalam persen).
- Ikon rasa (`src/img/ml-biji*.webp`, `ml-gula*.webp`) dirender dari SVG di `Assets/Menu/Icons/rasa-*-ilustrasi.svg`; versi `-muda` untuk yang tidak terisi.
- `price: null` tampil sebagai "Harga menyusul". Semua menu nonkopi dan camilan masih contoh (`demo: true`); ganti dengan daftar resmi sebelum rilis.
- Foto sumber ada di `Assets/Menu/`, versi webnya `src/img/ml-*.webp` (WebP transparan, sisi terpanjang 640px).

## Halaman Artikel

Markup di `pages.py` (`journal`), gaya di `src/journal.css`, interaksi di `src/journal.js`. Semua isi dari `content/site.json`.

- Pembuka "Mau baca apa?" memuat 4 artikel pertama (`UTAMA`). `note` = tulisan tangan di bawah foto (cadangan: judul bagian pertama), `focus` = titik fokus foto. Keduanya opsional.
- Arsip "Masih mau baca?" memuat artikel ke-5 dan seterusnya, 6 per muat (`PER_MUAT`), sebagai kartu foto bertingkat: 4 kolom (≥1000px, layar sentuh ≥1200px), 2 kolom (≥600px), 1 kolom di HP. Susunannya dihitung `src/journal.js` untuk jumlah berapa pun; judul panjang didahulukan ke kartu tinggi. `BIDIK` di `pages.py` mengatur titik fokus foto dan foto mana yang cocok untuk kartu tinggi. Selama artikelnya belum lebih dari 4, arsip berisi bagian-bagian dari artikel yang ada, dengan tautan langsung ke bagiannya.
- Menit baca dihitung dari jumlah kata (200 kata per menit), jadi tidak perlu diisi.
- Selipan merah (`.j-break`) dibiarkan sesuai aslinya; jangan diubah komposisinya.

## Pesan minuman di navbar

Tombolnya tulisan + kurir SVG (`src/kurir-nav.svg`, disisipkan oleh `build.py`), tanpa latar pil. Gaya ada di `src/shell.css` (`.header-order`, `.kn-*`), gerak dan pembacaan latar di `src/app.js`.

- Warna tulisan mengikuti latar di belakang tombol itu sendiri, termasuk piksel gambar: `.di-gelap` untuk merah/espresso, `--tepi` untuk garis tepi yang memisahkannya dari foto atau teks.
- Lebar kurir (`--lebar`) dan jarak lajunya (`--maju`) diatur per ukuran layar. Di HP tombol ini diposisikan absolut di sela logo dan Menu, jadi tidak menggeser keduanya.

## Halaman Pesan minuman

Markup di `pesan.py`, gaya di `src/pesan.css`, interaksi di `src/pesan.js`. Nama cabang dan tautan GoFood/ShopeeFood tetap dibaca dari `content/site.json`; halaman tidak menyimpan alamat sendiri.

- Foto berlapis (`pm-tas`, `pm-tangan`, `pm-tangan-hp`, `pm-struk`, `pm-jepit`, `pm-bayang`) diposisikan dalam persen kotak tas, jadi perbandingannya sama di semua ukuran. Nama di struk adalah teks HTML.
- Garis jalan ada di satu tempat: `JALAN` di `pesan.py`. Batas warna, lintasan kurir, dan bidang untuk warna logo navbar memakai garis itu.
- Kurir: `pm-kurir` (badan) dan dua roda SVG. Titik as roda dalam satuan artwork ada di `ART` pada `src/pesan.js`.
- Artwork sumber: `../Assets/Pesan-Minuman/`, potongan transparan resolusi penuh: `../Generated/Transparent/pesan-*.png`. Foto tas dan tangan dibuat dengan MCP-Image, bukan foto produk asli.

## Coffee Cake (tidak dipakai saat ini)

Section promo wedding "Manisnya sampai gelas terakhir." dicabut dari beranda pada 23 Desember 2026. Halaman `/coffee-wedding/` dan opsi "Nikahan" di "Hari ini, ngopi gimana?" tetap aktif.

HTML, CSS, animasi, dan 11 gambar webnya disimpan di `../Assets/Coffee-Wedding/Coffee-Cake/Section-Beranda/`, artwork sumbernya satu folder di atasnya. Untuk memasang lagi: kembalikan gambar ke `src/img/`, `kue.css` dan `kue.js` ke `src/`, tempel isi `kue.html` ke `src/home.html`, lalu daftarkan CSS dan JS-nya di `build.py`.

Foto kue dibuat dengan MCP-Image sebagai visual kampanye, bukan dokumentasi produk asli.

## Status konten

Identitas dan kanal berasal dari Linktree resmi; nama dan berat roasted bean dari halaman toko Shopee. Seluruh visual adalah ilustrasi HTML/CSS/SVG, bukan aset produk asli. Menu hanya memiliki informasi Nyalse yang diketahui dan satu kartu demo yang berlabel jelas. Dua artikel berstatus draft/demo, bukan tulisan resmi atau terbitan Jarea.

Alamat Logam ditemukan pada Waze. Talaga Bodas belum diverifikasi: rute diganti CTA tanya admin. Di peta Beranda dan tiket Tentang, tombol Google Maps untuk cabang mengikuti `destination` di `content/site.json`; selama masih `null`, tombolnya bertanya ke admin. Di tiket Tentang tombol ini baru muncul setelah kurir sampai. Jam buka tidak ditampilkan sebagai fakta. Landmark memakai Alun-alun Bandung (Jalan Asia Afrika) serta Taman Cikapayang Dago (Jalan Ir. H. Juanda 79). Garis peta skematis, bukan navigasi jalan.

Tautan produk Shopee individual, dokumen wedding, Instagram, dan tujuan akhir delivery tidak dapat dibuka oleh alat riset. WhatsApp serta delivery diambil dari Linktree, dengan catatan verifikasi pada UI. Tautan Tokopedia dan katalog beans pada sumber memiliki URL ganda, sehingga tidak dijadikan CTA langsung. Produk memakai CTA tanya admin; beranda toko diberi label beranda, bukan checkout.

## Validasi 8 Desember 2026

`npm test`: halaman HTML, tautan internal/anchor, satu H1, noindex, pemisahan delivery, dan guard lokasi belum terverifikasi.

Browser: viewport desktop 1440×900 dan mobile 390×844. Sembilan halaman representatif tidak memiliki overflow horizontal mobile. Beranda desktop ditinjau visual. Pencarian beans, kategori, empty state, pencarian menu, dialog buka/Escape/fokus kembali, pilihan asal Dago, URL Google Maps, fallback Talaga Bodas, tautan delivery Talaga, dan navigasi mobile berhasil diperiksa.

Batasan: belum diuji pada perangkat fisik, screen reader, jaringan lambat, atau checkout/aplikasi eksternal. Reduced motion disediakan lewat CSS dan guard JavaScript, belum diuji melalui emulasi OS. Google Fonts membutuhkan koneksi; font fallback tetap tersedia. Foto dan galeri asli, menu/harga lengkap, alamat Talaga, informasi produk, penawaran wedding, dan artikel final perlu persetujuan pemilik sebelum produksi.

## Ikon UI

Ikon SVG ada di `src/ikon/` dan ditanam ke HTML oleh `ikon.py` saat build (artwork sumber: `../Assets/UI/`).

- Tautan teks dengan plus: tambahkan kelas `tautan-plus`, ikonnya diisi otomatis.
- Tautan sosial di footer: `sosial()` di `ikon.py`.
- `tahap-1.svg` sampai `tahap-5.svg`: ikon tahap kopi, sekarang tidak dipakai (di Tentang tinggal nama tahapnya). Elemen berkelas `warna` hanya tampil saat tahapnya aktif.
- Empat gambar penanda waktu "Sehari di Jarea": `waktu-1.svg` (Pagi) sampai `waktu-4.svg` (Menjelang tutup), urutannya mengikuti `WAKTU` di `about.py`. Jam dan namanya juga diubah di sana.

## Halaman Shop: "Isi kotakmu"

Markup di `shop.py`, gaya di `src/shop.css`, interaksi di `src/shop.js`. Produk dari `products` di `content/site.json`:

- `price` = harga resmi (angka). Selama `null`, halaman memakai `sample.price` dan `sample.taste` dengan keterangan "contoh" di halaman dan di pesan WhatsApp. Isi `price` dan `taste` begitu data resmi ada; keterangannya hilang sendiri.
- `grams` = berat bersih, `pack` = foto kemasan `src/img/kemasan-*.webp`. Produk tanpa keduanya (Green Bean) tampil sebagai "Tanya admin" dan tidak masuk kotak.
- Pilihan gilingan ada di `GILING` (`shop.py`), belum dikonfirmasi Jarea.

Semua angka berasal dari satu daftar `isi` di `shop.js` (satu entri per bungkus) dan disimpan di `localStorage` (`jarea-kotak`). Kotak memuat enam bungkus per tampilan; selebihnya masuk kotak berikutnya. Ini batas tampilan, bukan batas pembelian.

Kotak tersusun dari `kotak-tutup`, `kotak-badan`, `kotak-depan`, `kotak-lipatan`, dan `kotak-kraft`. Tiap bidang dipasang sebagai potongan yang menempel di sudut lalu memudar di tengah, sehingga ukuran bisa berubah tanpa menarik tekstur. Sumbernya di `Assets/Shop/Packaging/` dan `Assets/Shop/Products/`, dipotong dari gambar acuan di `Assets/Shop/References/`.

## Halaman detail produk

Satu template untuk semua produk di `products` (`content/site.json`): markup di `detail.py`, gaya di `src/detail.css`, interaksi di `src/detail.js`. Tidak ada tata letak per slug.

Menambah produk: isi `slug`, `name`, `category`, `description` di `products`, lalu jalankan `python3 build.py`. Kolom opsional hanya tampil kalau diisi: `grams` atau `weight`, `price`, `taste`, `roast`, `process`, `grinds` (daftar), `marketplace`. Produk dengan `pack` dan `grams` masuk rak dan kotak Shop; yang lain tampil sebagai baris di bawah rak.

- `detailTypes` = teks per `category`: `label`, `brew` (pilihan seduh, kosongkan kalau tidak relevan), `brewAsk`, `hint`, `ask` (kalimat tanya untuk admin), `question` dan `answer` (akordeon).
- Gambar: `detail.scene` dan `detail.photo` kalau ada; kalau tidak, `kemasan-<pack>.webp` dipasang otomatis di `latar-polos.webp`; kalau itu pun tidak ada, latar yang sama tampil dengan keterangan "Foto kemasan menyusul".
- `detail.alt`, `detail.intro`, dan `detail.title` (daftar baris judul) opsional.

- `detail.photo` = foto utuh untuk tampilan besar (`src/img/<nama>.webp`). Untuk foto resmi, ganti juga gambar di `detail.scene` dan ubah `official` jadi `true`; keterangan "Ilustrasi kemasan" berubah menjadi "Foto kemasan".
- Akordeon rasa memakai `taste` resmi. Selama kosong, yang tampil adalah ajakan bertanya; `sample.taste` tidak dipakai di sini.

### Transisi Shop ke detail

`src/transisi.js` (dimuat di `<head>` Shop dan detail) memakai View Transitions antar dokumen. Gambar di katalog dan `.dp-kemasan` di detail diberi nama `kemasan-<slug>` (kelas `kemasan`) hanya saat berpindah, jadi browser menggerakkannya sebagai satu benda; waktunya diatur di bagian akhir `src/detail.css`. Transisi halaman lain tetap yang global di `src/shell.css`.

- Foto detail dua lapis, diatur di `detail.scene`: `plate` = latar tanpa kemasan dengan lantai diperpanjang (1254 x 1520), `pouch` = kemasan transparan, `pos` = kiri, atas, lebar kemasan dalam persen lebar latar, `blur` = pratinjau kecil sebelum gambar termuat. Kalau foto diganti, keduanya dan `pos` ikut diganti. Sumbernya di `Assets/Shop/Products/`. `same` = `true` kalau bendanya sama dengan di katalog, sehingga tidak perlu sapuan pergantian desain.
- "Kembali ke shop" mundur di riwayat bila halaman sebelumnya Shop; posisi scroll katalog disimpan di `sessionStorage`.
- Tanpa dukungan View Transitions atau dengan reduced motion: navigasi biasa.
