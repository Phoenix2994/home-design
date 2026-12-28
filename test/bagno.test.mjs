// spec: ../spec/bagno.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await pg.evaluate(()=>location.hash='#bagno');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
const P=await pg.evaluate(()=>__bagno),lato=i=>{const a=P[i],b=P[(i+1)%P.length];return Math.hypot(b[0]-a[0],b[1]-a[1])*100};
[93,521,10,13,81,65.5,31,220,67,166,67,32,196].forEach((cm,i)=>check('1 lato '+i+' = '+cm,Math.abs(lato(i)-cm)<=2.1,lato(i).toFixed(1)));
const dentro=(x,z)=>pg.evaluate((x,z)=>__inside(x,z),x,z);
const passaggio=()=>pg.evaluate(()=>{const [L,A]=__bagno,z=(L[1]+A[1])/2;return [-.6,-.3,-.1,0,.1,.3,.8].every(d=>__inside(L[0]+d,z))});
await pg.evaluate(()=>{__porte3d['porta-bagno'].aperta=false});check('2 porta chiusa: non si passa',!await passaggio());
await pg.evaluate(()=>{__porte3d['porta-bagno'].aperta=true});check('2 porta aperta: si passa',await passaggio());await pg.evaluate(()=>{__porte3d['porta-bagno'].aperta=false});
const m=(...i)=>i.map(i=>P[i]).reduce((a,p)=>[a[0]+p[0]/i.length,a[1]+p[1]/i.length],[0,0]);
check('2 si entra nella doccia',await dentro(...m(8,9,10,11)));check('2 non si attraversa il muretto',!await dentro(P[12][0]-.5,P[12][1]+.3));
check('2 si cammina dal corridoio stretto alla finestra',await pg.evaluate(()=>{const [L,A]=__bagno;for(let x=.3;x<4.6;x+=.1)if(!__inside(L[0]+x,A[1]+.45))return false;return true}));
check('3 rivestimenti',await pg.evaluate(()=>{let n=0,h=0;__t.scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno'){n++;h=Math.max(h,o.geometry.parameters.height)}});return n>=13&&Math.abs(h-2.18)<.01}));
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
const ds=await pg.evaluate(()=>{const p=[];__t.scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno'&&o.geometry.parameters.height===2.18){const g=o.geometry,u=g.attributes.uv,q=g.parameters;p.push([q.height*100/Math.abs(u.getX(0)-u.getX(2))/8,q.width*100/Math.abs(u.getY(1)-u.getY(0))/2])}});return p});
check('3 doghe della doccia alte 16 e lunghe 100',ds.length===3&&ds.every(d=>Math.abs(d[0]-16)<.1&&Math.abs(d[1]-100)<.5),JSON.stringify(ds));
// 10: ogni tratto di muro è rivestito fino a terra (niente muro nudo in basso, niente fessure agli angoli)
const terra=await pg.evaluate(()=>{const {THREE,scene}=__t,P=__bagno,ray=new THREE.Raycaster(),R=[],out=[];scene.updateMatrixWorld();scene.traverse(o=>{if(o.userData.zona==='rivestimento-bagno')R.push(o)});
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/L,z=(b[1]-a[1])/L;let n=0,buchi=[];
    for(let t=.001;t<L;t=t<L-.02?t+.02:t<L-.0011?L-.001:L){if(i===0&&t>.045&&t<.885)continue;for(const y of [.002,.04,.08,.6,1.1]){n++;ray.set(new THREE.Vector3(a[0]+x*t-z*.1,y,a[1]+z*t+x*.1),new THREE.Vector3(z,0,-x));const h=ray.intersectObjects(R,false)[0];if(!h||h.distance>.1)buchi.push([+t.toFixed(3),y])}}
    out.push([n,buchi.slice(0,3)])});return out});
terra.forEach(([n,b],i)=>check('10 tratto '+i+' rivestito fino a terra',n>0&&!b.length,JSON.stringify(b)));
// materiali veri: caricati, leggeri, in scala, una sola immagine per tutti i muri
const mat=await pg.evaluate(()=>{const o={};__t.scene.traverse(m=>{if(!/^(rivestimento|pavimento)-bagno$/.test(m.userData.zona))return;const t=m.material.map,k=t.userData.materiale;(o[k]??={w:t.image?.width||0,tipo:m.material.type,fonti:new Set()}).fonti.add(t.source);
  if(k==='bagno-mattoncini'){const g=m.geometry,u=g.attributes.uv,q=g.parameters;(o[k].passo??=[]).push([q.width*100/Math.abs(u.getX(1)-u.getX(0))/6,q.height*100/Math.abs(u.getY(0)-u.getY(2))/12]);o[k].lucido=m.material.roughness<=.25}});for(const k in o)o[k].fonti=o[k].fonti.size;return o});
for(const k of ['bagno-mattoncini','bagno-pavimento']){const v=mat[k];check('3 '+k+' vero, reagisce alla luce, una sola immagine',v?.w===1024&&v.tipo==='MeshStandardMaterial'&&v.fonti===1,JSON.stringify(v));check('3 '+k+' leggero',fs.statSync(new URL('../3d/materiali/'+k+'.jpg',import.meta.url)).size<200e3)}
check('3 mattoncini lucidi, 7,5 x 15',mat['bagno-mattoncini']?.lucido&&mat['bagno-mattoncini'].passo.every(p=>Math.abs(p[0]-15)<.05&&Math.abs(p[1]-7.5)<.05),JSON.stringify(mat['bagno-mattoncini']?.passo));
// 12-14: misure dettate da Filippo; [da, a] lungo il lato i, sporgenza, da terra (cm)
const sul=(k,i)=>pg.evaluate((k,i)=>{const {THREE,scene}=__t,A=__bagno[i],B=__bagno[(i+1)%13],L=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/L,z=(B[1]-A[1])/L,r=[9e9,-9e9,-9e9,9e9,-9e9],v=new THREE.Vector3();let g;scene.updateMatrixWorld();scene.traverse(o=>{if(!g&&o.userData.info===k)g=o});
  g.traverse(o=>{if(!o.isMesh||(k==='mobile-giallo'&&o.material.color.getHexString()!=='f2c400'))return;const p=o.geometry.attributes.position;for(let n=0;n<p.count;n++){v.fromBufferAttribute(p,n).applyMatrix4(o.matrixWorld);const X=v.x-A[0],Z=v.z-A[1],t=(X*x+Z*z)*100,d=(-X*z+Z*x)*100,y=v.y*100;r[0]=Math.min(r[0],t);r[1]=Math.max(r[1],t);r[2]=Math.max(r[2],d);r[3]=Math.min(r[3],y);r[4]=Math.max(r[4],y)}});return r},k,i);
const EF=lato(7);
for(const [k,i,...m] of [['quadro-bagno-marina',7,EF-70-82,EF-70,null,158,198.5],['quadro-bagno-montagna',6,-1,31,null,159,196.5],['quadro-bagno-grande',12,28.5,93.5,null,158,196],['imp-bag-porta',1,6.5,18.5,null,120,128],['mobile-giallo',11,0,32,37,0,134]]){
  const r=await sul(k,i);check('12-14 misure '+k,m.every((x,n)=>x===null||Math.abs(x-r[n])<=.7),r.map(x=>x.toFixed(1)).join(' '))}
{const p=await sul('imp-bag-lavabo',1),s=await sul('specchio-bagno',1),t=await sul('tavolino-bagno',1);
 const top=await pg.evaluate(()=>{let y=0;__t.scene.traverse(g=>{if(g.userData.info==='tavolino-bagno')g.traverse(o=>{const q=o.geometry?.parameters;if(o.isMesh){const b=new __t.THREE.Box3().setFromObject(o);if(b.max.x-b.min.x>.55&&b.max.y-b.min.y<.05)y=Math.max(y,b.max.y*100)}})});return y});
 check('13 placca a 22 dallo specchio, 77 sopra il tavolino, che le sta sotto',Math.abs(p[0]-s[1]-22)<.7&&Math.abs(p[3]-top-77)<.7&&p[0]>t[0]&&p[1]<t[1],[p,s,top].map(String).join(' | '))}
// 15: lavabo e bidet, una superficie sola: conca vera misurata dall'alto con i raggi
const conche=await pg.evaluate(()=>{const {THREE,scene}=__t,ray=new THREE.Raycaster(),out={},giu=new THREE.Vector3(0,-1,0);scene.updateMatrixWorld();
  for(const [k,sc] of [['piano-lavabo','scarico-lavabo'],['ceramica-bidet','scarico-bidet']]){const o=scene.getObjectByName(k),d=scene.getObjectByName(sc),g=o.geometry;g.computeBoundingBox();const b=g.boundingBox,top=b.max.y;
    const y=(x,z)=>{const p=new THREE.Vector3(x,top+.5,z).applyMatrix4(o.matrixWorld);ray.set(p,giu);const h=ray.intersectObject(o,false)[0];return h?p.y-h.distance-(o.getWorldPosition(new THREE.Vector3()).y)-top:null};
    let min=0;const orlo=(x,z,dx,dz)=>{let n=0;for(;n<400;n++){const h=y(x+dx*n*.001,z+dz*n*.001);if(h===null)continue;if(h<min)min=h;if(h>-.0059)break}return n*.001},vz=k==='piano-lavabo'?.258:.325,vx=k==='piano-lavabo'?.068:0;const vasca=[orlo(vx,vz,1,0)+orlo(vx,vz,-1,0),orlo(vx,vz,0,1)+orlo(vx,vz,0,-1)];for(let z=.15;z<.36;z+=.01)orlo(vx,z,1,0),orlo(vx,z,-1,0);
    const c=o.worldToLocal(d.getWorldPosition(new THREE.Vector3())),bd=new THREE.Box3().setFromObject(d),vicino=Math.max(...[0,1,2,3].map(i=>y(c.x+.036*Math.cos(i*1.57),c.z+.036*Math.sin(i*1.57)))),
      e=new Map(),ix=g.index;for(let i=0;i<ix.count;i+=3)for(let j=0;j<3;j++){const a=ix.getX(i+j),q=ix.getX(i+(j+1)%3),n=Math.min(a,q)+'_'+Math.max(a,q);e.set(n,(e.get(n)||0)+1)}
    out[k]={vasca:vasca.map(v=>v*100),fondo:min*100,sporge:(bd.max.y-o.getWorldPosition(new THREE.Vector3()).y-top-vicino)*100,sotto:(c.y-top-min)*100,bordi:[...e.values()].filter(n=>n===1).length,strani:[...e.values()].filter(n=>n>2).length,largo:(b.max.x-b.min.x)*100,fuori:b.max.z*100,alto:(b.max.y-b.min.y)*100,cima:top*100,tri:ix.count/3}}return out});
{const l=conche['piano-lavabo'],b=conche['ceramica-bidet'],v=(a,c,t=1.2)=>Math.abs(a-c)<=t;
 check('15 lavabo 70 x 46, spesso 20, a 85',v(l.largo,70,.2)&&v(l.fuori,46,.2)&&v(l.alto,20,.2)&&v(l.cima,85,.2),JSON.stringify(l));check('15 vasca del lavabo 46 x 30',v(l.vasca[0],46)&&v(l.vasca[1],30),l.vasca);
 check('15 bidet 33 x 56, bordo a 40',v(b.largo,33,.2)&&v(b.fuori,56,.2)&&v(b.cima,40,.2),JSON.stringify(b));
 for(const [k,o] of [['lavabo',l],['bidet',b]]){check('15 conca profonda '+k,o.fondo<-10&&o.fondo>-15,o.fondo);check('15 scarico sul fondo, sopra la ceramica '+k,Math.abs(o.sotto)<.6&&o.sporge>0&&o.sporge<1.6,o.sotto+' '+o.sporge);
  check('15 superficie continua '+k+' (aperta solo sotto la piletta)',o.strani===0&&o.bordi<=70,o.bordi+' '+o.strani)}
 check('15 leggeri',l.tri+b.tri<6000,l.tri+b.tri);
 const n=await pg.evaluate(()=>{const n=[];__t.scene.traverse(o=>{if(o.userData.info==='lavabo-bagno'&&o.isGroup)for(const q of __piccoli(o))n.push(q.nome||'?')});return n.sort().join()});
 check('15 oggetti sul lavabo che si possono togliere',n==='Bicchiere con gli spazzolini,Dosatore di sapone,Pattumiera,Scatolina,Spazzolino elettrico',n)}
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
