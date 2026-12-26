// spec: ../spec/salvataggio.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
const tavolo=()=>pg.evaluate(()=>{const t=__t.movable.find(o=>o.userData.name==='tavolo');return{giro:+t.rotation.y.toFixed(2),visto:!t.userData.nascosto}});
const riapri=async()=>{await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1000)};
const click=async s=>{await pg.$eval(s,e=>e.click());await wait(300)};
const modifica=async()=>{await view('alto');await click('#move');const l=(await scan()).filter(p=>p.name==='tavolo');const p=l[l.length>>1];await pg.touchscreen.tap(p.x,p.y);await wait(600)};
const salva=async nome=>{await click('#salvacome');await pg.$eval('#nNome',(e,n)=>e.value=n,nome);await click('#dNome [data-chiudi=ok]')};
const sospeso=()=>pg.evaluate(()=>!!window.daSalvare);

await modifica();await click('#rot');check('4 modifica non salvata segnalata',await sospeso());
await riapri();check('1 rotazione non salvata sparisce',(await tavolo()).giro===0,JSON.stringify(await tavolo()));
await modifica();await click('#nascondi');await riapri();check('1 nascosto non salvato torna',(await tavolo()).visto);
await modifica();await click('#rot');await salva('A');check('4 dopo Salva niente in sospeso',!await sospeso());
await riapri();check('2 la salvata resta',(await tavolo()).giro===.79,JSON.stringify(await tavolo()));
check("2 l'elenco la mostra",await pg.$eval('#disp',e=>e.value)==='A');
await modifica();await click('#rot');await riapri();check('1 modifica dopo il salvataggio sparisce',(await tavolo()).giro===.79,JSON.stringify(await tavolo()));
await modifica();await click('#rot');await salva('B');await click('#move');await pg.select('#disp','A');await wait(300);await riapri();check('2 vale anche la scelta dall’elenco',(await tavolo()).giro===.79,JSON.stringify(await tavolo()));
await click('#move');await click('#togli');await riapri();check('3 cancellata: si apre l’originale',(await tavolo()).giro===0,JSON.stringify(await tavolo()));
await done();
