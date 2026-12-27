// spec/fluidita.md
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();
await pg.evaluate(()=>location.hash='#cucina');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(800);
const r=await pg.evaluate(()=>{const {renderer,scene,camera,THREE}=__t,P=__cucina,cx=(P[0][0]+P[1][0])/2,cz=P[0][1]+1.9,out={};
  __t.setView('dentro');renderer.setAnimationLoop(null);renderer.info.autoReset=false;renderer.shadowMap.enabled=false;
  const guarda=(da,a)=>{camera.position.set(...da);camera.lookAt(...a);camera.updateMatrixWorld();for(let i=0;i<4;i++)__alleggerisci();renderer.info.reset();renderer.render(scene,camera);return renderer.info.render.calls};
  // (l'armadio della camera, a filo del muro, sporgeva di 3 cm nel salotto: lì è giusto che sparisca)
  // tutto ciò che si vede con il disegno completo si vede anche con quello alleggerito
  const px=()=>{const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);return b};
  const diverso=(da,a)=>{guarda(da,a);renderer.render(scene,camera);const x=px();const via=[];scene.traverse(m=>{if(m.isMesh&&m.layers.mask!==1){let p=m;while(p&&p.userData.info!=='armadio-camera')p=p.parent;if(p)return;via.push(m);m.layers.set(0)}});renderer.render(scene,camera);const y=px();via.forEach(m=>m.layers.set(1));let n=0;for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>30)n++;return [n/(x.length/4),via.length]};
  const c=[cx,1.6,cz];out.forno=guarda(c,[P[0][0],1.1,P[9][1]]);out.porta=guarda(c,[P[0][0],1.3,cz]);
  const nodi={cucina:c,ingresso:[7.2,1.6,1.9],salotto:[2.6,1.6,2],corridoio:[6.5,1.6,5.5],corridoio2:[4,1.6,7],camera:[0,1.6,6.5],bagno:[9.2,1.6,7.4]};out.div=[];
  for(const aperte of [true,false]){for(const q of Object.values(__porte3d)){q.aperta=aperte;for(const [o,ch,ap] of q.ante)o.rotation.y=aperte?ap:ch}
    for(const [k,p] of Object.entries(nodi))for(let g=0;g<8;g++){const a=g*Math.PI/4;out.div.push([k,g,aperte,...diverso(p,[p[0]+Math.sin(a),1.45,p[2]+Math.cos(a)])])}}
  return out});
check('5 verso il forno meno di 4.000 pezzi',r.forno<4000,r.forno);check('5 verso la porta meno di 4.000 pezzi',r.porta<4000,r.porta);
for(const [k,g,ap,d,n] of r.div)check(`1 ${k} dir ${g*45}° porte ${ap?'aperte':'chiuse'}: niente di visibile sparisce`,d<.002,`${(d*100).toFixed(2)}% (${n} nascosti)`);
console.log('forno',r.forno,'porta',r.porta);
await pg.evaluate(()=>{__t.setView('alto');__alleggerisci()});check('4 in Panoramica si disegna tutto',await pg.evaluate(()=>{let n=0;__t.scene.traverse(m=>{if(m.isMesh&&m.layers.mask!==1)n++});return n===0}));
await done();
