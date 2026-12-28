// spec: ../spec/tutta-la-casa.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const stato=()=>pg.evaluate(()=>({nome:document.querySelector('#nomeVista').textContent,titolo:document.title,hash:location.hash,nomi:document.querySelector('#nomi').checkVisibility(),scheda:document.querySelector('#info').checkVisibility(),x:__t.camera.position.x,z:__t.camera.position.z}));
const casa=async()=>{await pg.evaluate(()=>document.querySelector('#vista').click());await wait(200);await pg.evaluate(()=>document.querySelector('[data-v=casa]').click());await wait(1200)};
await casa();let s=await stato();check('1 nel pannello',s.nome==='Tutta la casa'&&s.nomi,JSON.stringify(s));
const nomi=await pg.$$eval('#nomi button',l=>l.map(b=>{const r=b.getBoundingClientRect();return {k:b.dataset.entra,t:b.textContent,l:r.left,r:r.right,a:r.top,b:r.bottom}}));
check('2 otto nomi',nomi.length===8,nomi.map(n=>n.t).join());check('2 nomi dentro lo schermo',nomi.every(n=>n.l>=0&&n.r<=390&&n.a>60&&n.b<720),JSON.stringify(nomi));
check('2 nomi non sovrapposti',nomi.every((a,i)=>nomi.every((b,j)=>j<=i||a.r<b.l||b.r<a.l||a.b<b.a||b.b<a.a)));check('2 nomi facili da toccare',nomi.every(n=>n.b-n.a>=34));
const vis=k=>pg.evaluate(k=>{let ok=false;__t.scene.traverse(o=>{if(o.userData.info!==k&&o.userData.name!==k)return;let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;ok||=v});return ok},k);
for(const k of ['divano','baule','letto','bidet','frigo-cucina','scrivania-studio','lavatrice'])check('1 si vede '+k,await vis(k));
check('1 niente soffitti',await pg.evaluate(()=>{for(let p=__t.scene.getObjectByName('trave-studio');p;p=p.parent)if(!p.visible)return true;return false}));
await pg.evaluate(()=>__uniti());await wait(1500);
const peso=()=>pg.evaluate(()=>{const r=__t.renderer;r.info.autoReset=false;__alleggerisci();__alleggerisci();r.info.reset();r.render(__t.scene,__t.camera);const n=r.info.render.calls;r.info.autoReset=true;return n});
const p=await peso();check('6 meno di 1000 pezzi',p<1000,p);
const punto=(x,z,y=0)=>pg.evaluate((x,y,z)=>{const v=new __t.THREE.Vector3(x,y,z).project(__t.camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},x,y,z);
await pg.touchscreen.tap(20,740);await wait(300);check('3 fuori non succede nulla',(await stato()).nome==='Tutta la casa');
{const [x,y]=await punto(2.8,3.4);await pg.touchscreen.touchStart(x,y);await pg.touchscreen.touchMove(x+40,y+30);await pg.touchscreen.touchEnd();await wait(300);check('5 trascinare non fa entrare',(await stato()).nome==='Tutta la casa')}
const libere=()=>pg.evaluate(()=>{let n=0;__t.scene.traverse(m=>{if(m.isMesh&&m.layers.mask===1)n++});return n});
// nome
await pg.$eval('#nomi [data-entra=cucina]',b=>b.click());await wait(1000);s=await stato();check('3 dal nome si entra in cucina',s.nome==='Cammina'&&!s.nomi&&s.x>8.7&&s.z<4,JSON.stringify(s));
check('4 stanza attuale',s.titolo==='Cucina in 3D'&&s.hash==='#cucina',JSON.stringify(s));check('4 Seduto della cucina',await pg.evaluate(()=>{document.querySelector('#siedi').click();return __t.seduto?.userData.name})==='sedia-cucina');
await view('alto');check('7 Panoramica solo della cucina',await vis('frigo-cucina')&&!await vis('divano')&&!await vis('letto'));
// un punto della stanza, anche sopra un mobile
for(const [k,x,z,t] of [['camera',-1,7,'Camera da letto in 3D'],['studio',9.6,5.2,'Studio in 3D'],['salotto',2.8,3.6,'Salotto in 3D'],['bagno',9.9,7.9,'Bagno in 3D']]){await casa();const sotto=await pg.evaluate(()=>{document.querySelector('#nomi').style.visibility='hidden'});const [a,b]=await punto(x,z);await pg.touchscreen.tap(a,b);await wait(900);await pg.evaluate(()=>{document.querySelector('#nomi').style.visibility=''});s=await stato();check('3 toccando '+k,s.nome==='Cammina'&&s.titolo===t&&s.hash==='#'+k&&!s.scheda,JSON.stringify(s))}
// tornando a camminare gli oggetti piccoli ci sono di nuovo
await view('alto');const prima=await libere();await casa();await wait(800);const inCasa=await pg.evaluate(()=>{let n=0;const b=new __t.THREE.Box3(),d=new __t.THREE.Vector3();__t.scene.traverse(m=>{if(m.isMesh&&m.layers.mask===1){b.setFromObject(m).getSize(d);if(Math.max(d.x,d.y,d.z)<.3)n++}});return n});check('6 pezzi piccoli non disegnati',inCasa===0,inCasa);await view('alto');check('6 poi tornano',(await libere())===prima,prima+' '+await libere());
const url=pg.url().split('#')[0];await pg.goto(url+'#casa');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);check('1 dalla pagina iniziale',(await stato()).nome==='Tutta la casa');
await done();
