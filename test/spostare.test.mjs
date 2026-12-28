// spec/pulsanti.md punto 8b, spec/oggetti-piccoli.md punto 9, spec/salotto-sedie.md, spec/schede.md punto 7
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const clic=id=>pg.evaluate(id=>document.querySelector(id).click(),id);
// cose appese: scorrono sul muro, senza staccarsi e senza uscire dalla corsa
const muro=await pg.evaluate(()=>{const o={};for(const g of __t.movable)if(g.userData.parete)o[g.userData.name]=!!g.userData.parete.dir;return o});
for(const k of ['quadro-camera','specchio-bagno','quadro-bagno-montagna','quadro-bagno-marina','quadro-bagno-grande','quadro-cucina','tv-cucina','orologi','tela-baia','tela-scogliera','specchio'])check('8b '+k+' si sposta sul muro',muro[k]===true);
// agli estremi della corsa restano dentro la parete: il centro sta a non più di mezza larghezza dal bordo di una pianta
const fuori=await pg.evaluate(()=>{const {THREE,movable}=__t,P={cucina:__cucina,bagno:__bagno,camera:__camera,studio:__studio},via=[];const d=(p,a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-z*t)};
  for(const g of movable){const q=g.userData.parete;if(!q?.dir||g.userData.name==='specchio')continue;const c=g.position.clone(),pianta=P[g.userData.stanza]||P.cucina;for(const t of [q.da,q.a]){g.position.set(c.x+q.dir[0]*t,c.y,c.z+q.dir[1]*t);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),m=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),l=Math.abs(q.dir[0])*s.x+Math.abs(q.dir[1])*s.z;
      for(const e of [-1,1]){const p=[m.x+q.dir[0]*e*(l/2-.03),m.z+q.dir[1]*e*(l/2-.03)],k=Math.min(...pianta.map((a,i)=>d(p,a,pianta[(i+1)%pianta.length])));if(k>.2)via.push([g.userData.name,t,e,+k.toFixed(2)])}}g.position.copy(c);g.updateMatrixWorld(true)}return via});
check('8b niente esce dal muro',!fuori.length,JSON.stringify(fuori));
// oggetti piccoli: dalla console al tavolo, con il dito
await view('dentro');
const prepara=()=>pg.evaluate(()=>{const {THREE,scene,camera,renderer,movable}=__t;renderer.setAnimationLoop(null);const g=movable.find(o=>o.userData.name==='tavolino vetro'),v=movable.find(o=>o.userData.name==='vetrinetta');window.__q=null;window.__casa=v;
  const c=new THREE.Box3().setFromObject(v).getCenter(new THREE.Vector3());return [c.x,c.y,c.z]});
await prepara();
const esito=await pg.evaluate(()=>{const {THREE,movable}=__t,g=movable.find(o=>o.userData.name==='console'),t=movable.find(o=>o.userData.name==='tavolo'),q=__piccoli(g)[0];window.__q=q;const prima=new THREE.Box3();for(const m of q.parti)prima.expandByObject(m);const s=prima.getSize(new THREE.Vector3());
  __piccolo.appoggia(q,t.position.x+.3,.78,t.position.z,t);t.position.x+=.5;t.updateMatrixWorld(true);const b=new THREE.Box3();for(const m of q.parti)b.expandByObject(m);t.position.x-=.5;t.updateMatrixWorld(true);const c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());
  return {dy:b.min.y-.78,dx:c.x-t.position.x-.8,dz:c.z-t.position.z,forma:Math.abs(z.y-s.y),barra:!document.querySelector('#nonsalvato').hidden}});
check('9 si appoggia sul tavolo e lo segue',Math.abs(esito.dy)<.003&&Math.abs(esito.dx)<.03&&Math.abs(esito.dz)<.03&&esito.forma<.001,JSON.stringify(esito));check('9 compare Salva',esito.barra);
const dove=()=>pg.evaluate(()=>{const {THREE}=__t,b=new THREE.Box3();for(const m of __q.parti)b.expandByObject(m);return b.getCenter(new THREE.Vector3()).toArray().map(v=>+v.toFixed(3))});
const sul=await dove();
await pg.evaluate(()=>{document.querySelector('#nNome').value='prova';document.querySelector('#salvacome').click();document.querySelector('#nNome').value='prova';document.querySelector('#dNome').close('ok')});await wait(200);
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1200);
await pg.evaluate(()=>{window.__q=__piccoli(__t.movable.find(o=>o.userData.name==='console'))[0]});
const dopo=await dove();check('9 il salvataggio lo ricorda',dopo.every((v,i)=>Math.abs(v-sul[i])<.004),dopo+' / '+sul);
await clic('#originale');const reset=await dove();check('9 Reset lo riporta',Math.hypot(...reset.map((v,i)=>v-dopo[i]))>1,reset.join());
await clic('#annulla');const ann=await dove();check('9 Annulla torna al salvato',ann.every((v,i)=>Math.abs(v-sul[i])<.004),ann.join());
await clic('#originale');
// con il dito: pressione lunga, Sposta, trascina sul pavimento, Fatto
await view('dentro');
const p=await pg.evaluate(()=>{const {THREE,camera,scene,renderer,movable}=__t;renderer.setAnimationLoop(null);const g=movable.find(o=>o.userData.name==='console'),q=window.__q=__piccoli(g)[0];g.updateMatrixWorld(true);const b=new THREE.Box3();for(const m of q.parti)b.expandByObject(m);const c=b.getCenter(new THREE.Vector3());
  camera.position.set(c.x-1.0,c.y+.45,c.z);camera.lookAt(c.x-.25,c.y-.35,c.z);camera.updateMatrixWorld();for(let i=0;i<3;i++)__alleggerisci();const v=c.clone().project(camera),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;return [x,y]});
const T=pg.touchscreen;await T.touchStart(...p);await wait(700);await T.touchEnd();await wait(150);
check('9 la scheda ha Sposta e Ruota',await pg.evaluate(()=>!document.querySelector('#info').hidden&&!document.querySelector('#infoSposta').hidden&&!document.querySelector('#infoRuota').hidden&&document.querySelector('#infoNascondi span').textContent==='Togli'));
await clic('#infoSposta');
const prima=await dove();await T.touchStart(...p);for(let i=1;i<=6;i++){await T.touchMove(p[0]+i*4,p[1]+i*28);await wait(60)}await T.touchEnd();await wait(100);
const giu=await pg.evaluate(()=>{const {THREE}=__t,q=[...__piccolo.mossi][0];if(!q)return null;const b=new THREE.Box3();for(const m of q.parti)b.expandByObject(m);return {y:b.min.y,x:b.getCenter(new THREE.Vector3()).x}});
check('9 trascinato si appoggia a un piano più in basso, non a mezz’aria',!!giu&&giu.y<prima[1]&&(Math.abs(giu.y)<.03||giu.y>.05),JSON.stringify(giu)+prima);
await pg.evaluate(()=>{const e=document.querySelector('#gradi');e.value=30;e.oninput()});
check('9 gira con la barra',await pg.evaluate(()=>{const q=[...__piccolo.mossi][0];return Math.abs(q.nodo.rotation.y-q.nodo.userData.giro-Math.PI/6)<.02}));
await clic('#fatto');check('9 Fatto riapre la sua scheda',await pg.evaluate(()=>!document.querySelector('#info').hidden&&document.querySelector('#infoNascondi span').textContent==='Togli'));
// si vede davvero: niente copia rimasta al vecchio posto
const copie=await pg.evaluate(()=>{__uniti();const q=[...__piccolo.mossi][0];return q.parti.every(m=>{let o=m;while(o&&o!==q.nodo)o=o.parent;return !!o})});check('9 si sposta tutto insieme',copie);
await clic('#originale');
// sedie Kate
const s=await pg.evaluate(()=>{const {THREE,movable}=__t,g=movable.find(o=>o.userData.name==='sedia'),b=new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());let sed=0;g.traverse(m=>{if(m.isMesh&&!sed){m.geometry.computeBoundingBox();sed=m.geometry.boundingBox.max.y}});return [b.x,b.z,b.y,sed]});
check('sedie 56 x 55 x 78, seduta 50',Math.abs(s[0]-.56)<.02&&Math.abs(s[1]-.55)<.03&&Math.abs(s[2]-.78)<.015&&Math.abs(s[3]-.5)<.005,s.join());
// schede complete
const testo=await pg.evaluate(()=>{const o={};for(const k of ['forno','microonde','frigo-cucina','lavastoviglie','cappa-cucina','tv-cucina','tv','split','piano-cottura']){let g;__t.scene.traverse(m=>{if(!g&&(m.userData.info===k||m.userData.name===k))g=m});__scheda(k,g);o[k]=document.querySelector('#infoRighe').children.length/2+'|'+document.querySelector('#infoRighe').textContent}return o});
for(const [k,m] of [['forno','FCEK826XL'],['microonde','NN-GT46KB'],['frigo-cucina','CUPsl 2901'],['lavastoviglie','CDI 1L38'],['cappa-cucina','Spot Urban'],['tv-cucina','32LM6370'],['tv','QE65Q80TAT'],['split','MSZ-GE35VA'],['piano-cottura','Candy']])check('7 scheda '+k,testo[k].includes(m)&&parseInt(testo[k])>=4,testo[k]);
check('6 niente seriali o anni di acquisto',!/3370208|45\.737|208355|2021/.test(JSON.stringify(testo)));
await done();
