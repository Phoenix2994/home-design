// spec: ../spec/fluidita.md 9
import {apri} from './comune.mjs';
const {pg,check,done}=await apri();
const r=await pg.evaluate(()=>{const {renderer:r,scene:s,camera:c}=__t,gl=r.getContext(),out=[];r.setAnimationLoop(null);r.setPixelRatio(1);__luce(true);__uniti();
  const V=[[1.2,1.6,1.2,4.5,1.2,4.5],[4.6,1.6,8.5,4.6,1.3,5.5],[9,1.6,3,11.5,1.2,1.5],[10,1.6,4,10.5,1,6],[1.5,1.6,7,-2,.8,6]],W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
  const foto=()=>V.map(v=>{c.position.set(v[0],v[1],v[2]);c.lookAt(v[3],v[4],v[5]);c.updateMatrixWorld();for(let i=0;i<3;i++)__alleggerisci();r.render(s,c);r.render(s,c);const p=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);return p});
  const a=foto(),errori=r.info.programs.filter(p=>p.diagnostics).length;
  const salta=r.info.programs.filter(p=>p.fragmentShader&&/DI_FRONTE/.test(gl.getShaderSource(p.fragmentShader))).length;
  __luciPiene();const visti=new Set();s.traverse(o=>{for(const m of [o.material].flat())if(m&&m.lights!==false&&!m.isShaderMaterial&&!visti.has(m)){visti.add(m);m.customProgramCacheKey=()=>'pieno';m.needsUpdate=true}});
  const b=foto();const pieni=r.info.programs.filter(p=>p.fragmentShader&&/RE_Direct\(/.test(gl.getShaderSource(p.fragmentShader))&&!/DI_FRONTE/.test(gl.getShaderSource(p.fragmentShader))).length;
  a.forEach((p,k)=>{let d=0,luce=0;for(let i=0;i<p.length;i++){if(i%4<3)luce+=p[i];if(Math.abs(p[i]-b[k][i])>2)d++}out.push([d,Math.round(luce/p.length*4/3)])});return {out,errori,salta,pieni}});
check('9 nessun errore nei materiali',r.errori===0,r.errori);check('9 i materiali saltano le lampade lontane',r.salta>3&&r.pieni>3,JSON.stringify(r));
check('9 immagine identica con tutte le lampade',r.out.every(([d,l])=>d===0&&l>20),JSON.stringify(r.out));
await done();
