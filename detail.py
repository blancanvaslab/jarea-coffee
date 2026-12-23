"""Halaman detail produk. Satu template untuk semua produk di content/site.json; tidak ada tata letak per slug.

Yang wajib hanya slug, name, category, dan description. Sisanya opsional dan hanya tampil kalau datanya ada:
grams/weight, price, taste, roast, process, grinds, marketplace. Teks per jenis produk ada di detailTypes,
foto dan kalimat khusus di products[].detail. Tanpa detail.scene, kemasan-<pack>.webp dipasang di latar umum;
tanpa itu pun tata letaknya sama, dengan tempat foto yang masih kosong."""
import html,re
from pathlib import Path
IMG=Path(__file__).parent/'src/img'
esc=lambda s:html.escape(str(s),quote=True)
rp=lambda n:'Rp'+f'{n:,}'.replace(',','.')

def ukuran(nama):
 """lebar dan tinggi berkas webp, dibaca dari kepalanya"""
 b=(IMG/(nama+'.webp')).read_bytes()[:30];n=lambda i,k:int.from_bytes(b[i:i+k],'little')
 if b[12:16]==b'VP8X':return n(24,3)+1,n(27,3)+1
 if b[12:16]==b'VP8L':v=n(21,4);return (v&0x3FFF)+1,(v>>14&0x3FFF)+1
 return n(26,2)&0x3FFF,n(28,2)&0x3FFF

def rapat(t):
 """kata ulang seperti sehari-hari tidak dipotong di tanda hubungnya"""
 return re.sub(r'\w+-\w+',r'<span class="rapat">\g<0></span>',t)

def adegan(p):
 """latar, kemasan, dan letaknya. Dipakai juga oleh Shop untuk menyiapkan gambar sebelum berpindah"""
 a=(p.get('detail') or {}).get('scene')
 if a:return a
 nama=f"kemasan-{p.get('pack')}"
 if not (IMG/(nama+'.webp')).exists():return dict(plate='latar-polos',pouch=None,pos=[0,0,0])
 w,h=ukuran(nama);lebar=min(62,85.5*w/h)
 return dict(plate='latar-polos',pouch=nama,pos=[round(49.3-lebar/2,3),round(93-lebar*h/w,3),round(lebar,3)],same=True,auto=True)

def judul(p):
 t=(p.get('detail') or {}).get('title')
 if t:return t
 depan,asal=p['name'].partition(' Java ')[::2]
 return [depan,'Java '+asal] if asal else [p['name']]

def gambar(kelas,nama,blur):
 w,h=ukuran(nama)
 pra=f' style="background:url(data:image/webp;base64,{blur}) 0 0/100% 100%;filter:blur(8px)" onload="this.removeAttribute(\'style\')"' if blur else ''
 return f'<img class="{kelas}" src="/img/{nama}.webp" width="{w}" height="{h}" fetchpriority="high" alt=""{pra}>'

def detail(p,wa,D):
 d=p.get('detail') or {};j=D['detailTypes'].get(p['category'],{});a=adegan(p);x,y,w=a['pos']
 nama=esc(p['name']);berat=f"{p['grams']} g" if p.get('grams') else p.get('weight') or '';harga=p.get('price')
 jenis='Foto' if d.get('official') else 'Ilustrasi'
 pesan=f"Halo Jarea! Saya tertarik dengan {p['name']}{' '+berat if berat else ''}. "+(j.get('ask') or ('Apakah stoknya masih tersedia?' if harga is not None else 'Apakah stoknya masih tersedia dan berapa harganya saat ini?'))
 seduh=j.get('brew') or []
 pil=''.join(f'<button type="button" aria-pressed="false" data-seduh="{esc(s)}">{esc(s)}</button>' for s in seduh)
 pilihan=f'<div class="dp-seduh"><h2 id="dp-seduh">Kamu seduh pakai apa? <small>Opsional</small></h2><div class="dp-pilihan" role="group" aria-labelledby="dp-seduh">{pil}</div></div>' if seduh else '<div class="dp-seduh kosong"></div>'
 ringkas=' · '.join(esc(s) for s in (berat,rp(harga) if harga is not None else '') if s)
 blur=a.get('blur') or [None,None]
 lapis=gambar('dp-latar',a['plate'],blur[0])+(gambar('dp-kemasan'+(' otomatis' if a.get('auto') else ''),a['pouch'],blur[1]) if a['pouch'] else '')
 lapis=f'<span class="dp-layar"><span class="dp-ruang"><span class="dp-adegan">{lapis}</span></span></span>'
 besar=d.get('photo') or a['pouch']
 if besar:
  bw,bh=ukuran(besar)
  foto=f'''<button type="button" class="dp-foto" aria-haspopup="dialog" aria-label="Perbesar {jenis.lower()} kemasan {nama}">{lapis}<span class="dp-tanda"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 5v6M5 8h6"/><circle cx="8" cy="8" r="6.5"/></svg>{jenis} kemasan</span></button>'''
  zoom=f'''
<dialog class="dp-zoom" aria-label="{jenis} kemasan {nama}"><button type="button" class="dp-tutup" aria-label="Tutup gambar" autofocus><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button><img src="/img/{besar}.webp" width="{bw}" height="{bh}" loading="lazy" alt="{jenis} kemasan {nama}{' '+esc(berat) if berat else ''}{': '+esc(d['alt']) if d.get('alt') else ''}"></dialog>'''
 else:
  foto=f'<div class="dp-foto tanpa-foto">{lapis}<span class="dp-tanda">Foto kemasan menyusul</span></div>';zoom=''
 fakta=[(k,', '.join(v) if isinstance(v,list) else v) for k,v in (('Tingkat sangrai',p.get('roast')),('Proses',p.get('process')),('Pilihan gilingan',p.get('grinds'))) if v]
 fakta='<dl>'+''.join(f'<div><dt>{k}</dt><dd>{esc(v)}</dd></div>' for k,v in fakta)+'</dl>' if fakta else ''
 pasar=f'<a class="dp-pasar" href="{esc(p["marketplace"])}" target="_blank" rel="noopener noreferrer">Beli di marketplace</a>' if p.get('marketplace') else ''
 return f'''<article class="dp" id="detail"{' data-sama' if a.get('same') else ''} style="--kx:{x}%;--ky:{y}%;--kw:{w}%;--kn:{round(w/100,3) or .6};--vt:kemasan-{esc(p['slug'])}">
<a class="dp-kembali" href="/shop/"><span aria-hidden="true">←</span> Kembali ke shop</a>
{foto}
<div class="dp-info">
<p class="dp-meta"><span>{esc(j.get('label') or p['category'])}</span>{f'<span>{ringkas}</span>' if ringkas else ''}</p>
<h1>{'<br>'.join(esc(x) for x in judul(p))}</h1>
<p class="dp-intro">{rapat(esc(d.get('intro') or ' '.join(s for s in (p['description'],j.get('hint')) if s)))}</p>
{pilihan}
<a class="dp-tanya" href="{esc(wa(pesan))}" data-pesan="{esc(pesan)}" data-tambahan="{esc(j.get('brewAsk') or '')}" target="_blank" rel="noopener noreferrer"><span>{'Tanya stok ke admin' if harga is not None else 'Tanya harga &amp; stok ke admin'}</span><svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M1 6h17M13 1l5 5-5 5"/></svg></a>{pasar}
<div class="dp-rasa"><h2><button type="button" aria-expanded="false" aria-controls="dp-rasa">{esc(j.get('question') or 'Mau tahu lebih banyak?')}<i aria-hidden="true"></i></button></h2><div class="dp-lipat" id="dp-rasa"><div><p>{esc(p.get('taste') or j.get('answer') or 'Untuk informasi terbaru tentang produk ini, kamu bisa langsung bertanya ke tim Jarea.')}</p>{fakta}</div></div></div>
</div>{zoom}
<noscript><style>.dp-lipat{{grid-template-rows:1fr!important;visibility:visible!important}}.dp-seduh:not(.kosong){{display:none}}</style></noscript>
</article>'''
