# Costruisce la web app (cartella app/) dalla pagina 3d/index.html. Uso: python3 -I build.py /percorso/node_modules/three
import sys, os, shutil, hashlib, json
from PIL import Image, ImageDraw
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/app'; three=sys.argv[1]
os.makedirs(out+'/vendor/addons',exist_ok=True)
shutil.copyfile(three+'/build/three.module.js',out+'/vendor/three.module.js')
for f in ['controls/OrbitControls.js','objects/Reflector.js','geometries/RoundedBoxGeometry.js']:
    os.makedirs(os.path.dirname(out+'/vendor/addons/'+f),exist_ok=True); shutil.copyfile(three+'/examples/jsm/'+f,out+'/vendor/addons/'+f)
head='<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1d2025"><link rel="apple-touch-icon" href="icon-192.png">'
# riaprendo o tornando nell'app si cerca la versione nuova; quando arriva, la pagina si ricarica da sola
sw="""<script>if('serviceWorker' in navigator){const s=navigator.serviceWorker,c=!!s.controller;
s.addEventListener('controllerchange',()=>{if(c&&!window.daSalvare)location.reload()});
s.register('sw.js',{updateViaCache:'none'});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')s.getRegistration().then(r=>r&&r.update())})}</script>"""
s=open(here+'/3d/index.html').read()
cdn='https://cdn.jsdelivr.net/npm/three@0.160.0/'
s=s.replace(cdn+'build/three.module.js','./vendor/three.module.js').replace(cdn+'examples/jsm/','./vendor/addons/')
assert 'jsdelivr' not in s
import re; s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
s=s.replace('<title>',head+'\n<title>').replace('<div id="top">','<div id="top">\n  <button id="indietro" class="vetro tondo" aria-label="Stanze" onclick="location.href=\'./\'"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>').replace('</body>',sw+'\n</body>')
open(out+'/salotto.html','w').write(s)
rooms=''.join(f'<li><span>{n}<small>in arrivo</small></span></li>' for n in [])
open(out+'/index.html','w').write(f'''<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{head}<title>Casa</title>
<style>body{{margin:0;background:#1d2025;color:#eee;font:17px system-ui,sans-serif;padding:24px}}ul{{list-style:none;padding:0;max-width:420px}}li>*{{display:flex;justify-content:space-between;align-items:center;padding:16px 18px;margin:10px 0;border-radius:14px;background:#2c3038;color:#999;text-decoration:none}}li a{{background:#e9c46a;color:#222}}small{{font-size:13px}}</style></head>
<body><h1>Casa</h1><ul><li><a href="salotto.html#casa">Tutta la casa<small>dall’alto</small></a></li><li><a href="salotto.html">Salotto<small>apri in 3D</small></a></li><li><a href="salotto.html#ingresso">Ingresso<small>apri in 3D</small></a></li><li><a href="salotto.html#corridoio">Corridoio<small>apri in 3D</small></a></li><li><a href="salotto.html#camera">Camera da letto<small>apri in 3D</small></a></li><li><a href="salotto.html#bagno">Bagno<small>apri in 3D</small></a></li><li><a href="salotto.html#cucina">Cucina<small>apri in 3D</small></a></li><li><a href="salotto.html#studio">Studio<small>apri in 3D</small></a></li><li><a href="salotto.html#terrazzino">Terrazzino<small>apri in 3D</small></a></li>{rooms}</ul>{sw}</body></html>''')
for n in (192,512):
    im=Image.new('RGB',(n,n),'#1d2025'); d=ImageDraw.Draw(im); u=n/100
    d.polygon([(50*u,20*u),(80*u,45*u),(20*u,45*u)],fill='#e9c46a'); d.rectangle([27*u,45*u,73*u,78*u],fill='#e9c46a'); d.rectangle([43*u,56*u,57*u,78*u],fill='#1d2025'); im.save(f'{out}/icon-{n}.png')
json.dump({"name":"Casa","short_name":"Casa","start_url":"./","display":"standalone","background_color":"#1d2025","theme_color":"#1d2025","lang":"it",
 "icons":[{"src":f"icon-{n}.png","sizes":f"{n}x{n}","type":"image/png","purpose":"any maskable"} for n in (192,512)]},open(out+'/manifest.webmanifest','w'),indent=1)
files=sorted(os.path.relpath(os.path.join(r,f),out) for r,_,fs in os.walk(out) for f in fs if f not in ('sw.js',))
ver=hashlib.sha1(b''.join(open(out+'/'+f,'rb').read() for f in files)).hexdigest()[:10]
open(out+'/sw.js','w').write(f'''// Copia sul telefono per aprire l'app anche senza rete; con la rete prende sempre la versione nuova.
const C='casa-{ver}', F={json.dumps(['./']+files)};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{{cache:'no-cache'}}).then(r=>{{if(r.ok&&!r.redirected){{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}}return r}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}})))}});
''')
shutil.make_archive(here+'/casa-app','zip',out)
print('ok',ver,len(files))
