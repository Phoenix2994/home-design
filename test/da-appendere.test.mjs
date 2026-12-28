// spec/da-appendere.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const click=s=>pg.$eval(s,e=>e.click()).then(()=>wait(300)),hint=()=>pg.$eval('#hint',e=>e.textContent);
const q=()=>pg.evaluate(()=>{const l=__t.movable.filter(o=>o.userData.spec?.quadro),o=l[0];if(!o)return null;o.updateWorldMatrix(true,true);const b=new __t.THREE.Box3().setFromObject(o),s=b.getSize(new __t.THREE.Vector3());return {n:l.length,x:o.position.x,y:o.position.y,z:o.position.z,r:o.rotation.y,l:Math.hypot(s.x,s.z),h:s.y,min:b.min.y,max:b.max.y,st:o.userData.stanza,vis:o.visible}});
const scegli=async()=>{await click('#stanza');await click('#appendi');await click('#listaQuadri [data-quadro=guerrieri]')};
const apriS=async h=>{await pg.evaluate(h=>location.hash=h,h);await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(900)};
const tocca=async(x,y)=>{await pg.touchscreen.tap(x,y);await wait(350)};
check('2 all’inizio non è appeso',!await q());
await click('#stanza');await click('#appendi');const voce=await pg.$eval('#listaQuadri',e=>e.textContent);check('1 elenco con misure',/Tre guerrieri/.test(voce)&&/33,5 × 72/.test(voce)&&/Mario e la tigre/.test(voce)&&/30 × 30/.test(voce)&&/Buddha/.test(voce)&&/60 × 80/.test(voce)&&!/appeso/.test(voce),voce);await click('#listaQuadri [data-quadro=guerrieri]');
check('3 chiede il muro',/tocca il muro/i.test(await hint()));await click('#nonAppendo');check('3 Annulla',!await q()&&await pg.$eval('#nonAppendo',e=>e.hidden));
const libera=()=>pg.evaluate(()=>{const c=document.querySelector('canvas'),l=[];for(const y of [230,270,310,190,350])for(let x=30;x<330;x+=30)if(document.elementFromPoint(x,y)===c)l.push([x,y]);return l});
for(const h of ['salotto','ingresso','corridoio','camera','bagno','cucina','terrazzino','studio']){await apriS('#'+h);if(await q())check('2 senza Salva non resta',false);await scegli();let r=null;for(const [x,y] of await libera()){await tocca(x,y);r=await q();if(r)break}
  check('3 si appende: '+h,!!r&&r.n===1&&r.vis,await hint());if(!r)continue;check('5 in scala: '+h,Math.abs(r.h-.72)<.005&&r.l>.33&&r.l<.42&&r.min>.1&&r.max<3.5,JSON.stringify(r));
  const filo=await pg.evaluate(()=>{const {THREE,scene,movable}=__t,o=movable.find(o=>o.userData.spec?.quadro),n=new THREE.Vector3(Math.sin(o.rotation.y),0,Math.cos(o.rotation.y)),R=new THREE.Raycaster(new THREE.Vector3(o.position.x+n.x*.1,o.position.y+1.5,o.position.z+n.z*.1),n.clone().negate(),0,.5);R.camera=__t.camera;R.layers.enable(1);const v=o.visible;const h=R.intersectObjects(scene.children,true).filter(h=>h.object.isMesh).find(h=>{for(let p=h.object;p;p=p.parent)if(p===o)return false;return true});return h?h.distance-.1:null});check('5 a filo del muro: '+h,filo!==null&&Math.abs(filo)<.004,filo)}
// nello studio: scheda, salvataggio, spostamento, togli
await click('#fatto');check('6 scheda',await pg.evaluate(()=>document.querySelector('#infoNome').textContent==='Tre guerrieri'&&!document.querySelector('#infoMuro').hidden&&!document.querySelector('#infoSposta').hidden&&/Togli dal muro/.test(document.querySelector('#infoElimina').textContent)&&document.querySelector('#infoNascondi').hidden));
await click('#salvacome');await pg.$eval('#nNome',e=>e.value='Prova');await click('#dNome [data-chiudi=ok]');const a=await q();await apriS('#studio');const b=await q();check('7 resta salvato',b&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.004&&b.st==='studio',JSON.stringify([a,b]));
await pg.evaluate(()=>{const k='casa.salotto.salvate',d=JSON.parse(localStorage.getItem(k)),p=d.Prova.pezzi.find(p=>p.spec?.quadro),n=[Math.sin(p.r),Math.cos(p.r)];p.x-=n[0]*.04;p.z-=n[1]*.04;localStorage.setItem(k,JSON.stringify(d))});await apriS('#studio');const c=await q();check('7 torna a filo se il muro si sposta',Math.hypot(a.x-c.x,a.z-c.z)<.004,JSON.stringify([a,c]));
await click('#stanza');await click('#appendi');check('6 l’elenco dice dov’è',/appeso nello studio/.test(await pg.$eval('#listaQuadri',e=>e.textContent)));await click('#dQuadri [data-chiudi]');
await apriS('#salotto');await view('alto');check('2 non si vede nella Panoramica di un’altra stanza',!(await q()).vis);await view('dentro');
// tocco su un mobile: resta dov'è
await apriS('#studio');await scegli();const m=await pg.evaluate(()=>{const {THREE,camera,movable}=__t,o=movable.find(o=>o.userData.name==='divano-studio');camera.updateMatrixWorld();const v=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]});await tocca(...m);const d=await q();check('4 su un mobile no',/muro libero/.test(await hint())&&Math.hypot(d.x-c.x,d.z-c.z)<.001,await hint()+m);await click('#nonAppendo');
await pg.evaluate(()=>{const o=__t.movable.find(o=>o.userData.spec?.quadro);__scheda(o.userData.name,o)});await click('#infoElimina');check('6 Togli lo rimette in elenco',!await q());await click('#annulla');check('6 Annulla lo riporta',!!await q());
await done();
