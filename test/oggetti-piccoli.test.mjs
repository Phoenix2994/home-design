// spec: ../spec/oggetti-piccoli.md
import {apri,wait} from './comune.mjs';
const {pg,check,view,done}=await apri();
await view('dentro');
// inquadra un oggetto piccolo del mobile e dà il punto dello schermo in cui si vede davvero
const inquadra=(k,n,dx,dz,alto=.35)=>pg.evaluate((k,n,dx,dz,alto)=>{const {THREE,scene,camera,renderer}=__t;renderer.setAnimationLoop(null);let g;scene.traverse(o=>{if((o.userData.name||o.userData.info)===k&&!g)g=o});
  const q=__piccoli(g)[n],b=q.b.clone().applyMatrix4(g.matrixWorld),c=b.getCenter(new THREE.Vector3());camera.position.set(c.x+dx,c.y+alto,c.z+dz);camera.lookAt(c);camera.updateMatrixWorld();for(let i=0;i<3;i++)__alleggerisci();window.__q=q;
  const ray=new THREE.Raycaster();for(let y=250;y<520;y+=5)for(let x=80;x<310;x+=5){ray.layers.enable(1);ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
    const h=ray.intersectObjects(scene.children,true).find(h=>{if(!h.object.isMesh||h.object.material.transparent)return false;for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true});
    if(h&&q.parti.includes(h.object)&&document.elementFromPoint(x,y)?.tagName==='CANVAS')return [x,y]}return null},k,n,dx,dz,alto);
const vista=()=>pg.evaluate(()=>__q.parti.some(m=>m.visible)),testo=()=>pg.evaluate(()=>[document.querySelector('#info').hidden,document.querySelector('#infoNome').textContent,document.querySelector('#infoRighe').textContent,document.querySelector('#infoNascondi span').textContent].join('|'));
const premi=async(p,ms,sposta=0)=>{const t=pg.touchscreen;await t.touchStart(...p);if(sposta)await t.touchMove(p[0]+sposta,p[1]);await wait(ms);await t.touchEnd();await wait(150)};
const clic=id=>pg.evaluate(id=>document.querySelector(id).click(),id);
const conta=await pg.evaluate(()=>{const n={};__t.scene.traverse(o=>{const k=o.userData.name||o.userData.info;if(['libreria','carrello','console','cassettone','vetrina','baule-camera'].includes(k)&&!(k in n))n[k]=__piccoli(o).length});return n});
for(const [k,min] of [['libreria',100],['carrello',9],['console',4],['cassettone',8],['vetrina',25],['baule-camera',7]])check('1 oggetti riconosciuti: '+k,conta[k]>=min,JSON.stringify(conta));
let p=await inquadra('console',0,-.9,0);check('punto visibile',!!p);
await premi(p,700);check('1 pressione lunga: scheda',/^false\|Oggetto\|Dove.+\|Togli$/.test(await testo()),await testo());
await clic('#infoNascondi');check('3 Togli lo nasconde',!(await vista()));
check('3 compare la barra Salva',await pg.evaluate(()=>document.querySelector('#salva').offsetParent!==null));
await clic('#annulla');check('3 Annulla lo riporta',await vista());
await premi(p,60);check('2 il tocco breve apre il mobile',/Nascondi|Togli/.test(await testo())&&!/^false\|Oggetto\|/.test(await testo()),await testo());

await pg.evaluate(()=>{document.querySelector('#info').hidden=true});
await premi(p,700,40);check('5 con il dito che si muove non succede nulla',(await testo()).startsWith('true'),await testo());
p=await inquadra('console',0,-.9,0);await premi(p,700);await clic('#infoNascondi');
await pg.evaluate(()=>{document.querySelector('#nNome').value='prova'});await clic('#salvacome');await pg.evaluate(()=>{document.querySelector('#nNome').value='prova';document.querySelector('#dNome').close('ok')});await wait(200);
await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1500);
await inquadra('console',0,-.9,0);check('3 dopo il salvataggio resta tolto',!(await vista()));
await clic('#mostra');check('3 Mostra nascosti lo riporta',await vista());
// lampada
const n=await pg.evaluate(()=>{let g;__t.scene.traverse(o=>{if((o.userData.name||o.userData.info)==='console'&&!g)g=o});return __piccoli(g).findIndex(q=>Object.values(__lampade).some(l=>l.parti.some(m=>q.parti.includes(m))))});
await view('dentro');p=await inquadra('console',n,-.9,0);check('6 lampada visibile',!!p&&n>=0);
if(p){await premi(p,700);check('6 scheda della lampada con Togli',/\|Togli$/.test(await testo()),await testo());await clic('#infoNascondi');
  check('6 la lampada tolta è spenta',await pg.evaluate(()=>{const l=Object.values(__lampade).find(l=>l.parti.some(m=>__q.parti.includes(m)));return l.tolta&&!l.accesa&&l.luci.every(x=>!x.visible)}))}
p=await inquadra('vetrina',23,-.9,0,.05);check('7 oggetto dietro il vetro visibile',!!p);
if(p){await premi(p,700);check('7 si prende attraverso il vetro',/^false\|Valigetta di alluminio\|/.test(await testo()),await testo())}
// 8 oggetti segnati a mano
const nomi=await pg.evaluate(()=>{const n={};__t.scene.traverse(o=>{const k=o.userData.name||o.userData.info;if(o.parent?.parent===__t.scene&&k)for(const q of __piccoli(o))if(q.nome)n[k+': '+q.nome]=(n[k+': '+q.nome]||0)+1});return n});
for(const k of ['tavolino-gong: Racchetta per le zanzare','mobile TV: Bottiglia coricata','libreria: Eucalipto','cassapanca: Disco di pietra','cassapanca: Pianta','baule: Valigia nera','baule: Cappello di paglia','baule: Lampada','lavabo-bagno: Pattumiera','scala-asciugamani: Asciugamano','doccia: Accappatoio','lettiera: Paletta'])check('8 '+k,nomi[k]>0,JSON.stringify(nomi));
await pg.evaluate(()=>location.hash='#camera');await pg.reload();await pg.waitForFunction('window.__t',{timeout:60000});await wait(1200);await view('dentro');
const ng=await pg.evaluate(()=>{let g;__t.scene.traverse(o=>{if(o.userData.name==='tavolino-gong')g=o});return __piccoli(g).findIndex(q=>q.nome?.startsWith('Racchetta'))});
p=null;for(const [dx,dz,a] of [[.5,.3,.55],[.3,-.6,.6],[-.5,.4,.5],[.1,.7,.45],[.6,0,.35]])if(!p)p=await inquadra('tavolino-gong',ng,dx,dz,a);check('8 racchetta visibile',!!p);
if(p){await premi(p,700);check('8 la racchetta si prende',/^false\|Racchetta/.test(await testo()),await testo());await clic('#infoNascondi');check('8 la racchetta si toglie',!(await vista()))}
await done();
