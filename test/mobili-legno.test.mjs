// spec/mobili-legno.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(800);
const r=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld(true);const O={};
 for(const k of ['console','cassapanca','baule','tavolino-bagno','cassa-bagno','baule-camera','lampadario','lettiera']){let g;scene.traverse(q=>{if(!g&&(q.userData.name===k||q.userData.info===k))g=q});
  const inv=new THREE.Matrix4().makeRotationY(g.rotation.y).setPosition(g.position).invert(),P=k==='lampadario'?[]:__piccoli(g),suoi=new Set(P.flatMap(q=>q.parti)),b=new THREE.Box3(),w=new THREE.Box3(),mat=new Set();let tri=0;
  g.traverse(o=>{if(!o.isMesh)return;const n=o.geometry.index||o.geometry.attributes.position;tri+=n.count/3;const m=o.material.map;if(m?.userData.materiale)mat.add(m.userData.materiale+':'+(m.image?.width||0));if(suoi.has(o))return;o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)));w.expandByObject(o,true)});
  O[k]={d:b.getSize(new THREE.Vector3()).toArray(),w:[...w.min.toArray(),...w.max.toArray()],tri,mat:[...mat],nomi:P.map(p=>p.nome||'?')}}return O});
const cm=(k,d,t=3)=>check(k+' misure '+d.join(' x '),d.every((v,i)=>v==null||Math.abs(r[k].d[i]*100-v)<t),r[k].d.map(v=>(v*100).toFixed(1)).join());
check('console misure 80 x 46',Math.abs(r.console.d[2]-.80)<.02&&Math.abs(r.console.d[0]-.46)<.02,r.console.d.join());cm('cassapanca',[142,57,51]);cm('tavolino-bagno',[60,82,34],2);cm('cassa-bagno',[86,44,36],2);cm('baule-camera',[90,null,null],1);
check('3 bauli',r.baule.d[0]<1.25&&r.baule.nomi.length>=4,JSON.stringify(r.baule.d));
{const a=r['cassa-bagno'].w,l=r.lettiera.w,s=[0,2].map(i=>Math.min(a[i+3],l[i+3])-Math.max(a[i],l[i]));check('5 non tocca la lettiera',Math.min(...s)<=.005,s.join())}
{const w=r.lampadario.w;check('7 lampada 70 x 27',Math.abs(w[3]-w[0]-.70)<.02&&Math.abs(w[5]-w[2]-.27)<.03,w.join());check('7 bordo basso circa 1,97 e attaccata al soffitto',Math.abs(w[1]-1.96)<.03&&w[4]>2.985&&w[4]<=3.0,w.join())}
const N={console:4,cassapanca:2,baule:4,'tavolino-bagno':6,'baule-camera':7};for(const k in N)check('8 '+k+': oggetti con un nome',r[k].nomi.length>=N[k]&&(/console|camera/.test(k)||!r[k].nomi.includes('?')),r[k].nomi.join());
for(const [k,m] of [['console','corridoio-console'],['cassapanca','ingresso-cassapanca'],['baule','ingresso-bauli'],['tavolino-bagno','bagno-mobili'],['cassa-bagno','bagno-mobili'],['baule-camera','camera-baule'],['lampadario','salotto-lampada']]){check('8 '+k+' usa '+m,r[k].mat.some(x=>x.startsWith(m+':')&&+x.split(':')[1]>200),r[k].mat.join());check('9 '+m+' leggero',fs.statSync(new URL('../3d/materiali/'+m+'.jpg',import.meta.url)).size<200e3)}
delete r.lettiera;const t=Object.values(r).reduce((a,x)=>a+x.tri,0);check('9 meno di 45.000 triangoli',t<45000,JSON.stringify(Object.fromEntries(Object.entries(r).map(([k,x])=>[k,x.tri]))));
await done();
