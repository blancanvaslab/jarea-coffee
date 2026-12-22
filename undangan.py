"""Empat babak utama Coffee Wedding: undangan pop-up, kamera, studio gelas, dan undangan untuk Jarea."""
import html

def esc(s): return html.escape(str(s), quote=True)
def rp(n): return 'Rp' + f'{n:,}'.replace(',', '.')

MOMENTS = [
    ('cheers', 'Untuk kami berdua.', 'Pengantin berkebaya dan beskap putih tertawa sambil mengadu gelas kopi'),
    ('sahabat', 'Untuk sahabat yang datang dari jauh.', 'Empat sahabat berkebaya mengangkat gelas kopi di taman'),
    ('obrolan', 'Untuk obrolan yang belum selesai.', 'Nenek, ayah, dan anak bercerita di meja dengan kopi dan kue'),
    ('barista', 'Untuk yang bekerja di balik layar.', 'Barista bercelemek merah memberikan segelas kopi kepada tamu berbatik'),
    ('jeda', 'Untuk jeda di tengah hari yang sibuk.', 'Pengantin bersandar berdua di bangku taman sambil memegang kopi'),
    ('gelas', 'Untuk semua yang ikut merayakan.', 'Sebaki gelas kopi berstiker di samping ronce melati'),
]
STYLES = [('romantis', 'The Romantic', 'mawar dan garis halus'), ('klasik', 'The Timeless', 'gading dan bingkai ganda'), ('ceria', 'The Playful', 'merah Jarea, gambar tangan'), ('taman', 'The Garden', 'daun dan bunga kopi')]
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>'
HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.300 20.400C5 15.500 2.800 11.700 3.600 8.200c.9-4 6.300-4.500 8.500-.4 2-4.400 7.700-3.600 8.400.5.600 3.600-2.200 7.400-8.700 12.400"/></svg>'

def popup(ask):
    spots = [('pasangan', 'Pasangan'), ('booth', 'Booth Jarea'), ('gelas', 'Gelas'), ('lampu', 'Lampu'), ('foto', 'Fotografer')]
    row = ''.join(f'<button type="button" data-spot="{k}">{n}</button>' for k, n in spots)
    return f'''<section class="wp" id="undangan" data-state="tutup" aria-labelledby="wp-h">
 <div class="wp-stage"><picture><source media="(max-width:760px)" srcset="/img/wp-poster-kecil.webp"><img class="wp-poster" src="/img/wp-poster.webp" alt="Buku undangan burgundy bertuliskan Jarea, terikat pita gading di atas meja linen" width="1600" height="900" fetchpriority="high"></picture><canvas class="wp-canvas" aria-hidden="true"></canvas></div>
 <div class="wp-cover">
  <p class="wp-name">Jarea Coffee Wedding</p>
  <h1 id="wp-h"><span>Kalian menikah.</span> <span>Kopinya, biar kami.</span></h1>
  <p class="wp-lead">Hadirkan Kopi Susu Nyalse di hari bahagia kalian, untuk keluarga, sahabat, dan semua yang datang merayakan.</p>
  <div class="wp-do"><button type="button" class="l-btn wp-open">Buka undangannya ♡</button><a class="l-link" href="#paket">Lihat paket Coffee Wedding</a></div>
  <p class="wp-sign">Love is brewing.</p>
 </div>
 <button type="button" class="wp-skip" hidden>Lewati animasi</button>
 <div class="wp-inside" hidden>
  <div class="wp-spots" role="group" aria-label="Jelajahi pernikahan mini"><span class="wp-hint">Coba sentuh</span>{row}</div>
  <div class="wp-tools"><button type="button" class="wp-replay">Tutup bukunya</button><a href="#paket">Lihat paket</a></div>
 </div>
 <div class="wp-note" role="status" aria-live="polite" hidden><button type="button" class="wp-x" aria-label="Kembali melihat seluruh undangan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><div class="wp-note-in"></div></div>
 <template data-note="booth"><h2>Kami bawa kedainya.</h2><p>Satu barista, meja kecil, dan Kopi Susu Nyalse untuk 300 atau 500 gelas. Stiker nama kalian sudah termasuk.</p><a class="l-btn" href="#paket">Lihat paketnya</a></template>
 <template data-note="pasangan"><p class="wp-hand">Here’s to forever.</p></template>
 <template data-note="gelas"><h2>Nama kalian bisa ada di sini.</h2><p>Setiap gelas memakai stiker yang dibuat khusus untuk kalian berdua.</p><a class="l-btn" href="#gelas">Coba nama kalian</a></template>
 <template data-note="foto"><h2>Dia sudah siap dari tadi.</h2><p>Ada enam momen kecil yang menunggu dijepret.</p><a class="l-btn" href="#cerita">Pinjam kameranya</a></template>
</section>'''

def film():
    shots = ''.join(f'<img data-i="{i}" class="{"on" if i == 0 else ""}" src="/img/wf-{k}.webp" alt="{esc(alt)}" width="1500" height="1006" loading="lazy" decoding="async"{"" if i == 0 else " aria-hidden=true"}>' for i, (k, _, alt) in enumerate(MOMENTS))
    frames = ''.join(f'''<li data-i="{i}"><button type="button" class="wf-see" aria-label="Lihat momen {i + 1}: {esc(cap)}"><img src="/img/wf-{k}.webp" alt="" width="1500" height="1006" loading="lazy" decoding="async"></button><p>{cap}</p><div class="wf-acts" hidden><button type="button" class="wf-fav" aria-pressed="false" aria-label="Jadikan favorit: {esc(cap)}">{HEART}</button><button type="button" class="wf-redo">Ganti</button></div></li>''' for i, (k, cap, _) in enumerate(MOMENTS))
    return f'''<section class="wf" id="cerita" aria-labelledby="wf-h">
 <div class="wf-head"><h2 id="wf-h">Yang kecil,<br>yang tinggal.</h2><p>Di antara banyaknya tamu dan riuhnya hari bahagia, selalu ada momen kecil yang ingin disimpan.</p></div>
 <div class="wf-cam" role="group" aria-label="Kamera analog. Panah kiri dan kanan untuk pindah momen">
  <div class="wf-view">{shots}<svg class="wf-marks" viewBox="0 0 300 200" aria-hidden="true"><path d="M24 44V24h20M256 24h20v20M276 156v20h-20M44 176H24v-20"/><g class="wf-focus"><path d="M128 90v-8h8M164 82h8v8M172 110v8h-8M136 118h-8v-8"/><path d="M150 96v8M146 100h8"/></g></svg><span class="wf-count" aria-hidden="true">1</span><i class="wf-blind" aria-hidden="true"></i></div>
  <img class="wf-body" src="/img/wf-kamera.webp" alt="" width="2600" height="1678" loading="lazy" decoding="async">
  <button type="button" class="wf-knob" tabindex="-1" aria-hidden="true"><img src="/img/wf-tombol.webp" alt="" width="304" height="148" loading="lazy" decoding="async"></button>
  <figure class="wf-print" aria-hidden="true"><img alt="" width="1500" height="1006"><figcaption></figcaption></figure>
 </div>
 <div class="wf-ctrl"><button type="button" class="wf-prev" aria-label="Momen sebelumnya">{ARROW}</button><p class="wf-cap" aria-live="polite">{MOMENTS[0][1]}</p><button type="button" class="wf-next" aria-label="Momen berikutnya">{ARROW}</button></div>
 <div class="wf-go"><button type="button" class="wf-shoot">Jepret momen ini.</button></div>
 <ol class="wf-strip" aria-label="Lembar kontak: enam momen">{frames}</ol>
 <div class="wf-end"><p class="wf-stat" role="status">Belum ada yang dijepret. Fotonya tetap bisa kalian lihat di sini.</p><button type="button" class="wf-save" disabled>Simpan strip foto</button></div>
 <p class="wf-fine">Foto ilustrasi untuk inspirasi, bukan dokumentasi acara Jarea.</p>
</section>'''

def atelier():
    sheet = ''.join(f'<button type="button" data-style="{k}" aria-pressed="{"true" if i == 0 else "false"}"><canvas width="360" height="460" aria-hidden="true"></canvas><b>{n}</b><small>{d}</small></button>' for i, (k, n, d) in enumerate(STYLES))
    views = ''.join(f'<button type="button" data-view="{k}" aria-pressed="{"true" if k == "berdua" else "false"}">{n}</button>' for k, n in (('dekat', 'Dari dekat'), ('berdua', 'Berdua'), ('meja', 'Di meja')))
    return f'''<section class="wc" id="gelas" aria-labelledby="wc-h">
 <div class="wc-head"><h2 id="wc-h">Dua nama.<br>Satu cerita.</h2></div>
 <div class="wc-stage" data-view="berdua">
  <div class="wc-table"><img src="/img/wc-meja.webp" alt="" width="2752" height="1536" loading="lazy" decoding="async">
   <i class="wc-shade a"></i><i class="wc-shade b"></i>
   <canvas class="wc-cup a" width="900" height="1254" role="img" aria-label="Pratinjau stiker nama kalian di gelas Kopi Susu Nyalse"></canvas><canvas class="wc-cup b" width="900" height="1254" aria-hidden="true"></canvas>
   <svg class="wc-heart" viewBox="0 0 120 110" aria-hidden="true"><path pathLength="1" d="M62 100C10 66 8 22 36 16c16-3 24 12 25 26C64 16 104 8 110 36c4 24-20 44-52 66"/></svg>
  </div>
  <p class="wc-line" aria-live="polite"></p>
 </div>
 <canvas class="wc-fly" width="450" height="575" aria-hidden="true"></canvas>
 <form class="wc-names" novalidate onsubmit="return false">
  <h3>Tulis nama kalian</h3>
  <label>Nama kamu<input type="text" data-share="satu" maxlength="18" autocomplete="off" placeholder="tulis di sini"></label>
  <label>Nama pasangan<input type="text" data-share="dua" maxlength="18" autocomplete="off" placeholder="tulis di sini"></label>
  <label>Tanggalnya <small>kalau sudah ada</small><input type="date" data-share="tanggal"></label>
  <p class="wc-fine">Nama hanya disimpan di tab ini, tidak dikirim ke Jarea.</p>
 </form>
 <div class="wc-sheet"><h3>Pilih karakter kalian</h3><div class="wc-stickers" role="group" aria-label="Pilih stiker">{sheet}</div></div>
 <div class="wc-play"><div class="wc-views" role="group" aria-label="Sudut pandang">{views}</div><button type="button" class="l-btn wc-cheers">Coba cheers dulu! ♡</button></div>
 <div class="wc-keep">
  <div class="wc-save"><span id="wc-save-l">Simpan desain</span><div role="group" aria-labelledby="wc-save-l"><button type="button" data-size="story">Story</button><button type="button" data-size="portrait">Potret</button><button type="button" data-size="besar">PNG besar</button></div></div>
  <button type="button" class="l-link wc-send">Kirim ke pasangan</button><a class="l-link wc-use" href="#balas">Gunakan untuk konsultasi</a>
  <p class="wc-fine" role="status">Pratinjau ini konsep untuk inspirasi. Desain akhir dan pilihan stikernya dibicarakan bareng tim Jarea.</p>
 </div>
</section>'''

def planner(D, P, ask, env):
    wa = D['links']['whatsapp']
    packs = ''.join(f'<label class="wu-pack"><input type="radio" name="paket" value="{p["cups"]}"><span><b>{p["cups"]} cup</b><small>{rp(p["price"])} di penawaran 2025</small></span></label>' for p in P)
    styles = ''.join(f'<label class="wu-dot {k}"><input type="radio" name="gaya" value="{k}"><span>{n}</span></label>' for k, n, _ in STYLES)
    pages = ''.join(f'<li><button type="button" data-to="{i}" aria-label="Langkah {i + 1}: {n}"></button></li>' for i, n in enumerate(('nama', 'waktu dan tempat', 'tamu dan cup', 'gaya dan catatan', 'periksa')))
    return f'''<section class="wu" id="balas" aria-labelledby="wu-h">
 <h2 id="wu-h">Undang Jarea ke hari bahagiamu.</h2>
 <div class="wu-desk">
  <form class="wu-form" novalidate data-wa="{esc(wa)}">
   <ol class="wu-pages" aria-label="Halaman undangan">{pages}</ol>
   <fieldset data-step="0"><legend tabindex="-1">Boleh kenalan dulu?</legend>
    <label class="wu-f">Nama kamu<input type="text" name="satu" data-share="satu" maxlength="40" autocomplete="off"></label><label class="wu-f">Nama pasangan<input type="text" name="dua" data-share="dua" maxlength="40" autocomplete="off"></label></fieldset>
   <fieldset data-step="1" hidden><legend tabindex="-1">Acaranya kapan dan di mana?</legend>
    <label class="wu-f">Tanggal<input type="date" name="tanggal" data-share="tanggal"></label><label class="wu-c"><input type="checkbox" name="tglnanti">Masih menentukan tanggal.</label>
    <label class="wu-f">Kota<input type="text" name="kota" maxlength="50" autocomplete="off"></label><label class="wu-f">Venue<input type="text" name="venue" maxlength="70" autocomplete="off"></label><label class="wu-c"><input type="checkbox" name="venuenanti">Venue belum dipilih.</label></fieldset>
   <fieldset data-step="2" hidden><legend tabindex="-1">Berapa banyak yang ikut merayakan?</legend>
    <label class="wu-f pendek">Perkiraan tamu<input type="number" name="tamu" min="1" max="99999" inputmode="numeric"></label>
    <div class="wu-packs" role="radiogroup" aria-label="Jumlah cup">{packs}<label class="wu-pack"><input type="radio" name="paket" value="" checked><span><b>Belum yakin</b><small>dibantu tim Jarea</small></span></label></div>
    <p class="wu-fine wu-ratio" role="status"></p><p class="wu-fine">Jumlah tamu dan cup tidak harus sama. Hubungi tim Jarea untuk penawaran terbaru.</p></fieldset>
   <fieldset data-step="3" hidden><legend tabindex="-1">Kira-kira, seperti apa yang kalian bayangkan?</legend>
    <div class="wu-dots" role="radiogroup" aria-label="Gaya stiker">{styles}</div>
    <label class="wu-f">Catatan kecil<textarea name="pesan" rows="3" maxlength="500" placeholder="Suasana, jam acara, atau hal kecil lain."></textarea></label></fieldset>
   <fieldset data-step="4" hidden><legend tabindex="-1">Coba dibaca sekali lagi.</legend><dl class="wu-sum"></dl><p class="wu-fine">Siapkan satu meja dan colokan untuk booth. Pemesanan paling lambat H-7.</p></fieldset>
   <div class="wu-nav"><button type="button" class="wu-back" hidden>Kembali</button><button type="button" class="wu-next">Lanjut</button><button type="submit" class="wu-seal" hidden>Siapkan undangan untuk Jarea ♡</button></div>
   <p class="wu-fine">Belum ada yang harus final. <a class="wu-direct" href="{esc(ask)}" target="_blank" rel="noopener noreferrer">Langsung ngobrol di WhatsApp ↗</a></p>
  </form>
  <div class="wu-live"><div class="wu-card" data-style="klasik" role="group" aria-label="Pratinjau undangan"><img src="/img/wu-klasik.webp" alt="" width="1000" height="1360" loading="lazy" decoding="async">
   <div class="wu-ink"><p class="wu-mono" aria-hidden="true"></p><p class="wu-to">To our dear</p><p class="wu-jarea">Jarea Coffee</p><p class="wu-would">We would love to have you<br>at the wedding of</p><p class="wu-us"></p><p class="wu-when"></p><p class="wu-where"></p><p class="wu-cups"></p><p class="wu-love"></p></div></div></div>
 </div>
 <div class="wu-done" hidden>
  <div class="l-env mini" aria-hidden="true">{env()}<span class="l-card"><i>To our dear<br>Jarea Coffee</i></span><img class="pocket" src="/img/wl-saku.webp" alt="" width="1000" height="1272" loading="lazy"><img class="closed" src="/img/wl-flap-tutup.webp" alt="" width="1000" height="1272" loading="lazy"><img class="lak" src="/img/wed-seal.webp" alt="" width="360" height="352" loading="lazy"></div>
  <div class="wu-ready"><h3 tabindex="-1"></h3><p>Undangannya belum terkirim. Baca dulu di WhatsApp, lalu kalian yang menekan kirim.</p><div class="l-do"><a class="wu-wa" target="_blank" rel="noopener noreferrer" href="{esc(ask)}">Lanjut ke WhatsApp Jarea ↗</a><button type="button" class="l-link wu-edit">Ubah undangannya</button></div></div>
 </div>
</section>'''
