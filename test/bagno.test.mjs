// spec: ../spec/bagno.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await pg.evaluate(()=>location.hash='#bagno');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const P=await pg.evaluate(()=>__bagno),lato=i=>{const a=P[i],b=P[(i+1)%P.length];return Math.hypot(b[0]-a[0],b[1]-a[1])*100};
[93,521,10,13,81,65.5,31,220,67,166,67,32,196].forEach((cm,i)=>check('1 lato '+i+' = '+cm,Math.abs(lato(i)-cm)<=2.1,lato(i).toFixed(1)));
const dentro=(x,z)=>pg.evaluate((x,z)=>__inside(x,z),x,z);
const passaggio=()=>pg.evaluate(()=>{const [L,A]=__bagno,z=(L[1]+A[1])/2;return [-.6,-.3,-.1,0,.1,.3,.8].every(d=>__inside(L[0]+d,z))});
check('2 porta chiusa: non si passa',!await passaggio());
await pg.evaluate(()=>{__porte3d['porta-bagno'].aperta=true});check('2 porta aperta: si passa',await passaggio());await pg.evaluate(()=>{__porte3d['porta-bagno'].aperta=false});
const m=(...i)=>i.map(i=>P[i]).reduce((a,p)=>[a[0]+p[0]/i.length,a[1]+p[1]/i.length],[0,0]);
check('2 si entra nella doccia',await dentro(...m(8,9,10,11)));check('2 non si attraversa il muretto',!await dentro(P[12][0]-.5,P[12][1]+.3));
check('2 si cammina dal corridoio stretto alla finestra',await pg.evaluate(()=>{const [L,A]=__bagno;for(let x=.3;x<4.6;x+=.1)if(!__inside(L[0]+x,A[1]+.45))return false;return true}));
check('3 rivestimenti',await pg.evaluate(()=>{let n=0,h=0;__t.scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno'){n++;h=Math.max(h,o.geometry.parameters.height)}});return n>=13&&Math.abs(h-2.15)<.01}));
check('4 finestra 81 x 145 da 121',await pg.evaluate(()=>{let g;__t.scene.traverse(o=>{if(o.userData.info==='finestra-bagno')g=o});const c=[];g.children.forEach(o=>{if(o.position.z<.03){const b=new __t.THREE.Box3().setFromObject(o);c.push(b.min.y,b.max.y)}});return Math.abs(Math.min(...c)-1.21)<.01&&Math.abs(Math.max(...c)-2.66)<.01}));
const c_e=k=>pg.evaluate(k=>{let n=0;__t.scene.traverse(o=>{if((o.userData.info===k||o.userData.name===k)&&!o.isLight)n++});return n>0},k);
for(const k of ['finestra-bagno','wc','bidet','lavabo-bagno','specchio-bagno','doccia','termosifone-bagno','mobile-giallo','tavolino-bagno','lettiera','scala-asciugamani','portarotolo'])check('4-5 c’è '+k,await c_e(k));
const lav=await pg.evaluate(()=>{const {THREE,scene}=__t;scene.updateMatrixWorld();const b=new THREE.Box3().setFromObject(scene.getObjectByName('piano-lavabo'));return [(b.max.x-b.min.x)*100,b.max.y*100]});
check('5 lavabo largo 70, piano a 85',Math.abs(lav[0]-70)<=2&&Math.abs(lav[1]-85)<=2,lav.map(v=>v.toFixed(1)).join(' '));
// ingombro lungo il muro E-F (cm da E) e sporgenza dal muro
const ing=k=>pg.evaluate(k=>{const {THREE,scene}=__t,g=[];scene.updateMatrixWorld();scene.traverse(o=>{if(o.userData.info===k&&!g.length)g.push(o)});const E=__bagno[7],F=__bagno[8],L=Math.hypot(F[0]-E[0],F[1]-E[1]),u=[(F[0]-E[0])/L,(F[1]-E[1])/L],r=[9e9,-9e9,-9e9,-9e9],v=new THREE.Vector3();
  g[0].traverse(o=>{if(!o.isMesh||o.geometry.type==='TubeGeometry')return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const x=v.x-E[0],z=v.z-E[1],t=(x*u[0]+z*u[1])*100,d=(-x*u[1]+z*u[0])*100;r[0]=Math.min(r[0],t);r[1]=Math.max(r[1],t);r[2]=Math.max(r[2],d);r[3]=Math.max(r[3],v.y*100)}});return r},k);
for(const [k,...q] of [['wc',31,63,67,87],['bidet',112,145,56]]){const r=await ing(k);check('5 misure '+k,q.every((x,i)=>Math.abs(x-r[i])<=1.2),r.map(x=>x.toFixed(1)).join(' '))}
const doc=await pg.evaluate(()=>{const {THREE,scene}=__t,v=scene.getObjectByName('vetro-doccia'),b=new THREE.Box3().setFromObject(v),dentro=[];scene.traverse(o=>{if(o.name==='accappatoio')dentro.push(o.position.z<v.position.z)});return {w:v.geometry.parameters.width,su:b.max.y,giu:b.min.y,dentro}});
check('8 vetro 120, da 8 a 203; accappatoi dentro',doc.w===1.2&&Math.abs(doc.su-2.03)<.006&&Math.abs(doc.giu-.08)<.006&&doc.dentro.length===2&&doc.dentro.every(Boolean),JSON.stringify(doc));
const varco=da=>pg.evaluate(da=>{const P=__bagno,F=P[8],I=P[11],G=P[9],L=Math.hypot(I[0]-F[0],I[1]-F[1]),f=da/100/L,u=[(G[0]-F[0])/.67,(G[1]-F[1])/.67];for(let d=-.4;d<=.4;d+=.02)if(!__inside(F[0]+(I[0]-F[0])*f+u[0]*d,F[1]+(I[1]-F[1])*f+u[1]*d))return false;return true},da);
check('8 si entra dal lato aperto',await varco(25));check('8 il vetro non si attraversa',!await varco(100));
const tr=await pg.evaluate(()=>{const b=new __t.THREE.Box3().setFromObject(__t.scene.getObjectByName('trave-bagno'));return [b.min.y,b.max.z-b.min.z,b.min.x-__bagno[12][0],__bagno[6][0]-b.max.x]});
check('9 trave a 261, larga 15, dal pilastro al muretto',Math.abs(tr[0]-2.61)<.005&&Math.abs(tr[1]-.15)<.005&&Math.abs(tr[2])<.02&&Math.abs(tr[3])<.02,tr.map(v=>v.toFixed(3)).join(' '));
const dg=await pg.evaluate(()=>{let r;__t.scene.traverse(o=>{if(o.userData.zona==='pavimento-bagno'){const t=o.material.map;r=[100/t.repeat.x/8,100/t.repeat.y/2]}});return r});check('3 doghe 16 x 100',Math.abs(dg[0]-16)<.01&&Math.abs(dg[1]-100)<.01,dg.join(' '));
check('3 nella doccia lo stesso gres del pavimento',await pg.evaluate(()=>{let p,n=0;__t.scene.traverse(o=>{if(o.userData.zona==='pavimento-bagno')p=o.material.map.source});__t.scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno'&&o.material.map.source===p)n++});return n===3}));
const ds=await pg.evaluate(()=>{const p=[];__t.scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno'&&o.geometry.parameters.height===2.15){const g=o.geometry,u=g.attributes.uv,q=g.parameters;p.push([q.height*100/Math.abs(u.getX(0)-u.getX(2))/8,q.width*100/Math.abs(u.getY(1)-u.getY(0))/2])}});return p});
check('3 doghe della doccia alte 16 e lunghe 100',ds.length===3&&ds.every(d=>Math.abs(d[0]-16)<.1&&Math.abs(d[1]-100)<.5),JSON.stringify(ds));
check('6 lampade',await pg.evaluate(()=>['lampada-bagno','lampada-specchio','lampada-tavolino'].every(k=>__lampade[k]?.luci.length>0)));
check('7 titolo',await pg.title()==='Bagno in 3D',await pg.title());
check('7 triangoli',await pg.evaluate(()=>{let t=0;__t.scene.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p.userData.stanza!=='bagno')p=p.parent;if(p)t+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)});return t<50000}));
for(const k of ['quadro-bagno-montagna','quadro-bagno-marina','quadro-bagno-grande']){
  await pg.evaluate(k=>__davanti(k),k);await wait(700);
  const s=await pg.evaluate(k=>{const {THREE,camera,scene}=__t;let g,q;scene.traverse(m=>{if(!g&&m.userData.info===k)g=m});g.traverse(m=>{if(!q&&m.userData.foto)q=m});camera.updateMatrixWorld();q.updateWorldMatrix(true,false);
    const c=q.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4());const box=new THREE.Box3().setFromObject(q),p=box.getCenter(c).clone().project(camera);
    return {cx:(p.x+1)/2,aperta:!document.querySelector('#info').hidden,nome:document.querySelector('#infoNome').textContent}},k);
  check('8 '+k+': toccandolo si va davanti',s.aperta&&s.nome==='Quadro'&&Math.abs(s.cx-.5)<.06,JSON.stringify(s));
  if(process.env.FOTO)await pg.screenshot({path:process.env.FOTO+'/'+k+'.png'})}
await pg.evaluate(()=>document.querySelector('#infoChiudi').click());
await view('alto');check('7 in Panoramica il corridoio non si vede',await pg.evaluate(()=>{let v=false;__t.scene.traverse(o=>{if(o.userData.zona==='pavimento-corridoio')v=o.visible});return !v}));
await done();
