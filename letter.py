"""Halaman Coffee Wedding: satu surat cinta dari Jarea, dari dibuka sampai dibalas."""
import html, json
from undangan import popup, film, atelier, planner, MOMENTS

def esc(s): return html.escape(str(s), quote=True)
def rp(n): return 'Rp' + f'{n:,}'.replace(',', '.')
def img(name, alt, w, h, cls='', eager=False):
    return f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="/img/{name}.webp" alt="{esc(alt)}" width="{w}" height="{h}"{" fetchpriority=high" if eager else " loading=lazy decoding=async"}>'

def wedding(D, wa):
    W = D['wedding']; P = W['packages']; doc = D['links']['wedding']
    ask = wa('Halo Jarea, saya ingin bertanya tentang layanan kopi untuk pernikahan.')
    env = lambda: ''.join(f'<img class="{c}" src="/img/wl-{n}.webp" alt="" width="1000" height="1272"{" fetchpriority=high" if i == 0 else ""}>' for i, (c, n) in enumerate((('back', 'amplop'), ('open', 'flap-buka'))))

    prints = [('wl-booth', 'Meja kopi di pesta kebun', 1000, 671, 'Meja kecil yang selalu ramai', 'Siapkan satu meja dan colokan terdekat. Sisanya biar barista kami.', 4, 5, -4, 38),
              ('wl-pulang', 'Pengantin berjalan di hutan pinus dengan lampu gantung', 800, 993, 'Acaranya selesai', 'Obrolannya belum.', 52, 12, 3, 24),
              ('wl-meja', 'Tangan tiga generasi mengambil gelas kopi di meja kue', 1000, 671, 'Tiga generasi, satu meja', 'Nenek pesan yang esnya sedikit. Ponakan minta nambah.', 10, 50, 3, 36),
              ('j-acara', 'Meja pesta kebun dengan gelas es kopi susu', 900, 1117, 'Sore, kabut tipis', 'Es kopi susu, bunga putih, dan udara Bandung.', 78, 5, 4, 17.5),
              ('j-simpan', 'Amplop bersegel lilin, melati, dan espresso', 900, 1125, 'Buat disimpan', 'Simpan satu gelasnya. Ada nama kalian di situ.', 77, 51, -5, 17.5)]
    book = ''.join(f'<button type="button" class="l-print" style="--x:{x}%;--y:{y}%;--r:{r}deg;--w:{w}%" aria-pressed="false" aria-label="{esc(cap)}. Balik foto"><span class="l-turn"><span class="front"><i class="tape"></i>{img(n, alt, iw, ih)}<b>{cap}</b></span><span class="rear"><span>{back}</span></span></span></button>' for n, alt, iw, ih, cap, back, x, y, r, w in prints)
    album = f'''<section class="l-book" aria-labelledby="l-book-h">
 <div class="l-book-head"><h2 id="l-book-h">Love, laughter, <em>and a little caffeine.</em></h2><p>Album bayangan buat hari kalian. Geser fotonya, ketuk untuk membaca tulisan di baliknya.</p></div>
 <div class="l-album">{img('wl-album', '', 2000, 1040, 'l-pages')}{book}</div>
 <p class="l-book-note">Foto di halaman ini ilustrasi untuk inspirasi, bukan dokumentasi acara Jarea. <a href="{esc(doc)}" target="_blank" rel="noopener noreferrer">Lihat foto acara aslinya di dokumen penawaran ↗</a></p>
</section>'''

    rows = ''.join(f'''<label class="l-row"><input type="radio" name="paket" value="{p["cups"]}"{" checked" if i == 0 else ""}><span class="n"><b>{p["cups"]}</b> gelas</span><span class="d">{p["liter"]} liter, {rp(p["per"])} per gelas</span><span class="h"><b>{rp(p["price"])}</b><small>penawaran 2025</small></span></label>''' for i, p in enumerate(P))
    detail = f'''<section class="l-detail" id="paket" aria-labelledby="l-detail-h">
 <div class="l-menu"><div class="l-menu-in">{img('wed-seal', '', 360, 352, 'l-wax')}
  <p class="l-hand">daftar sajian</p><h2 id="l-detail-h">Kopi Susu Nyalse</h2><p class="l-it">untuk hari bahagia kalian</p>
  <div class="l-rows" role="radiogroup" aria-label="Pilih paket">{rows}</div>
  <p class="l-small">Harga dari dokumen Penawaran Event Wedding Jarea 2025. Hubungi tim Jarea untuk penawaran terbaru dan ketersediaan tanggal.</p>
  <div class="l-do"><a class="l-btn" href="#balas">Pakai paket ini di undangan kami</a><a class="l-link" href="{esc(doc)}" target="_blank" rel="noopener noreferrer">Lihat dokumen aslinya ↗</a></div></div></div>
 <div class="l-extra">
  <div><h3>Yang ikut datang</h3><ul><li><b>1 barista</b> dari Jarea Coffee Roasters</li><li><b>Stiker di setiap gelas</b> khusus nama kalian x Jarea</li><li><b>Paper cup 8 oz</b> berisi 100 ml kopi susu dan 100 gr es</li><li><b>Condiment station</b> dengan tisu dan sedotan</li></ul></div>
  <div><h3>Yang perlu disiapkan</h3><ul><li><b>Satu meja</b> untuk booth kami</li><li><b>Colokan listrik</b> yang dekat</li><li><b>Pesan paling telat H-7</b> sebelum acara</li></ul></div>
 </div>
</section>'''

    faqs = [('Nama kami benar-benar ada di gelasnya?', 'Iya. Stiker di paper cup dibuat khusus untuk pernikahan kalian bareng Jarea, dan sudah termasuk di paketnya. Desain akhirnya dibicarakan dengan tim kami.'),
            ('Paling telat pesan kapan?', 'Seminggu sebelum acara, atau H-7. Kalau tanggalnya sudah ada, cerita dari sekarang juga boleh. Ketersediaannya kami cek dulu.'),
            ('Tamunya bukan 300, bukan juga 500. Gimana?', 'Di dokumen penawaran kami ada dua pilihan, 300 dan 500 gelas. Untuk jumlah lain, tulis saja perkiraan tamunya di undangan. Tim kami bantu jelaskan pilihannya.'),
            ('Harga promonya masih berlaku?', 'Harga di halaman ini berasal dari penawaran 2025. Tanyakan dulu ke tim kami sebelum memutuskan, supaya angkanya pasti.'),
            ('Bisa minta menu selain Kopi Susu Nyalse?', 'Yang tercantum di penawaran wedding kami saat ini Kopi Susu Nyalse. Kalau kalian membayangkan yang lain, tulis di catatan undangan, ya.')]
    qs = ''.join(f'<details name="tanya"><summary><i>{i + 1}</i><span>{q}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><p>{a}</p></details>' for i, (q, a) in enumerate(faqs))
    msgs = [('me', 'Halo Jarea, kami mau nikah ♡', '<b class="w-react" aria-hidden="true">♥</b>'), ('them', 'Selamat ya, kalian berdua!', ''), ('them', 'Siapkan tiga hal ini dulu, ya:', ''), ('them card', 'Tanggal acara', ''), ('them card', 'Lokasi acara', ''), ('them card', 'Perkiraan jumlah tamu', ''), ('me', 'Siap, kami catat!', ''), ('them', 'Nanti tim Jarea bantu jelaskan penawaran yang tersedia.', '')]
    bubbles = ''.join(f'<div class="w-msg {who}"><p>{t}</p>{x}' + ('<i class="w-tick" aria-label="terkirim">✓✓</i>' if who == 'me' else '') + '</div>' for who, t, x in msgs)
    ask_sec = f'''<section class="l-ask" id="obrolan" aria-labelledby="l-ask-h">
 <div class="l-faq"><h2 id="l-ask-h">Pertanyaan kecil <em>sebelum hari besar.</em></h2>{qs}
  <div class="l-do"><a class="l-btn" href="{esc(ask)}" target="_blank" rel="noopener noreferrer">Konsultasi via WhatsApp ↗</a><a class="l-link" href="{esc(doc)}" target="_blank" rel="noopener noreferrer">Lihat penawaran ↗</a></div></div>
 <div class="w-phone"><div class="w-top"><span class="w-ava" aria-hidden="true">j</span><div><b>Jarea Coffee Wedding</b><small class="w-status">contoh obrolan</small></div><button type="button" class="w-replay" aria-label="Putar ulang obrolan">↻</button></div><div class="w-thread">{bubbles}<div class="w-typing" aria-hidden="true" hidden><i></i><i></i><i></i></div></div><div class="w-input"><span class="w-draft" aria-hidden="true"></span><a class="w-go" href="{esc(ask)}" target="_blank" rel="noopener noreferrer" aria-label="Konsultasi via WhatsApp">➤</a></div></div>
</section>'''

    close = f'''<section class="l-close" aria-label="Penutup dari Jarea"><div class="l-pair"><svg viewBox="0 0 200 180" aria-hidden="true"><path class="l-ink" pathLength="1" d="M72 176c-22-24 20-36 2-62-16-24-60-30-54-66C26 12 82 10 100 56"/><path class="l-ink" pathLength="1" d="M130 176c22-24-22-36-4-62 16-24 58-30 54-66C174 12 118 10 100 56"/></svg>{img('wl-dua-gelas', 'Ilustrasi dua gelas kopi terikat satu pita', 900, 878)}</div>
 <p class="l-wish">Semoga yang hangat <em>selalu tinggal.</em></p><div class="l-sign"><p>With love,</p>{img('wl-ttd', 'Jarea', 700, 394)}</div></section>'''
    return popup(ask) + film() + album + atelier() + detail + ask_sec + planner(D, P, ask, env) + close + f'<script type="application/json" id="l-data">{json.dumps({**W, "moments": MOMENTS})}</script>'
