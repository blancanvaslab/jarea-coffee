"""Halaman Shop, "Isi kotakmu". Produk dari `products` di content/site.json:
pack (src/img/kemasan-*.webp), grams (berat bersih), price (harga resmi, null bila belum ada),
sample (harga dan rasa CONTOH, dipakai hanya selama price masih null). Produk tanpa pack/grams tidak masuk kotak."""
import html, json
from ikon import ikon
from detail import adegan

def esc(s): return html.escape(str(s), quote=True)
def rp(n): return 'Rp' + f'{n:,}'.replace(',', '.')

# Pilihan gilingan belum dikonfirmasi Jarea: tampil sebagai permintaan yang dicek admin.
GILING = [('utuh', 'Biji utuh', 'Digiling sendiri di rumah.'), ('tubruk', 'Tubruk', 'Gilingan sedang, seduh langsung di gelas.'),
          ('v60', 'V60', 'Gilingan sedang, untuk seduh saring.'), ('espresso', 'Espresso', 'Gilingan halus, untuk mesin espresso.'),
          ('french', 'French press', 'Gilingan kasar, direndam lalu ditekan.')]

KOTAK = '''<template id="kb-pola"><div class="kb"><i class="kb-bayang"></i>
<div class="kb-tutup"><i class="l"></i><i class="r"></i><div class="kb-cetak"><img src="/img/kotak-tulisan.svg" alt=""><img src="/img/kotak-gunung.svg" alt=""></div></div>
<div class="kb-badan"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>
<div class="kb-logo"><b></b><b></b><b></b><b></b><b class="kiri"></b><b class="kanan"></b></div><div class="kb-isi"></div>
<div class="kb-depan"><i class="l"></i><i class="r"></i><b></b><b></b><b></b></div><div class="kb-lipat"><i></i><i></i></div></div>
<div class="kb-luar"><img src="/img/kotak-logo.svg" alt=""></div></div></template>'''

def siapkan(p):
    # dibaca transisi.js: gambar halaman detail yang disiapkan saat hover, dan apakah bendanya sama dengan di katalog
    a = adegan(p)
    return f' data-gambar="{" ".join(f"/img/{n}.webp" for n in (a["plate"], a["pouch"]) if n)}"' + (' data-sama' if a.get('same') else '')

def shop(D, wa):
    ps = [p for p in D['products'] if p.get('pack') and p.get('grams')]
    lain = [p for p in D['products'] if p not in ps]
    contoh = any(p.get('price') is None for p in ps)
    data = []
    gambar = {p['slug']: siapkan(p) for p in D['products']}
    for p in ps:
        s = p.get('sample') or {}
        pendek, _, asal = p['name'].partition(' Java')
        data.append(dict(slug=p['slug'], nama=p['name'], pendek=pendek, asal=('Java' + asal) if asal else '', gram=p['grams'],
                         harga=p.get('price') if p.get('price') is not None else s.get('price'), contoh=p.get('price') is None,
                         rasa=p.get('taste') or s.get('taste') or p['description'], foto=f'/img/kemasan-{p["pack"]}.webp'))
    minus, tambah = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg>', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg>'
    def produk(p):
        harga = rp(p['harga']) if p['harga'] is not None else 'Harga: tanya admin'
        return f'''<li class="sk-produk" data-slug="{p["slug"]}"><a class="sk-foto" href="/shop/{p["slug"]}/" tabindex="-1" aria-hidden="true"{gambar[p["slug"]]}><img src="{p["foto"]}" alt="" width="560" height="790"></a>
<h3><a href="/shop/{p["slug"]}/">{esc(p["pendek"])}<span>{esc(p["asal"])}</span></a></h3>
<p class="sk-harga"><b>{harga}</b> · {p["gram"]} g</p><p class="sk-rasa">{esc(p["rasa"])}</p>
<div class="sk-atur"><button type="button" class="sk-tambah" data-ubah="1">{tambah}Tambah ke kotak<span class="sr"> {esc(p["nama"])}</span></button>
<div class="sk-jumlah" role="group" aria-label="Jumlah {esc(p["nama"])}" inert><button type="button" data-ubah="-1" aria-label="Kurangi {esc(p["nama"])}">{minus}</button><output>0</output><button type="button" data-ubah="1" aria-label="Tambah {esc(p["nama"])}">{tambah}</button></div></div></li>'''
    ringkas = '<p class="sk-total"><span data-jumlah>0 bungkus · 0 g</span><b data-harga>Rp0</b></p>'
    nota = '<p class="sk-nota">Harga masih contoh, nanti dikonfirmasi admin.</p>' if contoh else ''
    opsi = ''.join(f'<label><input type="radio" name="giling" value="{k}"><span class="sk-ikon">{ikon("giling-" + k)}</span><span><b>{n}</b><small>{t}</small></span></label>' for k, n, t in GILING)
    hijau = ''.join(f'''<div class="sk-hijau"><a class="sk-biji" href="/shop/{p["slug"]}/" tabindex="-1" aria-hidden="true"{gambar[p["slug"]]}><img src="/img/pile-{p.get("pile") or "roasted"}.webp" alt="" width="900" height="560" loading="lazy"></a><div><h3><a href="/shop/{p["slug"]}/">{esc(p["name"])}</a></h3><p>{esc(p["description"])}</p></div>
<a class="sk-garis" href="{esc(wa("Halo Jarea, saya ingin bertanya tentang " + p["name"] + "."))}" target="_blank" rel="noopener noreferrer">Tanya admin</a></div>''' for p in lain)
    setelan = json.dumps(dict(produk=data, giling={k: n for k, n, _ in GILING}, wa=D['links']['whatsapp']), ensure_ascii=False).replace('</', '<\\/')
    return f'''<section class="sk-atas" id="kotak" aria-labelledby="sk-judul" data-tahap="pilih">
<div class="sk-panggung"><div class="sk-kotak" role="img" aria-label="Kotak kosong"></div></div>
<div class="sk-panel">
<div class="sk-tahap" data-untuk="pilih"><h1 id="sk-judul" tabindex="-1">Isi kotakmu.</h1><p class="sk-ajak">Pilih kopi favoritmu di bawah.</p>{ringkas}{nota}<button type="button" class="sk-utama" data-lanjut>Pilih biji kopi</button>
<noscript><p>Keranjang butuh JavaScript. Kamu tetap bisa <a href="{esc(wa("Halo Jarea, saya ingin bertanya tentang beans."))}">pesan lewat WhatsApp</a>.</p></noscript></div>
<div class="sk-tahap" data-untuk="giling"><h2 tabindex="-1">Digiling untuk apa?</h2><label class="sk-sama"><input type="checkbox" checked><i></i>Samakan untuk semua kopi</label><div class="sk-pilih" role="group" aria-label="Kopi yang diatur"></div>
<fieldset class="sk-opsi"><legend class="sr">Pilihan gilingan</legend>{opsi}</fieldset><p class="sk-nota">Ketersediaan gilingan dicek admin.</p><div class="sk-aksi"><button type="button" class="sk-utama" data-tutup>Tutup kotak</button><button type="button" class="sk-balik" data-balik>Kembali</button></div></div>
<div class="sk-tahap" data-untuk="siap"><h2 tabindex="-1">Kotakmu siap.</h2><ul class="sk-daftar"></ul>{ringkas}<a class="sk-utama" data-kirim href="{esc(D["links"]["whatsapp"])}" target="_blank" rel="noopener noreferrer">Pesan lewat WhatsApp</a><button type="button" class="sk-balik" data-balik>Ubah isi kotak</button><p class="sk-nota">Belum ada pesanan atau pembayaran. {"Harga masih contoh; harga" if contoh else "Harga"}, stok, dan ongkir dikonfirmasi admin.</p></div>
</div></section>
<section class="sk-rak" id="rak" aria-labelledby="sk-rak-judul"><h2 id="sk-rak-judul">Pilih biji kopi</h2><ul class="sk-grid">{"".join(map(produk, data))}</ul>{hijau}
<div class="sk-info"><p>{"Harga dan catatan rasa masih contoh. " if contoh else ""}Foto kemasan adalah ilustrasi. Pembelian lewat admin di WhatsApp, atau lihat toko Jarea di Shopee.</p><a class="sk-garis" href="{esc(D["links"]["shopee"])}" target="_blank" rel="noopener noreferrer">Buka toko Shopee</a></div></section>
<div class="sk-bar" inert><button type="button" class="sk-mini" data-lihat aria-label="Lihat isi kotak"><span class="sk-kotak"></span></button>{ringkas}<button type="button" class="sk-utama lebar" data-lanjut>Pilih gilingan</button><button type="button" class="sk-utama hp" data-lihat>Lihat kotak</button></div>
<dialog class="sk-lembar" aria-labelledby="sk-lembar-judul"><div class="sk-lembar-isi"><button type="button" class="sk-silang" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><h2 id="sk-lembar-judul">Isi kotakmu</h2><div class="sk-kotak" role="img" aria-label="Isi kotak"></div><div class="sk-lembar-daftar"><ul class="sk-baris"></ul>{ringkas}{nota}<button type="button" class="sk-utama" data-lanjut>Pilih gilingan</button></div></div></dialog>
<p class="sr" aria-live="polite" id="sk-kabar"></p>{KOTAK}<script type="application/json" id="sk-data">{setelan}</script>'''
