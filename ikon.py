"""Ikon SVG khusus Jarea (src/ikon/*.svg), ditanam langsung ke HTML supaya bisa dianimasikan lewat CSS."""
import re
from functools import lru_cache
from pathlib import Path

@lru_cache
def ikon(nama):
    s = (Path(__file__).parent / 'src/ikon' / f'{nama}.svg').read_text().strip()
    return s.replace('<svg xmlns="http://www.w3.org/2000/svg"', f'<svg class="ikon ikon-{nama}" aria-hidden="true" focusable="false"', 1)

def plus(h):
    """Isi ikon plus di awal setiap tautan/tombol berkelas `tautan-plus`."""
    return re.sub(r'(<(?:a|button)\b[^>]*class="[^"]*\btautan-plus\b[^>]*>)', lambda m: m[1] + ikon('plus'), h)

def sosial(url, nama, gambar):
    return f'<a class="sosial" href="{url}" target="_blank" rel="noopener noreferrer">{ikon(gambar)}{nama}</a>'
