// spec: ../spec/sedersi.md (regole 8-11)
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
// posti in coordinate del divano: [x, z, direzione x, direzione z]
const POSTI=[[0,.63,0,1],[.72,.63,0,1],[-.8,.61,1,0],[-.8,1.31,1,0],[-.9,1.96,1,0]];
const stato=()=>pg.evaluate(P=>{const {THREE,movable,camera}=__t,g=movable.find(o=>o.userData.name==='divano'),o=__t.seduto;g.updateMatrixWorld();
  const d=camera.getWorldDirection(new THREE.Vector3());d.y=0;d.normalize();
  const i=P.findIndex(([x,z,fx,fz])=>{const a=g.localToWorld(new THREE.Vector3(x,0,z)),f=g.localToWorld(new THREE.Vector3(x+fx,0,z+fz)).sub(a).normalize();
    return Math.hypot(camera.position.x-a.x,camera.position.z-a.z)<.2&&f.dot(d)>.97});
  return{divano:o===g,sedia:!!o&&o!==g,i,y:camera.position.y}},POSTI);
// tocca il punto dello schermo che mostra il divano più vicino al posto voluto
const tocca=async(v,n)=>{await view(v);const pts=(await scan()).filter(p=>p.name==='divano');
  const t=await pg.evaluate(([x,z])=>{const {THREE,movable,camera}=__t,g=movable.find(o=>o.userData.name==='divano');const v=g.localToWorld(new THREE.Vector3(x,.47,z)).project(camera);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}},POSTI[n]);
  const p=pts.reduce((a,b)=>Math.hypot(b.x-t.x,b.y-t.y)<Math.hypot(a.x-t.x,a.y-t.y)?b:a,pts[0]);
  if(!p)return false;await pg.touchscreen.tap(p.x,p.y);await wait(500);await pg.evaluate(()=>{const b=document.querySelector('#infoSiedi');if(b?.checkVisibility())b.click()});await wait(500);return true};
for(const v of ['alto','divano'])for(let n=0;n<POSTI.length;n++){await tocca(v,n);const s=await stato();check(`8 ${v}: tocco sul posto ${n}`,s.divano&&s.i===n,JSON.stringify(s));
  if(s.divano)check(`9 posto ${n}: occhi a 1,10 m`,Math.abs(s.y-1.1)<.06,s.y)}
await view('alto');const visti=[];for(let k=0;k<9;k++){await pg.$eval('#siedi',e=>e.click());await wait(500);const s=await stato();visti.push(s.divano?'d'+s.i:s.sedia?'s':'-')}
check('10 il pulsante fa sedie poi divano',visti.join()==='s,s,s,s,d0,d1,d2,d3,d4',visti.join());
const r=await pg.$eval('#stick',e=>{const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}});
await pg.touchscreen.touchStart(r.x,r.y);await pg.touchscreen.touchMove(r.x,r.y-45);await wait(900);await pg.touchscreen.touchEnd();await wait(300);
check('11 il joystick fa alzare dal divano',!(await stato()).divano);
await done();
