// spec: ../spec/stanze.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const vista=()=>pg.evaluate(()=>document.querySelector('#nomeVista').textContent);
check('3 si apre in Cammina',(await vista())==='Cammina',await vista());
const visto=k=>pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if(o.userData.info===k){let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;if(v)n++}});return n>0},k);
await view('alto');check('2 salotto: divano sì',await pg.evaluate(()=>__t.movable.find(o=>o.userData.name==='divano').visible));check('2 salotto: niente bauli',!await visto('baule'));
await view('dentro');check('2 camminando si vede anche l’ingresso',await visto('baule'));
for(const n of ['baule','cassapanca','albero-gatto','cuccia','quadro-nave','quadro-giardino','quadro-citta','specchio-ingresso','quadro'])
  check('4-5 spostabile '+n,await pg.evaluate(n=>__t.movable.some(o=>o.userData.name===n),n));
// vista predefinita scelta nelle impostazioni
await pg.evaluate(()=>{const s=document.querySelector('#iVista');if(s){s.value='alto';s.dispatchEvent(new Event('input'))}});
const url=pg.url().split('#')[0];await pg.goto(url+'#ingresso');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
check('3 scelta ricordata',(await vista())==='Panoramica',await vista());
check('2 ingresso: bauli sì',await visto('baule'));check('2 ingresso: niente divano',await pg.evaluate(()=>!__t.movable.find(o=>o.userData.name==='divano').visible));
// trascinare un quadro: resta sul muro; l'albero va sul pavimento
const sposta=async n=>{const q=await pg.evaluate(n=>{const {THREE,camera,movable,scene}=__t;scene.updateMatrixWorld();camera.updateMatrixWorld();const o=movable.find(o=>o.userData.name===n);if(!o)return null;
    const b=new THREE.Box3().setFromObject(o),v=b.getCenter(new THREE.Vector3()).project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,p:o.position.toArray()}},n);
  if(!q)return null;await pg.evaluate(n=>window.__sposta(n),n);await pg.touchscreen.touchStart(q.x,q.y);await pg.touchscreen.touchMove(q.x-30,q.y-10);await pg.touchscreen.touchEnd();await wait(500);
  const dopo=await pg.evaluate(n=>__t.movable.find(o=>o.userData.name===n).position.toArray(),n);await pg.click('#fatto');await wait(300);return {prima:q.p,dopo}};
const a=await sposta('albero-gatto');check('4 l’albero si sposta',!!a&&Math.hypot(a.dopo[0]-a.prima[0],a.dopo[2]-a.prima[2])>.05&&a.dopo[1]===0,JSON.stringify(a));
const qn=await sposta('quadro-nave');check('5 il quadro scorre sul muro',!!qn&&Math.abs(qn.dopo[2]-qn.prima[2])<.001&&Math.hypot(qn.dopo[0]-qn.prima[0],qn.dopo[1]-qn.prima[1])>.05,JSON.stringify(qn));
await pg.evaluate(()=>document.querySelector('#salva').click());await wait(300);await pg.evaluate(()=>[...document.querySelectorAll('#chiediScelte button')].find(b=>b.textContent.includes('cambia Oggi')).click());await wait(400);await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const r=await pg.evaluate(()=>__t.movable.find(o=>o.userData.name==='quadro-nave')?.position.toArray());check('5 Salva tiene la posizione',!!r&&!!qn&&Math.abs(r[0]-qn.dopo[0])<.01&&Math.abs(r[1]-qn.dopo[1])<.01,JSON.stringify(r));
await done();
