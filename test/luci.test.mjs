// spec: ../spec/luci.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const stato=()=>pg.evaluate(()=>{let accese=0,lampade=0,cielo,ombre=0;__t.scene.traverse(o=>{if(o.userData.sera){lampade++;if(o.visible)accese++}if(o.isHemisphereLight)cielo=o.intensity;if(o.userData.ombra)ombre++});return {accese,lampade,cielo,ombre,sera:document.querySelector('#sera').getAttribute('aria-pressed')}});
const g=await stato();
check('1 ombre negli angoli',g.ombre>40,g.ombre);check('4 di giorno lampade spente',g.accese===0&&g.lampade===21,JSON.stringify(g));
await pg.evaluate(()=>document.querySelector('#sera').click());await wait(1500);const s=await stato();
check('4 di sera accese',s.accese===21&&s.cielo<.6&&s.sera==='true',JSON.stringify(s));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);check('5 la sera resta',(await stato()).accese===21);
await pg.evaluate(()=>document.querySelector('#sera').click());await wait(1500);const f=await stato();check('5 torna il giorno',f.accese===0&&f.cielo===g.cielo,JSON.stringify(f));
await view('alto');check('3 niente ombre del soffitto in Panoramica',await pg.evaluate(()=>{let v=0;__t.scene.traverse(o=>{if(o.userData.ombra&&o.rotation&&o.parent&&o.parent.type==='Group'&&!o.parent.parent?.isGroup){let ok=true;for(let p=o;p;p=p.parent)if(!p.visible)ok=false;if(ok&&Math.abs(o.position.y-2.998)<.001)v++}});return v===0}));
const lum=()=>pg.evaluate(()=>Object.fromEntries(Object.entries(__lampade).map(([k,q])=>[k,q.accesa&&q.luci.every(l=>l.visible)])));
check('9 le lampade e la TV',Object.keys(await lum()).sort().join()==='barra-cucina,cappa-cucina,lampada-bagno,lampada-bauli,lampada-camera,lampada-cassettone,lampada-corridoio,lampada-cucina,lampada-globo,lampada-ingresso,lampada-salotto,lampada-specchio,lampada-studio,lampada-tavolino,lampada-terrazzino,lampadario,pensili-cucina,plafoniera-studio,poldina,poldina-carrello,studio-monitor,studio-portatile,tv,tv-cucina',Object.keys(await lum()).join());
check('10 corridoio: due luci insieme',await pg.evaluate(()=>__lampade['lampada-corridoio'].luci.length===2));
await view('dentro');
await pg.evaluate(()=>{const {camera,renderer,scene}=__t;renderer.setAnimationLoop(null);camera.position.set(6.6,1.5,5.245);camera.lookAt(7.155,1.22,5.245);camera.fov=45;camera.updateProjectionMatrix();renderer.render(scene,camera)});
const p=await pg.evaluate(()=>{const {THREE,camera,scene}=__t;let o;scene.traverse(q=>{if(!o&&q.userData.info==='poldina'&&q.geometry?.type==='CylinderGeometry'&&q.geometry.parameters.height>.1)o=q});const v=o.getWorldPosition(new THREE.Vector3()).project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}});
await pg.touchscreen.tap(p.x,p.y);await wait(600);
const testo=()=>pg.evaluate(()=>[document.querySelector('#infoNome').textContent,document.querySelector('#infoLuce').textContent.trim()].join());
check('9 scheda Poldina',await testo()==='Lampada Poldina,Accendi',await testo());
await pg.evaluate(()=>document.querySelector('#infoLuce').click());await wait(300);
const d=await lum();check('9 si accende da sola, di giorno',d.poldina&&!d.lampadario&&await testo()==='Lampada Poldina,Spegni',JSON.stringify(d));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);check('9 resta accesa alla riapertura',(await lum()).poldina===true);
await pg.evaluate(()=>{__luce(false);__luce(true)});{const l=await lum();check('12 Buio non accende le TV',l.tv===false&&l['tv-cucina']===false)}
await pg.evaluate(()=>__t.setView('tv'));await wait(600);
const q=await pg.evaluate(()=>{const {THREE,camera}=__t;camera.updateMatrixWorld();const v=__lampade.tv.parti[0].getWorldPosition(new THREE.Vector3()).project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}});
await pg.touchscreen.tap(q.x,q.y);await wait(600);
check('12 scheda TV',await testo()==='TV,Accendi',await testo());
await pg.evaluate(()=>document.querySelector('#infoLuce').click());await wait(300);
check('12 la TV si accende',await pg.evaluate(()=>__lampade.tv.accesa&&__lampade.tv.parti[0].visible&&!!__lampade.tv.parti[0].material.map.image));
await pg.evaluate(()=>{let g;__t.scene.traverse(o=>{if(!g&&o.userData.info==='tv-cucina')g=o});__scheda('tv-cucina',g)});
check('13 scheda TV della cucina con Accendi',await testo()==='TV della cucina,Accendi'&&await pg.evaluate(()=>!document.querySelector('#infoLuce').hidden&&!document.querySelector('#infoNascondi').hidden),await testo());
await pg.evaluate(()=>document.querySelector('#infoLuce').click());await wait(300);
check('13 la TV della cucina si accende con la sua immagine',await pg.evaluate(()=>{const p=__lampade['tv-cucina'].parti[0];return p.visible&&p.material.map.image?.width>900&&__lampade['tv-cucina'].accesa}));
await pg.evaluate(()=>{__luce(false);let g;__t.scene.traverse(o=>{if(!g&&o.userData.info==='pensili-cucina')g=o});__scheda('pensili-cucina',g)});
check('15 la luce sotto i pensili si accende dalla loro scheda',await testo()==='Pensili a tre ante,Accendi',await testo());
await pg.evaluate(()=>document.querySelector('#infoLuce').click());await wait(300);{const l=await lum();check('15 si accende da sola',l['pensili-cucina']&&!l['barra-cucina'],JSON.stringify(l))}
const br=await pg.evaluate(()=>{const {THREE,scene}=__t,P=__cucina,q=__lampade['barra-cucina'],b=new THREE.Box3().setFromObject(q.parti[1]),c=new THREE.Box3().setFromObject(q.parti[0]);return {l:b.max.x-b.min.x,trave:(c.min.z-P[0][1])*100,alto:b.max.y,velati:q.parti.filter(o=>o.userData.alone).length,vis:q.parti.filter(o=>o.userData.alone).some(o=>o.visible)}});
check('14 barra lunga circa 3 m, contro la trave e il soffitto',br.l>2.95&&br.l<3.12&&Math.abs(br.trave-246)<1&&br.alto>2.97&&br.alto<3,JSON.stringify(br));
check('16 da spenta nessun alone',br.velati===2&&!br.vis);
// 18: la luce della cappa
await pg.evaluate(()=>{__luce(false);let g;__t.scene.traverse(o=>{if(!g&&o.userData.info==='cappa-cucina')g=o});__scheda('cappa-cucina',g)});
check('18 scheda della cappa con Accendi, e si può ancora nascondere',await testo()==='Cappa,Accendi'&&await pg.evaluate(()=>!document.querySelector('#infoLuce').hidden&&!document.querySelector('#infoNascondi').hidden),await testo());
await pg.evaluate(()=>document.querySelector('#infoLuce').click());await wait(300);{const l=await lum();check('18 si accende da sola',l['cappa-cucina']&&!l['pensili-cucina']&&!l['barra-cucina'],JSON.stringify(l))}
{const c=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld(true);const q=__lampade['cappa-cucina'],l=q.luci[0].getWorldPosition(new THREE.Vector3());let g;scene.traverse(o=>{if(!g&&o.userData.info==='cappa-cucina')g=o});const b=new THREE.Box3();q.parti.forEach(o=>b.expandByObject(o));return {n:q.parti.length,luci:q.luci.length,y:l.y,giu:b.min.y,su:b.max.y,tolti:__piccoli(g).map(p=>p.nome)}});check('18 due faretti sotto la cappa, una sola luce vera',c.n===2&&c.luci===1&&Math.abs(c.su-1.61)<.02&&c.y<1.62,JSON.stringify(c));check('18 i faretti non si tolgono da soli',c.tolti.length===2,c.tolti.join())}
await pg.evaluate(()=>__luce(true));check('18 Buio la accende',(await lum())['cappa-cucina']);await pg.evaluate(()=>__luce(false));check('18 Giorno la spegne',!(await lum())['cappa-cucina']);
await done();
