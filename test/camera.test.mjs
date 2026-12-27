// spec: ../spec/camera.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await pg.evaluate(()=>location.hash='#camera');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const P=await pg.evaluate(()=>__camera),d=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])*100,circa=(v,x,t=5)=>Math.abs(v-x)<=t;
for(const [a,b,cm] of [[0,1,360],[1,2,40],[2,3,12],[3,4,442],[4,5,64],[6,7,30],[8,9,94],[10,11,130],[11,12,8],[12,0,316]])check(`1 lato ${a}-${b} = ${cm}`,circa(d(a,b),cm),d(a,b).toFixed(1));
check('1 parete della porta 363',circa(d(9,10),363,5),d(9,10).toFixed(1));
check('2 porta chiusa: non si passa',await pg.evaluate(()=>!__inside(2.3,6.9)));
check('2 porta aperta: si passa',await pg.evaluate(()=>{__porte3d['porta-camera'].aperta=true;const v=[2.6,2.35,2.2,2.0,1.0,-1].every(x=>__inside(x,6.9));__porte3d['porta-camera'].aperta=false;return v}));
check('2 non si entra nell’armadio né nel muro',await pg.evaluate(()=>!__inside(1.9,5)&&!__inside(2,4.5)));
for(const k of ['armadio-camera','letto','baule-camera','tavolino-gong','cassettone','poltrona','termosifone-camera','finestre-camera','mobile-finestre','quadro-camera','telescopio','stiracamicie','servomuto'])check('3 c’è '+k,await pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if(o.userData.info===k||o.userData.name===k)n++});return n>0},k));
check('4 tre lampade',await pg.evaluate(()=>['lampada-camera','lampada-cassettone','lampada-globo'].every(k=>__lampade[k]?.luci.length===1)));
const placche=await pg.evaluate(()=>{const out={};__t.scene.traverse(o=>{if(o.userData.impianto&&/^imp-cam/.test(o.userData.info))out[o.userData.info]=[o.userData.impianto,o.userData.stanza]});return out});
const quante=t=>Object.values(placche).filter(p=>p[0]===t&&p[1]==='camera').length;
check('7 quattro prese e quattro interruttori in camera',quante('presa')===4&&quante('interruttore')===4,JSON.stringify(placche));
check('8 triangoli',await pg.evaluate(()=>{let t=0;__t.scene.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p.userData.stanza!=='camera')p=p.parent;if(p)t+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});return t<70000}));
check('3 azzurri solo i muri del letto e del quadro',await pg.evaluate(()=>{const a=[];__t.scene.traverse(o=>{if(o.userData.latoCamera!==undefined&&o.material.color.getHexString()==='628595')a.push(o.userData.latoCamera)});return a.sort().join()==='3,4'}));
check('10 angolo rientrante dell’armadio',await pg.evaluate(()=>{const {THREE,scene}=__t;let g;scene.traverse(o=>{if(o.userData.info==='armadio-camera'&&!g)g=o});scene.updateMatrixWorld();
  const a=g.localToWorld(new THREE.Vector3(2.06,1,.9)),r=(x,z)=>{const o=g.localToWorld(new THREE.Vector3(x,1,1.2)),d=g.localToWorld(new THREE.Vector3(x,1,0)).sub(o).normalize();const h=(r=>{r.layers.enable(1);return r})(new THREE.Raycaster(o,d)).intersectObject(g,true)[0];return h?1.2-h.distance:0};
  const z=[1.5,1.97,2.05,2.12,2.18].map(x=>r(x));return Math.abs(z[0]-.63)<.02&&z[1]<.53&&z[1]>z[2]&&z[2]>z[3]&&z[3]>=z[4]-.01&&z[4]>.33&&z[4]<.40}));
const siede=async(k,x)=>{await view('dentro');const q=await pg.evaluate((k,x)=>{const {THREE,scene,camera,movable}=__t,o=movable.find(m=>m.userData.name===k);const c=o.localToWorld(new THREE.Vector3(x,.5,.2)),d=o.localToWorld(new THREE.Vector3(x*.6,1.6,1.7));__t.renderer.setAnimationLoop(null);camera.position.copy(d);camera.lookAt(c);camera.updateMatrixWorld();c.project(camera);return [(c.x+1)/2*innerWidth,(1-c.y)/2*innerHeight]},k,x);
  await pg.touchscreen.tap(...q);await wait(400);const t=await pg.evaluate(()=>{const b=document.querySelector('#infoSiedi');return b.checkVisibility()?b.textContent.trim():''});await pg.evaluate(()=>document.querySelector('#infoSiedi').click());await wait(300);
  return [t,await pg.evaluate(()=>__t.seduto?.userData.name),await pg.evaluate(()=>document.querySelector('#nomeVista').textContent)].join()};
{const r=await siede('poltrona',0);check('sedersi 12 poltrona',r==='Siediti,poltrona,Seduto',r)}
{const r=await siede('letto',-.4);check('sedersi 12 letto',r==='Sdraiati,letto,Sdraiato',r)}
check('5 titolo',await pg.title()==='Camera da letto in 3D',await pg.title());
await done();
