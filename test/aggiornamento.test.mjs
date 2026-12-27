// spec: ../spec/aggiornamento.md
import fs from 'fs'; import os from 'os'; import http from 'http'; import path from 'path'; import {execFileSync} from 'child_process'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const mods=path.resolve(process.argv[2]), puppeteer=createRequire(mods+'/x.js')('puppeteer-core');
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))), tmp=fs.mkdtempSync(os.tmpdir()+'/casa-');
fs.mkdirSync(tmp+'/3d');fs.copyFileSync(root+'/build.py',tmp+'/build.py');
const src=fs.readFileSync(root+'/3d/index.html','utf8');
const pubblica=v=>{fs.writeFileSync(tmp+'/3d/index.html',src.replace('<title>',`<meta name="prova" content="${v}">\n<title>`));execFileSync('python3',[tmp+'/build.py',mods+'/three'])};
const tipi={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u.endsWith('/'))u+='index.html';try{const d=fs.readFileSync(tmp+'/app'+u);r.writeHead(200,{'content-type':tipi[path.extname(u)],'cache-control':'max-age=600'});r.end(d)}catch{r.writeHead(404);r.end()}});
await new Promise(ok=>srv.listen(0,ok));const url=`http://localhost:${srv.address().port}/salotto.html`;
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:[...(process.env.GPU?['--ignore-gpu-blocklist','--enable-gpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--no-sandbox']});
const wait=t=>new Promise(r=>setTimeout(r,t));let fail=0,n=0;const errors=[];const check=(name,ok,info='')=>{n++;if(!ok){fail++;console.log('FAIL',name,info)}};
const apri=async()=>{const p=await b.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);await wait(4000);return p};
const versione=p=>p.$eval('meta[name=prova]',e=>e.content).catch(()=>'?');
pubblica('uno');let p=await apri();await p.close();
pubblica('due');p=await apri();check('1 riaperta dopo la modifica',await versione(p)==='due',await versione(p));
// il rendering via software blocca il telefono simulato per decine di secondi: qui si ferma
await p.evaluate(()=>{window.requestAnimationFrame=()=>0});await wait(3000);
pubblica('tre');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))).catch(()=>{});
for(let i=0;i<40&&await versione(p)!=='tre';i++)await wait(500);check('2 tornando in primo piano si ricarica',await versione(p)==='tre',await versione(p));
await wait(3000);await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.daSalvare=true});await wait(3000);
pubblica('quattro');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await wait(15000);
check('salvataggio 4: con modifiche non salvate non si ricarica',await versione(p)==='tre',await versione(p));
srv.closeAllConnections();srv.close();await p.close();
p=await b.newPage();await p.goto(url).catch(()=>{});check('3 senza rete si apre',await versione(p)==='quattro',await versione(p));
check('nessun errore in pagina',!errors.length,errors.join('; '));
console.log(`${n-fail}/${n} passati`);await b.close();fs.rmSync(tmp,{recursive:true});process.exit(fail?1:0);
