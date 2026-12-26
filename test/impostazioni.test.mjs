// spec: ../spec/impostazioni.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const cdp=await pg.createCDPSession();
const touch=async(type,...pts)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});await wait(120)};
const cam=()=>pg.evaluate(()=>{const c=__t.camera,d=c.getWorldDirection(new __t.THREE.Vector3());return{x:c.position.x,y:c.position.y,z:c.position.z,dy:d.y,dx:d.x,dz:d.z,f:__t.renderer.info.render.frame}});
const el=s=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e||(!e.offsetParent&&!e.open))return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,o:+getComputedStyle(e).opacity,v:e.textContent?'visible':'hidden'}},s);
const imposta=(id,v)=>pg.evaluate((id,v)=>{const e=document.getElementById(id);if(!e)return;if(e.type==='checkbox'){e.checked=v;e.dispatchEvent(new Event('change'))}else{e.value=v;e.dispatchEvent(new Event('input'))}},id,v);
const ang=(a,b)=>Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz);
// secondi "di gioco" (come li conta la pagina: al massimo 0,05 per fotogramma)
const orologio=()=>pg.evaluate(()=>{let p=performance.now();window.__s=0;const f=t=>{__s+=Math.min(Math.max(t-p,0)/1000,.05);p=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
const secondi=()=>pg.evaluate(()=>__s);
await orologio();
// tiene spinta una leva e restituisce il cambiamento al secondo
const stato=()=>pg.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>setTimeout(()=>{const c=__t.camera,d=c.getWorldDirection(new __t.THREE.Vector3());ok({x:c.position.x,z:c.position.z,dy:d.y,dx:d.x,dz:d.z,s:__s})}))));
const leva=async(id,x,y,t=600)=>{await view('dentro');const s=await el(id);await touch('touchStart',[s.x,s.y,1]);await touch('touchMove',[s.x+x,s.y+y,1]);
  const a=await stato();await wait(t);const b=await stato();await touch('touchEnd');const n=Math.max(.001,b.s-a.s);
  return{gira:ang(a,b)/n,su:b.dy-a.dy,passo:Math.hypot(b.x-a.x,b.z-a.z)/n}};
const dito=async(x,y)=>{await view('dentro');const a=await cam();await touch('touchStart',[220,350,1]);for(let i=1;i<=4;i++)await touch('touchMove',[220+x*i/4,350+y*i/4,1]);await touch('touchEnd');await wait(500);const b=await cam();return{gira:ang(a,b),su:b.dy-a.dy}};
const apriPannello=async()=>{await pg.click('#gear');await wait(300)};

const g=await pg.$('#gear');check('1 pulsante impostazioni',!!g);
if(g){
  await apriPannello();check('1 si apre',!!await el('#dImp'));await pg.click('#impChiudi');await wait(300);check('1 si chiude',!await el('#dImp'));
  const base=await leva('#look',60,0);check('2 leva destra dimezzata',base.gira>1&&base.gira<1.6,base.gira);
  await imposta('iSguardo',.5);const lenta=await leva('#look',60,0);check('3 sensibilità sguardo',lenta.gira<base.gira*.7,base.gira+' -> '+lenta.gira);
  const d1=await dito(80,0);await imposta('iDito',.5);const d2=await dito(80,0);check('3 sensibilità dito',Math.abs(d2.gira)<Math.abs(d1.gira)*.7,d1.gira+' -> '+d2.gira);
  const p1=await leva('#stick',0,-60);await imposta('iPasso',2);const p2=await leva('#stick',0,-60);check('4 velocità camminata',p2.passo>p1.passo*1.6,p1.passo+' -> '+p2.passo);
  await imposta('iInverti',true);check('5 inverti: leva',(await leva('#look',0,-60,400)).su<-.02);check('5 inverti: dito',(await dito(0,-80)).su<-.02);
  await imposta('iOcchi',1.8);await view('dentro');check('6 altezza occhi',Math.abs((await cam()).y-1.8)<.01);
  const s1=await el('#stick');await imposta('iGrandezza',150);await imposta('iVisibile',.5);const s2=await el('#stick');check('7 grandezza e visibilità',s2.w>s1.w+20&&s2.o<.6,s1.w+' -> '+s2.w+' op '+s2.o);
  await imposta('iScambia',true);await view('dentro');check('8 scambiati',(await el('#stick')).x>195&&(await el('#look')).x<195);
  await imposta('iSuggerimenti',false);await view('dentro');check('9 senza suggerimenti',(await el('#hint'))?.v!=='visible');
  await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await orologio();await view('dentro');
  check('10 le scelte restano',Math.abs((await cam()).y-1.8)<.01&&(await el('#stick')).x>195);
  await apriPannello();await pg.click('#impBase');await pg.click('#impChiudi');await view('dentro');
  check('10 valori di base',Math.abs((await cam()).y-1.65)<.01&&(await el('#stick')).x<195);
}
await done();
