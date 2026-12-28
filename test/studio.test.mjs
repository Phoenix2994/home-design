// spec/studio.md
import {apri,wait} from './comune.mjs';import fs from 'fs';
const {pg,check,view,done}=await apri();const errori=[];pg.on('pageerror',e=>errori.push(e.message));
await pg.evaluate(()=>location.hash='#studio');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1200);
check('13 titolo',await pg.title()==='Studio in 3D');
const r=await pg.evaluate(()=>{const {THREE,scene,movable}=__t,P=__studio,o={},[ox,oz]=P[1];scene.updateMatrixWorld(true);
  const box=k=>{let g;scene.traverse(q=>{if(!g&&(q.userData.info===k||q.userData.name===k))g=q});if(!g)return null;const b=new THREE.Box3().setFromObject(g);return {x0:(b.min.z-oz)*100,x1:(b.max.z-oz)*100,y0:(b.min.x-ox)*100,y1:(b.max.x-ox)*100,h0:b.min.y*100,h1:b.max.y*100}};
  const mobili=['libreria-studio','divano-studio','scrivania-studio','cestino-studio','sedia-ufficio','panca-studio','lampada-studio','sedia-arancione'],quadri=['quadro-machu','quadro-etna','quadro-mappamondo','quadro-cuba','quadro-balene','attestato-1','attestato-2','attestato-3','quadro-viandante','stampa-vault-boy','stampa-zetani','stampa-nuka-cola','stampa-grognak','stampa-blast-radius','stampa-cornice-bianca'],fissi=['plafoniera-studio','split-studio','termosifone-studio','finestra-studio','imp-stu-porta','imp-stu-presa','imp-stu-scrivania','imp-stu-scrivania2','imp-stu-panca'];
  for(const k of [...mobili,...quadri,...fissi])o[k]=box(k);
  const pezzi=new Set(),mat=new Set();scene.traverse(m=>{let p=m;while(p&&p.userData.stanza!=='studio')p=p.parent;if(!p)return;if(m.userData.pezzo)pezzi.add(m.userData.pezzo.nome);const k=[].concat(m.material||[])[0]?.map?.userData?.materiale;if(k)mat.add(k)});
  const nomi=movable.map(m=>m.userData.name);
  const corse=quadri.map(k=>{const g=movable.find(m=>m.userData.name===k),q=g.userData.parete;return [k,q.da<=0&&q.a>=0]});
  const w=(x,y)=>[ox+y/100,oz+x/100],in_=(x,y)=>__inside(...w(x,y));
  return {o,mobili,quadri,fissi,pezzi:[...pezzi],mat:[...mat],nomi,corse,W:(P[0][1]-P[1][1])*100,L:(P[2][0]-P[1][0])*100,centro:in_(130,220),fuori:in_(280,220),oltre:in_(130,530),porta:__porte3d['porta-studio'].aperta}});
check('1 stanza 263 x 524',Math.abs(r.W-263)<.1&&Math.abs(r.L-524)<.1);
const S=r.o['scrivania-studio'],D=r.o['divano-studio'],T=r.o['termosifone-studio'];const Lb=r.o['libreria-studio'],Fi=r.o['finestra-studio'];check('3 libreria 120 x 41 x 220',Math.abs(Lb.x1-Lb.x0-120)<1.5&&Math.abs(Lb.y1-Lb.y0-41)<2.5&&Lb.h1>220&&Lb.h1<262,JSON.stringify(Lb));check('6 finestra 133 a 15,5 dal muro',Math.abs(Fi.x0-109.5)<1.5&&Math.abs(Fi.h1-265)<1.5,JSON.stringify(Fi));{const M=r.o['quadro-machu'],E=r.o['quadro-etna'],W=r.o['quadro-mappamondo'],v=(a,b)=>Math.abs(a-b)<.6;check('8 quadri 1, 2, 3 alle misure',v(M.y0,74.5)&&v(M.y1-M.y0,60)&&v(M.h0,185)&&v(M.h1,234)&&v(E.y0,109.5)&&v(E.h1,177)&&v(E.h1-E.h0,40)&&v(W.y0-E.y1,9.5)&&v(W.h1,188),JSON.stringify([M,E,W]));const g=k=>r.o[k],[C,B,a1,a2,a3]=['quadro-cuba','quadro-balene','attestato-1','attestato-2','attestato-3'].map(g);check('8 Cuba, balene e lauree alle misure',v(C.y0-W.y1,9)&&v(C.h1,220)&&v(B.y0-C.y1,30)&&v(B.h1,218)&&v(a1.y0-B.y1,28)&&v(a1.h1,206.5)&&v(a2.y0-a1.y1,14)&&v(a2.h1-a1.h1,23.5)&&v(a3.y0-a2.y1,14)&&v(a2.h1-a3.h1,9),JSON.stringify([C,B,a1,a2,a3]))}
{const v=r.o['quadro-viandante'];check('8 Viandante alle misure',Math.abs(v.x0-21.5)<.6&&Math.abs(v.x1-91.5)<.6&&Math.abs(v.h0-145)<.6&&Math.abs(v.h1-234.5)<.6&&Math.abs(r.o['attestato-1'].h1-r.o['attestato-1'].h0-43.5)<.6,JSON.stringify(v))}
check('5 scrivania 180 x 80',Math.abs(S.y1-S.y0-180)<1&&Math.abs(S.x1-S.x0-80)<1.5,JSON.stringify(S));check('5 divano 170 x 100 x 90',Math.abs(D.y1-D.y0-170)<2&&Math.abs(D.x1-D.x0-100)<2&&Math.abs(D.h1-90)<1.5,JSON.stringify(D));check('5 tra divano e scrivania 53',Math.abs(S.y0-D.y1-53)<1.5,S.y0-D.y1);check('5 niente mobiletto di vetro',!r.nomi.includes('mobiletto-studio'));check('6 termosifone nella rientranza',T.y1>524&&T.y1<=537.5,JSON.stringify(T));
for(const k of [...r.mobili,...r.quadri,...r.fissi])check('presente '+k,!!r.o[k]);
for(const k of [...r.mobili,...r.quadri])check('9 si sposta '+k,r.nomi.includes(k));for(const k of r.fissi)check('9 fisso '+k,!r.nomi.includes(k));
for(const [k,b] of Object.entries(r.o))if(k!=='finestra-studio')check('dentro i muri '+k,b.x0>-1.6&&b.x1<264.6&&b.y0>-1.6&&b.y1<(k==='termosifone-studio'?537.6:525.6)&&b.h0>-1&&b.h1<300.1,JSON.stringify(b));
for(const [k,s] of r.corse)check('8 corsa sul muro '+k,s);
const urta=(a,b)=>a.x0<b.x1-1&&b.x0<a.x1-1&&a.y0<b.y1-1&&b.y0<a.y1-1&&a.h0<b.h1-1&&b.h0<a.h1-1,q=r.quadri;
const toccano=[];q.forEach((a,i)=>q.slice(i+1).forEach(b=>urta(r.o[a],r.o[b])&&toccano.push(a+'/'+b)));for(const a of q)for(const b of [...r.mobili,'split-studio','finestra-studio'])if(urta(r.o[a],r.o[b]))toccano.push(a+'/'+b);
const m=r.mobili.filter(k=>!['sedia-ufficio','cestino-studio'].includes(k));m.forEach((a,i)=>m.slice(i+1).forEach(b=>urta(r.o[a],r.o[b])&&toccano.push(a+'/'+b)));check('niente si compenetra',!toccano.length,toccano.join());
for(const p of ['Guide di viaggio','Trofeo dorato','Portariviste','Raccoglitore rosa','Raccoglitore verde acqua','Sacco di crocchette','Fiori secchi','Erba nel vaso bianco','Scatola "Cuba"','Monitor','Portatile','Tastiera','Tappetino','Mouse'])check('4-5 pezzo '+p,r.pezzi.includes(p));
check('8 quadri veri e pavimento vero',r.mat.filter(k=>k.startsWith('studio-')).length>=18&&r.mat.includes('bagno-pavimento'),r.mat.join());
check('11 si cammina dentro, non nei muri',r.centro&&!r.fuori&&!r.oltre);check('11 porta aperta',r.porta);
const passa=await pg.evaluate(()=>{const P=__studio,x=P[1][0],z=P[1][1]+2.08, a=__inside(x,z),q=__porte3d['porta-studio'];q.aperta=false;const b=__inside(x,z);q.aperta=true;return {a,b}});
check('11 porta aperta si passa, chiusa no',passa.a&&!passa.b,JSON.stringify(passa));
check('11 pulsante Seduto',await pg.evaluate(()=>!document.querySelector('#siedi').hidden));
await view('alto');check('1 in Panoramica niente soffitto né sporgenza',await pg.evaluate(()=>{const t=__t.scene.getObjectByName('trave-studio');return t&&!t.parent.visible}));
check('13 nel menu',/salotto\.html#studio/.test(fs.readFileSync(new URL('../build.py',import.meta.url),'utf8')));
check('nessun errore',!errori.length,errori.join());
await done();
