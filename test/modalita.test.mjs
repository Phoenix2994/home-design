// spec: ../spec/modalita.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();
const riapri=async()=>{await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(700)};
const click=async s=>{await pg.$eval(s,e=>e.click());await wait(250)};
const scegli=async t=>{const ok=await pg.evaluate(t=>{const b=document.querySelector('#dChiedi').open&&[...document.querySelectorAll('#chiediScelte button')].find(b=>b.textContent.includes(t));b&&b.click();return !!b},t);check('si può scegliere '+t,ok);await wait(250)};
const modo=()=>pg.evaluate(()=>{const b=document.querySelector('#modo .on');return b.dataset.modo+':'+b.textContent.trim()});
const x=n=>pg.evaluate(n=>+__t.movable.find(o=>o.userData.name===n).position.x.toFixed(3),n);
const sposta=async(n,d)=>{await pg.evaluate((n,d)=>{__sposta(n);__t.movable.find(o=>o.userData.name===n).position.x+=d;const g=document.querySelector('#gradi');g.oninput()},n,d);await click('#fatto')};
const oggi=()=>click('[data-modo=oggi]'),progetto=()=>click('[data-modo=progetto]'),visibile=s=>pg.evaluate(s=>!!document.querySelector(s)?.checkVisibility(),s);
const T0=await x('tavolo'),B0=await x('baule');
check('1 si parte in Oggi',(await modo())==='oggi:Oggi',await modo());check('1 sempre visibile',await visibile('#modo'));
await progetto();check('3 il primo è Progetto 1',(await modo())==='progetto:Progetto 1',await modo());check('3 copia di Oggi',(await x('tavolo'))===T0);
const cam=()=>pg.evaluate(()=>__t.camera.position.toArray().map(v=>+v.toFixed(2)).join());const c0=await cam();
await sposta('tavolo',.5);await sposta('baule',.2);check('6 la scheda ha Porta in Oggi',await visibile('#infoOggi'));await click('#salva');check('3 Salva non chiede',!await visibile('#dChiedi')&&!await visibile('#nonsalvato'));
await oggi();check('2 Oggi non è cambiato',(await x('tavolo'))===T0&&(await x('baule'))===B0);check('5 il punto di vista resta',(await cam())===c0,await cam()+' '+c0);
await pg.evaluate(()=>__scheda('tavolo',__t.movable.find(o=>o.userData.name==='tavolo')));check('6 in Oggi niente Porta in Oggi',!await visibile('#infoOggi'));
await progetto();check('3 il progetto tiene le modifiche',(await x('tavolo'))===+(T0+.5).toFixed(3));await riapri();check('salvataggio 4: si riapre nel progetto',(await modo())==='progetto:Progetto 1'&&(await x('tavolo'))===+(T0+.5).toFixed(3),await modo());
// un oggetto solo
await pg.evaluate(()=>__scheda('sedia',__t.movable.find(o=>o.userData.name==='sedia')));check('6 oggetto uguale: niente pulsante',!await visibile('#infoOggi'));
await pg.evaluate(()=>__scheda('tavolo',__t.movable.find(o=>o.userData.name==='tavolo')));check('6 oggetto diverso: pulsante',await visibile('#infoOggi'));await click('#infoOggi');check('6 poi sparisce',!await visibile('#infoOggi'));
await oggi();check('6 portato solo quello',(await x('tavolo'))===+(T0+.5).toFixed(3)&&(await x('baule'))===B0,await x('tavolo')+' '+await x('baule'));await riapri();check('6 resta',(await x('tavolo'))===+(T0+.5).toFixed(3)&&(await modo())==='oggi:Oggi');
// salvare in Oggi chiede
await sposta('baule',.1);await click('#salva');check('2 in Oggi chiede',await visibile('#dChiedi'));await scegli('Annulla');check('2 rinunciando resta da salvare',await visibile('#nonsalvato'));await click('#salva');await scegli('cambia Oggi');await riapri();check('2 salvato in Oggi',(await x('baule'))===+(B0+.1).toFixed(3));
// modifiche in sospeso
await sposta('baule',.1);await progetto();check('5 modifiche in sospeso: chiede',await visibile('#dChiedi')&&(await modo())==='oggi:Oggi');await scegli('Annulla');check('5 resta dov’è',(await modo())==='oggi:Oggi'&&await visibile('#nonsalvato'));
await progetto();await scegli('Lascia perdere');check('5 passa al progetto',(await modo())==='progetto:Progetto 1'&&(await x('baule'))===+(B0+.2).toFixed(3));await oggi();check('5 lasciate perdere davvero',(await x('baule'))===+(B0+.1).toFixed(3));
await sposta('baule',.1);await click('#salva');await scegli('Salva come progetto');await pg.$eval('#nNome',e=>e.value='Parete nuova');await click('#dNome [data-chiudi=ok]');check('2 salvato come progetto',(await modo())==='progetto:Progetto: Parete nuova',await modo());await oggi();check('2 Oggi com’era',(await x('baule'))===+(B0+.1).toFixed(3));
// elenco e porta tutto
await progetto();await progetto();check('4 toccando Progetto si apre l’elenco',await visibile('#disp')&&(await pg.$$eval('#disp option:not([value^="pronto:"])',l=>l.map(o=>o.value).join('|')))==='|Progetto 1|Parete nuova');
await pg.$eval('#disp',e=>{e.value='Progetto 1';e.onchange()});await wait(250);check('4 si sceglie',(await modo())==='progetto:Progetto 1');
await click('#portaTutto');await scegli('Porta tutto');await oggi();check('7 Oggi uguale al progetto',(await x('baule'))===+(B0+.2).toFixed(3));
await progetto();await sposta('tavolo',.1);check('8 nome del pulsante',(await pg.$eval('#originale',e=>e.textContent.trim()))==='Riparti da Oggi');await click('#originale');check('8 riparte da Oggi',(await x('tavolo'))===+(T0+.5).toFixed(3));await click('#annulla');
// appeso: si porta in Oggi
await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('casa.salotto.salvate'));s['Progetto 1'].pezzi.push({id:'app-buddha',x:3.5,y:.2,z:6.218,r:Math.PI,n:false,spec:{nome:'quadro-buddha',quadro:'buddha',x:3.5,z:6.218,giro:Math.PI,da:-.5,a:.5}});localStorage.setItem('casa.salotto.salvate',JSON.stringify(s))});await riapri();
const app=()=>pg.evaluate(()=>__t.movable.some(o=>o.userData.spec?.quadro==='buddha'));check('6 quadro nel progetto',await app());await pg.evaluate(()=>__scheda('quadro-buddha',__t.movable.find(o=>o.userData.spec?.quadro)));check('6 quadro aggiunto: pulsante',await visibile('#infoOggi'));await oggi();check('6 non in Oggi',!await app());await progetto();await pg.evaluate(()=>__scheda('quadro-buddha',__t.movable.find(o=>o.userData.spec?.quadro)));await click('#infoOggi');await oggi();check('6 poi anche in Oggi',await app());
await click('#stanza');await click('#apriDisp');await pg.$eval('#disp',e=>{e.value='Parete nuova';e.onchange()});await wait(250);await click('#togli');await scegli('Elimina');check('4 eliminato, si torna in Oggi',(await modo())==='oggi:Oggi'&&!(await pg.$$eval('#disp option:not([value^="pronto:"])',l=>l.map(o=>o.value))).includes('Parete nuova'));
// 9: dati di prima
const vecchi=async scelta=>{await pg.evaluate(scelta=>{const s=JSON.parse(localStorage.getItem('casa.salotto.salvate'));localStorage.clear();localStorage.setItem('casa.salotto.salvate',JSON.stringify({'Disposizione 1':s['Progetto 1']}));localStorage.setItem('casa.salotto.scelta',JSON.stringify(scelta));localStorage.setItem('tieni',JSON.stringify(s))},scelta);await riapri()};
await vecchi('Disposizione 1');check('9 quella aperta si ritrova aperta',(await modo())==='progetto:Progetto: Disposizione 1'&&(await x('tavolo'))===+(T0+.5).toFixed(3)&&await app(),await modo());await oggi();check('9 Oggi è l’originale',(await x('tavolo'))===T0);
await pg.evaluate(()=>{const s=localStorage.getItem('casa.salotto.salvate');localStorage.clear();localStorage.setItem('casa.salotto.salvate',s);localStorage.setItem('casa.salotto.scelta','""')});await riapri();check('9 senza una aperta: Oggi, e i progetti ci sono',(await modo())==='oggi:Oggi'&&(await pg.$$eval('#disp option:not([value^="pronto:"])',l=>l.length))===2);
await done();
