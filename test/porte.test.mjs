// spec: ../spec/porte.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const q=()=>pg.evaluate(()=>Object.fromEntries(Object.entries(__porte3d).map(([k,v])=>[k,[v.aperta,v.vani.some(o=>o.visible),v.ante.map(([o])=>+o.rotation.y.toFixed(2))]])));
const prima=await q();
check('2 otto porte',Object.keys(prima).length===8,Object.keys(prima).join());
for(const k in prima)check('2 di partenza '+k,prima[k][0]===(k==='porta-salotto'||k==='porta-vetri'));
const dentro=(x,z)=>pg.evaluate((x,z)=>__inside(x,z),x,z);
// tocco vero sul portone
await view('dentro');
await pg.evaluate(()=>{const {camera,renderer}=__t;renderer.setAnimationLoop(null);camera.position.set(7.9,1.5,2);camera.rotation.set(0,0,0);camera.fov=70;camera.updateProjectionMatrix();renderer.render(__t.scene,camera)});
const punto=await pg.evaluate(()=>{const {THREE,camera,scene}=__t;let o;scene.traverse(x=>{if(!o&&x.userData.info==='portone'&&x.children.length&&__porte3d.portone.ante[0][0]===x)o=x});
  const c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());c.y=1.5;const v=c.project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}});
await pg.touchscreen.tap(punto.x,punto.y);await wait(600);
const testo=()=>pg.evaluate(()=>[document.querySelector('#infoNome').textContent,document.querySelector('#infoPorta').textContent.trim(),document.querySelector('#infoPorta').hidden,document.querySelector('#infoNascondi').hidden]);
check('1 scheda con Apri',JSON.stringify(await testo())===JSON.stringify(['Portone d’ingresso','Apri',false,true]),JSON.stringify(await testo()));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const premi=async k=>{await pg.evaluate(k=>{const q=__porte3d[k];q.aperta=!q.aperta},k);await wait(1800)};
for(const k of Object.keys(prima)){await premi(k);const d=(await q())[k];check('1 gira '+k,JSON.stringify(d[2])!==JSON.stringify(prima[k][2]),JSON.stringify([prima[k][2],d[2]]))}
const aperte=await q();check('3 buio dietro la camera aperta',aperte['porta-camera'][1]);
// ora salotto e vetri sono chiuse
check('4 salotto chiusa',!await dentro(5.7,2));check('4 vetri chiusa',!await dentro(6.5,3.88));
await premi('porta-salotto');await premi('porta-vetri');check('4 salotto riaperta',await dentro(5.7,2));check('4 vetri riaperta',await dentro(6.5,3.88));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
check('5 tornano come prima',JSON.stringify(await q())===JSON.stringify(prima));
await done();
