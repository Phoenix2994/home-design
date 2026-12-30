// spec/piano-cottura.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(800);
const r=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld(true);const F=k=>{let g;scene.traverse(o=>{if(!g&&o.userData.info===k)g=o});return g},g=F('piano-cottura'),B=o=>new THREE.Box3().setFromObject(o),b=B(g),c=B(F('cappa-cucina'));let tri=0,nan=false,giu=false;const griglie=[];
 g.traverse(o=>{if(!o.isMesh)return;tri+=(o.geometry.index||o.geometry.attributes.position).count/3;if([...o.geometry.attributes.position.array].some(Number.isNaN))nan=true;
  if(o.geometry.type==='LatheGeometry'){const s=B(o).getSize(new THREE.Vector3());if(s.x>.16&&s.y>.006&&s.y<.01){griglie.push(+s.x.toFixed(3));const p=o.geometry.attributes.position,I=o.geometry.index.array,v=[0,1,2].map(()=>new THREE.Vector3());let su=0;for(let k=0;k<I.length;k+=3){v.forEach((w,h)=>w.fromBufferAttribute(p,I[k+h]));su+=v[1].sub(v[0]).cross(v[2].sub(v[0])).y}if(su<=0)giu=true}}});
 let man=0;g.traverse(o=>{if(o.isMesh&&o.geometry.type==='LatheGeometry'){const s=B(o).getSize(new THREE.Vector3());if(s.x>.03&&s.x<.045&&s.y>.02&&s.y<.03)man++}});
 __scheda('piano-cottura',g);const t=document.querySelector('#info')?.innerText||document.body.innerText;
 return {d:b.getSize(new THREE.Vector3()).toArray(),sc:Math.abs((b.min.z+b.max.z-c.min.z-c.max.z)/2)+0,scx:Math.abs((b.min.x+b.max.x-c.min.x-c.max.x)/2),tri,nan,giu,griglie,man,nomi:__piccoli(g).map(p=>p.nome||'?'),t}});
check('1 misure 74 x 51',Math.abs(Math.max(r.d[0],r.d[2])-.74)<.01&&Math.abs(Math.min(r.d[0],r.d[2])-.51)<.01,r.d.join());
check('4 gli anelli si vedono da sopra',!r.giu);check('2 cinque griglie, una più grande',r.griglie.length===5&&r.griglie.filter(x=>x>.22).length===1,r.griglie.join());
check('3 cinque manopole',r.man===5,r.man);
check('5 si toglie solo il riduttore',r.nomi.join()==='Riduttore per la moka',r.nomi.join());
check('6 triangoli',r.tri<6000&&!r.nan,r.tri);
check('scheda: cinque fuochi',/cinque a gas/.test(r.t),r.t.slice(0,200));
await done();
