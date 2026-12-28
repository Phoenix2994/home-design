// spec/materiali.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(500);
const r=await pg.evaluate(()=>{const o={};__t.scene.traverse(m=>{if(!m.isMesh||m.userData.fuso)return;const t=(m.material[0]||m.material).map;if(!t?.userData.materiale)return;(o[t.userData.materiale]??=[]).push([t.image?.width||0,(m.material[0]||m.material).type,t.wrapS])});return o});
for(const k of ['mattoncini','quarzo','anta','cemento','marmo','frigo','microonde','pavimento','forno','orologi']){const l=r['cucina-'+k]||[];check('1 '+k+' usato e caricato',l.length>0&&l.every(v=>v[0]>200),JSON.stringify(l[0]));check('3 '+k+' reagisce alla luce',l.every(v=>v[1]==='MeshStandardMaterial'));
  check('2 '+k+' leggero',fs.statSync(new URL('../3d/materiali/cucina-'+k+'.jpg',import.meta.url)).size<200e3)}
for(const k of ['salotto-pavimento','salotto-tavolo','salotto-credenza-dx','salotto-credenza-sx','ingresso-pavimento','ingresso-portone','ingresso-citofono','ingresso-disco','casa-porta','cucina-tavolo','bagno-tappeto','cucina-libro','cucina-frigo-sotto','cucina-tv']){check('8 '+k+' usato',(r[k]||[]).length>0);check('2 '+k+' leggero',fs.statSync(new URL('../3d/materiali/'+k+'.jpg',import.meta.url)).size<200e3)}
const s=await pg.evaluate(()=>{const o={};__t.scene.traverse(m=>{const k=m.isMesh&&(m.material[0]||m.material).map?.userData.materiale;if(['salotto-orologio','cucina-home','cucina-serra','casa-maniglia'].includes(k))o[k]=m.material.alphaTest});return o});
check('12 quattro sagome ritagliate',Object.values(s).join()==='0.5,0.5,0.5,0.5',JSON.stringify(s));
const v=await pg.evaluate(()=>{const {THREE,scene,movable}=__t;scene.updateMatrixWorld();const t=movable.find(o=>o.userData.name==='tavolo'),b=new THREE.Box3().setFromObject(t),q=b.getSize(new THREE.Vector3());const z=[];t.traverse(m=>{if(m.userData.pezzo?.nome==='Vaso con le piante')z.push(m)});const p=new THREE.Box3();for(const m of z)p.expandByObject(m);const c=p.getCenter(new THREE.Vector3());return [q.x,q.z,z.length,c.x-t.position.x,c.z-t.position.z,p.min.y,p.max.y]});
check('9 tavolo 115 x 135, lungo verso lo specchio',Math.abs(v[0]-1.15)<.012&&Math.abs(v[1]-1.35)<.012,v.join());check('9 vaso al centro, appoggiato',v[2]>10&&Math.abs(v[3])<.04&&Math.abs(v[4])<.04&&Math.abs(v[5]-.78)<.01,v.join());
await done();
