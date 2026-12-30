// spec/panca-ingresso.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(600);
const leggi=()=>pg.evaluate(()=>{const {THREE,scene,movable}=__t;scene.updateMatrixWorld(true);const T=n=>movable.find(o=>o.userData.name===n),b=T('baule'),p=T('panca-ingresso'),q=k=>{let o;scene.traverse(m=>{if(!o&&(m.userData.info===k||m.userData.name===k))o=m});const r=new THREE.Box3().setFromObject(o);return [...r.min.toArray(),...r.max.toArray()]};
  const out={baule:b.visible,panca:!!p,modo:document.querySelector('[data-modo].on').dataset.modo,nomi:Object.keys(JSON.parse(localStorage.getItem('casa.salotto.salvate')||'{}')),oggi:localStorage.getItem('casa.salotto.oggi'),posti:JSON.stringify(movable.filter(o=>!['baule','panca-ingresso'].includes(o.userData.name)).map(o=>[o.userData.id,...o.position.toArray(),o.visible]))};
  if(p){const B=new THREE.Box3(),su=new THREE.Box3(),ganci=[];let tri=0;p.traverse(m=>{if(!m.isMesh)return;tri+=(m.geometry.index||m.geometry.attributes.position).count/3;if(m.userData.gancio)ganci.push(m.getWorldPosition(new THREE.Vector3()).sub(p.position).toArray());if(m.userData.panca)B.expandByObject(m);const u=new THREE.Box3().setFromObject(m);if(u.max.y>.95&&u.min.y<1.05)su.union(u)});
    out.p={su:su.max.z,B:[...B.min.clone().sub(p.position).toArray(),...B.max.clone().sub(p.position).toArray()].map(v=>v*100),tri,ganci,nomi:__piccoli(p).map(x=>x.nome||'?'),qui:[...new THREE.Box3().setFromObject(p).min.toArray(),...new THREE.Box3().setFromObject(p).max.toArray()],pos:p.position.toArray(),nave:q('quadro-nave'),giardino:q('quadro-giardino'),cito:q('citofono'),sw:q('imp-ing-salotto')}}return out});
const o=await leggi();check('1 Oggi: bauli sì, panca no, nessun progetto creato da solo',o.baule&&!o.panca&&o.modo==='oggi'&&!o.nomi.length,JSON.stringify(o).slice(0,300));
await pg.evaluate(()=>{location.hash='#panca-ingresso'});await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await pg.waitForFunction(()=>document.querySelector('[data-modo].on').dataset.modo==='progetto',{timeout:15000});await wait(500);
const a=await leggi();check('5 bauli nascosti, panca presente',!a.baule&&a.panca);check('6 un solo progetto',a.nomi.join()==='Panca ingresso',a.nomi.join());check('5 il resto come in Oggi',a.posti===o.posti);check('1 Oggi non scritta',a.oggi===o.oggi);
const p=a.p,B=p.B;check('2 130 x 115 x 45',Math.abs(B[3]-130)<1.5&&Math.abs(B[5]-115)<1.5&&Math.abs(B[4]-45)<.5&&B[0]>-.5&&B[2]>-.5&&B[1]>=-.1,B.join());
check('3 dieci ganci a 125',p.ganci.length===10&&p.ganci.every(g=>Math.abs(g[1]-1.25)<.02),JSON.stringify(p.ganci));check('3 il primo a 20 dagli angoli',p.ganci.every(g=>Math.max(g[0],g[2])>.19));
check('3 giacche e scarpe con un nome',p.nomi.filter(n=>/^Gia/.test(n)).length===4&&p.nomi.filter(n=>/^Scarpe/.test(n)).length>=3&&!p.nomi.includes('?'),p.nomi.join());
check('4 sotto i quadri',p.qui[4]<Math.min(p.nave[1],p.giardino[1]),[p.qui[4],p.nave[1],p.giardino[1]].join());check('4 citofono libero',p.qui[3]<p.cito[0]+.001,[p.qui[3],p.cito[0]].join());check('4 interruttore libero',p.su<p.sw[2],[p.su,p.sw[2]].join());
check('7 meno di 12.000 triangoli',p.tri<12000,p.tri);
await pg.evaluate(()=>document.querySelector('[data-modo=oggi]').click());await wait(300);const b=await leggi();check('1 tornando in Oggi: bauli sì, panca no',b.baule&&!b.panca&&b.posti===o.posti&&b.oggi===o.oggi);
await pg.evaluate(()=>document.querySelector('[data-modo=progetto]').click());await wait(300);check('6 Progetto la riapre',(await leggi()).panca);
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1200);const c=await leggi();check('6 riaprendo non si duplica',c.panca&&c.nomi.length===1&&c.modo==='progetto',c.nomi.join());
// dalla lista dei progetti, in una casa che non l'ha ancora
await pg.evaluate(()=>{localStorage.clear();location.hash='#ingresso'});await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(600);
check('6 è tra quelli da provare',await pg.evaluate(()=>[...document.querySelectorAll('#disp option')].some(o=>/panca/i.test(o.textContent))));
await pg.evaluate(()=>{const s=document.querySelector('#disp');s.value=[...s.options].find(o=>/panca/i.test(o.textContent)).value;s.onchange()});await wait(1500);const d=await leggi();check('6 si apre dalla lista',d.panca&&!d.baule&&d.modo==='progetto');
await done();
