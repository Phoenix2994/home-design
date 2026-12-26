// spec: ../spec/schede.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
const scheda=()=>pg.evaluate(()=>{const e=document.querySelector('#info');return e&&e.checkVisibility()?e.textContent:''});
// punto dello schermo in cui si vede l'oggetto cercato (provando le viste)
const trova=async k=>{for(const v of ['alto','divano','dentro','tv','pranzo','finestre']){await view(v);
  const l=await pg.evaluate(k=>{const {THREE,scene,camera}=__t,ray=new THREE.Raycaster(),c=document.querySelector('canvas'),out=[];
    for(let y=8;y<innerHeight;y+=8)for(let x=4;x<innerWidth;x+=8){if(document.elementFromPoint(x,y)!==c)continue;ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
      const h=ray.intersectObjects(scene.children,true).find(h=>{if(!h.object.isMesh)return false;for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true});
      for(let o=h?.object;o;o=o.parent){const n=o.userData.info||o.userData.name;if(n){if(n===k)out.push({x,y});break}}}
    return out},k);
  if(l.length>2){const mx=l.reduce((a,p)=>a+p.x,0)/l.length,my=l.reduce((a,p)=>a+p.y,0)/l.length;return l.reduce((a,p)=>Math.hypot(p.x-mx,p.y-my)<Math.hypot(a.x-mx,a.y-my)?p:a)}}};
const tocca=async p=>{await pg.touchscreen.tap(p.x,p.y);await wait(600)};
const chiudi=async()=>{await pg.$eval('#infoChiudi',e=>e.click()).catch(()=>{});await wait(200)};

for(const [k,testo] of [['tv','QE65Q80TAT'],['mobile TV','TemaHome'],['divano','Venere'],['split','MSZ-GE35VA'],['specchio','181'],['libreria','su misura'],['tavolo','Tavolo'],['sedia','Poltroncina'],['tavolino ovale','118'],['pouf','33'],['lampadario','Lampadario'],['quadro','Quadro'],['carrello','88'],['vetrina','veliero']]){
  const p=await trova(k);if(!p){check('2 '+k+' visibile',false);continue}
  await chiudi();await tocca(p);const t=await scheda();check('1-2 scheda '+k,t.includes(testo),t.slice(0,80)||'nessuna scheda')}
let p=await trova('tv');await chiudi();await tocca(p);await chiudi();check('3 la × chiude',!await scheda());
await tocca(p);await view('alto');check('3 cambio vista chiude',!await scheda());
p=await trova('tv');await pg.touchscreen.touchStart(p.x,p.y);await pg.touchscreen.touchMove(p.x+60,p.y);await pg.touchscreen.touchEnd();await wait(400);check('3 trascinare non apre',!await scheda());
p=await trova('sedia');await tocca(p);check('4 Siediti qui',await pg.$eval('#infoSiedi',e=>e.checkVisibility()).catch(()=>false));
await pg.$eval('#infoSiedi',e=>e.click()).catch(()=>{});await wait(700);check('4 ci si siede',await pg.evaluate(()=>!!__t.seduto));
p=await trova('tv');await tocca(p);check('4 sulla TV niente Siediti',!!await scheda()&&!await pg.$eval('#infoSiedi',e=>e.checkVisibility()));
await chiudi();await view('alto');await pg.$eval('#move',e=>e.click());
const vede=k=>pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if(o.userData.info===k||o.userData.name===k){let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;if(v)n++}});return n>0},k);
const premi=async s=>{await pg.$eval(s,e=>e.click()).catch(()=>{});await wait(500)};
for(const k of ['tavolo','tv','lampadario']){p=await trova(k);await chiudi();await tocca(p);
  check('5 in Modifica '+k+' ha Nascondi',await pg.$eval('#infoNascondi',e=>e.checkVisibility()).catch(()=>false));
  await premi('#infoNascondi');check('5 '+k+' nascosto',!await vede(k));await premi('#mostra');check('5 '+k+' riappare',await vede(k))}
p=await trova('tv');await tocca(p);await premi('#infoNascondi');await premi('#salvacome');await premi('#dNome [data-chiudi=ok]');
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1000);check('5 Salva ricorda la TV nascosta',!await vede('tv'));
await done();
