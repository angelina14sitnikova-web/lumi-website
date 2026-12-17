import {el,button} from '../writing/ui.js';
import {card,lumi,object} from './art.js';
import {animateRoute,mapView,picture} from './boards.js';

const colors=['#87b99e','#87c6df','#b29ad8','#edbe6f','#db94b6','linear-gradient(135deg,#efac78,#dfce7d,#7abccc,#ba8ad2)'];
export const worldImage=world=>new URL('./media/world-'+world+'.webp',import.meta.url).href;

export function lanternLight(world,lit=false){
 const node=el('span','memo-lantern');
 node.dataset.lit=String(lit);
 node.setAttribute('role','img');
 node.setAttribute('aria-label',lit?'Фонарь памяти горит':'Фонарь памяти погашен');
 node.style.setProperty('--lantern',colors[world-1]);
 node.append(el('i','memo-lantern-glass'),el('i','memo-lantern-spark'));
 return node;
}
export function mapCard(course,counts,getUrl){
 const map=el('div','memo-kingdom');
 for(const [i,module] of course.modules.entries()){
  const tile=el(getUrl?'a':'div','memo-world-tile');
  if(getUrl)tile.href=getUrl(module);
  const image=el('img');
  image.alt='';image.src=worldImage(i+1);image.draggable=false;
  tile.append(image,lanternLight(i+1,counts[i]===module.lessons.length),el('strong','',module.location));
  map.append(tile);
 }
 return map;
}

const mutedMotion=()=>globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function narrationControls(host,stimulus,audio,{onPlayed=()=>{},stopExtra=()=>{}}={}){
 let token=0;
 const controls=el('div','memo-controls'), status=el('p','memo-status');
 status.setAttribute('role','status');
 const play=button(stimulus.audio?'Прослушать':'Прослушать фразу',async()=>{
  const id=++token;
  play.disabled=true;status.textContent='Слушаем.';
  const heard=stimulus.audio?await audio.play(stimulus.audio):
   stimulus.voiceSrc?await audio.playVoice(stimulus.voiceSrc):await audio.speak(stimulus.speech);
  if(id!==token||!host.isConnected)return;
  if(heard)onPlayed();
  status.textContent=heard?'Прослушано. Можно повторить.':
   stimulus.speech?'Можно попросить взрослого прочитать фразу.':'Звук не загрузился. Нажми «Прослушать» ещё раз.';
  play.disabled=false;
 });
 const stop=button('Остановить звук',()=>{
  token++;audio.stop();stopExtra();play.disabled=false;status.textContent='Звук остановлен.';
 });
 controls.append(play,stop);host.append(controls,status);
 if(stimulus.speech){
  const detail=el('details','memo-adult');
  detail.append(el('summary','','Текст для взрослого'),
   el('p','','Прочитайте фразу вслух, пока ребёнок смотрит на учебный экран.'),
   el('p','memo-adult-line',stimulus.speech),
   button('Фразу прочитал взрослый',()=>{onPlayed();detail.open=false;status.textContent='Фраза прочитана.';}));
  host.append(detail);
 }
 return ()=>{token++;audio.stop();};
}

export function explanation(host,scene,audio){
 const stage=el('div','memo-scene');
 const controls=el('div','memo-controls');
 let generation=0;
 const active=new Set();
 const tiles=()=>scene.items.map(item=>card(item));
 const stop=()=>{
  generation++;
  for(const animation of active)animation.cancel();
  active.clear();
 };
 function animate(node,keys,duration,delay=0) {
  if(mutedMotion()||!node.animate){
   Object.assign(node.style,keys.at(-1));
   return Promise.resolve();
  }
  const motion=node.animate(keys,{duration,delay,fill:'both',easing:'ease-in-out'});
  active.add(motion);
  return motion.finished.catch(()=>{}).finally(()=>active.delete(motion));
 }
 async function play(){
  stop();
  const id=generation;
  stage.replaceChildren();
  if(scene.kind==='route'){
   const view=mapView(scene.map,true);stage.append(view.board);
   await animateRoute(view,scene.map,scene.map.steps,()=>id===generation&&stage.isConnected);
   return;
  }
  if(scene.kind==='sound'){
   const note=el('span','memo-listening-art');
   note.append(object({art:'bell',id:'bell',label:'Звук'}));stage.append(note);
  }
  if(scene.kind==='lanterns'){
   const row=el('div','memo-scene-row');
   for(let i=1;i<=5;i++)row.append(lanternLight(i,true));
   stage.append(row);
   await Promise.all([...row.children].map((light,i)=>animate(light,[{opacity:.15,translate:'0 18px'},{opacity:1,translate:'0 0'}],700,i*160)));
   return;
  }
  if(scene.before||scene.sample){
   stage.append(picture(scene.before??scene.sample,{cols:4,caption:false}));
  }
  const row=el('div','memo-scene-row'),entries=tiles();
  if(scene.kind==='grid'){row.classList.add('memo-scene-grid');row.style.setProperty('--columns',scene.cols);}
  row.append(...entries);
  stage.append(row);
  if(scene.clues){
   const clues=el('div','memo-controls');clues.append(...scene.clues.map(line=>el('span','memo-chip',line)));
   stage.append(clues);
  }
  await Promise.all(entries.map((tile,i)=>{
   const selected=scene.focus?.includes(i);
   const steps=scene.kind==='lift'&&selected?
     [{translate:'0 10px',opacity:.25},{translate:'0 -15px',filter:'brightness(1.24)'},{translate:'0 0',opacity:1}]:
     scene.kind==='imagine'?
     [{translate:'24px 15px',scale:.7,opacity:.3},{translate:'0 0',scale:1,opacity:1}]:
     [{translate:'0 12px',opacity:.25},{translate:'0 0',opacity:1}];
   if(selected)tile.classList.add('memo-guided');
   return animate(tile,steps,520,i*135);
  }));
  if(id!==generation)return;
  if(scene.kind==='hide'){
   const curtain=el('div','memo-curtain','Образец скрыт');
   row.replaceChildren(curtain);
   await animate(curtain,[{scale:'1 .08',opacity:.4},{scale:'1 1',opacity:1}],490);
  }
  if(scene.kind==='group'&&scene.groups){
   const bins=el('div','memo-bins');
   const targets=scene.groups.map(group=>{
    const bin=el('div','memo-bin');bin.append(card(group));return bin;
   });
   bins.append(...targets);stage.append(bins);
   const basis=scene.groups.some(item=>item.shape)&&scene.items.every(item=>item.shape)?
     (scene.groups.every(item=>item.shape===scene.groups[0].shape)?'color':'shape'):null;
   const before=entries.map(entry=>entry.getBoundingClientRect());
   entries.forEach((entry,i)=>{
    const match=basis?scene.groups.findIndex(group=>group[basis]===scene.items[i][basis]):-1;
    targets[match>=0?match:Math.min(targets.length-1,Math.floor(i*targets.length/entries.length))].append(entry);
   });
   await Promise.all(entries.map((tile,i)=>{
    const after=tile.getBoundingClientRect();
    return animate(tile,[{translate:(before[i].left-after.left)+'px '+(before[i].top-after.top)+'px'},{translate:'0 0'}],570,i*90);
   }));
  }
 }
 host.append(stage,controls);
 controls.append(button('Показать ещё раз',()=>void play()),button('Остановить анимацию',stop));
 if(scene.speech||scene.audio||scene.voiceSrc){
  const stimulus=scene.voiceSrc&&!scene.speech?{...scene,speech:scene.text}:scene;
  narrationControls(host,stimulus,audio);
 }
 void play();
 return stop;
}
