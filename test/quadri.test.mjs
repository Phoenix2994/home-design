// spec/quadri.md: toccando un quadro ci si mette davanti
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();
const stato=k=>pg.evaluate(k=>{const {THREE,camera,scene}=__t;let o,q;scene.traverse(m=>{if(!o&&m.userData.info===k)o=m});o.traverse(m=>{if(!q&&m.userData.foto)q=m});camera.updateMatrixWorld();q.updateWorldMatrix(true,false);
  const b=q.geometry.boundingBox||(q.geometry.computeBoundingBox(),q.geometry.boundingBox),pt=[[b.min.x,b.min.y],[b.max.x,b.min.y],[b.min.x,b.max.y],[b.max.x,b.max.y]].map(([x,y])=>new THREE.Vector3(x,y,.02).applyMatrix4(q.matrixWorld).project(camera));
  const xs=pt.map(v=>(v.x+1)/2),ys=pt.map(v=>(1-v.y)/2),s=document.querySelector('#infoNome').closest('[id]:not(#infoNome)'),card=document.querySelector('#infoChiudi').closest('#scheda,.scheda')||s;
  const r=card.getBoundingClientRect();return {x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),sopra:r.top/innerHeight,aperta:!card.hidden,cx:(Math.min(...xs)+Math.max(...xs))/2}},k);
for(const k of ['quadro','quadro-nave','quadro-giardino','quadro-citta','quadro-fiori','quadro-pescatori','stampa-dottore','quadro-frutta','quadro-camera','quadro-cucina','tela-baia','tela-scogliera']){
  await pg.evaluate(k=>__davanti(k),k);await wait(700);const s=await stato(k);
  check(`${k}: intero, al centro, sopra la scheda`,s.aperta&&s.x0>=0&&s.x1<=1&&s.y0>=0&&s.y1<=s.sopra+.02&&Math.abs(s.cx-.5)<.05&&s.x1-s.x0>.4,JSON.stringify(s,(_,v)=>typeof v==='number'?+v.toFixed(2):v));
  if(process.env.FOTO)await pg.screenshot({path:`${process.env.FOTO}/q-${k}.png`});}
// tutti i quadri di casa: ci si ferma nella stanza del quadro e niente lo copre
const tutti=await pg.evaluate(()=>{const n=new Set();__t.scene.traverse(o=>{const k=o.userData.info||o.userData.name;if(/^(quadro|stampa|tela)/.test(k)&&k!=='quadro-elettrico')n.add(k)});return [...n]});check('quadri trovati',tutti.length>=25,tutti.join());
for(const k of tutti){await pg.evaluate(k=>__davanti(k),k);await wait(250);
  const v=await pg.evaluate(k=>{const {THREE,camera,scene}=__t;let o,q;scene.traverse(m=>{if(!o&&(m.userData.info===k||m.userData.name===k))o=m});o.traverse(m=>{if(!q&&(m.userData.foto||m.userData.fronte))q=m});if(!q)return {ok:false,manca:'fronte'};scene.updateMatrixWorld(true);const c=q.getWorldPosition(new THREE.Vector3()),R=new THREE.Raycaster(camera.position.clone(),c.clone().sub(camera.position).normalize());R.layers.enableAll();R.camera=camera;const L=c.distanceTo(camera.position);
    const h=R.intersectObjects(scene.children,true).find(h=>h.object.isMesh&&!h.object.material.transparent&&h.distance>.02);let p=h?.object;while(p&&p!==o)p=p.parent;return {ok:p===o,L,h:h?.distance,posto:camera.position.toArray()}},k);
  check(k+': davanti, senza muri in mezzo',v.ok&&v.L<4,JSON.stringify(v))}
// il tocco vero, dalla vista d'insieme
await pg.evaluate(()=>{__t.setView('tv')});await pg.evaluate(()=>__davanti('quadro-nave'));await wait(500);
await pg.evaluate(()=>document.querySelector('#infoChiudi').click());await wait(300);
const prima=await pg.evaluate(()=>__t.camera.position.toArray().join());
await pg.evaluate(()=>__t.setView('dentro'));await wait(300);
await pg.evaluate(()=>__davanti('quadro-nave'));await wait(300);await pg.evaluate(()=>{document.querySelector('#infoChiudi').click();__t.camera.fov=80});
await pg.evaluate(()=>__t.setView('dentro'));await wait(400);
await pg.evaluate(()=>__davanti('quadro-nave'));await wait(500);await pg.evaluate(()=>document.querySelector('#infoChiudi').click());
const v=pg.viewport();await pg.evaluate(()=>__t.camera.position.x+=0);
const p=await pg.evaluate(()=>{const {THREE,camera,scene}=__t;let q;scene.traverse(m=>{if(!q&&m.userData.foto==='quadro-nave')q=m});camera.updateMatrixWorld();const a=q.getWorldPosition(new THREE.Vector3()).project(camera);return {x:(a.x+1)/2*innerWidth,y:(1-a.y)/2*innerHeight}});
await pg.touchscreen.tap(p.x,p.y);await wait(600);
check('toccandolo si apre la sua scheda da davanti',await pg.evaluate(()=>document.querySelector('#infoNome').textContent==='Quadro'&&document.querySelector('#nomeVista').textContent==='Quadro'));
await pg.keyboard.down('s');await wait(900);await pg.keyboard.up('s');await wait(300);
const y=await pg.evaluate(()=>__t.camera.position.y);check('camminando si torna ad altezza d’uomo',y>1.4,y);
await done();
