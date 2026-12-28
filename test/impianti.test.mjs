// spec: ../spec/impianti.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const placche=await pg.evaluate(()=>{const {THREE,scene}=__t,out={};scene.updateMatrixWorld();
  scene.traverse(o=>{if(!o.userData.impianto)return;const b=new THREE.Box3();o.children.forEach(m=>m.isMesh&&b.expandByObject(m));const c=b.getCenter(new THREE.Vector3());
    out[o.userData.info]={tipo:o.userData.impianto,x:[b.min.x,b.max.x],z:[b.min.z,b.max.z],y:[b.min.y,b.max.y],c:[c.x,c.z]}});return out});
const vicino=(a,b)=>Math.abs(a-b)<.012;
// chiave: [tipo, asse lungo la parete, da, a, h, asse della parete, posizione parete]
const attese={'imp-divano':['presa','x',2.735,2.855,.29,1,0],'imp-lunga':['interruttore','x',3.195,3.315,1,1,0],
 'imp-bottiglia':['interruttore','z',3.88,4,1,0,2.24],'imp-specchio':['presa','x',2.41,2.53,.29,1,6.22],
 'imp-pranzo':['presa','z',4.12,4.24,.29,0,5.715],'imp-tapparelle':['interruttore','x',.33,.45,1,1,3.64],
 'imp-tv-prese':['presa','x',.33,.45,.39,1,3.64],'imp-tv-dati':['presa','x',.49,.61,.39,1,3.64],'imp-finestra':['presa','x',.35,.47,.29,1,.14]};
check('sono nove nel salotto',Object.keys(placche).filter(k=>!/^imp-(ing|cor|cam|bag|cuc|ter|stu)/.test(k)).length===9,Object.keys(placche).join());
for(const [k,[tipo,asse,da,a,h,i,muro]] of Object.entries(attese)){const p=placche[k];
  check(k,!!p&&p.tipo===tipo&&vicino(p[asse][0],da)&&vicino(p[asse][1],a)&&vicino(p.y[0],h)&&vicino(p.y[1],h+.08)&&Math.abs(p.c[i]-muro)<.03,JSON.stringify(p))}
const accesi=()=>pg.evaluate(()=>{const n={presa:0,interruttore:0};__t.scene.traverse(o=>{if(o.isSprite&&o.visible&&o.userData.segna&&!/^imp-(cam|bag|cuc|ter|stu)/.test(o.parent.userData.info))n[o.userData.segna]++});return n.presa+','+n.interruttore});
const tasto=async s=>{if(await pg.$(s)){await pg.click(s);await wait(500)}};
await view('dentro');check('7 spenti',(await accesi())==='0,0');
await tasto('#vediPrese');check('7 prese accese',(await accesi())==='9,0',await accesi());
await tasto('#vediInterruttori');check('7 anche interruttori',(await accesi())==='9,8');
await tasto('#vediPrese');check('7 solo interruttori',(await accesi())==='0,8');
await tasto('#vediPrese');
check('7 attraverso i mobili',await pg.evaluate(()=>{let ok=false;__t.scene.traverse(o=>{if(o.isSprite&&o.userData.segna)ok=o.material.depthTest===false});return ok}));
await view('alto');
const punto=await pg.evaluate(()=>{const {THREE,scene,camera}=__t;scene.updateMatrixWorld();camera.updateMatrixWorld();let r=null;
  scene.traverse(o=>{if(r||!o.isSprite||!o.visible||!o.userData.segna)return;const v=o.getWorldPosition(new THREE.Vector3()).project(camera),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;
    if(document.elementFromPoint(x,y)?.tagName==='CANVAS')r={x,y}});return r});
if(punto){await pg.touchscreen.tap(punto.x,punto.y);await wait(700)}
const scheda=await pg.evaluate(()=>document.querySelector('#info').checkVisibility()?document.querySelector('#info').textContent:'');
check('8 scheda',/Pres|Interrutt|Comando|Ethernet/.test(scheda)&&/Da terra/.test(scheda),scheda);
const lib=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld();let alto=9,basso=9;
  scene.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p.userData.info!=='libreria')p=p.parent;if(!p)return;const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());
    if(s.y>1.3&&s.y<1.5)alto=Math.min(alto,b.min.x);if(s.y>.9&&s.y<1&&b.max.z-b.min.z>.8)basso=Math.min(basso,b.min.x)});return [alto,basso]});
check('9 parte alta a 31',Math.abs(lib[0]-5.405)<.012,lib[0]);check('9 base a 45,5',Math.abs(lib[1]-5.26)<.012,lib[1]);
const vet=await pg.evaluate(()=>{const {THREE,movable,scene}=__t;scene.updateMatrixWorld();const b=new THREE.Box3().setFromObject(movable.find(o=>o.userData.name==='vetrina'));return [b.min.z,b.max.z]});
check('10 vetrina larga 124 a 56 e 50',Math.abs(vet[0]-4.48)<.012&&Math.abs(vet[1]-5.72)<.012,vet);
const retro=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld();let z=0;scene.traverse(o=>{if(o.isMesh&&o.userData.info==='tv'&&o.geometry.parameters.width>1.4)z=Math.max(z,new THREE.Box3().setFromObject(o).max.z)});return z});
check('11 TV a 21 dal muro',Math.abs(3.64-retro-.21)<.006,3.64-retro);
await done();
