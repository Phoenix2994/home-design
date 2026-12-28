// spec: ../spec/ingresso.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const vicino=(a,b)=>Math.abs(a-b)<.015;
const box=k=>pg.evaluate(k=>{const {THREE,scene}=__t;scene.updateMatrixWorld();const b=new THREE.Box3();let n=0;scene.traverse(o=>{if(o.userData.info===k||o.userData.zona===k){n++;b.expandByObject(o)}});
  return n?{x:[b.min.x,b.max.x],y:[b.min.y,b.max.y],z:[b.min.z,b.max.z]}:null},k);
const p=await box('pavimento-ingresso');check('1 misure',!!p&&vicino(p.x[1]-p.x[0],2.835)&&vicino(p.z[1]-p.z[0],3.81),JSON.stringify(p));
const x0=5.835,x1=x0+2.835,za=.01,zd=za+3.81;check('1 posizione',!!p&&vicino(p.x[0],x0)&&vicino(p.z[0],za),JSON.stringify(p));
const porte=await pg.evaluate(()=>window.__porte||{});
const uguale=(k,a,b)=>check('2 porta '+k,!!porte[k]&&vicino(porte[k][0],a)&&vicino(porte[k][1],b),JSON.stringify(porte[k]));
uguale('salotto',za+1.38,za+2.63);uguale('cucina',za+1.21,za+2.15);uguale('corridoio',x1-2.73,x1-1.49);uguale('portone',x0+1.62,x1-.01);
const dentro=(x,z)=>pg.evaluate(([x,z])=>!!window.__inside?.(x,z),[x,z]);
check('3 nell’ingresso',await dentro(7,2));check('3 attraverso la porta',await dentro(5.78,2.0));check('3 non attraverso il muro',!await dentro(5.78,.8));
check('3 non oltre i muri',!await dentro(x1+.05,2.4)&&!await dentro(x1+.05,1)&&!await dentro(8,zd+.2));
for(const k of ['baule','cassapanca','specchio-ingresso','albero-gatto','cuccia','termosifone-ingresso','portone','citofono','quadro-nave','quadro-giardino','quadro-citta'])check('4 c’è '+k,!!await box(k));
const b=await box('baule');check('4 bauli in A',!!b&&b.x[0]<x0+.2&&b.z[0]<za+.1,JSON.stringify(b));
const solo=k=>pg.evaluate(k=>{const {THREE,scene}=__t;scene.updateMatrixWorld();const b=new THREE.Box3();scene.traverse(o=>{if(o.userData.info===k)o.children.forEach(m=>m.isMesh&&b.expandByObject(m))});return {x:[b.min.x,b.max.x],y:[b.min.y,b.max.y],z:[b.min.z,b.max.z]}},k);
const pr=await solo('imp-ing-presa');check('6 presa a 11 da A',vicino(pr.z[0],za+.11)&&vicino(pr.y[0],.29),JSON.stringify(pr));
const sa=await solo('imp-ing-salotto');check('6 a 9 dal salotto',vicino(sa.z[1],za+1.38-.09)&&vicino(sa.y[0],1),JSON.stringify(sa));
const co=await solo('imp-ing-corridoio');check('6 a 7 dal corridoio',vicino(co.x[0],x1-1.49+.07)&&vicino(co.y[0],1),JSON.stringify(co));
const dx=await solo('imp-ing-citofono-dx'),sx=await solo('imp-ing-citofono-sx');check('6 citofono destro a 10 dal portone',vicino(dx.x[1],x0+1.52),JSON.stringify(dx));check('6 uno accanto all’altro',Math.abs(dx.x[0]-sx.x[1]-.01)<.004,dx.x[0]-sx.x[1]);
const tr=await solo('termosifone-ingresso');check('7 termosifone',vicino(tr.z[0],za+2.23)&&tr.z[1]>=za+2.49&&tr.z[1]<za+2.58&&vicino(tr.y[0],.18)&&vicino(tr.y[1],1.05),JSON.stringify(tr));
const foto=await pg.evaluate(()=>{const out={};__t.scene.traverse(o=>{const k=o.userData.foto;if(k)out[k]=o.material.map?.image?.width||0});return out});
for(const k of ["quadro","quadro-nave","quadro-giardino","quadro-citta"])check("8 foto vera "+k,foto[k]>300,foto[k]);
const misura=k=>pg.evaluate(k=>{let r=null;__t.scene.traverse(o=>{if(o.userData.foto===k&&o.geometry){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;r=[b.max.x-b.min.x,b.max.y-b.min.y]}});return r},k);
for(const [k,w,h] of [['quadro',.75,.93],['quadro-nave',.8,.6],['quadro-giardino',.74,.58],['quadro-citta',.7,.6],['specchio',.8,1.03]]){const m=await misura(k);check('10-11 misure '+k,!!m&&vicino(m[0],w)&&vicino(m[1],h),JSON.stringify(m))}
for(const k of ['cassetta-1','cassetta-2','cassetta-3','cassetta-4','cassetta-5','cassetta-6','cassetta-7','suoneria']){const q=await box(k);check('12 c’è '+k,!!q&&q.y[0]>2.2&&q.y[1]<3,JSON.stringify(q))}
{const s=await box('suoneria'),a=await box('cassetta-1'),b=await box('cassetta-2');check('12 suoneria staccata dai coperchi',a.y[0]-s.y[1]>.03&&s.y[0]-b.y[1]>.03,JSON.stringify([a.y,s.y,b.y]))}
await done();
