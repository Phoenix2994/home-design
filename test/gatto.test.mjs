// spec/gatto.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await view('dentro');
const r=await pg.evaluate(()=>{const {THREE,scene,movable}=__t;scene.updateMatrixWorld(true);const V=new THREE.Vector3(),out=[];
  scene.traverse(o=>{if(!o.userData.gatto)return;let g=o;while(!movable.includes(g))g=g.parent;const b=new THREE.Box3().setFromObject(o.children[0]),c=b.getCenter(new THREE.Vector3());
    const a=new THREE.Vector3(1,0,0).transformDirection(o.matrixWorld);
    // superficie sotto: dal centro in giù, senza contare il gatto
    const R=new THREE.Raycaster();R.camera=__t.camera;R.layers.enable(1);let su=-9;for(const [u,v] of [[0,0],[.06,0],[-.06,0],[0,.05],[0,-.05]]){R.set(new THREE.Vector3(c.x+u,b.min.y+.12,c.z+v),new THREE.Vector3(0,-1,0));const h=R.intersectObjects(scene.children,true).find(h=>{let p=h.object;if(!p.isMesh)return false;while(p){if(p.userData.gatto)return false;p=p.parent}return true});if(h)su=Math.max(su,h.point.y)}
    out.push({posa:o.userData.gatto,su:g.userData.name,x:c.x,z:c.z,y:b.min.y,alto:b.max.y-b.min.y,sotto:su,dir:[a.x,a.z],tri:o.children[0].geometry.index.count/3,nome:o.children[0].userData.pezzo?.nome,foto:!!o.children[0].material.map})});return out});
const di=n=>r.find(g=>g.su===n)||{};
check('1 cinque gatti',r.length===5,r.length);
check('1 pose e posti',di('letto').posa==='arrotolato'&&di('divano').posa==='seduto'&&di('distributore-gatto').posa==='in-piedi'&&di('albero-gatto').posa==='arrotolato'&&di('divano-studio').posa==='pancia-in-su',JSON.stringify(r.map(g=>[g.su,g.posa])));
check('1 sulla penisola, verso l’ingresso',di('divano').z>1.7&&di('divano').dir[0]>.95,JSON.stringify(di('divano')));
{const d=await pg.evaluate(()=>{const o=__t.movable.find(o=>o.userData.name==='distributore-gatto').position;return [o.x,o.z]}),g=di('distributore-gatto'),v=[d[0]-g.x,d[1]-g.z],l=Math.hypot(...v);check('1 guarda il distributore',l<.6&&(v[0]*g.dir[0]+v[1]*g.dir[1])/l>.8,JSON.stringify([d,g]))}
check('1 in cima all’alberello',di('albero-gatto').y>.95,di('albero-gatto').y);
for(const g of r){check('3 poggia: '+g.su,g.y-g.sotto<.012&&g.sotto-g.y<.035,JSON.stringify([g.y,g.sotto]));check('5 leggero: '+g.su,g.tri<3000&&g.foto&&g.nome==='Gatto',g.tri)}
check('2 grandezza da gatto',di('divano').alto>.34&&di('divano').alto<.46&&di('letto').alto<.2,JSON.stringify(r.map(g=>g.alto)));
// 4: un tocco apre la scheda, si toglie e torna
await pg.evaluate(()=>{location.hash='#salotto'});await pg.evaluate(()=>__guarda(4.3,1.95,Math.PI/2,-.5));await wait(900);
const p=await pg.evaluate(()=>{const {THREE,scene,camera}=__t;let o;scene.traverse(m=>{if(m.userData.gatto==='seduto')o=m});const v=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]});
await pg.touchscreen.tap(...p);await wait(500);check('4 scheda Gatto con un tocco',await pg.evaluate(()=>!document.querySelector('#info').hidden&&document.querySelector('#infoNome').textContent==='Gatto'&&!document.querySelector('#infoSposta').hidden),await pg.$eval('#infoNome',e=>e.textContent));
const vis=()=>pg.evaluate(()=>{let n=0;__t.scene.traverse(o=>{if(o.userData.gatto==='seduto'){let v=o.children[0];n=1;for(let q=v;q;q=q.parent)if(!q.visible)n=0}});return n});
await pg.$eval('#infoNascondi',e=>e.click());await wait(300);check('4 si toglie',!await vis());await pg.$eval('#annulla',e=>e.click());await wait(400);check('4 Annulla lo riporta',!!await vis());
check('4 resta nell’albero',await pg.evaluate(()=>{const t=__t.movable.find(o=>o.userData.name==='albero-gatto');let n=0;t.traverse(o=>{if(o.userData.gatto)n++});return n===1&&!document.querySelector('#nonsalvato').checkVisibility()}));
await done();
