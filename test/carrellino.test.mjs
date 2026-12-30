// spec/carrellino.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(800);
const r=await pg.evaluate(()=>{const {THREE,scene,movable}=__t;scene.updateMatrixWorld(true);const g=movable.find(o=>o.userData.name==='carrello'),nomi=__piccoli(g).map(p=>p.nome||'?'),mat=new Set();let tri=0,raggi=0;const f=new THREE.Box3(),v=new THREE.Vector3();
 g.traverse(o=>{if(!o.isMesh)return;tri+=(o.geometry.index||o.geometry.attributes.position).count/3;const m=(o.material[0]||o.material).map?.userData.materiale;if(m)mat.add(m)});
 f.setFromObject(g);let piano=0;const R=new THREE.Raycaster(new THREE.Vector3(g.position.x+.2,2,g.position.z-.02+.2),new THREE.Vector3(0,-1,0));
 return {nomi,mat:[...mat],tri,b:[f.min.toArray(),f.max.toArray()],pos:g.position.toArray()}});
check('1 posto',Math.abs(r.pos[0]-2.53)<.001&&Math.abs(r.pos[2]-5.26)<.001,r.pos.join());
check('1 lunghezza con maniglia e ruote',Math.abs(r.b[1][2]-r.b[0][2]-.94)<.04,JSON.stringify(r.b));
for(const m of ['salotto-carrello','salotto-carrello-oggetti'])check('2 '+m,r.mat.includes(m),r.mat.join());
for(const n of ['Piantina','Aquila intagliata','Fontanella','Paravento dipinto','Sfera armillare','Elefantino di ceramica','Guerriero di terracotta','Cavallo di bronzo','Rotolo di carta','Pannello laccato','Vassoio con bicchiere di bambù','Sasso','Radice bianca','Statua di legno scuro','Lanterna di seta'])check('3-4 '+n,r.nomi.filter(x=>x===n).length===1,r.nomi.join());
check('5 la struttura non si toglie',r.nomi.filter(x=>x==='?').length<=1,r.nomi.join());
check('7 triangoli',r.tri<20000,r.tri);
await done();
