// spec/cucina.md punti 28 e 29
import {apri} from './comune.mjs';
const {pg,check,done}=await apri();
const r=await pg.evaluate(()=>{const {THREE,scene,movable}=__t,P=__cucina,o={};scene.updateMatrixWorld(true);for(const n of ['pianta-felce','pianta-filodendro']){const g=movable.find(m=>m.userData.name===n);let c,f;g.traverse(m=>{if(m.geometry?.type==='LatheGeometry')c=new THREE.Box3().setFromObject(m);if(/^(fronde|foglie)$/.test(m.name))f=new THREE.Box3().setFromObject(m)});
  o[n]={orlo:c.max.y,tele:g.position.z-P[0][1],tv:g.position.x-P[0][0],basso:f.min.y,muro:Math.min(f.min.z-P[0][1],f.min.x-P[0][0]),alto:new THREE.Box3().setFromObject(g).max.y}}
  const f=movable.find(m=>m.userData.name==='frigo-cucina'),ante=[];f.traverse(m=>{const t=m.material?.map;if(/^cucina-frigo/.test(t?.userData.materiale)){const u=m.geometry.attributes.uv,q=m.geometry.parameters;ante.push([t.userData.materiale,Math.min(...u.array),Math.max(...u.array),t.image.width/t.image.height,q.width/q.height])}});o.ante=ante;return o});
const a=r['pianta-felce'],b=r['pianta-filodendro'];
check('29 la felce a sinistra è un po’ più bassa',b.orlo-a.orlo>.04&&b.orlo-a.orlo<.09,JSON.stringify(r));
check('29 posizioni',Math.abs(a.tele-.66)<.02&&Math.abs(a.tv-.32)<.02&&Math.abs(b.tele-.29)<.02&&Math.abs(b.tv-.64)<.02,JSON.stringify([a,b]));
check('29 le foglie ricadono sotto il cesto',a.basso<a.orlo-.2&&b.basso<b.orlo-.35);check('29 le foglie non entrano nei muri',a.muro>0&&b.muro>0,[a.muro,b.muro].join());check('29 appese al soffitto',[a,b].every(p=>Math.abs(p.alto-3)<.01));
check('28 due ante, immagini intere e non deformate',r.ante.length===2&&r.ante.every(q=>q[1]===0&&q[2]===1&&Math.abs(q[3]/q[4]-1)<.03),JSON.stringify(r.ante));
await done();
