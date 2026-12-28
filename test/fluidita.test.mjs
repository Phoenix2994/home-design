// spec/fluidita.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();
await pg.evaluate(()=>location.hash='#cucina');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(800);
const r=await pg.evaluate(()=>{const {renderer,scene,camera,THREE}=__t,P=__cucina,cx=(P[0][0]+P[1][0])/2,cz=P[0][1]+1.9,out={},nodi={};
  __t.setView('dentro');renderer.setAnimationLoop(null);renderer.info.autoReset=false;renderer.shadowMap.enabled=false;
  __uniti();const guarda=(da,a)=>{camera.position.set(...da);camera.lookAt(...a);camera.updateMatrixWorld();for(let i=0;i<4;i++)__alleggerisci();renderer.info.reset();renderer.render(scene,camera);return renderer.info.render.calls};
  // (l'armadio della camera, a filo del muro, sporgeva di 3 cm nel salotto: lì è giusto che sparisca)
  // tutto ciò che si vede con il disegno completo si vede anche con quello alleggerito
  const px=()=>{const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);return b};
  const diverso=(da,a)=>{guarda(da,a);renderer.render(scene,camera);const x=px();const via=[],f=scene.getObjectByName('fusi');f.visible=false;scene.traverse(m=>{if(m.isMesh&&!m.userData.fuso&&m.layers.mask!==1){let p=m;while(p&&p.userData.info!=='armadio-camera')p=p.parent;if(p&&da!==nodi.camera)return;via.push(m);m.layers.set(0)}});renderer.render(scene,camera);const y=px();via.forEach(m=>m.layers.set(1));f.visible=true;const punti=[];for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>30)punti.push(i/4);let n=punti.length;
    // oltre il limite si guarda pixel per pixel: conta solo se il pezzo nascosto sta davvero davanti (con pochi pixel ciò che è a filo dietro un muro sottile trapela, e lì ha ragione il disegno alleggerito)
    if(n/(x.length/4)>=.007){const w=renderer.getContext().drawingBufferWidth,h=renderer.getContext().drawingBufferHeight,R=new THREE.Raycaster(),nasc=new Set(via);
      const primo=o=>{const t=o.flatMap(m=>{const k=[];if(m.visible)THREE.Mesh.prototype.raycast.call(m,R,k);return k}).sort((a,b)=>a.distance-b.distance).find(k=>{for(let p=k.object;p;p=p.parent)if(!p.visible)return false;return true});return t?t.distance:1e9};
      const tutti=[],resta=[];f.visible=true;scene.traverse(m=>{if(!m.isMesh)return;if(m.userData.fuso){if(m.layers.mask===1)resta.push(m)}else{tutti.push(m);if(!nasc.has(m))resta.push(m)}});
      n=punti.filter(q=>{R.setFromCamera(new THREE.Vector2((q%w+.5)/w*2-1,(Math.floor(q/w)+.5)/h*2-1),camera);return primo(tutti)<primo(resta)-.002}).length}
    return [n/(x.length/4),via.length]};
  // dal terrazzino: pochi pezzi e niente bagno oltre l'angolo
  out.terrazzo=0;for(const x of [60,180,330])for(let g=0;g<8;g++){const a=g*Math.PI/4,p=[P[1][0]+1.2,1.6,P[1][1]+x/100];out.terrazzo=Math.max(out.terrazzo,guarda(p,[p[0]+Math.sin(a),1.45,p[2]+Math.cos(a)]))}
  out.bagno=0;guarda([P[1][0]+1,1.6,P[1][1]+2.6],[P[1][0]+.2,1.2,P[1][1]+6]);scene.traverse(m=>{if(m.isMesh&&m.layers.mask&1&&m.userData.stanza==='bagno')out.bagno++});
  const c=[cx,1.6,cz];out.forno=guarda(c,[P[0][0],1.1,P[9][1]]);out.porta=guarda(c,[P[0][0],1.3,cz]);
  // specchi e pezzi da molti punti della cucina
  let riflessi=0;scene.traverse(m=>{if(m.isReflector){const f=m.onBeforeRender;m.onBeforeRender=(...a)=>{riflessi++;f(...a)}}});out.max=[0];out.riflessi=[];
  for(const u of [60,200,280])for(const w of [90,190,280])for(let g=0;g<16;g++){const a=g*Math.PI/8,x=P[0][0]+(388-w)/100,z=P[0][1]+u/100;riflessi=0;const n=guarda([x,1.6,z],[x+Math.sin(a),1.45,z+Math.cos(a)]);if(n>out.max[0])out.max=[n,u,w,g*22.5];if(riflessi)out.riflessi.push([u,w,g*22.5])}
  Object.assign(nodi,{cucina:c,ingresso:[7.2,1.6,1.9],salotto:[2.6,1.6,2],corridoio:[6.5,1.6,5.5],corridoio2:[4,1.6,7],camera:[0,1.6,6.5],bagno:[9.2,1.6,7.4],studio:[(__studio[1][0]+__studio[2][0])/2,1.6,__studio[1][1]+1.7]});out.div=[];
  for(const aperte of [true,false]){for(const q of Object.values(__porte3d)){q.aperta=aperte;for(const [o,ch,ap] of q.ante)o.rotation.y=aperte?ap:ch}
    for(const [k,p] of Object.entries(nodi))for(let g=0;g<8;g++){const a=g*Math.PI/4;out.div.push([k,g,aperte,...diverso(p,[p[0]+Math.sin(a),1.45,p[2]+Math.cos(a)])])}}
  // lo sfondo del cortile non entra in nessuna stanza, nemmeno con tutte le porte aperte e nemmeno se lo si disegna per forza
  for(const q of Object.values(__porte3d)){q.aperta=true;for(const [o,ch,ap] of q.ante)o.rotation.y=ap}
  const co=scene.getObjectByName('cortile');out.cortile=[];const partenze={...nodi,camera2:[1.7,1.65,6.9],camera3:[-1.5,1.6,5.5],salotto2:[.6,1.6,3],salotto3:[1.6,1.65,1.8],bagno2:[8,1.65,7.1],corridoio3:[X(),1.6,5]};function X(){return nodi.corridoio[0]}
  for(const [k,p] of Object.entries(partenze))for(let g=0;g<8;g++){const a=g*Math.PI/4;co.visible=true;guarda(p,[p[0]+Math.sin(a),1.45,p[2]+Math.cos(a)]);const liv=co.children.map(m=>m.layers.mask);co.children.forEach(m=>m.layers.set(0));renderer.render(scene,camera);const x=px();co.visible=false;renderer.render(scene,camera);const y=px();let n=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])>24)n++;co.visible=true;co.children.forEach((m,i)=>m.layers.mask=liv[i]);out.cortile.push([k,g*45,n/(x.length/4)])}
  let r2=0;for(const v of co.children){v.updateWorldMatrix(true,false);const q=v.geometry.attributes.position,V=new THREE.Vector3();if(v.geometry.type!=='CylinderGeometry')continue;for(let i=0;i<q.count;i++){V.fromBufferAttribute(q,i).applyMatrix4(v.matrixWorld);if(V.x<P[1][0]&&V.z>-1&&V.z<10&&V.x>-4)r2++}}out.dentroCasa=r2;
  return out});
for(const [k,g,d] of r.cortile)if(!/cucina|ingresso/.test(k)||(k==='ingresso'&&g===180))check(`8 ${k} dir ${g}°: niente cortile nella stanza`,d<.004,(d*100).toFixed(2)+'%');check('8 il cortile resta fuori dalla casa',r.dentroCasa===0,r.dentroCasa);
check('6 dal terrazzino meno di 700 pezzi',r.terrazzo>50&&r.terrazzo<700,r.terrazzo);check('6 dal terrazzino il bagno non si vede',r.bagno===0,r.bagno);console.log('terrazzino',r.terrazzo);
check('5 verso il forno meno di 400 pezzi',r.forno<400,r.forno);check('5 verso la porta meno di 500 pezzi',r.porta<500,r.porta);
for(const [k,g,ap,d,n] of r.div)check(`1 ${k} dir ${g*45}° porte ${ap?'aperte':'chiuse'}: niente di visibile sparisce`,d<.007,`${(d*100).toFixed(2)}% (${n} nascosti)`);
check('6 da nessun punto della cucina più di 1.000 pezzi',r.max[0]<1000,r.max);check('6 gli specchi dietro il muro non si disegnano',r.riflessi.every(([u,w,g])=>g>=180&&g<=330||u===60&&w===280),JSON.stringify(r.riflessi));
console.log('massimo',r.max.join(' '),'specchi',JSON.stringify(r.riflessi));console.log('forno',r.forno,'porta',r.porta);
await pg.evaluate(()=>{__t.setView('alto');__alleggerisci()});check('4 in Panoramica si disegna tutto',await pg.evaluate(()=>{let n=0;__t.scene.traverse(m=>{if(m.userData.fuso&&m.layers.mask!==1)n++});return n===0}));
await done();
