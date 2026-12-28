// spec: ../spec/aggancio.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();
const apriS=async h=>{await pg.evaluate(h=>location.hash=h,h);await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(900)};
await apriS('#studio');
const box=n=>pg.evaluate(n=>{const {THREE,movable}=__t,o=movable.find(o=>o.userData.name===n);o.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(o);return {x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y0:b.min.y,y1:b.max.y}},n);
// si guarda il quadro di fronte, da 1,3 m
const davanti=async n=>{await pg.evaluate(n=>{const {THREE,movable}=__t,o=movable.find(o=>o.userData.name===n),c=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()),d=o.userData.parete.dir,s=[-d[1],d[0]];__guarda(c.x+s[0]*1.3,c.z+s[1]*1.3,Math.atan2(s[0],s[1]),Math.atan2(c.y-1.6,1.3))},n);await wait(700)};
const schermo=(n,dt=0,dy=0)=>pg.evaluate((n,dt,dy)=>{const {THREE,movable,camera}=__t,o=movable.find(o=>o.userData.name===n),d=o.userData.parete.dir,v=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());v.x+=d[0]*dt;v.z+=d[1]*dt;v.y+=dy;camera.updateMatrixWorld();v.project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},n,dt,dy);
const T=pg.touchscreen;
const trascina=async(n,dt,dy,su=true)=>{const a=await schermo(n),b=await schermo(n,dt,dy);await T.touchStart(...a);for(let i=1;i<=4;i++)await T.touchMove(a[0]+(b[0]-a[0])*i/4,a[1]+(b[1]-a[1])*i/4);if(su)await T.touchEnd();await wait(200)};
const linee=()=>pg.evaluate(()=>[...document.querySelectorAll('#guide text')].map(t=>t.textContent));const righe=()=>pg.$$eval('#guide line',l=>l.length);
const P='attestato-2',lungo=b=>b.z1-b.z0>b.x1-b.x0?['z0','z1']:['x0','x1'];
await davanti(P);await pg.evaluate(n=>__sposta(n),P);await wait(300);
const p=await box(P),k=lungo(p),S=async()=>{const [a,b,c]=[await box('attestato-1'),await box(P),await box('attestato-3')],l=[a,c].sort((u,v)=>u[k[0]]-v[k[0]]);return [b[k[0]]-l[0][k[1]],l[1][k[0]]-b[k[1]],b]};
let s=await S();check('prima è già in mezzo (14 e 14, Filippo)',Math.abs(s[0]-.14)<.003&&Math.abs(s[1]-.14)<.003,s.slice(0,2).join());
await trascina(P,.02,.06);s=await S();check('2 a 2 cm dal centro scatta',Math.abs(s[0]-s[1])<.002,s.slice(0,2).join());check('5 le due direzioni sono separate',s[2].y0-p.y0>.03,s[2].y0-p.y0);
const t=await linee();check('4 distanze in cm',t.filter(x=>x==='14 cm').length===2,t.join());
await trascina(P,.07,0);s=await S();check('5 a 7 cm si sgancia',Math.abs(s[0]-s[1])>.09,s.slice(0,2).join());
// in verticale: si porta a metà fra la scrivania e la sporgenza
s=await S();const met=await pg.evaluate(n=>{const o=__t.movable.find(o=>o.userData.name===n),A=__aggancio.stato||(__aggancio.prepara(o),__aggancio.stato),c=o.userData.casa,q=o.userData.parete,t=(o.position.x-c.x)*q.dir[0]+(o.position.z-c.z)*q.dir[1],K=__aggancio.attorno(A,t+A.zero,o.position.y);return [K.G,K.S,(K.G+K.S)/2-(K.m.giu+K.m.su)/2]},P);
check('2 sopra c’è la sporgenza a 251',Math.abs(met[1]-2.51)<.005,met.join());check('2 sotto c’è la scrivania con quello che ha sopra',met[0]>.7&&met[0]<1.3,met.join());
await trascina(P,0,met[2]+.015);s=await S();check('2 in verticale scatta a metà',Math.abs((s[2].y0-met[0])-(met[1]-s[2].y1))<.003,JSON.stringify([s[2],met]));check('4 linee visibili dopo aver alzato il dito',await righe()>=4,await righe());
await pg.evaluate(()=>document.querySelector('#fatto').click());await wait(300);check('4 con Fatto spariscono',await righe()===0);
// allineamento al vicino: bordo alto dell'attestato 1
await davanti('attestato-1');await pg.evaluate(()=>__sposta('attestato-1'));await wait(300);{const a=await box('attestato-1'),c=await box('attestato-3');await trascina('attestato-1',.05,c.y1-a.y1+.012);const b=await box('attestato-1');check('3 si allinea al bordo del vicino',Math.abs(b.y1-c.y1)<.002,b.y1+' '+c.y1);check('3 linea di allineamento',await pg.evaluate(()=>!!document.querySelector('#guide .asse')))}
// i limiti restano
await trascina('attestato-1',9,0);{const b=await box('attestato-1');check('7 non esce dal muro',b[k[1]]<(k[0]==='z0'?99:99)&&await pg.evaluate(()=>{const o=__t.movable.find(o=>o.userData.name==='attestato-1'),c=o.userData.casa,q=o.userData.parete,t=(o.position.x-c.x)*q.dir[0]+(o.position.z-c.z)*q.dir[1];return t<=q.a+1e-6&&t>=q.da-1e-6}))}
await pg.evaluate(()=>document.querySelector('#fatto').click());
// ovunque: ogni oggetto appeso trova il suo muro
const senza=await pg.evaluate(()=>{const l=[];for(const o of __t.movable.filter(o=>o.userData.parete)){__sposta(o.userData.name);__alleggerisci();__aggancio.prepara(o);if(!__aggancio.stato)l.push(o.userData.name)}document.querySelector('#fatto').click();return l});check('1 tutti trovano il muro',!senza.length,senza.join());
await done();
