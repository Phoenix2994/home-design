// spec: ../spec/corridoio.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const url=pg.url().split('#')[0];await pg.goto(url+'#corridoio');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const box=k=>pg.evaluate(k=>{const {THREE,scene}=__t;scene.updateMatrixWorld(true);const b=new THREE.Box3();let n=0;scene.traverse(o=>{if(o.userData.info===k){o.traverse(m=>{if(m.isMesh){b.expandByObject(m);n++}})}});return n?{x:[b.min.x,b.max.x],y:[b.min.y,b.max.y],z:[b.min.z,b.max.z],w:Math.max(b.max.x-b.min.x,b.max.z-b.min.z),h:b.max.y-b.min.y}:null},k);
check('1 titolo',await pg.title()==='Corridoio in 3D');
check('1 si apre in Cammina',await pg.evaluate(()=>document.querySelector('#nomeVista').textContent)==='Cammina');
const P=await pg.evaluate(()=>window.__corridoio),xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);
check('2 lungo 367',Math.abs(Math.max(...zs)-Math.min(...zs)-3.67)<.001);check('2 largo 148',Math.abs(P[1][0]-P[0][0]-1.48)<.001);
check('2 braccio 127',Math.abs(P[7][1]-P[8][1]-1.27)<.001);check('2 da M a N 309',Math.abs(P[6][0]-P[7][0]-3.09)<.001);
for(const [k,w] of [['studio',.935],['bagno',.84],['sgabuzzino',.63],['camera',.93]]){
  const q=await pg.evaluate(k=>{const {THREE,scene}=__t;let o;scene.traverse(x=>{if(x.userData.porta===k)o=x});if(!o)return null;const b=new THREE.Box3().setFromObject(o);return Math.max(b.max.x-b.min.x,b.max.z-b.min.z)},k);
  check('3 porta '+k,q!==null&&Math.abs(q-w)<.01,q)}
const [x0,z0]=P[0],z1=Math.max(...zs),vai=(x,z)=>pg.evaluate((x,z)=>__inside(x,z),x,z);
let buco=null;for(let z=z0-1;z<z1-.3;z+=.02)if(!await vai(x0+.74,z)){buco=z;break}
check('4 dall’ingresso al fondo',buco===null,buco);
buco=null;for(let x=x0+.74;x>x0-3.4;x-=.02)if(!await vai(x,z1-.7)){buco=x;break}
check('4 fino in fondo al braccio',buco===null,buco);
check('4 non nel pilastro',!await vai(x0-.23,z1-.08));check('4 non oltre il muro',!await vai(x0-2,z1-1.36)&&!await vai(x0+1.6,z0+1));
const c=await box('console');check('5 console alta 90 e profonda 46',c.y[1]>1.2&&Math.abs((Math.max(...xs)-c.x[0])-.47)<.03,JSON.stringify(c));
for(const [k,w,h] of [['quadro-fiori',.69,.58],['quadro-pescatori',.86,.655],['stampa-dottore',.38,.48],['quadro-frutta',.70,.54]]){
  const q=await box(k);check('6 '+k,q&&Math.abs(q.w-w)<.01&&Math.abs(q.h-h)<.01,JSON.stringify(q))}
for(const n of ['console','robot','quadro-fiori','quadro-pescatori','stampa-dottore','quadro-frutta','giacche'])
  check('7 spostabile '+n,await pg.evaluate(n=>__t.movable.some(o=>o.userData.name===n),n));
for(const k of ['termosifone-corridoio','lampada-corridoio','telefono','imp-cor-console','imp-cor-robot','imp-cor-camera'])check('8 c’è '+k,!!await box(k));
{const q=await box('scalino');check('9 scalino da 2,57 sporge 6,5',q&&Math.abs(q.y[0]-2.57)<.005&&Math.abs(q.z[1]-q.z[0]-.065)<.005,JSON.stringify(q))}
for(let n=8;n<=12;n++){const q=await box('cassetta-'+n);check('9 coperchio '+n,q&&q.y[0]>2.3&&q.y[1]<2.65,JSON.stringify(q))}
{const a=await box('quadro-pescatori'),b=await box('stampa-dottore');check('10 maschera più in alto',(b.y[0]+b.y[1])/2-(a.y[0]+a.y[1])/2>.2,JSON.stringify([a.y,b.y]))}
{const n=await pg.evaluate(()=>{const o=[];__t.scene.traverse(q=>{if(q.userData.info==='lampada-corridoio'&&!q.isMesh)o.push(q.children.filter(c=>c.geometry?.type==='BoxGeometry'&&c.geometry.parameters.width>.1).length)});return o.join()});check('12 due lampade da tre',n==='3,3',n)}
await view('alto');
const visto=k=>pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if(o.userData.info===k){let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;if(v)n++}});return n>0},k);
check('1 panoramica: console sì',await visto('console'));check('1 panoramica: niente bauli né divano',!await visto('baule')&&await pg.evaluate(()=>!__t.movable.find(o=>o.userData.name==='divano').visible));
check('1 panoramica: pavimento e muri',await pg.evaluate(()=>{let n=0;__t.scene.traverse(o=>{if(o.userData.zona==='pavimento-corridoio'&&o.visible)n++});return n===1}));
await done();
