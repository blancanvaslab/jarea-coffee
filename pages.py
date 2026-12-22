"""Markup halaman Artikel (Jarea Journal) dan Shop (Jarea Goods)."""
import html, json, math

MONTHS = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split()

def esc(s): return html.escape(str(s), quote=True)
def tanggal(iso):
    y, m, d = iso.split('-')
    return f'{int(d)} {MONTHS[int(m) - 1]} {y}'
def menit(words): return max(1, math.ceil(words / 200))
def first_sentence(text): return text.split('. ')[0].rstrip('.') + '.'
def arrow(): return '<svg class="x-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>'

# coretan tangan yang dipakai bersama
SCRIBBLE = '<svg class="x-scribble" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 9C40 3 92 3 130 6s48 3 67-2C160 7 118 9 84 14c30-4 70-5 96-3"/></svg>'

# ============================ ARTIKEL ============================
UTAMA = 4    # judul di pembuka; artikel berikutnya masuk arsip
PER_MUAT = 6  # baris arsip per "Baca lainnya"

# Foto di kartu arsip: titik fokus, lalu bobot untuk kartu tinggi (makin besar makin cocok dipotong tegak).
# Foto yang tidak terdaftar memakai fokus artikelnya dan bobot 0.
BIDIK = {'alat': ('38% 50%', 0), 'label': ('50% 40%', 0), 'catat': ('46% 50%', 0), 'simpan': ('50% 80%', 0),
         'acara': ('42% 50%', 2), 'ngobrol-tinggi': ('58% 50%', 1)}
POTONG = {'ngobrol': 'ngobrol-tinggi'}

def journal(D):
    arts = D['articles']
    kata = lambda a: sum(len(t.split()) + len(p.split()) for t, p in a['sections'])
    meta = lambda cat, w: f'<p class="a-meta"><span>{esc(cat)}</span><span>{menit(w)} menit baca</span></p>'
    utama, sisa = arts[:UTAMA], arts[UTAMA:]
    ringkas = len(utama) < 4  # judulnya sedikit: ada ruang untuk ringkasan

    def baris(i, a):
        img, alt = a['cover']
        url = f'/artikel/{a["slug"]}/'
        on = ' is-on' if i == 0 else ''
        return f'''<li class="a-baris{on}">
   {meta(a["category"], kata(a))}
   <h2><a class="a-judul" href="{url}">{esc(a["title"])}</a></h2>
   {f'<p class="a-dek">{esc(a["summary"])}</p>' if ringkas else ''}
   <div class="a-pratinjau" id="pratinjau-{i}"><div class="a-isi">
    <a class="a-foto" href="{url}" aria-label="Baca {esc(a["title"])}" tabindex="-1"><img src="/img/j-{img}.webp" alt="{esc(alt)}" width="1800" height="1208" decoding="async" style="object-position:{a.get("focus", "50% 50%")}" fetchpriority="{'high' if i == 0 else 'low'}"></a>
    <p class="a-tulis">{esc(a.get("note") or a["sections"][0][0] + ".")}</p>
    <a class="a-baca" href="{url}">Baca cerita</a>
   </div></div>
  </li>'''

    # arsip: artikel di luar pembuka. Selama belum ada, isinya bagian-bagian dari artikel yang sudah ada.
    if sisa:
        arsip = [(a['category'], kata(a), a['title'], a['summary'], f'/artikel/{a["slug"]}/', a['cover'], '') for a in sisa]
    else:
        arsip = [(a['category'], len((t + ' ' + p).split()), t, first_sentence(p), f'/artikel/{a["slug"]}/#bagian-{k}', a['photos'][k][:2], a['title'])
                 for a in arts for k, (t, p) in enumerate(a['sections'])]
    cats = list(dict.fromkeys(x[0] for x in arsip))
    def arsip_baris(k, x):
        cat, w, judul, teks, url, (img, alt), dari = x
        img = POTONG.get(img, img)
        fokus, bobot = BIDIK.get(img, ('50% 50%', 0))
        return f'''<li class="ar-item{' panjang' if len(judul) > 56 else ''}" data-cat="{esc(cat)}" data-bobot="{bobot}"{' hidden' if k >= PER_MUAT else ''}><a href="{url}">
   <span class="ar-foto"><img src="/img/j-{img}.webp" alt="{esc(alt)}" loading="lazy" decoding="async" style="object-position:{fokus}"></span>
   <span class="ar-kat">{esc(cat)}</span>
   <span class="ar-teks"><span class="ar-menit">{menit(w)} menit baca</span><b>{esc(judul)}</b><span class="ar-lanjut"><span class="ar-dek">{esc(teks)}</span>{f'<span class="ar-dari">Dari “{esc(dari)}”</span>' if dari else ''}</span></span></a></li>'''
    saring = f'<button type="button" data-cat="" aria-pressed="true">Semua{SCRIBBLE}</button>' + ''.join(
        f'<button type="button" data-cat="{esc(c)}" aria-pressed="false">{esc(c)}{SCRIBBLE}</button>' for c in cats) if len(cats) > 1 else ''
    newest = max(a['date'] for a in arts)
    draf = f'Seluruh artikel saat ini adalah draft/demo yang menunggu tinjauan Jarea, <time datetime="{newest}">{tanggal(newest)}</time>. ' if any(a.get('demo') for a in arts) else ''
    poster = '''<aside class="j-break">
   <p>Baca<br>pelan-pelan,<br><span>kopinya masih</span><br>panas.</p>
   <svg viewBox="0 0 320 330" aria-hidden="true"><g class="steam"><path d="M112 118c-26-28 24-42 0-74s8-38 8-38"/><path d="M158 118c-26-28 24-42 0-74s8-38 8-38"/><path d="M204 118c-26-28 24-42 0-74s8-38 8-38"/></g><path class="draw" pathLength="1" d="M52 146c70 9 150 8 214-1-2 78-30 128-72 142-26 8-54 7-76-1-40-15-64-66-66-140Z"/><path class="draw" pathLength="1" d="M262 168c50-12 58 62-14 66"/><path class="draw" pathLength="1" d="M22 306c88 14 196 13 272-3"/><path class="draw" pathLength="1" d="M78 176c4 30 12 54 26 72"/></svg>
   <small>selipan Jarea Journal</small>
  </aside>'''
    return f'''<section class="a-buka" aria-labelledby="a-title"><div class="a-dalam">
 <p class="a-kicker">Cerita Jarea<svg viewBox="0 0 150 16" aria-hidden="true"><path pathLength="1" d="M4 13C44 5 96 2 146 4"/></svg></p>
 <h1 id="a-title">Mau baca apa?</h1>
 <ol class="a-daftar{' ringkas' if ringkas else ''}">{''.join(baris(i, a) for i, a in enumerate(utama))}</ol>
</div></section>
{poster}
<section class="ar-arsip" aria-labelledby="ar-title"><div class="ar-dalam">
 <div class="ar-kepala"><h2 id="ar-title">Masih mau baca?</h2>{f'<div class="ar-saring" role="group" aria-label="Saring menurut kategori">{saring}</div>' if saring else ''}</div>
 <p class="ar-status" aria-live="polite"></p>
 <ul class="ar-daftar" data-per="{PER_MUAT}">{''.join(arsip_baris(k, x) for k, x in enumerate(arsip))}</ul>
 <button type="button" class="ar-lagi"{'' if len(arsip) > PER_MUAT else ' hidden'}>Baca lainnya</button>
 <p class="ar-catatan">{draf}Foto di halaman ini adalah ilustrasi AI, bukan dokumentasi Jarea.</p>
</div></section>'''

# ============================ SHOP ============================
