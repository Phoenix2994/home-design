// spec/termosifoni.md
import fs from 'node:fs';
import {apri} from './comune.mjs';
const {pg,check,done}=await apri();
const r=await pg.evaluate(()=>{const {THREE,scene}=__t,o={};scene.updateMatrixWorld(true);scene.traverse(g=>{const k=g.userData.info;if(!/^termosifone-/.test(k||''))return;
  const p=g.children.filter(m=>m.geometry.type==='ExtrudeGeometry'),q=g.children.filter(m=>m.isMesh),n=p[0]?.geometry.parameters.shapes.holes.length,b=new THREE.Box3();
  for(const m of q)b.union(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrix));
  o[k]={piastre:p.length,feritoie:n,colore:p[0]?.material.color.getHexString(),alto:b.max.y,x:b.max.x-b.min.x}});return o});
const attesi={salotto:[1.4,.77],ingresso:[.27,1.05],corridoio:[.45,1.06],camera:[1.3,1.06],cucina:[.63,1.05],bagno:[.6,.86]};
for(const [k,[l,y]] of Object.entries(attesi)){const t=r['termosifone-'+k];
  check('1 '+k+' ha piastre con nove feritoie',t?.feritoie===9,JSON.stringify(t));
  check('2 '+k+' misure',!!t&&t.x>l-.011&&t.x<l+.08&&Math.abs(t.alto-y)<.005,JSON.stringify(t));
  check('3 '+k+' una piastra ogni 6 cm',!!t&&Math.abs(l/t.piastre-.06)<.01,t?.piastre)}
check('2 stesso bianco ovunque tranne in bagno',new Set(Object.entries(r).filter(([k])=>k!=='termosifone-bagno').map(([,t])=>t.colore)).size===1&&r['termosifone-bagno'].colore!==r['termosifone-camera'].colore);
const menu=fs.readFileSync(new URL('../build.py',import.meta.url),'utf8');
check('menu: ogni stanza una volta sola',!/\[[^\]]*'Cucina'[^\]]*\]:/.test(menu));
await done();
