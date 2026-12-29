// Apre il 3D in un telefono simulato. Uso: node <test>.test.mjs <node_modules con three e puppeteer-core>
import fs from 'fs'; import http from 'http'; import path from 'path'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const mods=path.resolve(process.argv[2]), puppeteer=createRequire(mods+'/x.js')('puppeteer-core');
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
// nei test il 3D si disegna piccolo e senza ombre: il disegno via software è la parte lenta, i tocchi non cambiano
const hook="renderer.setPixelRatio(.25);renderer.shadowMap.enabled=false;window.__setView=setView;window.__t={THREE,scene,camera,renderer,movable,setView,get seduto(){return seduto}};";
export const wait=t=>new Promise(r=>setTimeout(r,t));
// github: finto GitHub (spec/online.md); senza, l'app trova la rete chiusa e nessun test tocca i dati veri
export async function apri({github}={}){
  const page=fs.readFileSync(root+'/3d/index.html','utf8').replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/').replace('window.__setView=setView;',hook).replace("GITHUB='https://api.github.com","GITHUB='/github").replace("COPIA='https://raw.githubusercontent.com","COPIA='/copia");
  if(/fetch\('https/.test(page)||!page.includes("GITHUB='/github")||!page.includes("COPIA='/copia"))throw Error('i test non devono raggiungere GitHub');
  const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u.startsWith('/github')||u.startsWith('/copia')){let c='';q.on('data',d=>c+=d);q.on('end',()=>{const [stato,corpo]=github?github({metodo:q.method,url:q.url,chiave:(q.headers.authorization||'').replace('Bearer ',''),corpo:c&&JSON.parse(c)}):[503,{}];r.statusCode=stato;r.setHeader('content-type','application/json');r.end(JSON.stringify(corpo))});return}try{const js=u.startsWith('/three/');r.setHeader('content-type',js?'text/javascript':'text/html');r.end(js?fs.readFileSync(mods+'/three/'+u.slice(7)):u==='/'?page:'')}catch{r.statusCode=404;r.end()}}).listen(0);
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:[...(process.env.GPU?['--ignore-gpu-blocklist','--enable-gpu']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--no-sandbox']});
  const pg=await b.newPage(), errors=[];pg.on('pageerror',e=>errors.push(e.message));
  await pg.setViewport({width:390,height:760,hasTouch:true,isMobile:true});
  await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForFunction('window.__t',{timeout:60000});
  let fail=0,n=0;
  const check=(name,ok,info='')=>{n++;if(!ok){fail++;console.log('FAIL',name,info)}};
  const view=async v=>{await pg.evaluate(v=>__t.setView(v),v);await wait(1200)};
  // punti dello schermo con quello che si vede davvero lì
  const scan=()=>pg.evaluate(()=>{const {THREE,scene,camera,movable}=__t,c=document.querySelector('canvas'),ray=new THREE.Raycaster(),out=[];
    scene.updateMatrixWorld();camera.updateMatrixWorld();
    for(let y=6;y<innerHeight;y+=6)for(let x=3;x<innerWidth;x+=6){if(document.elementFromPoint(x,y)!==c)continue;
      ray.layers.enable(1);ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);
      const h=ray.intersectObjects(scene.children,true).find(h=>{if(!h.object.isMesh)return false;for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true});
      let o=h&&h.object;const muro=!!o?.userData.muro,parete=o?.material?.color?.getHexString();while(o&&!movable.includes(o))o=o.parent;
      const s=movable.filter(m=>m.userData.name==='sedia').indexOf(o);
      out.push({x,y,s,muro,parete,name:o?o.userData.name:''})}
    return out});
  const done=async()=>{check('nessun errore in pagina',!errors.length,errors.join('; '));console.log(`${n-fail}/${n} passati`);await b.close();srv.close();process.exit(fail?1:0)};
  return {pg,check,view,scan,done};
}
