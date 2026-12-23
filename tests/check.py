from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
root=Path(__file__).resolve().parents[1]/'dist'
class Check(HTMLParser):
 def __init__(self): super().__init__();self.links=[];self.h1=0;self.robots=False;self.ids=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='a':self.links.append(a.get('href',''))
  if tag=='h1':self.h1+=1
  if a.get('id'):self.ids.add(a['id'])
  if tag=='meta' and a.get('name')=='robots':self.robots='noindex' in a.get('content','')
files=list(root.rglob('index.html')); parsed={}
for f in files:
 p=Check();p.feed(f.read_text());parsed[f]=p
 assert p.h1==1,(f,'h1');assert p.robots,(f,'noindex')
for f,p in parsed.items():
 for href in p.links:
  u=urlsplit(href)
  if u.scheme or u.netloc:continue
  target=(root/u.path.lstrip('/')/'index.html') if u.path else f
  assert target.exists(),(f,href)
  if u.fragment:assert u.fragment in parsed[target].ids,(f,href,'missing anchor')
data=json.loads((root/'data.json').read_text())
assert data['branches'][0]['delivery']!=data['branches'][1]['delivery']
assert data['branches'][1]['destination'] is None
assert all(p.get('marketplace') is None for p in data['products'])
print(f'PASS: {len(files)} static pages; internal links, anchors, one H1, noindex, branch separation, unverified route guard.')
# Semua produk memakai template detail yang sama, dengan nama, gambar, dan pesan miliknya sendiri
from urllib.parse import unquote
for p in data['products']:
 h=(root/'shop'/p['slug']/'index.html').read_text()
 assert '<article class="dp"' in h,(p['slug'],'template lama')
 assert 'kemasan-'+p['slug']+'"' in h,(p['slug'],'nama transisi')
 assert 'Saya tertarik dengan '+p['name'] in unquote(h),(p['slug'],'pesan admin')
 foto=(p.get('detail') or {}).get('photo')
 assert not foto or f'/img/{foto}.webp' in h,(p['slug'],'foto')
print(f"PASS: {len(data['products'])} halaman produk memakai satu template detail.")
