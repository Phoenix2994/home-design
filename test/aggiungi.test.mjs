// spec/aggiungi-oggetto.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(800);
const tap=async s=>{await pg.evaluate(s=>document.querySelector(s).click(),s);await wait(300)};
const aggiungi=async(v={})=>{await tap('#stanza');await tap('#aggiungi');await pg.evaluate(v=>{for(const [k,x] of Object.entries(v))document.getElementById(k).value=x},v);await (await pg.$('#dObj [data-chiudi=ok]')).tap();await wait(900);
 return pg.evaluate(()=>{const {movable,camera,THREE,scene}=__t,g=movable.at(-1);scene.updateMatrixWorld(true);camera.updateMatrixWorld();const B=new THREE.Box3().setFromObject(g),p=B.getCenter(new THREE.Vector3()),v=p.clone().project(camera);
  const R=new THREE.Raycaster();R.layers.enable(1);R.setFromCamera({x:v.x,y:v.y},camera);const h=R.intersectObjects(scene.children,true).find(h=>{if(!h.object.isMesh||h.object.material.visible===false)return false;for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true});let o=h?.object;while(o&&o!==g)o=o.parent;
  return {n:movable.length,tocco:o===g,ndc:[v.x,v.y],p:p.toArray(),scheda:document.querySelector('#infoRighe').textContent,titolo:document.querySelector('#infoNome').textContent}})};
const vai=(x,z,a)=>pg.evaluate((x,z,a)=>{__t.setView('dentro');__guarda(x,z,a,-.1)},x,z,a);
let n=await pg.evaluate(()=>__t.movable.length);
// si parte dal salotto e si cammina nelle altre stanze: l'oggetto nasce dove si è, davanti agli occhi
for(const [nome,x,z,a,dove] of [['salotto',1.6,1.8,-Math.PI/2,p=>p[0]<5.6&&p[0]>0],['ingresso',6.4,2.4,-1.2,p=>p[0]>5.7&&p[0]<8.7&&p[2]<3.7],['cucina',9.35,1.35,-1.8,p=>p[0]>8.8&&p[2]<4],['studio',8.0,5.9,-1.4,p=>p[0]>7.3&&p[2]>3.7&&p[2]<6.7],['camera',1.5,6.9,1.7,p=>p[0]<2.3&&p[2]>3.9]]){
 await vai(x,z,a);await wait(300);const r=await aggiungi({oW:40,oD:30,oH:45,oNome:'Prova '+nome});check('1 nasce un oggetto: '+nome,r.n===++n,r.n);check('2 nella stanza in cui sono: '+nome,dove(r.p),r.p.join());
 check('3 si vede: '+nome,r.tocco&&Math.abs(r.ndc[0])<.5&&r.ndc[1]>-.45&&r.ndc[1]<.8,JSON.stringify(r));check('4 scheda con le misure vere: '+nome,/40 × 30 cm, alto 45 cm/.test(r.scheda)&&r.titolo==='Prova '+nome,r.scheda)}
await pg.evaluate(()=>__t.setView('alto'));await wait(900);const r=await aggiungi({oNome:'Prova alto'});check('5 dalla Panoramica',r.n===++n&&Math.abs(r.ndc[0])<.9&&Math.abs(r.ndc[1])<.9,JSON.stringify(r));
await pg.evaluate(()=>document.querySelector('#infoElimina').click());await wait(400);check('6 si elimina',await pg.evaluate(()=>__t.movable.length)===n-1);
await done();
