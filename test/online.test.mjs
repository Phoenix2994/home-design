// spec: ../spec/online.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const BUONA='github_pat_buona',SOLO='github_pat_sololettura';let doc={versione:1,oggi:null,progetti:{}},sha=1,scritti=[],rete=true,scontro=null;
const b64=d=>Buffer.from(JSON.stringify(d)).toString('base64').replace(/(.{60})/g,'$1\n');
const github=({metodo,url,chiave,corpo})=>{if(!rete)return [503,{}];if(url.startsWith('/copia'))return [200,doc];if(chiave&&![BUONA,SOLO].includes(chiave))return [401,{}];
  if(metodo==='GET')return url.endsWith('?ref=dati')?[200,{sha:'s'+sha,content:b64(doc)}]:[404,{}];if(chiave!==BUONA)return [403,{}];if(scontro){scontro();scontro=null}if(corpo.sha!=='s'+sha)return [409,{}];
  doc=JSON.parse(Buffer.from(corpo.content,'base64').toString());sha++;scritti.push(corpo);return [200,{}]};
const {pg,check,done}=await apri({github});
const click=async s=>{await pg.$eval(s,e=>e.click());await wait(350)},testo=s=>pg.$eval(s,e=>e.textContent),vis=s=>pg.evaluate(s=>!!document.querySelector(s)?.checkVisibility(),s);
const riapri=async()=>{await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(900)},ls=k=>pg.evaluate(k=>JSON.parse(localStorage.getItem('casa.salotto.'+k)),k);
const scegli=async t=>{await pg.evaluate(t=>[...document.querySelectorAll('#chiediScelte button')].find(b=>b.textContent.includes(t)).click(),t);await wait(700)};
const x=()=>pg.evaluate(()=>+__t.movable.find(o=>o.userData.name==='tavolo').position.x.toFixed(3)),sposta=async d=>{await pg.evaluate(d=>{__sposta('tavolo');__t.movable.find(o=>o.userData.name==='tavolo').position.x+=d;document.querySelector('#gradi').oninput()},d);await click('#fatto')};
const di=s=>s?.pezzi.find(p=>p.id.startsWith('tavolo')&&!/vetro|ovale|gong|bagno/.test(p.id))?.x,stato=()=>pg.$eval('#online',e=>e.dataset.stato),collega=async k=>{await click('#online');await pg.$eval('#nChiave',(e,k)=>e.value=k,k);await click('#collega');await wait(500)};
const salva=async()=>{await click('#salva');if(await vis('#dChiedi'))await scegli('cambia Oggi');await wait(700)};
const X0=await x();check('8 senza chiave lo dice',(await stato())==='no');
await click('[data-modo=progetto]');await sposta(.3);await salva();check('2 senza chiave non scrive',scritti.length===0&&/solo qui/.test(await testo('#online')),await testo('#online'));
await collega('ghp_vecchia');check('3 rifiuta le chiavi larghe',/github_pat_/.test(await testo('#onlineErrore'))&&!await ls('chiave'));
await collega('github_pat_sbagliata');check('3 chiave sbagliata: lo dice e non la tiene',/non è valida/.test(await testo('#onlineErrore'))&&!await ls('chiave'),await testo('#onlineErrore'));
await collega(SOLO);check('3 chiave senza permesso di scrivere',/Read and write/.test(await testo('#onlineErrore'))&&!await ls('chiave'),await testo('#onlineErrore'));
await collega(BUONA);check('4 ciò che c’era va online',!!doc.progetti['Progetto 1']&&(await stato())==='ok'&&await vis('#collegato'),await testo('#online')+await testo('#onlineErrore'));check('4 e resta sul telefono',(await x())===+(X0+.3).toFixed(3)&&!!(await ls('salvate'))['Progetto 1']);
check('3 la chiave non è nei dati',!JSON.stringify(doc).includes('github_pat')&&!(await pg.content()).includes(BUONA)&&scritti.every(c=>!c.message.includes('github_pat')));check('9 commit',scritti.at(-1).branch==='dati'&&/Progetto 1/.test(scritti.at(-1).message)&&scritti.at(-1).author.email.endsWith('.invalid'),scritti.at(-1).message);await click('#onlineVia');
let n=scritti.length;await sposta(.1);await salva();check('1 Salva scrive online',scritti.length===n+1&&JSON.stringify(doc.progetti)===JSON.stringify(await ls('salvate')),scritti.length-n);
await riapri();check('2 riaprendo non riscrive',scritti.length===n+1&&(await stato())==='ok');
// un altro dispositivo cambia Oggi e aggiunge un progetto
const altro=(s,d)=>{const c=JSON.parse(JSON.stringify(s));const p=c.pezzi.find(p=>p.id===idT);p.x+=d;return c};const idT=await pg.evaluate(()=>__t.movable.find(o=>o.userData.name==='tavolo').userData.id),px=s=>+s.pezzi.find(p=>p.id===idT).x.toFixed(2);
doc.progetti['Da casa']=altro(doc.progetti['Progetto 1'],.2);sha++;await riapri();check('2 arriva ciò che ha salvato un altro',!!(await ls('salvate'))['Da casa']&&(await pg.$$eval('#disp option',l=>l.map(o=>o.value))).includes('Da casa'));
// senza rete
rete=false;n=scritti.length;await sposta(.1);await salva();check('6 senza rete resta da mandare',(await stato())==='attesa'&&!await vis('#nonsalvato'),await stato());rete=true;await riapri();check('6 poi va da solo',scritti.length===n+1&&(await stato())==='ok'&&px(doc.progetti['Progetto 1'])===px((await ls('salvate'))['Progetto 1']));
// cose diverse, stessa cosa, scontro durante la scrittura
doc.progetti['Da casa']=altro(doc.progetti['Da casa'],.1);sha++;const dc=px(doc.progetti['Da casa']);await sposta(.1);await salva();check('5 cose diverse: restano tutte e due',px(doc.progetti['Da casa'])===dc&&px((await ls('salvate'))['Da casa'])===dc&&Object.keys(doc.progetti).length===2,Object.keys(doc.progetti).join());
doc.progetti['Progetto 1']=altro(doc.progetti['Progetto 1'],1);sha++;const lor=px(doc.progetti['Progetto 1']);await sposta(-.1);await salva();const mio=+(await x()).toFixed(2);check('5 stessa cosa: vale l’ultimo, l’altro resta',px(doc.progetti['Progetto 1'])===mio&&px(doc.progetti['Progetto 1 (altra versione)'])===lor,Object.keys(doc.progetti).join());
scontro=()=>{doc.progetti['Nel mezzo']=altro(doc.progetti['Da casa'],.1);sha++};await sposta(-.1);await salva();await wait(700);check('5 scontro durante la scrittura',!!doc.progetti['Nel mezzo']&&px(doc.progetti['Progetto 1'])===+(await x()).toFixed(2)&&(await stato())==='ok');
// modifiche non salvate
await sposta(.05);const inS=await x();doc.progetti['Progetto 1']=altro(doc.progetti['Progetto 1'],1);sha++;await pg.evaluate(()=>dispatchEvent(new Event('online')));await wait(600);check('7 le modifiche in corso non si toccano',(await x())===inS&&await vis('#nonsalvato'));await click('#annulla');await pg.evaluate(()=>dispatchEvent(new Event('online')));await wait(800);check('7 annullate, arriva la versione online',Math.abs((await x())-doc.progetti['Progetto 1'].pezzi.find(p=>p.id===idT).x)<.002,await x());
// Oggi ed eliminazione
await click('[data-modo=oggi]');await sposta(.2);await salva();check('1 anche Oggi',!!doc.oggi&&px(doc.oggi)===+(await x()).toFixed(2));
await click('[data-modo=progetto]');await pg.$eval('#disp',e=>{e.value='Nel mezzo';e.onchange()});await wait(300);await click('#togli');await scegli('Elimina');await wait(500);check('1 eliminare vale ovunque',!doc.progetti['Nel mezzo']);
// dispositivo nuovo, senza chiave
await pg.evaluate(()=>localStorage.clear());await riapri();n=scritti.length;check('2 un dispositivo nuovo vede Oggi e i progetti',Math.abs((await x())-doc.oggi.pezzi.find(p=>p.id===idT).x)<.002&&!!(await ls('salvate'))['Da casa']&&(await stato())==='no'&&scritti.length===n);
// telefono con dati suoi, si collega a dati online già presenti
await click('[data-modo=progetto]');await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('casa.salotto.salvate'))['Da casa'];localStorage.clear();localStorage.setItem('casa.salotto.salvate',JSON.stringify({Mio:s}));localStorage.setItem('casa.salotto.scelta','"Mio"')});await riapri();await collega(BUONA);check('4 progetti di prima e online insieme',!!doc.progetti.Mio&&!!doc.progetti['Da casa']&&!!doc.oggi,Object.keys(doc.progetti).join());
await click('#scollega');check('3 Scollega la toglie',!await ls('chiave')&&!await vis('#collegato'));
check('10 niente di GitHub nella copia senza rete',/origin!==location\.origin/.test(fs.readFileSync(new URL('../build.py',import.meta.url),'utf8')));
await done();
