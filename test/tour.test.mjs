// spec/tour.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const visibile=s=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.checkVisibility({visibilityProperty:true})},s);
const click=async s=>{await pg.$eval(s,e=>e.click());await wait(250)},testo=s=>pg.$eval(s,e=>e.textContent.trim());
const occhi=()=>pg.evaluate(()=>__tour.occhi),stato=()=>pg.evaluate(()=>{const t=__tour.stato;return t&&{k:t.stanze[t.i],n:t.stanze.length,pausa:t.pausa}});
// tutto il giro, a passi, senza aspettare
const giro=scelte=>pg.evaluate(scelte=>{const T=__tour,{renderer,THREE,scene}=__t;T.avvia(scelte||T.ordine);const d=T.stato.mappa,tappe={},viste=new Set();let t=0,o=T.occhi,fuori=0,vicino=9,gira=0,salto=0,scatto=0,va=0;
  const sonda=(x,z)=>d[Math.floor((z+2)/.1)*190+Math.floor((x+4)/.1)];
  while(T.stato&&t<600){const s=T.stato;T.passo(1/30);t+=1/30;if(!T.stato)break;const n=T.occhi,k=s.stanze[s.i],v=Math.hypot(n[0]-o[0],n[2]-o[2])*30;if(s.via&&s.via.tot-s.t<.02)(tappe[k]??=new Set()).add(s.j);
    if(!__inside(n[0],n[2]))fuori++;vicino=Math.min(vicino,sonda(n[0],n[2]));gira=Math.max(gira,Math.abs(n[3]-o[3])*30);salto=Math.max(salto,v);scatto=Math.max(scatto,Math.abs(v-va));va=v;o=n}
  return {t,tappe:Object.entries(tappe).map(([k,s])=>k+s.size),tutte:Object.entries(T.tappe).map(([k,l])=>k+l.length),fuori,vicino,gira,salto,scatto,fine:o}},scelte);

await view('dentro');const prima=await pg.evaluate(()=>Object.entries(__porte3d).map(([k,q])=>k+q.aperta).join());
await click('#vista');check('1 Tour nel pannello',await visibile('#tourApri')&&await testo('#tourApri')==='Tour');
await click('#tourApri');check('1 foglio con otto stanze',await visibile('#sceltaTour')&&(await pg.$$('#tourStanze button')).length===8&&await pg.$eval('#tourParti',e=>e.disabled));
await click('#tourTutta');let s=await stato();check('1 parte tutta la casa',s?.n===8&&s.k==='ingresso'&&!await visibile('#sceltaTour'),JSON.stringify(s));
check('5 barra, comandi via',await visibile('#tour')&&/Ingresso · 1 di 8/.test(await testo('#tourNome'))&&!await visibile('#sticks')&&!await visibile('#sera')&&!await visibile('#modo'));
const b=await pg.evaluate(()=>{const r=document.querySelector('#tour').getBoundingClientRect();return [r.left,r.right,r.bottom]});check('5 la barra sta nello schermo',b[0]>=0&&b[1]<=390&&b[2]<=760,b.join());
const a0=await occhi();await wait(6000);const a1=await occhi();check('2 si muove da solo',Math.hypot(a0[0]-a1[0],a0[2]-a1[2])+Math.abs(a0[3]-a1[3])>.15,JSON.stringify([a0,a1]));
const fermaTocco=await pg.evaluate(()=>{const c=document.querySelector('canvas');for(let y=250;y<600;y+=30)if(document.elementFromPoint(195,y)===c)return [195,y]});
await pg.touchscreen.tap(...fermaTocco);await wait(400);check('6 un tocco mette in pausa',(await stato())?.pausa&&await visibile('#sticks')&&await visibile('#sera')&&await testo('#tourPausa')==='Riprendi'&&!await visibile('#info'));
const f0=await occhi();await wait(700);const f1=await occhi();check('6 in pausa sta fermo',f0.join()===f1.join());
await pg.evaluate(()=>__guarda(6.6,1.6,1,0));await click('#tourPausa');await wait(1500);check('6 riprende da dove sei',!(await stato()).pausa&&Math.hypot((await occhi())[0]-6.6,(await occhi())[2]-1.6)<1.3);
await click('#tourAvanti');check('5 Avanti passa alla stanza dopo',(await stato()).k==='salotto'&&/Salotto · 2 di 8/.test(await testo('#tourNome')));
const c0=await occhi();await click('#tourFine');const c1=await occhi();check('7 Chiudi: resta lì, in Cammina',!await stato()&&!await visibile('#tour')&&await visibile('#sticks')&&Math.hypot(c0[0]-c1[0],c0[2]-c1[2])<.6&&await testo('#vista')==='Cammina');
await pg.evaluate(()=>__t.renderer.setAnimationLoop(null));
const r=await giro();check('2 tutte le tappe di tutte le stanze',r.tappe.join()===r.tutte.join(),r.tappe.join());
check('3 mai fuori dalle stanze o nei muri',!r.fuori,r.fuori);check('3 mai a meno di 10 cm da un mobile',r.vicino>=.0999,r.vicino);
check('4 sguardo e passo dolci',r.gira<=1.06&&r.salto<1.1&&r.scatto<.12,JSON.stringify([r.gira,r.salto,r.scatto]));check('2 dura tra 2 e 4 minuti',r.t>120&&r.t<240,r.t);
check('7 alla fine resta in camera',await pg.evaluate(()=>location.hash)==='#camera'&&!await visibile('#tour'));
const s1=await giro(['bagno']);check('1 una stanza sola',s1.tappe.join()==='bagno2'&&s1.t<60,JSON.stringify(s1));
const s2=await giro(['studio','salotto']);check('2 due stanze, nell’ordine della visita, attraversando le altre',s2.tappe.join()==='salotto3,studio2'&&!s2.fuori,JSON.stringify(s2));
check('8 niente da salvare',!await visibile('#nonsalvato')&&prima===await pg.evaluate(()=>Object.entries(__porte3d).map(([k,q])=>k+q.aperta).join()));
// 3: porta chiusa e mobile in mezzo
await pg.evaluate(()=>{__porte3d['porta-studio'].aperta=false});const s3=await giro(['corridoio','studio']);check('3 la porta chiusa si apre e alla fine si richiude',s3.tappe.join()==='corridoio2,studio2'&&!await pg.evaluate(()=>__porte3d['porta-studio'].aperta),JSON.stringify(s3));await pg.evaluate(()=>{__porte3d['porta-studio'].aperta=true});
const m=await pg.evaluate(()=>{const o=__t.movable.find(o=>o.userData.name==='cassapanca'),c=o.position.clone();o.position.set(7.2,c.y,2.2);const a=new __t.THREE.Box3().setFromObject(o);window.__torna=()=>o.position.copy(c);return [a.min.x,a.max.x,a.min.z,a.max.z]});
const s4=await giro(['ingresso']);check('3 mobile spostato: ci gira attorno',s4.vicino>=.0999&&s4.tappe.join()==='ingresso2'&&!(s4.fine[0]>m[0]&&s4.fine[0]<m[1]&&s4.fine[2]>m[2]&&s4.fine[2]<m[3]),JSON.stringify([m,s4]));
// 10: porta della camera ostruita
await pg.evaluate(()=>{const o=__t.movable.find(o=>o.userData.name==='cassapanca');o.rotation.y=Math.PI/2;o.position.set(3.2,o.position.y,6.95)});const s5=await giro(['camera','corridoio']);check('10 stanza irraggiungibile: salta e finisce',!s5.tappe.some(k=>k.startsWith('camera'))&&s5.tappe.join().includes('corridoio')&&s5.t<120,JSON.stringify(s5));
await done();
