// spec: ../spec/controlli.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();
const cdp=await pg.createCDPSession();
const touch=async(type,...pts)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});await wait(120)};
const cam=()=>pg.evaluate(()=>{const c=__t.camera,d=c.getWorldDirection(new __t.THREE.Vector3());return{y:d.y,x:c.position.x,z:c.position.z,fov:c.fov,dx:d.x,dz:d.z,f:__t.renderer.info.render.frame,seduto:!!__t.seduto}});
const visibile=s=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null},s);
async function pinch(da,a){const x=200,y=380;await touch('touchStart',[x-da,y,1]);await touch('touchStart',[x-da,y,1],[x+da,y,2]);
  for(let i=1;i<=4;i++){const d=da+(a-da)*i/4;await touch('touchMove',[x-d,y,1],[x+d,y,2])}
  await touch('touchEnd');await wait(400)}

if(process.env.SOLO!=='9'){ // SOLO=9 rifà solo i colori
await view('dentro');
check('1 niente pulsanti più largo/più vicino',!await visibile('#zoom'));
let a=await cam();await pinch(40,70);let b=await cam();check('1 allargare le dita avvicina',b.fov<a.fov-10,a.fov+' -> '+b.fov);
check('3 pizzicare non gira la vista',Math.hypot(b.dx-a.dx,b.dz-a.dz)<.02);
await pinch(100,50);let c=await cam();check('1 stringerle allarga',c.fov>b.fov+10,b.fov+' -> '+c.fov);
for(let i=0;i<3;i++)await pinch(20,170);check('2 limite in avvicinamento',(await cam()).fov>=35);
for(let i=0;i<3;i++)await pinch(170,20);check('2 limite in allargamento',(await cam()).fov<=125);
await view('pranzo');const sedia=(await scan()).find(p=>p.s>=0);
await touch('touchStart',[sedia.x,sedia.y,1]);await touch('touchStart',[sedia.x,sedia.y,1],[sedia.x+80,sedia.y,2]);await touch('touchEnd');await wait(400);
check('3 pizzicare non fa sedere',!(await cam()).seduto);
await view('alto');a=await cam();await pinch(40,110);b=await cam();check("3 dall'alto lo zoom resta",b.fov===50&&Math.hypot(b.x-a.x,b.z-a.z)>.3,a.z+' -> '+b.z);

check("4 dall'alto niente joystick",!await visibile('#stick'));
await view('dentro');
const st=await pg.$eval('body',()=>{const e=document.querySelector('#stick');if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect(),bg=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
  return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,bottom:r.bottom,alpha:bg.length>3?+bg[3]:1,round:getComputedStyle(e).borderRadius}});
check('4 cerchio semitrasparente in basso a sinistra',!!st&&st.x<195&&st.bottom>640&&st.alpha<=.35&&st.round==='50%',JSON.stringify(st));
check('4 niente frecce',!await visibile('[data-k]'));
if(st){
  const spingi=async(dx,dy,t=1500)=>{await view('dentro');const a=await cam();await touch('touchStart',[st.x,st.y,1]);await touch('touchMove',[st.x+dx,st.y+dy,1]);await wait(t);await touch('touchEnd');const b=await cam();
    const mx=b.x-a.x,mz=b.z-a.z;return{avanti:mx*a.dx+mz*a.dz,destra:-mx*a.dz+mz*a.dx,passo:Math.hypot(mx,mz)/Math.max(1,b.f-a.f)}};
  for(const [nome,dx,dy,k,s] of [['su = avanti',0,-50,'avanti',1],['giù = indietro',0,50,'avanti',-1],['destra',50,0,'destra',1],['sinistra',-50,0,'destra',-1]]){
    const m=await spingi(dx,dy),altro=k==='avanti'?'destra':'avanti';check('5 '+nome,m[k]*s>.15&&Math.abs(m[altro])<.08,JSON.stringify(m))}
  const piano=await spingi(0,-18),forte=await spingi(0,-60);check('6 spinto poco va piano',piano.passo>0&&piano.passo<forte.passo*.6,piano.passo+' / '+forte.passo);
  a=await cam();await wait(800);b=await cam();check('6 lasciato ci si ferma',Math.hypot(b.x-a.x,b.z-a.z)<.001);
  check('6 il pomello torna al centro',await pg.$eval('#knob',e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return Math.hypot(r.x+r.width/2-p.x-p.width/2,r.y+r.height/2-p.y-p.height/2)<2}));
  await view('dentro');a=await cam();await touch('touchStart',[st.x,st.y,1]);await touch('touchMove',[st.x,st.y-40,1]);
  await touch('touchStart',[st.x,st.y-40,1],[250,350,2]);for(let i=1;i<=4;i++)await touch('touchMove',[st.x,st.y-40,1],[250+i*25,350,2]);
  b=await cam();check('7 cammini e giri insieme',Math.hypot(b.dx-a.dx,b.dz-a.dz)>.2&&Math.hypot(b.x-a.x,b.z-a.z)>.05&&Math.abs(b.fov-a.fov)<1);await touch('touchEnd');
  await view('alto');await pg.$eval('#siedi',e=>e.click());await wait(900);await touch('touchStart',[st.x,st.y,1]);await touch('touchMove',[st.x,st.y-40,1]);await wait(900);await touch('touchEnd');
  check('8 il joystick fa alzare',!(await cam()).seduto);
}

const dx_=await pg.$eval('body',()=>{const e=document.querySelector('#look');if(!e||!e.offsetParent)return null;const r=e.getBoundingClientRect(),s=document.querySelector('#stick').getBoundingClientRect();
  return{x:r.x+r.width/2,y:r.y+r.height/2,uguale:r.width===s.width&&Math.abs(r.y-s.y)<1}});
await view('dentro');check('10 secondo cerchio a destra',!!dx_&&dx_.x>195&&dx_.uguale,JSON.stringify(dx_));
await view('alto');check("10 dall'alto non c'è",!await visibile('#look'));
if(dx_){
  const gira=async(x,y,t=1200)=>{await view('dentro');const a=await cam();await touch('touchStart',[dx_.x,dx_.y,1]);await touch('touchMove',[dx_.x+x,dx_.y+y,1]);await wait(t);await touch('touchEnd');const b=await cam();
    const ang=Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz);return{destra:ang,su:b.y-a.y,passo:Math.hypot(b.x-a.x,b.z-a.z),per:Math.abs(ang)/Math.max(1,b.f-a.f),y:b.y}};
  const d=await gira(50,0,600),sn=await gira(-50,0,600),su=await gira(0,-50,400),giu=await gira(0,50,400);
  check('10 destra guarda a destra',d.destra>.1&&Math.abs(d.su)<.05&&d.passo<.001,JSON.stringify(d));check('10 sinistra',sn.destra<-.1,JSON.stringify(sn));
  check('10 su guarda in alto',su.su>.05,JSON.stringify(su));check('10 giù guarda in basso',giu.su<-.05,JSON.stringify(giu));
  const piano=await gira(18,0),forte=await gira(60,0);check('11 spinto poco gira piano',piano.per>0&&piano.per<forte.per*.6,piano.per+' / '+forte.per);
  let a=await cam();await wait(800);let b=await cam();check('11 lasciato si ferma',Math.hypot(b.dx-a.dx,b.dz-a.dz)<.001);
  check('11 limite in alto',(await gira(0,-60,6000)).y<.9);
  await view('dentro');a=await cam();await touch('touchStart',[st.x,st.y,1]);await touch('touchMove',[st.x,st.y-40,1]);
  await touch('touchStart',[st.x,st.y-40,1],[dx_.x,dx_.y,2]);await touch('touchMove',[st.x,st.y-40,1],[dx_.x+45,dx_.y,2]);await wait(600);b=await cam();
  check('12 i due insieme',Math.hypot(b.x-a.x,b.z-a.z)>.05&&Math.hypot(b.dx-a.dx,b.dz-a.dz)>.1&&Math.abs(b.fov-a.fov)<1);await touch('touchEnd');
  await view('alto');await pg.$eval('#siedi',e=>e.click());await wait(900);a=await cam();await touch('touchStart',[dx_.x,dx_.y,1]);await touch('touchMove',[dx_.x+45,dx_.y,1]);await wait(700);await touch('touchEnd');b=await cam();
  check('12 da seduti guardi senza alzarti',b.seduto&&Math.hypot(b.dx-a.dx,b.dz-a.dz)>.1);
}
const trascina=async(x,y)=>{await view('dentro');const a=await cam();await touch('touchStart',[230,350,1]);for(let i=1;i<=4;i++)await touch('touchMove',[230+x*i/4,350+y*i/4,1]);await touch('touchEnd');await wait(500);const b=await cam();
  return{destra:Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz),su:b.y-a.y}};
let g=await trascina(80,0);check('13 trascinare a destra guarda a destra',g.destra>.1,JSON.stringify(g));
g=await trascina(0,-80);check('13 trascinare in su guarda in alto',g.su>.1,JSON.stringify(g));
}
// 9: colore vero sullo schermo
const colore=async(filtro)=>{const pts=(await scan()).filter(filtro);if(pts.length<30)return null;const img=await pg.screenshot({encoding:'base64'});
  return pg.evaluate(async(img,pts)=>{const i=new Image();i.src='data:image/png;base64,'+img;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    const px=pts.map(p=>g.getImageData(p.x,p.y,1,1).data),med=k=>px.map(d=>d[k]).sort((a,b)=>a-b)[px.length>>1];return[med(0),med(1),med(2)]},img,pts)};
const bianco=c=>c&&Math.min(...c)>=205&&Math.max(...c)-Math.min(...c)<=18;
for(const v of ['finestre','pranzo','dentro','divano','tv']){await view(v);const c=await colore(p=>p.muro);if(c||v!=='tv')check(`9 ${v}: muri e soffitto bianchi`,bianco(c),'rgb '+c)}
await view('divano');let t=await colore(p=>p.parete==='3499ad');check('9 la parete lunga resta colorata',!!t&&t[2]-t[0]>40,'rgb '+t);
await done();
