import re
from pathlib import Path
import json, html, shutil, hashlib
from urllib.parse import quote
from ikon import plus,sosial
ROOT=Path(__file__).parent
D=json.loads((ROOT/'content/site.json').read_text()); OUT=ROOT/'dist'; OUT.mkdir(exist_ok=True)
def esc(s): return html.escape(str(s),quote=True)
def link(url,label,cls='button'): return f'<a class="{cls}" href="{esc(url)}" target="_blank" rel="noopener noreferrer">{label} ↗</a>'
def wa(message): return D['links']['whatsapp']+'?text='+quote(message)
def art(label='ROASTED COFFEE',color='pink'):
 return f'<div class="product-art {color}" role="img" aria-label="Ilustrasi kemasan, bukan foto produk asli"><span class="product-tag">ILUSTRASI KEMASAN</span><div class="pouch"><span>jarea</span><div>{label}<small>JAVA PREANGER</small></div></div><span class="tiny-spark">✳</span></div>'
KURIR=(ROOT/'src/kurir-nav.svg').read_text().replace('\n','')
NAV=[('/','Beranda'),('/shop/','Shop'),('/menu/','Menu Kedai'),('/coffee-wedding/','Coffee Wedding'),('/artikel/','Artikel'),('/tentang/','Tentang & Lokasi')]
VER=hashlib.md5(b''.join(f.read_bytes() for f in sorted((ROOT/'src').glob('*.[cj]s*')))).hexdigest()[:8]
WFONT='<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap" rel="stylesheet">'
MFONT='<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@500&display=swap" rel="stylesheet">'
EXTRA={'/':('home','home'),'/tentang/':('about','tentang'),'/artikel/':('inner','journal'),'/shop/':('inner','shop'),'/menu/':('inner','menu'),'/pesan/':('inner pesan','pesan'),'/coffee-wedding/':('inner','wedding')}
# Shop <-> detail: skrip transisi harus siap sebelum gambar pertama, dan isi utamanya sudah terbaca
def PINDAH(path):
 isi={'shop':'rak','detail':'detail'}.get(EXTRA.get(path,('',''))[1])
 return f'<link rel="expect" href="#{isi}" blocking="render"><script src="/transisi.js?v={VER}"></script>' if isi else ''
def page(path,title,description,body):
 nav=''.join(f'<a href="{u}" '+('aria-current="page"' if path==u else '')+f'>{t}</a>' for u,t in NAV)
 schema={"@context":"https://schema.org","@type":"Organization","name":"Jarea Coffee Roasters","sameAs":[D['links']['instagram'],D['links']['linktree']]}
 s=f'''<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#E33632"><title>{esc(title)} | Jarea Coffee</title><meta name="description" content="{esc(description)}"><meta property="og:title" content="{esc(title)} | Jarea Coffee"><meta property="og:description" content="{esc(description)}"><meta property="og:type" content="website"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Momo+Trust+Display&family=Nunito+Sans:wght@400;600;700;800&family=Playpen+Sans:wght@500&display=swap" rel="stylesheet">{WFONT if path=='/coffee-wedding/' else MFONT if path in ('/menu/','/shop/') else ''}<link rel="stylesheet" href="/style.css?v={VER}"><script type="application/ld+json">{json.dumps(schema)}</script><script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window)document.documentElement.classList.add('motion')</script>{PINDAH(path)}<script src="/app.js?v={VER}" defer></script>{f'<script src="/{EXTRA[path][1]}.js?v={VER}" defer></script>' if path in EXTRA else ''}</head><body class="{EXTRA[path][0] if path in EXTRA else 'inner'}"><a class="skip" href="#main">Lewati ke konten</a><header class="topbar"><a class="brand" href="/" aria-label="Jarea beranda">jarea<span>COFFEE ROASTERS</span></a><button class="nav-toggle" aria-expanded="false" aria-controls="navigation">Menu ☰</button><nav id="navigation" aria-label="Navigasi utama">{nav}</nav><a class="header-order" href="/pesan/"><span>Pesan minuman</span>{KURIR}</a></header><main id="main">{body}</main><section class="outro"><p class="outro-kicker">sampai ketemu di kedai</p><h2>Kopi lokal.<br>Teman segala cerita.</h2>{link(wa('Halo Jarea, saya ingin bertanya tentang kopi Jarea.'),'Tanya Jarea','button light')}<div class="wordmark" aria-hidden="true"><span>j</span><span>a</span><span>r</span><span>e</span><span>a</span></div></section><footer><a class="brand" href="/">jarea<span>COFFEE ROASTERS</span></a><p>good coffee in your hand.<br>100% West Java Preanger</p><div>{sosial(esc(D['links']['instagram']),'Instagram','instagram')}{sosial(esc(D['links']['linktree']),'Kanal resmi','kanal-resmi')}</div><small>Preview lokal · Visual ilustrasi, bukan foto asli Jarea. Artikel berstatus draft. <a href="/catatan/">Catatan implementasi & sumber</a></small></footer></body></html>'''
 target=OUT/path.strip('/')/'index.html' if path!='/' else OUT/'index.html'; target.parent.mkdir(parents=True,exist_ok=True);target.write_text(s)
def heading(eyebrow,title,text): return f'<div class="page-heading"><p class="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{text}</p></div>'
def wedding(): return f'<section class="wedding section"><div class="wedding-art" role="img" aria-label="Ilustrasi Coffee Wedding, bukan dokumentasi acara"><div class="heart">♡</div><span>LOVE IS<br>BREWING.</span><div class="wedding-label">ILUSTRASI · YOU + ME + JAREA</div></div><div class="wedding-copy"><p class="eyebrow">JAREA COFFEE WEDDING</p><h2>Hari bahagia.<br>Kopinya juga<br><em>harus ada.</em></h2><p>Hadirkan Kopi Susu Nyalse di pernikahan kamu. Mulai dengan cerita tentang acara yang sedang kamu siapkan.</p><a class="button" href="/coffee-wedding/">Kenali Coffee Wedding →</a></div></section>'
def bag(p): return f'<div class="h-bag" role="img" aria-label="Ilustrasi kemasan, bukan foto produk asli"><img src="/img/bag.png" alt="" loading="lazy"><b><em>jarea</em>{p["label"]}</b></div>'
def panel(i,word,art,title,meta,href,cta): return f'<article class="h-panel" style="--i:{i}" data-i="{i}"><span class="h-giant" aria-hidden="true">{word}</span><div class="h-product">{art}</div><div class="h-info"><p>Dari Jarea, ke rumah kamu</p><h3>{title}</h3><span>{meta}</span><a href="{href}">{cta} →</a></div></article>'
def bagcards():
 items=[(p["label"],bag(p),p["name"],f'{p["category"]} · {p["weight"] or "Tanya ketersediaan"} · ilustrasi kemasan',f'/shop/{p["slug"]}/','Lihat beans') for p in D['products']]
 items.append(('NYALSE','<img class="h-drink" src="/img/cup.png" alt="Ilustrasi cangkir kopi" loading="lazy">','Kopi Susu Nyalse','Di kedai','/menu/','Lihat menu'))
 return ''.join(panel(i,*x) for i,x in enumerate(items))
home=(ROOT/'src/home.html').read_text().replace('{{BEANS}}',bagcards())
home=plus(home)
page('/','Coffee shop & roastery dari Jawa Barat','Kenali beans, menu kedai, Coffee Wedding, dan cabang Jarea Coffee Roasters.',home)
from pages import journal
from shop import shop
from detail import detail
page('/shop/','Shop beans','Isi kotakmu dengan biji kopi Jarea, pilih gilingannya, lalu pesan lewat WhatsApp.',shop(D,wa))
for p in D['products']:
 if p.get('detail'):
  EXTRA['/shop/'+p['slug']+'/']=('inner','detail');page('/shop/'+p['slug']+'/',p['name'],p['description'],detail(p,wa));continue
 body='<section class="section"><a class="text-link" href="/shop/">← Kembali ke shop</a><div class="detail-grid">'+art(p['label'],p['color'])+'<div><p class="eyebrow">'+p['category']+'</p><h1>'+p['name']+'</h1><p>'+p['description']+'</p><dl><dt>Berat yang tercantum di katalog</dt><dd>'+(p['weight'] or 'Tanyakan pilihan kepada admin')+'</dd><dt>Harga</dt><dd>Cek harga di marketplace / admin</dd></dl><p>Informasi proses, profil sangrai, tasting notes, dan pilihan gilingan belum dikonfirmasi.</p>'+link(wa('Halo Jarea, saya ingin bertanya tentang '+p['name']+'.'),'Tanya produk ini ke admin')+'<p class="muted">Belum ada tautan checkout produk yang terverifikasi. Admin dapat membantu mengarahkan pembelian.</p></div></div><p class="notice">Galeri foto asli belum tersedia. Visual di atas merupakan ilustrasi kemasan, bukan foto produk.</p></section>'
 page('/shop/'+p['slug']+'/',p['name'],p['description'],body)
from menu import lengkap
def menustage():
 m=[x for x in D['menu'] if x['group']=='kopi']
 shots=''.join(f'<article class="m-slide{" is-on" if not i else ""}" data-bg="{x["bg"]}" data-ink="{x["ink"]}"><div class="m-title"><h2>{x["name"]}</h2><p>{x["price"]}</p></div><img src="/img/menu-{x["image"]}.webp" alt="{x["name"]}"></article>' for i,x in enumerate(m))
 index=''.join(f'<button type="button" aria-pressed="{"true" if not i else "false"}"><strong>{x["name"]}</strong><span>{x["price"]}</span></button>' for i,x in enumerate(m))
 return f'<section class="m-stage" style="--bg:{m[0]["bg"]};--ink:{m[0]["ink"]}" aria-label="Daftar menu"><h1>Menu kedai</h1><div class="m-slides" aria-live="polite">{shots}</div><div class="m-arrows"><button type="button" data-step="-1" aria-label="Menu sebelumnya">←</button><button type="button" data-step="1" aria-label="Menu berikutnya">→</button></div><div class="m-index" role="group" aria-label="Pilih menu">{index}</div><small>Harga dan sebagian nama menu masih contoh.</small></section>'
page('/menu/','Menu Kedai','Menu digital Jarea yang mudah diakses dari ponsel.',menustage()+lengkap(D,esc))
from letter import wedding as letterpage
page('/coffee-wedding/','Coffee Wedding','Hadirkan Kopi Susu Nyalse di pernikahanmu. Lihat paket, coba stiker nama kalian di gelas, lalu kirim ceritanya ke Jarea.',letterpage(D,wa))
def branches_select(id): return f'<label>Cabang tujuan<select id="{id}">'+''.join(f'<option value="{b["id"]}">{b["name"]}</option>' for b in D['branches'])+'</select></label>'
def radios(name,items,first,content): return ''.join(f'<label><input type="radio" name="{name}" value="{x["id"]}"'+(' checked' if x['id']==first else '')+f'><span>{content(x)}</span></label>' for x in items)
from about import about as aboutpage
about=aboutpage(ROOT,D,esc)
page('/tentang/','Tentang & Lokasi','Main ke rumah Jarea: masuk ke kedainya, ikuti perjalanan kopi Jawa Barat dari ceri sampai cangkir, lalu rencanakan kunjunganmu.',about)
from pesan import pesan as orderpage
page('/pesan/','Pesan minuman','Pilih cabang Jarea dan kanal delivery resmi.',orderpage(D,esc))
page('/artikel/','Artikel','Draft editorial tentang beans, ritual seduh, dan Coffee Wedding.',journal(D))
for a in D['articles']:
 body='<article class="section reading"><a class="text-link" href="/artikel/">← Semua artikel</a>'+heading('DRAFT / DEMO · '+a['category'],a['title'],a['summary'])+'<p class="notice">Contoh editorial, belum diterbitkan resmi oleh Jarea. Penulis belum ditetapkan. Diperbarui <time datetime="2026-12-08">8 Desember 2026</time>.</p><nav class="toc" aria-label="Daftar isi">'+''.join(f'<a href="#bagian-{i}">{t}</a>' for i,(t,p) in enumerate(a['sections']))+'</nav>'+''.join(f'<section id="bagian-{i}"><h2>{t}</h2><p>{p}</p></section>' for i,(t,p) in enumerate(a['sections']))+'<div class="actions"><a class="button" href="/shop/">Jelajahi beans</a><a class="text-link tautan-plus" href="/coffee-wedding/">Kenali Coffee Wedding</a></div><h2>Bacaan berikutnya</h2>'+''.join(f'<a class="text-link tautan-plus" href="/artikel/{r["slug"]}/">{r["title"]}</a>' for r in D['articles'] if r!=a)+'</article>'
 page('/artikel/'+a['slug']+'/',a['title'],a['summary'],plus(body))
notes='''<section class="section reading"><h1>Catatan implementasi</h1><p>Preview lokal · diperiksa 8 Desember 2026. Tidak untuk diindeks atau diterbitkan otomatis.</p><h2>Data dan sumber</h2><ul><li><a href="https://linktr.ee/tanyajarea">Linktree resmi</a>: identitas, WhatsApp, wedding, cabang, serta tautan delivery.</li><li><a href="https://shopee.co.id/jareacoffeeindonesia">Toko Shopee</a>: nama roasted bean dan berat 200 gr dapat dibaca. Harga tidak disalin karena berubah. Halaman produk individual tidak dapat dibuka; CTA produk menuju admin.</li><li><a href="https://www.waze.com/id/live-map/directions/id/jawa-barat/jarea-coffee-roasters?to=place.ChIJFyc2mznnaC4RaGwTiQ0PZms">Waze Logam</a>: alamat cabang Logam. Alamat dan jam terbaru tetap perlu konfirmasi pemilik.</li><li><a href="https://www.indonesia.travel/id/id/travel-ideas/heritage/sehari-di-bandung-ini-4-spot-bersejarah-yang-bisa-dikunjungi">Indonesia Travel</a>: Alun-alun Bandung di Jalan Asia Afrika.</li><li><a href="https://3second.co.id/blog/tempat-wisata-dago-bandung-yang-hits">Rujukan Taman Cikapayang Dago</a>: Jalan Ir. H. Juanda 79.</li></ul><h2>Belum terverifikasi</h2><p>Instagram tidak dapat diakses. Dokumen wedding, tautan WhatsApp, dan tujuan akhir delivery tidak dapat dibuka oleh alat pemeriksaan. Tautan tersebut tercantum di Linktree resmi dan diberi catatan pada halaman terkait. Tautan Tokopedia dan katalog beans di Linktree tampak memiliki URL ganda: tidak dipakai sebagai CTA langsung.</p><p>Alamat Talaga Bodas belum ditemukan dari sumber yang memadai, sehingga rute cabang ini diganti dengan tanya admin. Jam buka, foto asli, daftar menu lengkap, harga, detail roasting, varian, dan tautan checkout langsung belum tersedia.</p><h2>Aset dan editorial</h2><p>Visual dibuat dengan HTML/CSS/SVG dan gambar ilustrasi buatan AI (MCP-Image), bukan foto asli Jarea. Kartu menu contoh dipisahkan dengan label demo. Artikel merupakan draft, bukan publikasi resmi. Tidak ada rating, stok, promo, atau testimoni rekaan.</p><h2>Pengelolaan konten</h2><p>Edit content/site.json, lalu jalankan npm run build. Data terpisah dari template dan bisa dipetakan ke CMS berbasis Git atau headless CMS kelak, tanpa menambah backend transaksi.</p><h2>Sebelum produksi</h2><p>Lengkapi dan setujui konten bisnis, cek tautan pada perangkat nyata, tentukan domain final, lalu tambahkan canonical, og:url, sitemap, serta structured data per entitas yang telah diverifikasi. Preview menggunakan noindex dan robots Disallow. Tidak ada deployment dilakukan.</p></section>'''
page('/catatan/','Catatan implementasi & sumber','Status verifikasi konten dan kebutuhan data website Jarea.',notes)
(OUT/'data.json').write_text(json.dumps(D,ensure_ascii=False))
(OUT/'robots.txt').write_text('User-agent: *\nDisallow: /\n')
(OUT/'style.css').write_text('\n'.join((ROOT/'src'/n).read_text() for n in ('base.css','style.css','shell.css','home.css','tentang.css','journal.css','shop.css','detail.css','city.css','wedding.css','undangan.css','pesan.css','menu.css')))
for n in ('app.js','journal.js','shop.js','detail.js','transisi.js','menu.js','pesan.js','wedding.js','popup.min.js'): shutil.copy(ROOT/'src'/n,OUT/n)
for n in ('home.js','tentang.js'): (OUT/n).write_text("'use strict';\n"+(ROOT/'src/kota.js').read_text()+(ROOT/'src'/n).read_text())
shutil.copytree(ROOT/'src/img',OUT/'img',dirs_exist_ok=True)
print('Built',len(list(OUT.rglob('index.html'))),'static pages')
# Gambar diberi versi supaya browser tidak memakai file lama dari cache.
IMGVER=hashlib.md5(b''.join(f.read_bytes() for f in sorted((ROOT/'src/img').iterdir()) if f.is_file())).hexdigest()[:8]
for f in [*OUT.rglob('*.html'),OUT/'home.js',OUT/'tentang.js',OUT/'wedding.js']:
 f.write_text(re.sub(r'(/img/[\w${}-]+\.(?:png|webp))(?![\w?])',lambda m:m[1]+'?v='+IMGVER,f.read_text()))
