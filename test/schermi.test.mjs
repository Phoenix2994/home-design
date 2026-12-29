// spec/studio.md 14
import {apri,wait} from './comune.mjs';
const {pg,check,done}=await apri();await wait(500);
const st=()=>pg.evaluate(()=>Object.fromEntries(['studio-monitor','studio-portatile'].map(k=>{let v,n=0;__t.scene.traverse(m=>{if(m.userData.info===k){n++;if(m.userData.schermo)v=m}});return [k,{n,on:v?.visible,mappa:v?.material.map?.userData.materiale}]})));
const a=await st();for(const k in a)check(k+': acceso, con la sua immagine',a[k].n>1&&a[k].on&&a[k].mappa===k,JSON.stringify(a[k]));
for(const k of Object.keys(a)){await pg.evaluate(k=>{let o;__t.scene.traverse(m=>{if(!o&&m.userData.info===k)o=m});__scheda(k,o)},k);
  check(k+': scheda con Spegni',await pg.$eval('#infoLuce',e=>!e.hidden&&e.innerText.trim()==='Spegni'));await pg.$eval('#infoLuce',e=>e.click());const b=await st();check(k+': spento da solo',!b[k].on&&Object.keys(b).every(j=>j===k||b[j].on===(j==='studio-monitor'?false:true)),JSON.stringify(b))}
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(500);const c=await st();check('la scelta resta dopo aver riaperto',Object.values(c).every(v=>!v.on),JSON.stringify(c));
await pg.evaluate(()=>{let o;__t.scene.traverse(m=>{if(!o&&m.userData.info==='studio-monitor')o=m});__scheda('studio-monitor',o);document.querySelector('#infoLuce').click()});check('si riaccende',(await st())['studio-monitor'].on);
await done();
