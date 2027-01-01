// spec: ../spec/pulsanti.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
const visibile=s=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.checkVisibility({visibilityProperty:true})},s);
const box=s=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.checkVisibility())return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,b:r.bottom,r:r.right}},s);
const click=async s=>{if(await visibile(s)){await pg.click(s);await wait(400);return true}return false};
const testo=s=>pg.evaluate(s=>document.querySelector(s)?.textContent.trim()||'',s);
const tocca=async p=>{await pg.touchscreen.tap(p.x,p.y);await wait(600)};
const punto=async n=>{const l=(await scan()).filter(p=>p.name===n);return l[l.length>>1]};
const ogg=n=>pg.evaluate(n=>__t.movable.filter(o=>o.userData.name===n).map(o=>[+o.position.x.toFixed(2),+o.position.z.toFixed(2)]),n);

await view('dentro');
const inAlto=await pg.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().bottom<90).map(b=>b.id));
check('1 in alto solo nome e impostazioni',inAlto.join()==='vista,gear',inAlto.join());
const v=await box('#vista'),g=await box('#gear');check('1 nome al centro, ingranaggio a destra',!!v&&!!g&&Math.abs(v.cx-195)<3&&g.r>370);
await click('#vista');const scelte=await pg.$$eval('#pannello button',l=>l.filter(b=>b.checkVisibility()).map(b=>b.textContent.trim()));
check('2 cinque scelte',scelte.join()==='Panoramica,Cammina,Seduto,Tutta la casa,Tour',scelte.join());
await click('[data-v=alto]');check('2 scelta la vista si chiude',!await visibile('#pannello'));check('3 nome aggiornato',(await testo('#vista'))==='Panoramica');
await click('#vista');await click('#siedi');check('3 Seduto',(await testo('#vista'))==='Seduto');
await view('dentro');
const lato=await pg.$$eval('#lato button',l=>l.filter(b=>b.checkVisibility()).map(b=>b.id));
check('4 a destra Stanza, Prese, Interruttori, Buio',lato.join()==='stanza,vediPrese,vediInterruttori,sera'&&!await pg.$('#move'),lato.join());
const tot=Math.floor(390/6)*Math.floor(760/6);await wait(5500);const libero=(await scan()).length/tot;check('5 stanza libera per tre quarti',libero>.75,libero);
check('6 foglio chiuso',!await visibile('#edit'));await click('#stanza');const f=await box('#edit');check('6 foglio in basso',!!f&&f.b>755&&f.w>380,JSON.stringify(f));
for(const s of ['#colore button','#tende','#furn','#aggiungi','#apriDisp','#mostra'])check('6 nel foglio '+s,await visibile(s));
await click('#colore button:nth-child(3)');check('6 il colore cambia',await pg.evaluate(()=>{let t;__t.scene.traverse(o=>{if(o.material?.color?.getHexString()==='b96a4a')t=1});return !!t}));
await click('#stanzaChiudi');check('6 la × chiude',!await visibile('#edit'));
await click('#stanza');await pg.touchscreen.tap(195,200);await wait(400);check('6 un tocco sulla stanza chiude',!await visibile('#edit'));
await view('pranzo');let p=await punto('tavolo');await tocca(p);const i=await box('#info');check('7 scheda in basso',!!i&&i.b>755,JSON.stringify(i));
for(const s of ['#infoSposta','#infoRuota','#infoNascondi'])check('7 nella scheda '+s,await visibile(s));
const prima=await ogg('tavolo'),altri=await ogg('sedia');await click('#infoSposta');check('8 compare Fatto',await visibile('#fatto'));
await pg.touchscreen.touchStart(p.x,p.y);for(let k=1;k<=5;k++)await pg.touchscreen.touchMove(p.x+k*14,p.y);await pg.touchscreen.touchEnd();await wait(600);
check('8 il tavolo si muove',String(await ogg('tavolo'))!==String(prima),String(await ogg('tavolo')));check('8 solo il tavolo',String(await ogg('sedia'))===String(altri));
await click('#fatto');check('8 Fatto conferma',!await visibile('#fatto'));
await view('dentro');await click('#gear');check('9 l’ingranaggio apre',await visibile('#dImp'));
await click('#gear');check('9 e richiude',!await visibile('#dImp'));
await click('#gear');await pg.touchscreen.tap(195,740);await wait(400);check('9 un tocco sulla stanza chiude',!await visibile('#dImp'));
const senza=await pg.evaluate(()=>[...document.querySelectorAll('#pannello button,#nonsalvato button,#info button,#edit button,#fatto,#lato>div,#edit .voce>span')]
  .filter(b=>!b.matches('.chiudi,.interruttore,#togli')&&!b.closest('#colore')&&!(b.querySelector('svg')&&b.textContent.trim())).map(b=>b.id||b.dataset.v||b.getAttribute('aria-label')||b.outerHTML.slice(0,40)));
check('10 icona e scritta',!senza.length,senza.join());
check('10 cestino senza scritta',await pg.evaluate(()=>{const b=document.querySelector('#togli');return !b.textContent.trim()&&!!b.querySelector('svg')&&!!b.getAttribute('aria-label')}));
check('11 Reset',(await testo('#originale'))==='Reset');
{// rotazione libera e oggetti prima fissi
const gradi=n=>pg.evaluate(n=>{const o=__t.movable.find(o=>o.userData.name===n);return +((o.rotation.y-o.userData.giro)*180/Math.PI).toFixed(1)},n);
const lista=['distributore-gatto','ciotole-gatto','tappeto-bagno','mobile-giallo','tavolino-bagno','scala-asciugamani','lettiera','cassa-bagno','portarotolo','cassettone','microonde','leggio-cucina'];
check('8b spostabili',(await pg.evaluate(l=>l.filter(n=>!__t.movable.some(o=>o.userData.name===n)),lista)).length===0);
const centro=n=>pg.evaluate(n=>{const {THREE,movable}=__t,o=movable.find(o=>o.userData.name===n);o.updateMatrixWorld(true);const B=new THREE.Box3();for(const m of o.children)if(!m.userData.gatto)B.expandByObject(m);const c=B.getCenter(new THREE.Vector3());return [c.x-o.position.x,c.z-o.position.z]},n);
for(const n of ['distributore-gatto','tappeto-bagno']){await pg.evaluate(n=>__sposta(n),n);check('8 niente barra finché non serve '+n,!await visibile('#giro')&&await visibile('#apriGiro')&&await visibile('#fatto')&&!await visibile('#modo'));const zona=await pg.evaluate(()=>{const c=document.querySelector('canvas');let n=0,t=0;for(let y=120;y<620;y+=20)for(let x=10;x<390;x+=20){t++;if(document.elementFromPoint(x,y)===c)n++}const r=['apriGiro','fatto','stick','look'].map(i=>document.getElementById(i).getBoundingClientRect());return {libera:n/t,sopra:r.slice(0,2).some(a=>r.slice(2).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))}});check('8 la scena resta libera '+n,zona.libera>.99&&!zona.sopra,JSON.stringify(zona));await click('#apriGiro');check('8 barra '+n,await visibile('#giro')&&!await visibile('#sticks')&&(await box('#giro')).y>660);
  const barra=async v=>{await pg.$eval('#gradi',(e,v)=>{e.value=v;e.oninput()},v);return gradi(n)};
  check('8 trenta gradi '+n,await barra(30)===30);check('8 aggancio a 45',await barra(44)===45);await click('#giroPiu');check('8 un grado in più',await gradi(n)===46);
  const c=await centro(n);check('8b gira su se stesso '+n,Math.hypot(...c)<.12,c.join());
  await click('#giroFine');check('8 la barra si chiude e tornano le leve',!await visibile('#giro')&&await visibile('#sticks'));await click('#fatto');check('8 finito',!await visibile('#apriGiro')&&await visibile('#modo')&&await visibile('#sera'))}
// due dita che girano di 40 gradi
await pg.evaluate(()=>__sposta('distributore-gatto'));const prima=await gradi('distributore-gatto');
await pg.evaluate(()=>{const e=__t.renderer.domElement,d=(t,id,x,y)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,isPrimary:id===11,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}));e.setPointerCapture=()=>{};
  d('pointerdown',11,150,300);d('pointerdown',12,250,300);for(let a=5;a<=40;a+=5)d('pointermove',12,150+100*Math.cos(a*Math.PI/180),300+100*Math.sin(a*Math.PI/180));d('pointerup',12,0,0);d('pointerup',11,0,0)});
check('8 due dita girano',Math.abs(await gradi('distributore-gatto')-prima+40)<1,await gradi('distributore-gatto'));await click('#fatto');
await pg.evaluate(()=>__sposta('quadro-nave'));check('8 i quadri non girano',!await visibile('#giro')&&!await visibile('#apriGiro'));await click('#fatto')}
await done();
