"""Halaman Tentang: "Main ke rumah Jarea". Markup ada di src/tentang.html."""
import json, math
from ikon import ikon, plus

def svg(d): return f'<svg class="r-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
KANAN, KIRI = svg('M4 12h15M13 6l6 6-6 6'), svg('M20 12H5M11 6l-6 6 6 6')

# Posisi lapisan dalam persen terhadap ilustrasi kedai (kiri, atas, lebar).
LAPIS = {"atap": [16.136, 2.311, 66.776], "kiri": [13.685, 22.791, 36.261], "kanan": [48.847, 25.147, 38.566], "pintu": [23.747, 51.201, 12.001], "dada": [21.405, 47.485, 6.842], "daun": [28.796, 52.062, 6.806], "b-bar": [23.637, 39.012, 10.538], "b-sangrai": [46.396, 26.688, 12.111], "b-rak": [63.849, 22.746, 6.806], "b-meja": [54.446, 45.673, 17.27], "b-kucing": [68.606, 37.789, 10.538]}
POSE = {'sangrai': 'b-sangrai', 'bar': 'b-bar', 'rak': 'b-rak', 'meja': 'b-meja', 'kucing': 'b-kucing'}
# Area ketuk: kiri, atas, lebar, tinggi; lalu titik tanda plus di dalamnya.
ZONA = [('sangrai', 'Sudut sangrai', 36.6, 24, 19, 23, 62, 8), ('bar', 'Bar seduh', 17.5, 38, 27.8, 24, 46, 4), ('rak', 'Rak biji kopi', 57, 18, 13, 26, 46, -4),
        ('meja', 'Meja cerita', 48.7, 46, 21.5, 30, 40, 4), ('kucing', 'Kucing di dekat jendela', 68, 40, 12, 16, 60, 0)]
TAHAP = [('Ceri', 'Awalnya buah.', 'Kopi dipetik saat cerinya merah. Kulit dan dagingnya lalu dilepas sampai tinggal bijinya.', ''),
         ('Biji hijau', 'Kering dulu, sabar.', 'Biji yang sudah dikeringkan disebut green bean: keras, hijau pucat, dan wanginya belum seperti kopi.', ''),
         ('Sangrai', 'Di sini mulai wangi.', 'Suhu dan waktu sangrai memengaruhi aroma serta rasa yang nantinya kamu nikmati. Bagian ini kami kerjakan sendiri.', ''),
         ('Giling', 'Halus atau kasar, ada alasannya.', 'Ukuran gilingan mengikuti alat seduhnya: halus untuk espresso, lebih kasar untuk seduh manual.', ''),
         ('Seduh', 'Akhirnya, ketemu kamu.', 'Ini Kopi Susu Nyalse. Dari ceri merah di dataran tinggi, sampai jadi teman ngobrol di mejamu.', '<a class="r-masuk" href="/menu/">Sekarang, pilih kopimu ' + KANAN + '</a>')]
UKURAN = [(1000, 928), (1000, 720), (932, 1000), (1000, 798), (557, 1000)]

# Sehari di Jarea: satu-satunya tempat mengganti foto. Tiap waktu punya dua foto, "utama" lalu "dekat".
# Isi foto: (berkas, lebar, tinggi, alt, titik fokus object-position, fotografer, tautan). Tiap berkas punya versi "-kecil".
# Jam cuma gambaran suasana, bukan jam buka (jam buka belum dikonfirmasi).
P = 'https://www.pexels.com/photo/'
WAKTU = [
    {'nama': 'Pagi', 'jam': '07.00',
     'utama': ('rj-hari-pagi', 1500, 1000, 'Kafe yang masih sepi, cahaya masuk dari jendela ke meja dan kursi kayu', '50% 62%', 'Gu Ko', P + 'cozy-interior-of-a-japanese-cafe-at-sunset-31321857/'),
     'dekat': ('rj-hari-pagi-dekat', 720, 720, 'Barista bermasker menyiapkan espresso di samping mesin kopi yang beruap', '40% 40%', 'Farhan Abas', P + 'a-barista-operating-an-espresso-machine-9508885/')},
    {'nama': 'Siang', 'jam': '12.00',
     'utama': ('rj-hari-siang', 1500, 1000, 'Pengunjung tersenyum sambil bekerja di depan laptop di kafe yang terang', '50% 66%', 'Jeff Vinluan', P + 'woman-smiling-while-using-a-laptop-8407679/'),
     'dekat': ('rj-hari-siang-dekat', 720, 720, 'Segelas es kopi susu di atas meja kayu', '50% 50%', 'Sóc Năng Động', P + 'refreshing-iced-coffee-on-wooden-table-40501943/')},
    {'nama': 'Sore', 'jam': '16.30',
     'utama': ('rj-hari-sore', 1500, 1000, 'Teman-teman duduk di teras kafe di bawah payung, motor lewat di jalan', '50% 70%', 'Arnie Chou', P + 'man-standing-beside-umbrella-facing-three-women-sitting-on-chairs-1004123/'),
     'dekat': ('rj-hari-sore-dekat', 720, 720, 'Dua teman mengobrol, salah satunya tertawa sambil memegang gelas kopi', '60% 40%', 'Sam Lion', P + 'cheerful-asian-women-drinking-coffee-in-outdoor-cafeteria-5709255/')},
    {'nama': 'Menjelang tutup', 'jam': '21.00',
     'utama': ('rj-hari-tutup', 1200, 800, 'Bar kafe yang sudah kosong dengan lampu bulat masih menyala', '50% 40%', 'Dwi Rizqi F', P + 'cozy-indoor-cafe-bar-in-jawa-barat-35646566/'),
     'dekat': ('rj-hari-tutup-dekat', 720, 720, 'Barista mengelap gelas di bar yang mulai sepi', '50% 40%', 'Pavel Danilyuk', P + 'woman-in-black-jacket-holding-glass-6612570/')},
]
SINGKAT = {'me': 'Lokasiku', 'alun': 'Alun-alun', 'dago': 'Dago'}
# Lintasan matahari dalam persen; angka yang sama ada di tentang.js.
HENTI = [.09, .37, .68, .94]
LINTAS = lambda t: (5 + 90 * t, 100 - 92 * math.sin(math.pi * t))
RING = '<svg class="r-lingkar" viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 5C22 3 4 12 5 23c2 13 30 17 60 16 32-1 51-8 50-19C114 8 80 3 44 7"/></svg>'

def about(root, D, esc):
    gaya = lambda n: '--l:{}%;--t:{}%;--w:{}%'.format(*LAPIS[n])
    img = lambda n, kelas: f'<img class="{kelas}" data-src="/img/rj-{n}.webp" style="{gaya(n)}" alt="">'
    lapis = ''.join(img(n, f'r-lapis r-{n}') for n in ('kanan', 'kiri', 'atap')) + img('dada', 'r-lapis r-dada') + img('pintu', 'r-lapis r-ambang') + img('pintu', 'r-lapis r-buka') + img('daun', 'r-lapis r-daun')
    lapis += ''.join(f'<img class="r-lapis r-pose" data-pose="{z}" data-src="/img/rj-{n}.webp" style="{gaya(n)}" alt="">' for z, n in POSE.items())
    zona = ''.join(f'<button type="button" class="r-zona" data-zona="{z}" aria-label="{nama}" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%;--px:{px}%;--py:{py}%"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4c.3 5-.2 10 .1 16M4 12.2c5-.4 11 .2 16-.2"/></svg><b>{nama if z != "kucing" else "ssst…"}</b></span></button>' for z, nama, x, y, w, h, px, py in ZONA)
    objek = ''.join(f'<img src="/img/rj-tahap-{i+1}.webp" alt="" width="{w}" height="{h}" loading="lazy" draggable="false"{" class=is-on" if not i else ""}>' for i, (w, h) in enumerate(UKURAN))
    tahap = ''.join(f'<article{" hidden" if i else ""}><h3>{j}</h3><p>{t}</p>{c}</article>' for i, (n, j, t, c) in enumerate(TAHAP))
    tanda = '<p class="r-tanda">' + ''.join(f'<span{" hidden" if i else ""}>{t[0]}</span>' for i, t in enumerate(TAHAP)) + '</p>'
    uap = '<svg viewBox="0 0 40 40"><path pathLength="100" d="M14 38c-6-9 6-13 0-22S14 5 14 2"/><path pathLength="100" d="M27 38c-6-9 6-13 0-22s0-11 0-14"/></svg>'
    ruas = '<svg class="r-ruas" viewBox="0 0 60 24" preserveAspectRatio="none" aria-hidden="true"><path d="{}"/></svg>'
    gerak = ['', '', uap, '<i></i><i></i><i></i>', uap]
    pilih = ''.join(f'<button type="button" aria-pressed="{"false" if i else "true"}"><span class="r-biji"><img src="/img/rj-ikon-{i+1}.webp" alt="" width="{w}" height="240" loading="lazy" draggable="false">{gerak[i]}<svg class="r-lingkar" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M47 5C22 5 4 24 5 51c1 27 21 45 47 44 25-1 43-20 43-46C94 23 74 3 40 8"/></svg></span><b>{t[0]}</b>{ruas.format("M2 15C16 2 40 2 58 10" if i % 2 == 0 else "M2 9c14 13 40 14 56 4") if i < 4 else ""}</button>' for i, (t, w) in enumerate(zip(TAHAP, (249, 256, 279, 420, 307))))
    foto = lambda k, f: f'<figure class="{k}"><img src="/img/{f[0]}-kecil.webp" srcset="/img/{f[0]}-kecil.webp {800 if k == "utama" else 440}w, /img/{f[0]}.webp {f[1]}w" sizes="{"(max-width:900px) 88vw, 48vw" if k == "utama" else "(max-width:900px) 36vw, 20vw"}" alt="{f[3]}" width="{f[1]}" height="{f[2]}" style="object-position:{f[4]}" loading="lazy" decoding="async" draggable="false"></figure>'
    orang = lambda f: f'<a href="{f[6]}" target="_blank" rel="noopener noreferrer">{f[5]}</a>'
    momen = ''.join(f'<div class="r-momen{"" if i else " is-on"}">{foto("utama", w["utama"])}{foto("dekat", w["dekat"])}</div>' for i, w in enumerate(WAKTU))
    jam = ''.join(f'<span class="r-pukul{"" if i else " is-on"}"{" aria-hidden=true" if i else ""}>{ikon(f"waktu-{i+1}")}<b><i>{w["jam"]}</i></b> <em>{w["nama"]}</em></span>' for i, w in enumerate(WAKTU))
    kredit = ' '.join(f'{w["nama"]}: {orang(w["utama"])}, {orang(w["dekat"])}.' for w in WAKTU)
    titik = ''.join('<button type="button" aria-pressed="{}" style="left:{:.2f}%;top:{:.2f}%"><span>{}</span></button>'.format('false' if i else 'true', *LINTAS(t), WAKTU[i]['nama']) for i, t in enumerate(HENTI))
    busur = 'M' + 'L'.join('{:.2f} {:.2f}'.format(*LINTAS(i / 60)) for i in range(61))
    radio = lambda nama, xs, f: ''.join(f'<label><input type="radio" name="{nama}" value="{x["id"]}"{"" if i else " checked"}><span>{esc(f(x))}{RING}</span></label>' for i, x in enumerate(xs))
    data = json.dumps({'branches': D['branches'], 'landmarks': D['landmarks'], 'whatsapp': D['links']['whatsapp']}, ensure_ascii=False).replace('</', '<\\/')
    isi = {'PANAH': KANAN, 'KANAN': KANAN, 'KIRI': KIRI, 'LAPIS': lapis, 'ZONA': zona, 'OBJEK': objek, 'TAHAP': tanda + tahap, 'PILIH': pilih,
           'JAM': jam, 'KREDIT': kredit, 'MOMEN': momen, 'TITIK': titik, 'BUSUR': busur,
           'ORIGINS': radio('origin', D['landmarks'], lambda x: SINGKAT[x['id']]), 'BRANCHES': radio('branch', D['branches'], lambda x: 'Jarea ' + x['name']), 'WA': esc(D['links']['whatsapp']),
           'FALLBACK': esc(' · '.join(f'Jarea {x["name"]}: ' + (x['address'] or 'tanyakan alamat ke admin') for x in D['branches'])), 'DATA': data}
    h = (root / 'src/tentang.html').read_text()
    for k, v in isi.items(): h = h.replace('{{' + k + '}}', v)
    return plus(h)
