// spec: ../spec/salvataggio.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
const tavolo=()=>pg.evaluate(()=>{const t=__t.movable.find(o=>o.userData.name==='tavolo');return{giro:+t.rotation.y.toFixed(2),visto:!t.userData.nascosto}});
const riapri=async()=>{await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1000)};
const click=async s=>{await pg.$eval(s,e=>e.click()).catch(()=>{});await wait(300)};
const visibile=s=>pg.evaluate(s=>!!document.querySelector(s)?.checkVisibility(),s);
const scheda=async()=>{await view('alto');const tutti=await scan(),l=tutti.filter(p=>p.name==='tavolo');if(!l.length)return;
  // il punto del tavolo più lontano dalle sedie: vicino a una sedia il tocco vale per la sedia
  const d=p=>Math.min(...tutti.filter(q=>q.s>=0).map(q=>Math.hypot(p.x-q.x,p.y-q.y))),p=l.reduce((a,b)=>d(b)>d(a)?b:a);await pg.touchscreen.tap(p.x,p.y);await wait(600)};
const ruota=async()=>{await scheda();await click('#infoRuota');await pg.$eval('#gradi',e=>{e.value=+e.value+45;e.oninput()});await click('#fatto')};
const conNome=async nome=>{await click('#salvacome');await pg.$eval('#nNome',(e,n)=>e.value=n,nome);await click('#dNome [data-chiudi=ok]')};
const sospeso=()=>pg.evaluate(()=>!!window.daSalvare);

check('1 all’inizio niente barra',!await visibile('#nonsalvato'));
await ruota();check('1 dopo una modifica compare',await visibile('#nonsalvato')&&await visibile('#salva')&&await visibile('#annulla'));check('6 modifica segnalata',await sospeso());
await click('#annulla');check('5 Annulla riporta indietro',(await tavolo()).giro===0&&!await visibile('#nonsalvato'),JSON.stringify(await tavolo()));
await ruota();await riapri();check('2 rotazione non salvata sparisce',(await tavolo()).giro===0);
await scheda();await click('#infoNascondi');await riapri();check('2 nascosto non salvato torna',(await tavolo()).visto);
await ruota();await click('#salva');check('3 la prima volta Salva chiede il nome',await pg.evaluate(()=>document.querySelector('#dNome').open));await click('#dNome [data-chiudi=ok]');
check('1 dopo Salva la barra sparisce',!await visibile('#nonsalvato')&&!await sospeso());
await riapri();check('4 la salvata resta',(await tavolo()).giro===.79,JSON.stringify(await tavolo()));
await ruota();await click('#salva');check('3 poi sovrascrive senza chiedere',!await pg.evaluate(()=>document.querySelector('#dNome').open)&&(await pg.$$eval('#disp option',o=>o.length))===2);
await riapri();check('3 sovrascritta',(await tavolo()).giro===1.57,JSON.stringify(await tavolo()));
await ruota();await conNome('B');check('3 Salva con nome ne crea un’altra',(await pg.$$eval('#disp option',o=>o.length))===3);
await pg.select('#disp','Disposizione 1').catch(()=>{});await pg.$eval('#disp',e=>{e.value='Disposizione 1';e.onchange?.()});await wait(300);
check('5 Annulla torna all’ultima salvata',await (async()=>{await ruota();await click('#annulla');return (await tavolo()).giro===1.57})());
await riapri();check('4 vale la scelta dall’elenco',(await tavolo()).giro===1.57,JSON.stringify(await tavolo()));
await click('#togli');await riapri();check('4 cancellata: si apre l’originale',(await tavolo()).giro===0,JSON.stringify(await tavolo()));
await done();
