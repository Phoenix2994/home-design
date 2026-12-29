// spec: ../spec/camera.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await pg.evaluate(()=>location.hash='#camera');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const P=await pg.evaluate(()=>__camera),d=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])*100,circa=(v,x,t=5)=>Math.abs(v-x)<=t;
for(const [a,b,cm] of [[0,1,360],[1,2,40],[2,3,12],[3,4,442],[4,5,64],[6,7,30],[8,9,94],[10,11,130],[11,12,8],[12,0,316]])check(`1 lato ${a}-${b} = ${cm}`,circa(d(a,b),cm),d(a,b).toFixed(1));
check('1 parete della porta 363',circa(d(9,10),363,5),d(9,10).toFixed(1));
await pg.evaluate(()=>{__porte3d['porta-camera'].aperta=false});check('2 porta chiusa: non si passa',await pg.evaluate(()=>!__inside(2.3,6.9)));
check('2 porta aperta: si passa',await pg.evaluate(()=>{__porte3d['porta-camera'].aperta=true;const v=[2.6,2.35,2.2,2.0,1.0,-1].every(x=>__inside(x,6.9));__porte3d['porta-camera'].aperta=false;return v}));
check('2 non si entra nell’armadio né nel muro',await pg.evaluate(()=>!__inside(1.9,5)&&!__inside(2,4.5)));
for(const k of ['armadio-camera','letto','baule-camera','tavolino-gong','cassettone','poltrona','termosifone-camera','finestre-camera','mobile-finestre','quadro-camera','telescopio','stiracamicie','servomuto'])check('3 c’è '+k,await pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if(o.userData.info===k||o.userData.name===k)n++});return n>0},k));
check('4 tre lampade',await pg.evaluate(()=>['lampada-camera','lampada-cassettone','lampada-globo'].every(k=>__lampade[k]?.luci.length===1)));
const placche=await pg.evaluate(()=>{const out={};__t.scene.traverse(o=>{if(o.userData.impianto&&/^imp-cam/.test(o.userData.info))out[o.userData.info]=[o.userData.impianto,o.userData.stanza]});return out});
const quante=t=>Object.values(placche).filter(p=>p[0]===t&&p[1]==='camera').length;
check('7 quattro prese e quattro interruttori in camera',quante('presa')===4&&quante('interruttore')===4,JSON.stringify(placche));
// bordi veri delle placche, in cm lungo il muro e da terra, contro porta, testiera, angoli
const mis=await pg.evaluate(()=>{const {THREE,scene,movable}=__t,p=__camera;scene.updateMatrixWorld();
  const lungo=(o,i)=>{const a=p[i],c=p[(i+1)%p.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),x=(c[0]-a[0])/L,z=(c[1]-a[1])/L,v=new THREE.Vector3();let t0=1e9,t1=-1e9,y0=1e9,y1=-1e9;o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.attributes.position;for(let k=0;k<g.count;k++){v.fromBufferAttribute(g,k).applyMatrix4(m.matrixWorld);const t=((v.x-a[0])*x+(v.z-a[1])*z)*100;t0=Math.min(t0,t);t1=Math.max(t1,t);y0=Math.min(y0,v.y*100);y1=Math.max(y1,v.y*100)}});return [t0,t1,y0,y1,L*100]};
  const r={};scene.traverse(o=>{const k=o.userData.info;if(/^imp-cam/.test(k)&&o.userData.impianto){const i=/porta/.test(k)?9:/gong|baule/.test(k)?3:/poltrona/.test(k)?12:1;r[k]=lungo(o,i)}if(k==='quadro-camera')r.quadro=lungo(o,4);if(k==='mobile-finestre')r.mobile=lungo(o,0);if(k==='finestre-camera'){r.telaio=[1e9,-1e9];for(const c of o.children)if(c.userData.telaio){const q=lungo(c,0);r.telaio=[Math.min(r.telaio[0],q[2]),Math.max(r.telaio[1],q[3])]}}});
  const l=movable.find(o=>o.userData.name==='letto');let t;l.traverse(m=>{if(m.isMesh&&m.userData.testiera)t=m});r.letto=lungo(t,3);{const c=movable.find(o=>o.userData.name==='cassettone');r.cassettone=lungo(c.children[0],12)}for(const k of ['baule-camera','tavolino-gong'])r[k]=lungo(movable.find(o=>o.userData.name===k),3);for(const k of ['poltrona','stiracamicie'])r[k]=lungo(movable.find(o=>o.userData.name===k),12);return r});
const q1=(n,v,x)=>check(n,Math.abs(v-x)<.4,`${v} invece di ${x}`);
for(const [k,h,d] of [['imp-cam-porta-int',100,6.5],['imp-cam-porta-presa',30,6.5]]){q1('7 altezza '+k,mis[k][2],h);q1('7 distanza dallo stipite '+k,246-mis[k][1],d)}
for(const [k,h,d] of [['imp-cam-baule-int',70,3],['imp-cam-baule-presa',32,2]]){q1('7 altezza '+k,mis[k][2],h);q1('7 a destra del letto '+k,mis[k][0]-mis.letto[1],d)}
for(const [k,h,d] of [['imp-cam-gong-int',71,4.5],['imp-cam-gong-presa',32,3.5]]){q1('7 altezza '+k,mis[k][2],h);q1('7 a sinistra del letto '+k,mis.letto[0]-mis[k][1],d)}
q1('7 altezza presa della poltrona',mis['imp-cam-poltrona'][2],30);q1('7 presa della poltrona dall’angolo',mis['imp-cam-poltrona'][0],7);
q1('7 altezza comando serranda',mis['imp-cam-finestra'][2],100);q1('7 comando serranda dallo spigolo',mis['imp-cam-finestra'][4]-mis['imp-cam-finestra'][1],12);
q1('13 mobiletto alto 87',mis.mobile[3],87);q1('13 telaio da 87',mis.telaio[0],87);q1('13 telaio alto 176',mis.telaio[1]-mis.telaio[0],176);
q1('14 quadro largo 46',mis.quadro[1]-mis.quadro[0],46);q1('14 quadro alto 55',mis.quadro[3]-mis.quadro[2],55);q1('14 quadro a 128 da terra',mis.quadro[2],128);q1('15 letto a 141,5 dallo spigolo',mis.letto[0],141.5);q1('15 letto a 130,5 dall’altro lato',mis.letto[4]-mis.letto[1],130.5);q1('15 cassettone a 90 dall’angolo',mis.cassettone[0],90);
check('15 niente si sovrappone lungo i muri',mis['tavolino-gong'][1]<mis['imp-cam-gong-int'][0]&&mis['imp-cam-baule-int'][1]<mis['baule-camera'][0]&&mis.poltrona[1]<mis.cassettone[0]&&mis.cassettone[1]<mis.stiracamicie[0],JSON.stringify(mis));
q1('14 quadro a 10 dalla colonna',mis.quadro[4]-mis.quadro[1],10);
check('8 triangoli',await pg.evaluate(()=>{let t=0;__t.scene.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p.userData.stanza!=='camera')p=p.parent;if(p)t+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});return t<70000}));
check('3 azzurri solo i muri del letto e del quadro',await pg.evaluate(()=>{const a=[];__t.scene.traverse(o=>{if(o.userData.latoCamera!==undefined&&o.material.color.getHexString()==='628595')a.push(o.userData.latoCamera)});return a.sort().join()==='3,4'}));
check('10 angolo rientrante dell’armadio',await pg.evaluate(()=>{const {THREE,scene}=__t;let g;scene.traverse(o=>{if(o.userData.info==='armadio-camera'&&!g)g=o});scene.updateMatrixWorld();
  const a=g.localToWorld(new THREE.Vector3(2.06,1,.9)),r=(x,z)=>{const o=g.localToWorld(new THREE.Vector3(x,1,1.2)),d=g.localToWorld(new THREE.Vector3(x,1,0)).sub(o).normalize();const h=(r=>{r.layers.enable(1);return r})(new THREE.Raycaster(o,d)).intersectObject(g,true)[0];return h?1.2-h.distance:0};
  const z=[1.5,1.97,2.05,2.12,2.18].map(x=>r(x));return Math.abs(z[0]-.63)<.02&&z[1]<.53&&z[1]>z[2]&&z[2]>z[3]&&z[3]>=z[4]-.01&&z[4]>.33&&z[4]<.40}));
const siede=async(k,x)=>{await view('dentro');const q=await pg.evaluate((k,x)=>{const {THREE,scene,camera,movable}=__t,o=movable.find(m=>m.userData.name===k);const c=o.localToWorld(new THREE.Vector3(x,.5,.2)),d=o.localToWorld(new THREE.Vector3(x*.6,1.6,1.7));__t.renderer.setAnimationLoop(null);camera.position.copy(d);camera.lookAt(c);camera.updateMatrixWorld();c.project(camera);return [(c.x+1)/2*innerWidth,(1-c.y)/2*innerHeight]},k,x);
  await pg.touchscreen.tap(...q);await wait(400);const t=await pg.evaluate(()=>{const b=document.querySelector('#infoSiedi');return b.checkVisibility()?b.textContent.trim():''});await pg.evaluate(()=>document.querySelector('#infoSiedi').click());await wait(300);
  return [t,await pg.evaluate(()=>__t.seduto?.userData.name),await pg.evaluate(()=>document.querySelector('#nomeVista').textContent)].join()};
{const r=await siede('poltrona',0);check('sedersi 12 poltrona',r==='Siediti,poltrona,Seduto',r)}
{const r=await siede('letto',-.4);check('sedersi 12 letto',r==='Sdraiati,letto,Sdraiato',r)}
// battiscopa: dall'alto, ogni cm lungo ogni lato, a 0,7 cm dal muro, e su ogni spigolo; poi di fronte, fino a terra
const bat=await pg.evaluate(()=>{const {THREE,scene}=__t,p=__camera,n=p.length,b=[];scene.updateMatrixWorld();scene.traverse(o=>{if(o.userData.battiscopa==='camera')b.push(o)});
  const urto=(o,d)=>{const r=new THREE.Raycaster(new THREE.Vector3(...o),new THREE.Vector3(...d),0,.07);r.layers.enable(1);return r.intersectObjects(b,true).length>0},lati=[],spigoli=[];
  const verso=i=>{const a=p[i],c=p[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);return [(c[0]-a[0])/L,(c[1]-a[1])/L,L*100]};
  for(let i=0;i<n;i++){const [x,z,L]=verso(i),manca=[];let porta=0;for(let t=.5;t<L;t++){const c=urto([p[i][0]+x*t/100-z*.007,.1,p[i][1]+z*t/100+x*.007],[0,-1,0]);
      if(i===9&&t>246&&t<339){if(c)porta++;continue}if(i===9&&t<222||i===8&&t>L-62)continue;if(!c)manca.push(t)}const m=i===9?350:i===8?16:L/2;if(!urto([p[i][0]+x*m/100-z*.05,.01,p[i][1]+z*m/100+x*.05],[z,0,-x]))manca.push('fronte');lati.push([i,Math.round(L),manca,porta]);
    // sopra lo spigolo, 0,7 cm dentro la stanza sulla bisettrice
    if(i!==9){const [u,w]=verso((i+n-1)%n),k=.7/(1+u*x+w*z)/100,q=[p[i][0]-(w+z)*k,.1,p[i][1]+(u+x)*k];spigoli.push([i,urto(q,[0,-1,0])])}}
  return {n:b.length,lati,spigoli}});
check('11 battiscopa in un pezzo solo',bat.n===1,bat.n);
for(const [i,L,manca,porta] of bat.lati)check(`11 battiscopa lungo il lato ${i} (${L} cm)`,!manca.length&&!porta,`manca a ${manca} cm; davanti alla porta ${porta}`);
for(const [i,c] of bat.spigoli)check('11 battiscopa chiuso allo spigolo '+i,c);
// le fughe del disegno cadono dove devono cadere con stecche 6 x 25: più scure del centro della stecca
const pq=await pg.evaluate(()=>{let t;__t.scene.traverse(o=>{if(o.userData.zona==='pavimento-camera')t=o.material.map});const w=t.image.width,h=t.image.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(t.image,0,0);const d=g.getImageData(0,0,w,h).data,TX=100/t.repeat.x,TY=100/t.repeat.y;
  const luce=(p,q)=>{const x=(((p+q)/Math.SQRT2/TX%1+1)%1*w)|0,y=(((p-q)/Math.SQRT2/TY%1+1)%1*h)|0,i=(y*w+x)*4;return d[i]+d[i+1]+d[i+2]},media=f=>{let s=0,n=0;for(let i=0;i<12;i++)for(let j=0;j<3;j++)for(let k=1;k<40;k++){s+=luce(...f(k/40,i*6+j*25,i*6-j*25));n++}return s/n};
  const centro=media((k,a,b)=>[a+1+k*23,b+3]);return {fianco:media((k,a,b)=>[a+k*25,b])/centro,testa:media((k,a,b)=>[a,b+k*6])/centro,fine:media((k,a,b)=>[a+25,b+k*6])/centro,giro:t.rotation}});
check('12 stecche del parquet 6 x 25',pq.giro===0&&[pq.fianco,pq.testa,pq.fine].every(v=>v<.8),JSON.stringify(pq));
const mat=await pg.evaluate(()=>{const o={};__t.scene.traverse(m=>{const t=m.isMesh&&!m.userData.fuso&&(m.material[0]||m.material).map,k=t&&t.userData.materiale;if(/^camera-/.test(k))(o[k]??=[]).push([t.image?.width||0,m.material.type])});return o});
for(const k of ['parquet','copriletto','tenda']){const l=mat['camera-'+k]||[];check('12 '+k+' vero, caricato e sensibile alla luce',l.length>0&&l.every(v=>v[0]>200&&v[1]==='MeshStandardMaterial'),JSON.stringify(l));
  check('12 '+k+' leggero',fs.statSync(new URL('../3d/materiali/camera-'+k+'.jpg',import.meta.url)).size<200e3)}
check('5 titolo',await pg.title()==='Camera da letto in 3D',await pg.title());
{const m=await pg.evaluate(()=>{const {scene,THREE,movable}=__t;scene.updateMatrixWorld(true);const c=movable.find(o=>o.userData.name==='cassettone'),p=movable.find(o=>o.userData.name==='poltrona'),r={pomoli:0,facce:[],strati:0};
  c.traverse(o=>{if(o.userData.pomolo)r.pomoli++;if(o.userData.faccia)r.facce.push(o.userData.faccia)});scene.traverse(o=>{if(o.userData.fastigio)r.strati++;if(o.userData.cornice){const g=o.parent;r.specchi=g.children.filter(x=>x.isReflector).length;const b=new THREE.Box3();for(const x of g.children)if(x.isMesh){x.geometry.computeBoundingBox();b.union(x.geometry.boundingBox.clone().translate(x.position))}r.mis=[b.max.x-b.min.x,b.max.y-b.min.y].map(v=>Math.round(v*100))}});
  p.traverse(o=>{if(o.userData.seduta||o.userData.schienale)r.damasco=(r.damasco||0)+(o.material.map?.userData.materiale==='camera-poltrona-tessuto')});return r});
check('16 sei pomoli, fronte e piano dai video',m.pomoli===6&&m.facce.length===2,JSON.stringify(m));check('17 specchiera 84 x 118 che riflette',m.specchi===1&&m.mis[0]===83&&Math.abs(m.mis[1]-118)<=2&&m.strati===3,JSON.stringify(m));check('18 damasco',m.damasco===2,JSON.stringify(m))}
await done();
