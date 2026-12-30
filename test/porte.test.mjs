// spec: ../spec/porte.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const q=()=>pg.evaluate(()=>Object.fromEntries(Object.entries(__porte3d).map(([k,v])=>[k,[v.aperta,v.vani.some(o=>o.visible),v.ante.map(([o])=>+o.rotation.y.toFixed(2))]])));
const prima=await q();
check('2 nove porte',Object.keys(prima).length===9,Object.keys(prima).join());
for(const k in prima)check('2 di partenza '+k,prima[k][0]===!['portone','porta-sgabuzzino'].includes(k));
const dentro=(x,z)=>pg.evaluate((x,z)=>__inside(x,z),x,z);
// tocco vero sul portone
await view('dentro');
await pg.evaluate(()=>{const {camera,renderer}=__t;renderer.setAnimationLoop(null);__uniti();camera.position.set(7.9,1.5,2);camera.rotation.set(0,0,0);camera.fov=70;camera.updateProjectionMatrix();camera.updateMatrixWorld();for(let i=0;i<4;i++)__alleggerisci();renderer.render(__t.scene,camera)});
const punto=await pg.evaluate(()=>{const {THREE,camera,scene}=__t;let o;scene.traverse(x=>{if(!o&&x.userData.info==='portone'&&x.children.length&&__porte3d.portone.ante[0][0]===x)o=x});
  const c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());c.y=1.5;const v=c.project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}});
await pg.touchscreen.tap(punto.x,punto.y);await wait(600);
const testo=()=>pg.evaluate(()=>[document.querySelector('#infoNome').textContent,document.querySelector('#infoPorta').textContent.trim(),document.querySelector('#infoPorta').hidden,document.querySelector('#infoNascondi').hidden]);
check('1 scheda con Apri',JSON.stringify(await testo())===JSON.stringify(['Portone d’ingresso','Apri',false,true]),JSON.stringify(await testo()));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const premi=async k=>{await pg.evaluate(k=>{const q=__porte3d[k];q.aperta=!q.aperta},k);await wait(1800)};
for(const k of Object.keys(prima)){await premi(k);const d=(await q())[k];check('1 gira '+k,JSON.stringify(d[2])!==JSON.stringify(prima[k][2]),JSON.stringify([prima[k][2],d[2]]))}
await premi('porta-camera');const aperte=await q();check('3 dietro la porta della camera non c’è più il buio: c’è la camera',!aperte['porta-camera'][1]);
// ora salotto e vetri sono chiuse
check('4 salotto chiusa',!await dentro(5.7,2));check('4 vetri chiusa',!await dentro(6.5,3.88));
await premi('porta-salotto');await premi('porta-vetri');check('4 salotto riaperta',await dentro(5.7,2));check('4 vetri riaperta',await dentro(6.5,3.88));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
check('5 tornano come prima',JSON.stringify(await q())===JSON.stringify(prima));
// i lati delle maniglie si misurano a porte chiuse
await pg.evaluate(()=>{for(const k of ['porta-camera','porta-bagno','porta-studio','porta-cucina','portafinestra-cucina'])__porte3d[k].aperta=false});await wait(1800);
const m=await pg.evaluate(()=>{const o={n:0,colori:new Set(),vetro:0,porte:new Set()};__t.scene.traverse(q=>{if(q.userData.maniglia){o.n++;o.colori.add(q.material.color.getHexString());for(let p=q;p;p=p.parent)if(__porte3d[p.userData.info]){o.porte.add(p.userData.info);break}}if(q.userData.vetro)for(let p=q;p;p=p.parent)if(p.userData.info==='porta-cucina')o.vetro++});return {n:o.n,colori:[...o.colori],vetro:o.vetro,porte:o.porte.size}});
check('6 maniglie argento su sette porte',m.porte===7&&m.colori.join()==='ffffff'&&m.n===7,JSON.stringify(m));{const f=await pg.evaluate(()=>{const o=new Set();__t.scene.traverse(q=>{if(q.userData.maniglia)o.add(q.material.map?.userData.materiale+'/'+q.geometry.attributes.position.count)});return [...o].join()});check('6 maniglie piatte, dalla foto',f==='casa-maniglia/12',f)}
check('6 cucina a vetro',m.vetro===1,JSON.stringify(m));
{const h=await pg.evaluate(()=>{const {THREE,scene}=__t,o={};scene.updateMatrixWorld(true);for(const [k,v] of Object.entries(__porte3d)){const p=[];for(const [a] of v.ante)a.traverse(q=>{if(q.userData.maniglia)p.push(q.getWorldPosition(new THREE.Vector3()))});const c=new THREE.Box3();for(const [a] of v.ante)c.expandByObject(a);const m=c.getCenter(new THREE.Vector3());o[k]=p.length?[p.reduce((s,q)=>s+q.x,0)/p.length-m.x,p.reduce((s,q)=>s+q.z,0)/p.length-m.z]:null}return o});
// porte sul lato est: a sinistra vuol dire nord (z minore); in fondo: est (x maggiore); camera: a destra vuol dire nord
check('7 studio a sinistra',h['porta-studio'][1]<-.15,JSON.stringify(h['porta-studio']));check('7 bagno a sinistra',h['porta-bagno'][1]<-.15);
check('7 sgabuzzino a sinistra',h['porta-sgabuzzino'][0]>.1);check('7 camera a destra',h['porta-camera'][1]<-.15,JSON.stringify(h['porta-camera']));
const n=await pg.evaluate(()=>__porte3d['porta-vetri'].ante.map(([a])=>{let n=0;a.traverse(q=>{if(q.userData.maniglia)n++});return n>0}).join());check('7 vetri: solo anta ovest',n==='true,false',n)}
{const v=await pg.evaluate(()=>{let n=0,ok=true;for(const k of ['porta-salotto','porta-vetri','porta-cucina'])for(const [a] of __porte3d[k].ante){let g=0;a.traverse(q=>{if(q.userData.vetro){g++;n++;ok=ok&&q.material.transparent&&q.material.opacity<=1}else if(q.isMesh&&!q.userData.maniglia){q.geometry.computeBoundingBox();const s=new __t.THREE.Vector3();q.geometry.boundingBox.getSize(s);if(s.y>1&&s.z>.3)ok=false}})}return n+','+ok});check('8 cinque vetri trasparenti, niente pieno dietro',v==='5,true',v)}
{const r=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld(true);const z=k=>__porte3d[k].ante.map(([a])=>{const p=[];a.traverse(q=>{if(q.userData.maniglia)p.push(q.getWorldPosition(new THREE.Vector3()).z)});return p.length});const c=__porte3d['porta-cucina'].ante[0][0],p=[];c.traverse(q=>{if(q.userData.maniglia)p.push(q.getWorldPosition(new THREE.Vector3()).z)});const m=new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3()).z;return {s:z('porta-salotto'),h:__porte3d['porta-salotto'].ante.map(([a])=>a.position.z),k:p.reduce((s,v)=>s+v,0)/p.length-m}});
check('9 cucina a sinistra',r.k<-.15,r.k);check('9 salotto solo anta destra',(r.s[0]>0)!==(r.s[1]>0)&&r.h[r.s[0]>0?0:1]<r.h[r.s[0]>0?1:0],JSON.stringify(r))}
{const r=await pg.evaluate(()=>{const {THREE}=__t,[a]=__porte3d.portone.ante[0];const b=new THREE.Box3().setFromObject(a);return [__porte3d.portone.ante.length,b.max.x-b.min.x]});check('10 portone: un’anta sola, più stretta del vano',r[0]===1&&r[1]<.95&&r[1]>.5,JSON.stringify(r))}
{const f=await pg.evaluate(()=>{const s=new Set();let ok=true;__t.scene.traverse(q=>{if(q.userData.finestra){s.add(q.userData.finestra);ok=ok&&q.material.color.getHexString()==='c3c6ca'&&q.position.y>1.2&&q.position.y<1.45}});return s.size+','+ok});check('11 maniglie alle tre finestre',f==='3,true',f)}
{const r=await pg.evaluate(()=>{const {THREE,scene}=__t,R=new THREE.Raycaster(),out=[];R.camera=__t.camera;R.layers.enable(1);const Z=__porte.cucina,g=[];scene.traverse(q=>{if(q.isMesh&&q.name==='soglia')g.push(new THREE.Box3().setFromObject(q))});
  const vecchi=[];scene.traverse(q=>{if(q.name==='soglia'){vecchi.push([q,q.raycast]);q.raycast=THREE.Mesh.prototype.raycast}});
  for(const b of g){const z=(b.min.z+b.max.z)/2;for(let x=b.min.x-.15;x<b.max.x+.15;x+=.004){R.set(new THREE.Vector3(x,.3,z),new THREE.Vector3(0,-1,0));R.far=.4;if(!R.intersectObjects(scene.children,true).length)out.push([+x.toFixed(3),+z.toFixed(2)])}}
  for(const [q,f] of vecchi)q.raycast=f;return [g.length,out]});check('13 pavimento continuo sulle soglie',r[0]===4&&!r[1].length,JSON.stringify([r[0],r[1].slice(0,5),r[1].length]))}
await done();
