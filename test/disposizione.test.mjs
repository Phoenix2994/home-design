// spec: ../spec/disposizione.md
import {apri} from './comune.mjs';
const {pg,check,done}=await apri();
const d=await pg.evaluate(()=>{let specchio;__t.scene.traverse(o=>{if(o.isReflector&&!specchio&&(o.parent.userData.name==='specchio'))specchio=o.getWorldPosition(new __t.THREE.Vector3()).x});
  return{specchio,m:__t.movable.map(o=>({n:o.userData.name,x:o.position.x,z:o.position.z}))}});
const uno=n=>d.m.find(o=>o.n===n), sedie=d.m.filter(o=>o.n==='sedia'), uguale=(a,b)=>Math.abs(a-b)<.015;
check('1 tavolo sotto il centro dello specchio',uguale(uno('tavolo').x,d.specchio),uno('tavolo').x+' / '+d.specchio);
check('1 sedie attorno al tavolo',uguale(sedie.reduce((a,o)=>a+o.x,0)/4,d.specchio)&&sedie.every(o=>Math.hypot(o.x-uno('tavolo').x,o.z-uno('tavolo').z)<1));
for(const [n,z] of [['carrello',5.66],['bottiglia con rami',4.93],['giara',4.40]])check('2 '+n,uguale(uno(n).z,z-.4)&&uno(n).z>3.64,uno(n).z);
await done();
