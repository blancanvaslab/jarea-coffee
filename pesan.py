"""Halaman Pesan minuman: "Kopi jalan, kamu santai." Data cabang dan tautan tetap dari content/site.json."""
import re

JALAN = 'M0 122C90 88 190 66 310 66C520 66 640 110 850 110C1060 110 1170 26 1340 26C1385 26 1415 30 1440 36'
GAMBAR = {'logam': ('city-logam', 1000, 910), 'talaga': ('city-talaga', 800, 960)}



def alas():
    """Bidang di balik jalan, mengikuti lengkung yang sama: dibaca navbar untuk memilih warna logo (SVG tidak punya background)."""
    n = [float(x) for x in re.findall(r'-?[\d.]+', JALAN)]
    p, t = [], n[:2]
    for i in range(2, len(n), 6):
        a, b, c = n[i:i + 2], n[i + 2:i + 4], n[i + 4:i + 6]
        for k in range(0 if i == 2 else 1, 9):
            u = k / 8
            p.append([(1 - u) ** 3 * t[j] + 3 * u * (1 - u) ** 2 * a[j] + 3 * u * u * (1 - u) * b[j] + u ** 3 * c[j] for j in (0, 1)])
        t = c
    return 'polygon(' + ','.join(f'{x / 14.4:.2f}% {(y + 3) / 1.5:.2f}%' for x, y in p) + ',100% 100%,0 100%)'


def lingkar(i):
    """Coretan pensil: dua goresan, ujungnya saling lewat, seratnya dari filter."""
    return (f'<svg class="pm-lingkar" viewBox="0 0 340 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
            f'<g filter="url(#pm-pensil)"><path d="{("M236 14C160-4 58 14 22 84C-6 144 10 216 88 240C168 261 282 246 318 180C346 116 304 36 218 13C190 5 160 4 134 10", "M118 13C194-3 296 16 322 88C346 154 324 224 240 243C156 261 48 248 18 176C-4 108 44 32 128 12C158 5 188 5 214 12")[i]}"/></g></svg>')


def roda(kelas):
    baut = ''.join(f'<ellipse cx="0" cy="-99" rx="7" ry="9" transform="rotate({n * 60})"/>' for n in range(6))
    return (f'<svg class="pm-roda {kelas}" viewBox="-212 -212 424 424" aria-hidden="true"><g fill="#6D5F58" stroke="#4A211C" stroke-width="9"><circle r="205"/>'
            f'<circle r="131" fill="#CDBFB7"/><circle r="116" fill="#DACEC6" stroke-width="5"/>{baut}<circle r="82" fill="#C9BCB4" stroke-width="7"/><path d="M-52 0H52M0-52V52" stroke-width="5" opacity=".45"/></g></svg>')


def pesan(D, esc):
    C = D['branches']
    kedai = ''.join(
        f'<button type="button" data-branch="{b["id"]}" aria-pressed="{"false" if i else "true"}">{lingkar(i)}'
        f'<img src="/img/{GAMBAR[b["id"]][0]}.webp" alt="" width="{GAMBAR[b["id"]][1]}" height="{GAMBAR[b["id"]][2]}"><b>{esc(b["name"])}</b></button>' for i, b in enumerate(C))
    tulisan = ''.join(
        f'<span class="pm-nama{"" if i else " is-on"}" data-branch="{b["id"]}">' + ''.join(f'<i>{esc(k)}</i>' for k in b['name'].split()) + '</span>' for i, b in enumerate(C))
    # satu tautan per layanan; alamat tiap cabang ikut sebagai data dan ditukar seketika
    tombol = ''.join(
        f'<a href="{esc(C[0]["delivery"][n])}" ' + ' '.join(f'data-{b["id"]}="{esc(b["delivery"][n])}"' for b in C)
        + f' data-layanan="{n}" target="_blank" rel="noopener noreferrer" aria-label="{n}, kedai {esc(C[0]["name"])}, buka di tab baru">{n}</a>' for n in C[0]['delivery'])
    return f'''<section class="pm" data-branch="{C[0]["id"]}">
<svg class="pm-alat" aria-hidden="true" width="0" height="0"><filter id="pm-pensil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="serat"/><feColorMatrix in="serat" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.5 3.7" result="butir"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="9" result="goyang"/><feDisplacementMap in="SourceGraphic" in2="goyang" scale="3.4" result="garis"/><feComposite in="garis" in2="butir" operator="in"/></filter></svg>
<div class="pm-isi">
<div class="pm-kata"><h1>Kopi jalan,<br>kamu santai.</h1><p>Pilih kedai terdekat, lalu pesan lewat aplikasi favoritmu.</p></div>
<div class="pm-foto" role="img" aria-label="Tangan menjinjing tas kertas Jarea berisi dua es kopi. Struk di tasnya bertuliskan nama kedai yang dipilih.">
<img class="pm-bayang" src="/img/pm-bayang.webp" alt="" width="800" height="280">
<div class="pm-tas"><img src="/img/pm-tas.webp" srcset="/img/pm-tas-kecil.webp 520w, /img/pm-tas.webp 1000w" sizes="(max-width:760px) 52vw, 32vw" alt="" width="1000" height="1366" fetchpriority="high">
<div class="pm-struk"><img src="/img/pm-struk.webp" alt="" width="520" height="608"><div class="pm-tulis" aria-hidden="true">{tulisan}<svg viewBox="0 0 100 14" focusable="false"><path d="M4 9C26 4 52 3 95 5C72 6 52 8 38 12"/></svg></div></div>
<img class="pm-jepit" src="/img/pm-jepit.webp" alt="" width="150" height="189"></div>
<picture><source media="(max-width:760px)" srcset="/img/pm-tangan-hp.webp"><img class="pm-tangan" src="/img/pm-tangan.webp" alt="" width="1100" height="930"></picture>
<svg class="pm-coret" viewBox="0 0 90 70" aria-hidden="true" focusable="false"><path d="M5 45L31 61M31 17L50 45M66 5L74 36"/></svg>
</div>
<div class="pm-pesan">
<div class="pm-kedai" role="group" aria-label="Pilih kedai">{kedai}</div>
<div class="pm-app" role="group" aria-label="Aplikasi pesan antar">{tombol}</div>
<p class="pm-info">Harga dan ongkir mengikuti aplikasi. Pembayarannya juga di sana.</p>
<p class="pm-suara" role="status"></p>
</div>
</div>
<div class="pm-jalan"><i class="pm-alas" style="clip-path:{alas()}"></i><svg viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="pm-aspal" d="{JALAN}V150H0Z"/><path class="pm-garis" d="{JALAN}"/></svg>
<div class="pm-kurir" aria-hidden="true"><svg class="pm-angin" viewBox="0 0 60 46" focusable="false"><path d="M20 6H56M4 23H50M26 40H57"/></svg>{roda("belakang")}{roda("depan")}<img src="/img/pm-kurir.webp" alt="" width="560" height="499"></div></div>
<div class="pm-seduh"><p>Mau seduh sendiri?</p><a href="/shop/">Lihat koleksi biji kopi</a></div>
</section>'''
