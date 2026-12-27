// spec/battiscopa.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(500);
const r=await pg.evaluate(()=>{const {THREE,scene}=__t,o={};scene.updateMatrixWorld(true);const ray=new THREE.Raycaster();
  scene.traverse(m=>{const s=m.userData.battiscopa;if(!s||!m.userData.tratti)return;const b=new THREE.Box3().setFromObject(m);m.layers.enable(0);let n=0,buchi=[];
    // ogni 5 cm, un raggio dalla stanza verso il muro, a 4 cm da terra, deve incontrarlo
    for(const [x1,z1,x2,z2] of m.userData.tratti){const L=Math.hypot(x2-x1,z2-z1),ux=(x2-x1)/L,uz=(z2-z1)/L;for(let t=.003;t<L;t+=.05){n++;ray.set(new THREE.Vector3(x1+ux*t-uz*.05,.04,z1+uz*t+ux*.05),new THREE.Vector3(uz,0,-ux));ray.far=.06;const h=ray.intersectObject(m);if(!h.length)buchi.push([x1+ux*t,z1+uz*t])}}
    o[s]={n,buchi,alto:b.max.y,tratti:m.userData.tratti}});
  const pz=(k,p)=>o[k].tratti.some(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1),t=((p[0]-x1)*(x2-x1)+(p[1]-z1)*(z2-z1))/L/L;return t>0&&t<1&&Math.hypot(x1+(x2-x1)*t-p[0],z1+(z2-z1)*t-p[1])<.05});
  const P=__cucina,mez=(a,b,cm)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])*100;return [a[0]+(b[0]-a[0])*cm/L,a[1]+(b[1]-a[1])*cm/L]};
  return {o,dispensa:pz('cucina',mez(P[0],P[1],292)),porta:pz('cucina',mez(P[13],P[0],66)),accanto:pz('cucina',mez(P[0],P[1],120))}});
for(const s of ['salotto','ingresso','corridoio','cucina']){const v=r.o[s];check('1 battiscopa in '+s,!!v&&v.n>50,JSON.stringify(v?.n));if(v){check('1 '+s+' senza buchi',!v.buchi.length,JSON.stringify(v.buchi.slice(0,4)));check('2 '+s+' alto 8',Math.abs(v.alto-.08)<.001)}}
check('1 si ferma alla porta della dispensa',!r.dispensa&&r.accanto);check('1 si ferma alla porta della cucina',!r.porta);
await done();
