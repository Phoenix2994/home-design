// spec/materiali.md
import fs from 'fs';import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(500);
const r=await pg.evaluate(()=>{const o={};__t.scene.traverse(m=>{if(!m.isMesh||m.userData.fuso)return;const t=m.material.map;if(!t?.userData.materiale)return;(o[t.userData.materiale]??=[]).push([t.image?.width||0,m.material.type,m.material.map.wrapS])});return o});
for(const k of ['mattoncini','quarzo','anta','cemento','marmo','frigo','microonde','pavimento','forno','orologi']){const l=r['cucina-'+k]||[];check('1 '+k+' usato e caricato',l.length>0&&l.every(v=>v[0]>200),JSON.stringify(l[0]));check('3 '+k+' reagisce alla luce',l.every(v=>v[1]==='MeshStandardMaterial'));
  check('2 '+k+' leggero',fs.statSync(new URL('../3d/materiali/cucina-'+k+'.jpg',import.meta.url)).size<200e3)}
await done();
