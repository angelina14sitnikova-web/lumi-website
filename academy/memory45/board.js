import {el,button,reduced} from '../writing/ui.js';
import {drag,mountBoard as mountPuzzle} from '../logic/board.js';
import {image,landscape} from '../logic/art.js';
import {draw,title,zones,rhythmArt} from './art.js';
import {checkRound,expected} from './model.js';
import {shuffleOptions} from '../memory/model.js';

const div=className=>el('div',className);
const row=()=>div('logic-field');
const hintClass='logic-hint';
const slotLabel=i=>'Место '+(i+1);
const showCards=ids=>{
 const group=row();
 for(const id of ids){const tile=div('memory45-static');if(id)tile.append(draw(id));group.append(tile);}
 return group;
};

export function mountBoard(host,round,{audio,next=()=>{},demo=false}={}){
 const frame=el('section','logic-board memory45-board');
 const stage=div('memory45-stage');
 const status=el('p','logic-feedback');
 status.setAttribute('role','status');
 const controls=div('lesson-actions');
 const pool=demo?[...round.options]:shuffleOptions(round.options);
 const want=expected(round);
 let puzzleBoard;
 let phase='study',done=false,steps=[],pulse=0,selected=null,failed=0,run=0,accent=null,activeTrack=0,trackShown=false,observed=false;
 const timers=new Map();
 
 const wait=(ms,full=false)=>new Promise(resolve=>{
  const timer=setTimeout(()=>{timers.delete(timer);resolve();},reduced()&&!full?Math.min(125,ms):ms);
  timers.set(timer,resolve);
 });
 const cancel=()=>{
  run++;audio?.stop();puzzleBoard?.dispose();
  for(const [timer,resolve] of timers){clearTimeout(timer);resolve();}
  timers.clear();
 };
 const answerList=Array.isArray(round.answer)?round.answer:[round.answer];
 const instruction=()=>round.kind==='actionSequence'&&round.clips?'Прослушай поручение. Выполни его после записи.':round.prompt;
 const choices=(id,onClick,art=draw(id),good=false,label=title(id))=>{
  const item=button('',onClick);
  item.className='logic-tile';
  item.setAttribute('aria-label',label);
  item.dataset.choice=id;
  if(art)item.append(art);
  item.disabled=done||demo;
  if(accent===id)item.classList.add('logic-focus');
  if(failed>=2&&good)item.classList.add(hintClass);
  return item;
 };
 function reset(){
  cancel();phase='study';done=false;steps=[];selected=null;pulse=0;accent=null;activeTrack=0;trackShown=false;observed=false;failed=0;status.textContent='';render();
 }
 function miss(text='Посмотри ещё раз и попробуй снова.'){
  failed++;pulse=0;status.textContent=text;render();
 }
 function finish(value){
  if(!checkRound(round,value)){steps=[];miss(round.kind==='rhythmMemory'?'Вспомни, какая пауза была длиннее. Можно повторить образец.':undefined);return;}
  done=true;steps=Array.isArray(value)?value:[value];
  status.textContent=demo?'Вот как Луми справился.':round.feedback??'Получилось!';
  render();
 }
 function choose(id){
  if(done||demo)return;
  if(!Array.isArray(round.answer)){finish(id);return;}
  if(round.ordered){steps.push(id);}
  else if(steps.includes(id)){steps=steps.filter(item=>item!==id);}
  else steps.push(id);
  render();
 }
 const doneButton=()=>button('Дальше',()=>next(Array.isArray(round.answer)?[...steps]:steps[0]),true);
 function options(){
  const container=row();
  for(const id of pool){
   const pair=round.pairs?.[id==='choice-one'?0:1];
   const b=choices(id,()=>{if(round.kind==='auditoryMemory')void play([id]);choose(id);},pair?showCards(pair):undefined,answerList.includes(id));
   b.classList.toggle('logic-chosen',!round.ordered&&steps.includes(id));container.append(b);
  }
  stage.append(container);
  if(Array.isArray(round.answer)){
   if(round.ordered)stage.append(showCards(steps));
   if(!done)controls.append(button('Начать ответ заново',()=>{steps=[];render();}),button('Проверить',()=>finish([...steps]),true));
  }
 }
 function sample(){
  if(!round.sample)return;
  const group=showCards(round.sample);
  if(round.columns){group.classList.add('memory45-grid');group.style.setProperty('--columns',round.columns);}
  stage.append(group);
 }
 function pictureBoard(id,keys){
  const area=div('memory45-picture');
  area.append(draw(id));
  for(const [key,positions] of Object.entries(zones[id]??zones[id.split('-')[0]]??{})){
   for(const [x,y] of positions){
    const b=button('',()=>{
     if(steps.includes(key))return;
     if(!keys.includes(key)){miss('Сравни эту область с образцом.');return;}
     steps.push(key);
     if(steps.length===keys.length)finish([...steps]);else render();
    });
    b.className='memory45-zone';
    b.dataset.region=key;
    b.style.left=x+'%';b.style.top=y+'%';
    b.setAttribute('aria-label',title(key));b.disabled=done||demo||steps.includes(key);
    if(steps.includes(key)||accent===key)b.classList.add('seen');
    if(failed>=2&&keys.includes(key)&&!steps.includes(key))b.classList.add(hintClass);
    area.append(b);
   }
  }
  return area;
 }
 function spatial(){
  const grid=div('memory45-grid');
  grid.style.setProperty('--columns',round.columns);
  if(!steps.length)steps=round.preset?[...round.preset]:round.sample.map(()=>null);
  function put(id,i){if(done||demo)return;
   const old=steps.indexOf(id);if(old>=0&&old!==i)steps[old]=steps[i];
   steps[i]=id;selected=null;render();
  }
  for(const [index,id] of steps.entries()){
   const b=choices(id??'empty',()=>{if(selected!=null)put(selected,index);else if(id){selected=id;render();}},id?draw(id):null,selected!=null&&round.sample[index]===selected,slotLabel(index)+(id?' · '+title(id):''));
   b.dataset.slot=index;
   b.classList.add('memory45-cell');
   if(id){
    b.classList.toggle('logic-chosen',id===selected);b.classList.add('logic-movable');
    const ignore=drag(b,frame,pool.indexOf(id),(i,slot)=>put(pool[i],slot));
    b.addEventListener('click',event=>{if(ignore())event.stopImmediatePropagation();},true);
   }
   grid.append(b);
  }
  const tray=row();
  for(const [i,id] of pool.entries()){
   if(steps.includes(id))continue;
   const b=choices(id,()=>{selected=id;render();},undefined,selected===id);
   b.classList.toggle('logic-chosen',selected===id);
   b.classList.add('logic-movable');
   const ignore=drag(b,frame,i,(index,slot)=>put(pool[index],slot));
   b.addEventListener('click',event=>{if(ignore())event.stopImmediatePropagation();},true);
   tray.append(b);
  }
  stage.append(grid,tray);
  if(!done)controls.append(button('Освободить ячейки',()=>{steps=round.sample.map(()=>null);selected=null;render();}),button('Проверить расположение',()=>finish([...steps]),true));
 }
 async function travel(){
  const token=++run;
  phase='moving';activeTrack=0;trackShown=true;render();
  for(let i=1;i<round.paths[0].length;i++){
   await wait(700,true);
   if(token!==run||!frame.isConnected)return;
   activeTrack=i;
   for(const [index,path] of round.paths.entries()){
    const item=stage.querySelector('[data-traveler="'+index+'"]');
    if(item){item.classList.remove('is-target');item.style.left=position(path[i]);item.style.top=lane(index,i);}
   }
  }
  await wait(720,true);if(token!==run||!frame.isConnected)return;
  phase='answer';render();
 }
 const position=index=>(index+.5)*100/round.options.length+'%';
 const lane=(index,step)=>{
  if(step===round.paths[0].length-1)return '43%';
  if(round.paths.length===1)return '37%';
  return (13+(step+index)%round.paths.length*22)+'%';
 };
 function tracking(){
  const strip=div('memory45-track');
  if(round.screen){const screen=div('memory45-screen');screen.setAttribute('aria-hidden','true');strip.append(screen);}
  for(const [i,path] of round.paths.entries()){
   const icon=div('memory45-traveler'+(i===0&&activeTrack===0?' is-target':''));
   icon.dataset.traveler=i;icon.style.left=position(path[activeTrack]);icon.style.top=lane(i,activeTrack);icon.append(draw(round.subject));strip.append(icon);
  }
  stage.append(strip);
  const destinations=row();
  for(const id of round.options){
   const b=choices(id,()=>finish(id),undefined,phase==='answer'&&id===round.answer);
   b.disabled=done||demo||phase!=='answer';
   destinations.append(b);
  }
  stage.append(destinations);
  if(reduced())stage.append(el('p','logic-step','Режим уменьшенного движения. Предметы по очереди занимают новые места.'));
  if(!demo&&phase!=='moving'&&!done)controls.append(button(trackShown?'Повторить движение':'Начать движение',()=>travel(),true));
 }
 function actions(){
  const index=steps.length;
  const step=round.steps[index];
  stage.append(showCards([index?(round.steps[index-1].result??round.steps[index-1].art):round.initial]));
  if(done||!step)return;
  if((!round.clips&&!round.hide)||failed>=2||demo){
   const route=showCards(round.steps.map(item=>item.art));
   route.children[index]?.classList.add('logic-focus');stage.append(route);
  }
  const available=row();
  for(const id of step.options){
   const art=round.steps.find(item=>item.id===id)?.art??id;
   available.append(choices(id,()=>{
    if(id!==step.id){miss('Вспомни, что нужно сделать на этом шаге.');return;}
    steps.push(id);
    if(steps.length===round.steps.length)finish([...steps]);else render();
   },draw(art),id===step.id,title(art)));
  }
  stage.append(available);
 }
 async function play(clips=round.clips,options={}){
  if(!audio?.getVolume()){status.textContent='Звук выключен. Включи его, чтобы прослушать образец.';return false;}
  try{return (await audio.play(clips,options)).status==='finished';}
  catch{status.textContent=round.support?'Запись не загрузилась. Можно повторить или открыть помощь взрослого.':'Запись не загрузилась. Нажми «Послушать образец» ещё раз.';return false;}
 }
 async function listen(){
  cancel(); const token=run;
  steps=[];selected=null;phase='listening';status.textContent='Слушаем…';render();
  const options={gap:round.gap??.42,gaps:round.gaps};
  if(round.intervals)options.gaps=round.intervals.map(ms=>Math.max(0,ms/1000-.11));
  const cue='cue:'+round.prompt;
  const withCue=!round.support&&audio?.has?.(cue);
  if(withCue&&options.gaps)options.gaps=[.46,...options.gaps];
  const completed=await play(withCue?[cue,...round.clips]:round.clips,options);
  if(token!==run||!frame.isConnected)return;
  phase=completed?'answer':'study';
  if(completed){observed=true;status.textContent='Теперь можно ответить.';}
  else if(status.textContent==='Слушаем…')status.textContent=audio?.getVolume()?'Запись остановлена. Её можно повторить.':'Звук выключен. Слуховой образец пока недоступен.';
  render();
 }
 function soundBoard(){
  if(round.reference&&!observed&&phase!=='listening'){
   const collection=row();
   for(const id of round.reference)collection.append(choices(id,()=>play([id]),draw(id),false,title(id)));
   stage.append(collection);
  }
  if(phase!=='answer'&&!done)return;
  if(round.kind==='actionSequence'){actions();return;}
  if(round.kind==='rhythmMemory'){
   if(round.choices){
    const band=row();
    round.choices.forEach((intervals,i)=>band.append(choices(String(i),()=>finish(String(i)),rhythmArt(intervals),String(i)===round.answer,'Ритм '+(i+1))));
    stage.append(band);return;
   }
   const drum=choices('drum',()=>{
    steps.push(performance.now());pulse++;
    void play(['beat']);
    if(steps.length===round.intervals.length+1)finish([...steps]);else render();
   });
   stage.append(drum,el('p','logic-step','Ударов: '+Math.min(pulse,round.intervals.length+1)+' из '+(round.intervals.length+1)));
   if(!done)controls.append(button('Повторить ответ',()=>{steps=[];pulse=0;render();}));
   return;
  }
  options();
 }
 async function frames(){
  const token=++run;
  phase='moving';render();
  const area=stage.querySelector('.memory45-frame');
  for(const id of round.sample){
   if(token!==run||!area.isConnected)return;
   area.replaceChildren(draw(id));area.classList.remove('memory45-enter');void area.offsetWidth;area.classList.add('memory45-enter');
   await wait(680,true);
  }
  if(token!==run||!area.isConnected)return;
  phase='ready';render();
 }
 function story(){
  if(phase==='answer'){
   if(round.physical){stage.append(button('Повторили',()=>finish('together'),true));return;}
   if(round.after)stage.append(showCards(round.after));
   options();
   if(round.kind==='movementImitation'&&steps.length){
    const avatar=div('memory45-motion-practice memory45-enter');
    const lumi=el('img');
    const pose={up:'reach',down:'point',clap:'clap',side:'wave',shoulders:'point'}[steps.at(-1)];
    lumi.src=new URL('../memory/media/lumi-'+pose+'.webp',import.meta.url);
    lumi.alt='Луми повторяет движение лапками';
    avatar.append(lumi,draw(steps.at(-1)));stage.append(avatar);
   }
   return;
  }
  const area=div('memory45-frame');
  area.append(draw(round.sample[phase==='ready'?round.sample.length-1:0]));stage.append(area);
  if(phase==='ready'){
   controls.append(button('Запомнил',()=>{phase='answer';render();},true));
   controls.append(button('Смотреть ещё раз',frames));
  }else if(phase!=='moving')controls.append(button('Смотреть',frames,true));
 }
 function repairPicture(){
  const pair=div('memory45-pair');
  for(const id of [round.sample[0],round.revisions[steps.length]]){
   const panel=div('memory45-picture');panel.append(draw(id));pair.append(panel);
  }
  stage.append(pair);
  if(done)return;
  const tray=row();
  const i=steps.length;
  for(const id of round.choices[i])tray.append(choices(id,()=>{
   if(id!==round.answer[i]){miss('Сравни эту часть с образцом.');return;}
   steps.push(id);
   if(steps.length===round.answer.length)finish([...steps]);else render();
  },undefined,id===round.answer[i]));
  stage.append(tray);
 }
 function puzzle(){
  if(phase==='study'||done){
   const illustration=div('memory45-frame');
   illustration.append(image(landscape(round.puzzle.picture)));
   stage.append(illustration);
   if(!demo&&!done)controls.append(button('Запомнил',()=>{phase='answer';render();},true));
   return;
  }
  const area=div('memory45-puzzle');
  stage.append(area);
  puzzleBoard=mountPuzzle(area,{...round.puzzle,memoryMode:true},{demo,next:value=>finish(value)});
 }
 function render(){
  stage.replaceChildren();controls.replaceChildren();
  if(round.kind==='memoryPuzzle')puzzle();
  else if(round.kind==='repairPicture')repairPicture();
  else if(round.clips){
   soundBoard();
   if(!done&&!demo&&phase!=='listening')controls.append(button(observed?'Послушать ещё раз':'Послушать образец',listen,true));
   if(!done&&!demo&&phase==='listening')controls.append(button('Остановить звук',()=>{cancel();phase='study';status.textContent='Звук остановлен.';render();}));
   if(!done&&!demo&&phase!=='listening'&&round.kind==='auditoryMemory'&&round.clips.length===3)controls.append(
    button('Потренироваться на первых двух звуках',async()=>{
     status.textContent='Послушай начало цепочки. Затем можно повторить весь образец.';
     await play(round.clips.slice(0,2));
    }));
   if(!done&&!demo&&round.support)controls.append(button('Помощь взрослого',()=>{
    cancel();phase='study';
    status.textContent='';
    render();
    const details=el('p','logic-step',round.support);
    stage.append(details,button('Взрослый прочитал инструкцию',()=>{phase='answer';observed=true;render();}));
   }));
  }else if(round.kind==='track')tracking();
  else if(round.kind==='difference'){
   const photos=div('memory45-pair');
   photos.append(pictureBoard(round.left,answerList),pictureBoard(round.right,answerList));
   stage.append(photos,el('p','logic-step','Найдено '+steps.length+' из '+answerList.length));
  }else if(round.kind==='spot'){sample();stage.append(pictureBoard(round.scene,answerList));}
  else if(round.kind==='visualAttention'){sample();if(round.altered)stage.append(showCards([round.altered]));options();}
  else if(['storyMemory','movementImitation'].includes(round.kind)&&!done){story();}
  else if(round.kind==='actionSequence'&&(!round.hide||phase==='answer'||done))actions();
  else if(phase==='study'&&!done){
   sample();
   if(round.kind==='actionSequence')stage.append(showCards(round.steps.map(step=>step.art)));
   controls.append(button('Запомнил',()=>{phase='answer';render();},true));
  }else if(round.kind==='spatialMemory')spatial();
  else if(['visualMemory','storyMemory','movementImitation'].includes(round.kind)){
   if(round.after)stage.append(showCards(round.after));
   options();
  }
  if(!demo&&!done&&!round.clips){
   if(['visualMemory','spatialMemory','storyMemory','movementImitation','memoryPuzzle'].includes(round.kind)||round.hide)controls.append(button('Повторить образец',reset));
   if(phase!=='moving')controls.append(button('Подсказка',()=>{failed=2;render();status.textContent=round.hint??'Посмотри на подсветку или повтори образец.';}));
  }
  if(done&&!demo)controls.replaceChildren(doneButton());
  if(demo)controls.replaceChildren();
 }
 async function demonstrate(){
  reset();
  if(round.kind==='memoryPuzzle'){
   const token=run;await wait(720);
   if(token!==run||!frame.isConnected)return;
   phase='answer';render();await puzzleBoard.play();
   if(token===run&&frame.isConnected)finish(want);
   return;
  }
  if(round.clips){
   phase='listening';render();
   const options={gap:round.gap??.42,gaps:round.gaps};
   if(round.intervals)options.gaps=round.intervals.map(ms=>Math.max(0,ms/1000-.11));
   const serial=run;
   if(!await play(round.clips,options)||serial!==run)return;
   phase='answer';render();
  }else if(round.kind==='track'){await travel();if(phase!=='answer')return;}
  else if(['storyMemory','movementImitation'].includes(round.kind)){await frames();if(phase!=='ready')return;phase='answer';render();}
  else if(['visualMemory','spatialMemory'].includes(round.kind)||round.hide){await wait(720);phase='answer';render();}
  const token=run;
  if(!frame.isConnected)return;
  if(['actionSequence','repairPicture'].includes(round.kind)){
   for(const id of want){accent=id;render();await wait(560);if(token!==run||!frame.isConnected)return;steps.push(id);render();}
  }else{
   for(const id of [].concat(want).filter(v=>typeof v==='string')){
    accent=id;render();await wait(400);if(token!==run||!frame.isConnected)return;
    if(['difference','spot'].includes(round.kind))steps.push(id);
   }
  }
  if(frame.isConnected)finish(want);
 }
 frame.append(el('p','logic-instruction',instruction()),stage,status,controls);
 host.replaceChildren(frame);render();
 return {play:demonstrate,dispose:cancel};
}
