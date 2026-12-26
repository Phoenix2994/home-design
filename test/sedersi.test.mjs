// node sedersi.test.mjs <cartella node_modules con three e puppeteer-core>   (spec: ../spec/sedersi.md)
import {apri,wait} from './comune.mjs';
const {pg,check,view,scan,done}=await apri();

const state=()=>pg.evaluate(()=>__t.seduto?__t.movable.filter(m=>m.userData.name==='sedia').indexOf(__t.seduto):-1);
const tap=async p=>{await pg.touchscreen.tap(p.x,p.y);await wait(500);await pg.evaluate(()=>{const b=document.querySelector('#infoSiedi');if(b?.checkVisibility())b.click()});await wait(500)};
const mid=l=>{const mx=l.reduce((a,p)=>a+p.x,0)/l.length,my=l.reduce((a,p)=>a+p.y,0)/l.length;return l.reduce((a,p)=>Math.hypot(p.x-mx,p.y-my)<Math.hypot(a.x-mx,a.y-my)?p:a)};

for(const v of ['alto','pranzo','dentro','finestre']){
  await view(v);const pts=await scan();
  for(let s=0;s<4;s++){const l=pts.filter(p=>p.s===s);if(l.length<6)continue;
    await view(v);await tap(mid(l));check(`1 ${v}: tocco sulla sedia ${s}`,await state()===s,'seduto='+await state());
    // 2: il punto più vicino (8-12 px) che non mostra nessuna sedia
    const near=pts.filter(p=>p.s<0&&(!p.name||p.name==='tavolo')&&l.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<=12)&&!pts.some(q=>q.s>=0&&q.s!==s&&Math.hypot(p.x-q.x,p.y-q.y)<=18));
    if(near.length){await view(v);await tap(near[near.length>>1]);check(`2 ${v}: tocco accanto alla sedia ${s}`,await state()===s,'su '+near[near.length>>1].name+', seduto='+await state())}
  }
  const far=pts.filter(p=>p.name==='tavolo'||p.name==='Divano'||p.s<0&&!pts.some(q=>(q.s>=0||q.name==='divano')&&Math.hypot(p.x-q.x,p.y-q.y)<40)).filter(p=>!pts.some(q=>q.s>=0&&Math.hypot(p.x-q.x,p.y-q.y)<30));
  if(far.length){await view(v);await tap(mid(far));check(`3 ${v}: tocco lontano`,await state()===-1)}
}
await view('pranzo');{const l=(await scan()).filter(p=>p.s>=0),p=mid(l.filter(p=>p.s===l[0].s));
  await pg.touchscreen.touchStart(p.x,p.y);await pg.touchscreen.touchMove(p.x+60,p.y);await pg.touchscreen.touchEnd();await wait(500);check('4 trascinare non fa sedere',await state()===-1);
  await view('pranzo');await tap(p);await view('pranzo');await pg.touchscreen.tap(p.x,p.y);await wait(500);await pg.$eval('#infoSposta',e=>e.click());await wait(300);await tap(p);check('5 mentre sposti non ci si siede',await pg.evaluate(()=>!document.querySelector('#info').checkVisibility()));await pg.$eval('#fatto',e=>e.click())}
const seen=[];await view('alto');for(let i=0;i<4;i++){await pg.$eval('#siedi',e=>e.click());await wait(900);seen.push(await state());
  const pts=await scan(),t=pts.filter(p=>p.name==='tavolo').length/pts.length;check(`7 sedia ${seen[i]}: tavolo sotto un terzo di schermo`,t<.33,(t*100|0)+'%')}
check('6 il pulsante gira le 4 sedie',new Set(seen).size===4,seen+'');
{const r=await pg.$eval('#stick',e=>{const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}}).catch(()=>null);
  if(r){await pg.touchscreen.touchStart(r.x,r.y);await pg.touchscreen.touchMove(r.x,r.y-45);await wait(900);await pg.touchscreen.touchEnd();await wait(300)}}
check('6 il joystick fa alzare',await state()===-1);
await done();
