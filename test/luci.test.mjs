// spec: ../spec/luci.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
const stato=()=>pg.evaluate(()=>{let accese=0,lampade=0,cielo,ombre=0;__t.scene.traverse(o=>{if(o.userData.sera){lampade++;if(o.visible)accese++}if(o.isHemisphereLight)cielo=o.intensity;if(o.userData.ombra)ombre++});return {accese,lampade,cielo,ombre,sera:document.querySelector('#sera').getAttribute('aria-pressed')}});
const g=await stato();
check('1 ombre negli angoli',g.ombre>40,g.ombre);check('4 di giorno lampade spente',g.accese===0&&g.lampade===6,JSON.stringify(g));
await pg.evaluate(()=>document.querySelector('#sera').click());await wait(1500);const s=await stato();
check('4 di sera accese',s.accese===6&&s.cielo<.6&&s.sera==='true',JSON.stringify(s));
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);check('5 la sera resta',(await stato()).accese===6);
await pg.evaluate(()=>document.querySelector('#sera').click());await wait(1500);const f=await stato();check('5 torna il giorno',f.accese===0&&f.cielo===g.cielo,JSON.stringify(f));
await view('alto');check('3 niente ombre del soffitto in Panoramica',await pg.evaluate(()=>{let v=0;__t.scene.traverse(o=>{if(o.userData.ombra&&o.rotation&&o.parent&&o.parent.type==='Group'&&!o.parent.parent?.isGroup){let ok=true;for(let p=o;p;p=p.parent)if(!p.visible)ok=false;if(ok&&Math.abs(o.position.y-2.998)<.001)v++}});return v===0}));
await done();
