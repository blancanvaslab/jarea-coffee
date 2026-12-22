"""Section "Menu lengkap" di halaman Menu Kedai. Isinya dari `menu` di content/site.json:
group (kopi/nonkopi/camilan), order (urutan bila nilai sama), intensity 1-5 (kopi: kekuatan rasa, nonkopi: tingkat manis),
note (camilan: rasa atau tekstur singkat), dan photo: file (src/img/ml-*.webp), width (lebar terhadap satuan --u di menu.css), base [mulai, lebar] alas benda dalam %."""
from functools import lru_cache
from pathlib import Path
from ikon import ikon

ROOT = Path(__file__).parent
KATEGORI = [
    dict(id='kopi', nama='Kopi', ikon='biji', baca='Intensitas kopi',
         catatan='Harga, intensitas rasa, dan sebagian nama menu masih contoh. Foto adalah ilustrasi.'),
    dict(id='nonkopi', nama='Nonkopi', ikon='gula', baca='Tingkat manis',
         catatan='Menu nonkopi dan tingkat manisnya masih contoh, menunggu daftar resmi dari Jarea. Foto adalah ilustrasi.'),
    dict(id='camilan', nama='Camilan', ikon=None, baca='',
         catatan='Menu camilan dan keterangan rasanya masih contoh, menunggu daftar resmi dari Jarea. Foto adalah ilustrasi.'),
]

@lru_cache
def ukuran(f):
    b = (ROOT / 'src/img' / f'{f}.webp').read_bytes()
    assert b[12:16] == b'VP8X', f  # webp transparan
    return tuple(1 + int.from_bytes(b[i:i + 3], 'little') for i in (24, 27))

def lengkap(D, esc):
    def nilai(k, x):
        if not k['ikon']: return f'<span class="ml-rasa">{esc(x.get("note") or "")}</span>'
        n = x.get('intensity')
        if not n: return ''
        biji = ''.join(f'<i{" class=isi" if i < n else ""} style="--i:{i}"></i>' for i in range(5))
        return (f'<button type="button" class="ml-nilai {k["ikon"]}" aria-label="{k["baca"]} {n} dari 5">{biji}'
                f'<span class="ml-info" aria-hidden="true">{k["baca"]} {n}/5</span></button>')
    def produk(k, i, x):
        f = x['photo']; w, h = ukuran(f['file']); a, b = f['base']
        return (f'<li class="ml-produk" style="--n:{i};--lebar:{f["width"]};--mulai:{a}%;--alas:{b}%"><div class="ml-foto"><span class="ml-benda"><i class="ml-bayang"></i>'
                f'<img src="/img/{f["file"]}.webp" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></span></div>'
                f'<h3>{esc(x["name"])}</h3><div class="ml-baris"><span class="ml-harga{"" if x["price"] else " kosong"}">{esc(x["price"] or "Harga menyusul")}</span>{nilai(k, x)}</div></li>')
    tab = panel = ''
    for j, k in enumerate(KATEGORI):
        isi = sorted((x for x in D['menu'] if x['group'] == k['id']), key=lambda x: (x.get('intensity') or 0, x['order']))
        on = j == 0
        tab += f'<button type="button" role="tab" id="ml-tab-{k["id"]}" aria-controls="ml-{k["id"]}" aria-selected="{str(on).lower()}"{"" if on else " tabindex=-1"}>{ikon("menu-" + k["id"])}<span>{k["nama"]}</span></button>'
        panel += (f'<div class="ml-panel{" tampil nyala" if on else ""}" role="tabpanel" id="ml-{k["id"]}" aria-labelledby="ml-tab-{k["id"]}"{"" if on else " inert"}>'
                  f'<ul class="ml-daftar" aria-label="{k["nama"]}">{"".join(produk(k, i, x) for i, x in enumerate(isi))}</ul>'
                  f'<p class="ml-catatan">{k["catatan"]}</p></div>')
    return (f'<section class="ml" style="--hero:{D["menu"][0]["bg"]}" aria-labelledby="ml-judul"><noscript><style>.ml-panel{{grid-area:auto!important;visibility:visible!important}}</style></noscript>'
            f'<div class="ml-dalam"><div class="ml-kepala"><h2 id="ml-judul">Menu lengkap</h2><div class="ml-tab" role="tablist" aria-label="Kategori menu">{tab}</div></div>'
            f'<div class="ml-panggung">{panel}</div></div></section>')
