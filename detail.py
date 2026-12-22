"""Halaman detail produk bergaya foto besar. Dipakai produk yang punya "detail" di content/site.json."""
import html
esc=lambda s:html.escape(str(s),quote=True)
SEDUH=('Tubruk','V60','French press','Moka pot')
RASA='Untuk mengetahui karakter rasa dan tingkat sangrai terbaru, kamu bisa langsung bertanya ke tim Jarea.'
def detail(p,wa):
 d=p['detail'];berat=f"{p['grams']} g";foto='/img/'+d['photo']
 pesan=f"Halo Jarea! Saya tertarik dengan {p['name']} {berat}. Apakah stoknya masih tersedia dan berapa harganya saat ini?"
 seduh=' Saya biasanya menyeduh menggunakan {seduh}. Boleh dibantu rekomendasi gilingan yang cocok?'
 jenis='Foto' if d.get('official') else 'Ilustrasi'
 pil=''.join(f'<button type="button" aria-pressed="false" data-seduh="{esc(s)}">{esc(s)}</button>' for s in SEDUH)
 a=d['scene'];x,y,w=a['pos']
 return f'''<article class="dp" id="detail" style="--kx:{x}%;--ky:{y}%;--kw:{w}%">
<a class="dp-kembali" href="/shop/"><span aria-hidden="true">←</span> Kembali ke shop</a>
<button type="button" class="dp-foto" aria-haspopup="dialog" aria-label="Perbesar {jenis.lower()} kemasan {esc(p['name'])}"><span class="dp-layar"><span class="dp-ruang"><span class="dp-adegan"><img class="dp-latar" src="/img/{a['plate']}.webp" width="1254" height="1520" fetchpriority="high" alt="" style="background:url(data:image/webp;base64,{a['blur'][0]}) 0 0/100% 100%;filter:blur(8px)" onload="this.removeAttribute('style')"><img class="dp-kemasan" src="/img/{a['pouch']}.webp" width="721" height="1085" fetchpriority="high" alt="" style="background:url(data:image/webp;base64,{a['blur'][1]}) 0 0/100% 100%;filter:blur(8px)" onload="this.removeAttribute('style')"></span></span></span><span class="dp-tanda"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 5v6M5 8h6"/><circle cx="8" cy="8" r="6.5"/></svg>{jenis} kemasan</span></button>
<div class="dp-info">
<p class="dp-meta"><span>{esc(d['category'])}</span><span>{berat}</span></p>
<h1>{'<br>'.join(esc(x) for x in d['title'])}</h1>
<p class="dp-intro">{esc(d['intro'])}</p>
<div class="dp-seduh"><h2 id="dp-seduh">Kamu seduh pakai apa? <small>Opsional</small></h2><div class="dp-pilihan" role="group" aria-labelledby="dp-seduh">{pil}</div></div>
<a class="dp-tanya" href="{esc(wa(pesan))}" data-pesan="{esc(pesan)}" data-tambahan="{esc(seduh)}" target="_blank" rel="noopener noreferrer"><span>Tanya harga &amp; stok ke admin</span><svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M1 6h17M13 1l5 5-5 5"/></svg></a>
<div class="dp-rasa"><h2><button type="button" aria-expanded="false" aria-controls="dp-rasa">Bagaimana profil rasanya?<i aria-hidden="true"></i></button></h2><div class="dp-lipat" id="dp-rasa"><div><p>{esc(p.get('taste') or RASA)}</p></div></div></div>
</div>
<dialog class="dp-zoom" aria-label="{jenis} kemasan {esc(p['name'])}"><button type="button" class="dp-tutup" aria-label="Tutup gambar" autofocus><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button><img src="{foto}.webp" width="1254" height="1254" loading="lazy" alt="{jenis} kemasan {esc(p['name'])} {berat}: kemasan krem dengan label merah bergambar gunung dan kebun kopi"></dialog>
<noscript><style>.dp-lipat{{grid-template-rows:1fr!important;visibility:visible!important}}.dp-seduh{{display:none}}</style></noscript>
</article>'''
