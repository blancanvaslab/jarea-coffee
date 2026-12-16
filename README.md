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
- Versi sebelum rombak beranda tersimpan di `../_backup/jarea-site-v1`.
- `src/`: CSS, interaksi, dan ilustrasi hero.
- `dist/`: hasil build lokal (14 halaman).
- `/catatan/`: sumber, hasil verifikasi, dan kebutuhan konten.

Edit data kemudian jalankan build. Struktur dapat dipetakan ke CMS berbasis Git (misalnya Decap) atau headless CMS kelak. Pemilihan layanan dan integrasi CMS belum dilakukan. Belum ada domain final; canonical, og:url, sitemap produksi, dan schema entitas lengkap sengaja ditunda. Preview dilindungi noindex dan robots Disallow. Tidak ada deployment.

## Status konten

Identitas dan kanal berasal dari Linktree resmi; nama dan berat roasted bean dari halaman toko Shopee. Seluruh visual adalah ilustrasi HTML/CSS/SVG, bukan aset produk asli. Menu hanya memiliki informasi Nyalse yang diketahui dan satu kartu demo yang berlabel jelas. Dua artikel berstatus draft/demo, bukan tulisan resmi atau terbitan Jarea.

Alamat Logam ditemukan pada Waze. Talaga Bodas belum diverifikasi: rute diganti CTA tanya admin. Jam buka tidak ditampilkan sebagai fakta. Landmark memakai Alun-alun Bandung (Jalan Asia Afrika) serta Taman Cikapayang Dago (Jalan Ir. H. Juanda 79). Garis peta skematis, bukan navigasi jalan.

Tautan produk Shopee individual, dokumen wedding, Instagram, dan tujuan akhir delivery tidak dapat dibuka oleh alat riset. WhatsApp serta delivery diambil dari Linktree, dengan catatan verifikasi pada UI. Tautan Tokopedia dan katalog beans pada sumber memiliki URL ganda, sehingga tidak dijadikan CTA langsung. Produk memakai CTA tanya admin; beranda toko diberi label beranda, bukan checkout.

## Validasi 8 Desember 2026

`npm test`: halaman HTML, tautan internal/anchor, satu H1, noindex, pemisahan delivery, dan guard lokasi belum terverifikasi.

Browser: viewport desktop 1440×900 dan mobile 390×844. Sembilan halaman representatif tidak memiliki overflow horizontal mobile. Beranda desktop ditinjau visual. Pencarian beans, kategori, empty state, pencarian menu, dialog buka/Escape/fokus kembali, pilihan asal Dago, URL Google Maps, fallback Talaga Bodas, tautan delivery Talaga, dan navigasi mobile berhasil diperiksa.

Batasan: belum diuji pada perangkat fisik, screen reader, jaringan lambat, atau checkout/aplikasi eksternal. Reduced motion disediakan lewat CSS dan guard JavaScript, belum diuji melalui emulasi OS. Google Fonts membutuhkan koneksi; font fallback tetap tersedia. Foto dan galeri asli, menu/harga lengkap, alamat Talaga, informasi produk, penawaran wedding, dan artikel final perlu persetujuan pemilik sebelum produksi.
