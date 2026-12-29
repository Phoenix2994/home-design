// spec/vetrina.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(800);
const r=await pg.evaluate(()=>{const {THREE,movable,scene}=__t;scene.updateMatrixWorld(true);const v=movable.find(o=>o.userData.name==='vetrina'),P=__piccoli(v),b=new THREE.Box3(),mob=new THREE.Box3(),mat={};let tri=0;const suoi=new Set(P.flatMap(q=>q.parti));
  v.traverse(o=>{if(!o.isMesh)return;tri+=(o.geometry.index||o.geometry.attributes.position).count/3;const k=o.material.map?.userData.materiale;if(k)mat[k]=o.material.map.image?.width||0;if(!suoi.has(o))mob.expandByObject(o)});
  const vel=P.find(q=>q.nome==='Veliero'),q=vel.b.clone().applyMatrix4(v.matrixWorld);
  return {tri,mat,nomi:P.map(q=>q.nome||'?'),mob:[mob.min.x,mob.max.x,mob.min.y,mob.max.y,mob.min.z,mob.max.z],vel:[q.min.x,q.max.x,q.min.y,q.max.y,q.min.z,q.max.z],
   fuori:P.filter(q=>q!==vel&&(q.b.min.x<-.075||q.b.max.x>.205||Math.abs(q.b.min.z)>.51||Math.abs(q.b.max.z)>.51)).map(q=>q.nome),
   urti:P.flatMap((a,i)=>P.slice(i+1).filter(b=>{const s=a.b.clone().intersect(b.b);return !s.isEmpty()&&Math.min(s.max.x-s.min.x,s.max.y-s.min.y,s.max.z-s.min.z)>.012}).map(b=>a.nome+' / '+b.nome))}});
const [x0,x1,y0,y1,z0,z1]=r.mob;
check('1 larga 124',Math.abs(z1-z0-1.24)<.012,z1-z0);check('1 a 56 e 50 dagli angoli',Math.abs(z0-4.48)<.012&&Math.abs(z1-5.72)<.012,[z0,z1].join());
check('1 alta circa 230, a terra',Math.abs(y1-2.306)<.02&&Math.abs(y0)<.005,[y0,y1].join());check('1 profonda circa 42 e non entra nel muro',Math.abs(x1-x0-.42)<.02&&x1<5.72,[x0,x1].join());
for(const k of ['salotto-vetrina','salotto-noce','salotto-vetrina-oggetti']){check('3 '+k+' caricato',r.mat[k]>200,r.mat[k]);check('7 '+k+' leggero',fs.statSync(new URL('../3d/materiali/'+k+'.jpg',import.meta.url)).size<200e3)}
check('5 almeno 35 oggetti, tutti con un nome',r.nomi.length>=35&&!r.nomi.includes('?'),r.nomi.join());
for(const n of ['Scatola di Magic','Valigetta di alluminio','Super Tombola','Dobble','Dixit','Decanter','Veliero'])check('5 '+n,r.nomi.includes(n));
check('5 stanno dentro il mobile',!r.fuori.length,r.fuori.join());check('5 non si compenetrano',!r.urti.length,r.urti.join('; '));
check('6 veliero sopra il mobile e sotto il soffitto',r.vel[2]>2.29&&r.vel[2]<2.33&&r.vel[3]<2.98,r.vel.join());check('6 non tocca muro e condizionatore',r.vel[1]<5.72&&(r.vel[4]>4.9||r.vel[3]<3),r.vel.join());
check('7 leggera',r.tri<20000,r.tri);
await done();
