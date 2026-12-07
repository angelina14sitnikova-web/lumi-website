import {el,button,reduced} from '../writing/ui.js';
import {drag} from '../logic/board.js';
import {makeClock} from './clock.js';
import {picture,name,marker} from './art.js';
import {propertyLabels,shuffled} from '../data/memory56/build.js';
import {answerFor,correct,difference,neighbors} from './model.js';

const label={color:'Цвет',shape:'Форма',size:'Размер',pattern:'Узор',category:'Группа',detail:'Отметки'};
const verbNames={choose:'Выбрать',move:'Переместить',put:'Положить',press:'Нажать',activate:'Активировать',return:'Вернуть'};
const toggle=(array,value)=>array.includes(value)?array.filter(item=>item!==value):[...array,value];
const instructions='Если звук недоступен, взрослый может прочитать объяснение вслух.';
const missingAudio='Звук недоступен. Проверь громкость и повтори запуск.';
const good='Получилось!';
const changes={missing:'Предмет исчез',added:'Предмет появился',moved:'Предмет переместился',changed:'Предмет изменился'};

export function mountBoard(host,r,{next=()=>{},demo=false,audio,onEdit=()=>{},saved=null}={}){
 const area=el('section','harbor-board'),stage=el('div','harbor-stage'),status=el('p','harbor-status'),actions=el('div','harbor-controls');
 status.setAttribute('role','status');area.append(stage,status,actions);host.append(area);
 let expected=answerFor(r);
 const clock=makeClock(), slotHistory=[];
 const pool=r.options??[];
 const defaultSample=r.sample,defaultClips=r.clips,defaultSolution=r.solution;
 let phase=r.study?'study':'ready',response=[],selected=null,slots=r.preset?[...r.preset]:Array(r.sample?.length??0).fill(null),
  frame=0,display=0,operation=0,done=false,zoom=false,slow=false,paused=false,delay=r.delay??0,
  hint=false,disposed=false,modelPaused=false,seen=false,choiceSide=0,layoutVariant=false;
 let movingNodes=[];
 if(saved?.slots?.length===slots.length)slots=saved.slots.map(id=>pool.includes(id)?id:null);
 if(r.mode==='search'&&Array.isArray(saved?.response))response=saved.response.filter(id=>r.objects.some(item=>item.id===id));
 const dispose=()=>{
  disposed=true;operation++;clock.stop();audio?.stop();
  document.removeEventListener('visibilitychange',visibility);
 };
 const visibility=()=>{
  clock.resetTimestamp();
  if(document.hidden)audio?.stop();
  if(document.hidden&&phase==='listening'){
   operation++;audio?.stop();phase='study';status.textContent='Показ приостановлен. Можно воспроизвести его снова.';render();
  }
 };
 document.addEventListener('visibilitychange',visibility);
 function addText(parent,text){if(text)parent.append(el('p','harbor-caption',text));}
 function announce(text){status.textContent=text;}
 function itemTile(item,action,{key,active=false,highlight=false,mode='button'}={}){
  const text=name(item);
  const control=mode==='button'?button('',action):el('div');
  control.className='harbor-tile';
  control.setAttribute('aria-label',text);
  if(mode==='button'){
   control.setAttribute('aria-pressed',String(active));control.disabled=demo||done;
   if(key!==undefined)control.dataset.choice=key;
  }
  if(active)control.classList.add('harbor-selected');
  if(highlight)control.classList.add('harbor-mark');
  if(typeof item==='object'&&item.decorative)control.classList.add('harbor-decorative');
  control.append(picture(item));
  if(r.mode==='search'&&typeof item==='object'&&item.color&&r.rules?.some(rule=>rule.color)){
   const labels=['red','blue','gold','mint','rose','purple','cream'];
   const badges=['I','II','III','IV','V','VI','VII'];
   control.append(el('span','harbor-cue',badges[labels.indexOf(item.color)]||propertyLabels.color[item.color]));
  }
  if(mode!=='button'&&typeof item==='object'&&item.label)control.append(el('span','harbor-caption',item.label));
  return control;
 }
 function row(items,parent=stage){
  const line=el('div','harbor-grid');items.forEach(item=>line.append(item?itemTile(item,null,{mode:'sample'}):el('span','harbor-empty')));
  parent.append(line);return line;
 }
 function select(id,ordered=false){
  if(done||demo)return;
  response=ordered?[...response,id]:toggle(response,id);
  if(ordered&&response.length>expected.length){response.pop();announce('Убери последнюю карточку, если хочешь её заменить.');return;}
  onEdit({response});render();
 }
 function check(answer){
  if(done||!correct({...r,supportDisabled:true},answer)){announce(r.hint);void audio?.play(r.hint);return;}
  done=true;phase='done';response=[...answer];
  announce(good);void audio?.play(good);render();
 }
 function optionBank({narrate=false,play=false}={}){
  const line=el('div','harbor-grid');
  for(const id of optionsOrder){
   line.append(itemTile(id,()=>{
    if(play)void audio?.play(id);
    if(narrate)void audio?.play(name(id));
    select(id,r.ordered);
   },{key:id,active:response.includes(id)&&!r.ordered}));
  }
  stage.append(line);
  if(r.ordered)row(response);
 }
 const optionsOrder=demo?[...pool]:shuffled(pool,17+pool.join('').length);
 function conditions(){
  const rules=el('div','harbor-rules');
  const shown=Object.entries(r.rules[0]??{}).filter(([key])=>!(r.sampleObjects?.length&&['detail','group'].includes(key)));
  for(const [key,value] of shown){
   const b=button('',()=>{void audio?.play((label[key]??key)+' — '+(propertyLabels[key]?.[value]??value));});
   b.className='harbor-rule';
   b.append(marker(key,value),el('span','',(label[key]??key)+' · '+(propertyLabels[key]?.[value]??value)));
   if(key==='color')b.append(el('span','harbor-cue',({red:'I',blue:'II',gold:'III',mint:'IV',rose:'V',purple:'VI',cream:'VII'})[value]));
   rules.append(b);
  }
  if(r.signal)addText(stage,r.signal);
  if(r.type==='modalitySwitching')signal('eye','Смотрим');
  if(rules.children.length)stage.append(rules);
  if(r.sampleObjects)row(r.sampleObjects);
 }
 function signal(icon,text){
  const badge=el('div','harbor-signal');badge.append(picture(icon),el('strong','',text));stage.append(badge);
 }
 function searchBoard(){
  conditions();
  const field=el('div','harbor-grid'+(r.landscape?' harbor-vitrine':''));
  if(r.landscape)field.style.setProperty('--background',r.landscape==='harbor'?'#dcebf0':'#eaf1dd');
  const objects=hint&&!demo?r.objects.filter((item,index)=>expected.includes(item.id)||index%2===0||response.includes(item.id)):r.objects;
  objects.forEach((item,index)=>field.append(itemTile(item,()=>select(item.id),{
   key:item.id,active:response.includes(item.id),highlight:demo&&frame===index,
  })));
  stage.append(field);
 }
 function chooseRegion(edit,slot){
  if(!edit||demo||done||!seen&&r.mode==='observe'){if(!seen&&r.mode==='observe')announce('Сначала посмотри показ.');return;}
  select(edit.id);
 }
 function comparisonBoard(){
  const edits=difference(r.before,r.after),sides=el('div','harbor-comparison');
  const states=r.mode==='observe'?[r.before.map(item=>{
   const change=edits.slice(0,display).find(e=>e.origin?.id===item.id);
   return change?change.modified:item;
  }).filter(Boolean).concat(edits.slice(0,display).filter(edit=>edit.kind==='added').map(edit=>edit.modified))]:[r.before,r.after];
  states.forEach((objects,side)=>{
   const view=el('section','harbor-picture');view.dataset.side=side;
   if(states.length===2)addText(view,side===0?'Первая картинка':'Вторая картинка');
   const board=el('div','harbor-cells');board.style.setProperty('--columns',r.columns??3);
   for(let pos=0;pos<(r.cells??9);pos++){
    const item=objects.find(item=>item.position===pos);
    const change=edits.find(edit=>(r.mode==='observe'||side===1?edit.modified:edit.origin)?.position===pos||
     (!item&&(edit.origin??edit.modified)?.position===pos));
    const b=button('',()=>chooseRegion(change,pos));
    b.className='harbor-slot';b.dataset.position=pos;
    b.setAttribute('aria-label','Область '+(pos+1)+(item?' · '+name(item):''));
    b.setAttribute('aria-pressed',String(change&&response.includes(change.id)));
    b.disabled=done||demo;
    if(item)b.append(picture(item));
    if(change&&response.includes(change.id))b.classList.add('harbor-selected');
    if(r.mode==='observe'&&modelPaused&&!reduced()&&edits[display-1]===change&&change)b.classList.add('harbor-witness');
    board.append(b);
   }
   view.append(board);sides.append(view);
  });
  sides.classList.toggle('harbor-first',choiceSide===0);sides.classList.toggle('harbor-second',choiceSide===1);
  stage.append(sides);
  if(states.length>1){
   const options=el('div','harbor-mobile-compare');
   ['Первая картинка','Вторая картинка'].forEach((text,index)=>{
    const b=button(text,()=>{choiceSide=index;sides.classList.toggle('harbor-first',index===0);sides.classList.toggle('harbor-second',index===1);});
    options.append(b);
   });stage.append(options);
  }
 }
 function placeBoard(){
  if(!r.study||phase==='study'||phase==='help'||r.type==='selfChecking'){
   addText(stage,r.study?'Запомни расположение':'Образец');
   const given=row(r.sample);given.classList.add('harbor-cells');given.style.setProperty('--columns',r.columns);
  }
  if(r.study&&(phase==='study'||phase==='help'))return;
  const board=el('div','harbor-cells');board.style.setProperty('--columns',r.columns);
  function put(id,index){
   if(done||demo||index<0||index>=slots.length)return;
   slotHistory.push([...slots]);slots[index]=id;selected=null;onEdit({slots});render();
  }
  slots.forEach((id,index)=>{
   const b=button('',()=>put(selected,index));
   b.className='harbor-slot';b.dataset.slot=index;b.disabled=demo||done;
   b.setAttribute('aria-label','Место '+(index+1)+(id?' · '+name(id):''));
   if(id)b.append(picture(id));else b.append(el('span','harbor-index',String(index+1)));
   board.append(b);
  });
  const bank=el('div','harbor-grid');
  optionsOrder.forEach((id,i)=>{
   const b=itemTile(id,()=>{if(!suppressed()){selected=id;render();}},{key:id,active:id===selected});
   const suppressed=drag(b,area,i,(from,to)=>put(optionsOrder[from],to),8);bank.append(b);
  });
  addText(stage,'Твоя работа');stage.append(board,bank);
  if(!r.study)addText(stage,'Заполнено '+slots.filter(Boolean).length+' из '+r.sample.filter(Boolean).length);
 }
 function actionKey(verb,id,destination){return [verb,id,destination??null].join(':');}
 function actionBoard(){
  const guided=r.type==='commandSwitching'||r.type==='taskCompletion';
  const step=r.steps[response.length];
  if(guided&&step&&!demo){
   addText(stage,(verbNames[step.verb]??step.verb)+' · '+name(step.object)+(step.destination?' → '+name(step.destination):''));
   row([step.object,...(step.destination?[step.destination]:[])]);
  }
  if(r.mode==='actions'&&r.clips?.length&&['study','listening'].includes(phase))return;
  if(r.mode==='actions'&&(r.study||demo)&&phase==='study'&&!r.clips?.length){
   const event=r.steps[display%r.steps.length];addText(stage,verbNames[event.verb]+' · '+name(event.object)+(event.destination?' → '+name(event.destination):''));
   row([event.object,...(event.destination?[event.destination]:[])]);return;
  }
  const bank=el('div','harbor-grid'), destinationBank=el('div','harbor-grid'), tools=el('div','harbor-controls');
  const sceneLayout=el('div','harbor-cells');sceneLayout.style.setProperty('--columns',Math.max(1,r.destinations?.length??1));
  optionsOrder.forEach(id=>bank.append(itemTile(id,()=>{selected=id;render();},{key:id,active:selected===id})));
  function move(verb,destination){
   if(!selected||!step)return;
   const candidate=actionKey(verb,selected,destination);
   if(candidate!==expected[response.length]){announce('Сверь действие с текущим сигналом или прослушай поручение снова.');return;}
   response.push(candidate);selected=null;onEdit({response});
   announce('Выполнено '+response.length+' из '+expected.length+'.');render();
  }
  const placements=new Map();
  for(const recorded of r.steps.slice(0,response.length)){
   if(recorded.destination)placements.set(recorded.object,recorded.destination);
   else if(recorded.verb==='return')placements.delete(recorded.object);
  }
  for(const destination of r.destinations??[]){
   const container=el('div','harbor-destination');container.append(itemTile(destination,null,{mode:'sample'}));
   for(const [object,current] of placements)if(current===destination)container.append(itemTile(object,null,{mode:'sample'}));
   sceneLayout.append(container);
   const item=button(name(destination),()=>move(r.placementVerb??'put',destination));item.dataset.destination=destination;
   destinationBank.append(item);
  }
  const verbs=r.verbs??[...new Set(r.steps.filter(step=>!step.destination).map(step=>step.verb))];
  for(const verb of verbs){
   const b=button(verbNames[verb]??verb,()=>move(verb));b.dataset.verb=verb;tools.append(b);
  }
  stage.append(bank,destinationBank,tools,sceneLayout);
  if(r.steps.slice(0,response.length).some(step=>['activate','press'].includes(step.verb)))area.classList.add('harbor-activated');
  else area.classList.remove('harbor-activated');
  addText(stage,'Выполнено '+response.length+' из '+expected.length);
 }
 function storyBoard(){
  if(phase==='listening')return;
  if(phase==='study'||phase==='help'){
   if(!r.clips?.length||demo)row([r.sample[display%r.sample.length]]);
   return;
  }
  if(r.retell){
   row(r.sample);addText(stage,'Перескажи своими словами. Можно попросить взрослого послушать.');
   const yes=button('Я рассказал историю',()=>check(expected),true);yes.dataset.retell='yes';stage.append(yes);
  }else optionBank();
 }
 function audioBoard(){
  if(r.type==='modalitySwitching')signal('ear','Слушаем');
  if(phase==='study'||phase==='listening')return;
  optionBank({play:r.type==='soundSequenceMemory'});
 }
 function rhythmBoard(){
  if(phase==='study'||phase==='listening')return;
  if(r.options){
   const bank=el('div','harbor-controls');
   r.options.forEach((pattern,index)=>{
    const play=button('Слушать вариант '+(index+1),()=>{void rhythmSound(pattern);});
    const pick=button('Выбрать вариант '+(index+1),()=>{response=[index];render();});
    pick.dataset.rhythm=index;pick.setAttribute('aria-pressed',String(response.includes(index)));
    const block=el('div','harbor-rhythm-option');block.append(play,pick);bank.append(block);
   });stage.append(bank);
  }else{
   const drum=itemTile('drum',()=>{
    if(response.length>=expected.length)response=[];
    response.push(performance.now());void audio?.play('beat');
    stage.querySelector('.harbor-beats').textContent='Ударов: '+response.length;
   },{key:'beat'});
   stage.append(drum,el('p','harbor-beats','Ударов: '+response.length));
   stage.append(button('Начать ритм заново',()=>{response=[];render();}));
   if(r.alternative){
    stage.append(button('Узнать ритм среди вариантов',()=>{layoutVariant=!layoutVariant;render();}));
    if(layoutVariant){
     const choices=r.alternative;
     choices.forEach((pattern,index)=>{
      const group=el('div','harbor-rhythm-option');
      group.append(button('Слушать вариант '+(index+1),()=>{void rhythmSound(pattern);}),
       button('Выбрать вариант '+(index+1),()=>{
        if(pattern.join(',')===r.intervals.join(',')){response=[...expected];check(response);}
        else announce('Сравни, где была более длинная пауза.');
       }));stage.append(group);
     });
    }
   }
  }
 }
 async function rhythmSound(intervals){
  const beatGap=intervals.map(gap=>Math.max(0,gap/1000-.11));
  return audio?.play(Array(intervals.length+1).fill('beat'),{gaps:beatGap});
 }
 function recallBoard(){
  if(phase==='study'||phase==='help'){
   const shown=r.sequential&&!phase.startsWith('help')?[r.sample[display%r.sample.length]]:r.sample;
   row(shown);if(r.sequential)addText(stage,'Картинка '+(display%r.sample.length+1)+' из '+r.sample.length);
  }else {
   if(r.changedOrder){addText(stage,'Как теперь лежат карточки');row(r.changedOrder);}
   optionBank();
  }
 }
 function changeBoard(){
  if(phase==='waiting'){addText(stage,'Сцена закрыта. Скоро появится новая картинка.');stage.append(el('div','harbor-veil'));return;}
  const values=phase==='study'||phase==='help'?r.before:r.after;
  const board=el('div','harbor-cells');board.style.setProperty('--columns',r.columns??3);
  for(let i=0;i<r.cells;i++){
   const item=values.find(obj=>obj.position===i);board.append(item?itemTile(item,null,{mode:'sample'}):el('span','harbor-empty'));
  }
  stage.append(board);
  if(phase==='study'||phase==='help')return;
  const lookup=new Map([...r.before,...r.after].map(item=>[item.id,item]));
  const choices=el('div','harbor-grid');
  for(const id of optionsOrder)choices.append(itemTile(lookup.get(id),()=>select(id),{key:id,active:response.includes(id)}));
  stage.append(choices);
 }
 function mapTrack(route=false){
  const board=el('div','harbor-map');board.style.setProperty('--columns',r.width);
  for(let i=0;i<r.width*r.height;i++){
   const id=route?'cell'+i:i;
   const b=button('',()=>{
    if(done||demo)return;
    if(route){
     if(phase!=='answer')return;
     const last=response.at(-1)??r.route[0];
     if(!neighbors(last,i,r.width,r.height)){announce('Выбери соседнюю клетку.');return;}
     if(response.length<expected.length)response.push(i);
    }else{
     if(!seen){announce('Сначала посмотри движение.');return;}
     response=[i];
    }
    render();
   });b.className='harbor-map-cell';b.dataset.cell=i;
   b.setAttribute('aria-label','Клетка '+(Math.floor(i/r.width)+1)+', '+(i%r.width+1));
   b.disabled=demo||done;
   if(response.includes(i))b.classList.add('harbor-selected');
   if(route&&i===r.route[0])b.append(picture('flag'));
   if(!route&&r.landmarks?.[id])b.append(picture(r.landmarks[id]));
   board.append(b);
  }
  movingNodes=[];
  if(!route){
   for(const actor of r.actors){
    const node=el('span','harbor-actor');node.append(picture(actor.art));
    if((phase!=='running'&&!seen||demo&&seen)&&actor.id===r.target)node.classList.add('harbor-mark');
    board.append(node);movingNodes.push(node);
   }
  }
  if(route&&(phase==='study'||phase==='help')){
   const node=el('span','harbor-actor');node.append(picture(r.actor??'boat'));board.append(node);
   movingNodes=[node];
  }
  stage.append(board);drawMotion(frame);
 }
 function drawMotion(p){
  const offsets=(from,to,t,w)=>[(from%w)+((to%w)-(from%w))*t,Math.floor(from/w)+(Math.floor(to/w)-Math.floor(from/w))*t];
  const paths=r.mode==='route'?[r.route]:r.actors?.map(actor=>actor.path)??[];
  for(const [i,node] of movingNodes.entries()){
   const path=paths[i], scaled=p*(path.length-1),index=Math.min(path.length-2,Math.floor(scaled)),t=scaled-index;
   const [x,y]=offsets(path[index],path[index+1],reduced()?Math.floor(t):t,r.width);
   const lift=!reduced()&&r.curved?Math.sin(t*Math.PI)*.17:0;
   node.style.left=((x+.5)/r.width*100)+'%';node.style.top=((y+.49-lift)/r.height*100)+'%';
  }
 }
 async function playVisual(){
  const op=++operation;
  frame=0;seen=false;display=0;paused=false;
  if(r.mode==='track')phase='running';
  else if(demo)phase='study';
  if(r.mode==='observe')modelPaused=false;
  render();
  let time;
  if(r.mode==='track'||r.mode==='route'){
   const steps=r.mode==='route'?r.route.length-1:Math.max(...r.actors.map(actor=>actor.path.length-1));
   time=(slow?950:560)*steps;
  }else if(r.mode==='observe'||r.mode==='compare')time=(slow?960:680)*difference(r.before,r.after).length;
  else if(r.mode==='search')time=Math.min(2700,Math.max(700,r.objects.length*135));
  else time=(slow?1150:720)*(r.sample?.length??r.steps?.length??3);
  let prev=-1;
  const ok=await clock.play(time,progress=>{
   if(r.mode==='track'||r.mode==='route'){frame=progress;drawMotion(progress);return;}
   const length=(r.mode==='observe'||r.mode==='compare')?difference(r.before,r.after).length+1:r.mode==='search'?r.objects.length:r.sample?.length??r.steps?.length??3;
   const index=Math.min(length-1,Math.floor(progress*length));
   if(prev!==index){
    prev=index;display=index;frame=index;
    if(demo&&r.mode==='compare')response=expected.slice(0,index);
    render();
   }
  });
  if(!ok||op!==operation||disposed)return;
  seen=true;
  if(r.mode==='search')response=[...expected];
  if(r.mode==='track'){phase='answer';announce(demo?'Вот конечная остановка.':'Выбери конечную остановку.');if(demo)response=[...expected];}
  if(r.mode==='observe'){modelPaused=true;if(demo)response=[...expected];}
  if(demo&&['recall','actions','route'].includes(r.mode)){phase='answer';response=[...expected];}
  render();
 }
 async function listen(after=true){
  if(!audio)return;
  const op=++operation;
  phase='listening';render();announce('Слушаем.');
  const ok=r.mode==='rhythm'?await rhythmSound(r.intervals):await audio.play(r.clips??[]);
  if(op!==operation||disposed)return;
  if(ok){
   seen=true;phase=after?'answer':'study';if(demo)response=[...expected];announce(after?'Теперь можешь ответить.':'Послушай ещё раз или продолжи.');render();
  }else{
   phase='study';announce(missingAudio);render();
  }
 }
 async function hide(){
  if(r.sequential&&!seen){announce('Сначала посмотри весь показ.');return;}
  operation++;clock.stop();if(!done)response=[];
  if(r.delay&&delay){
   const op=operation;
   phase='waiting';render();
   const finished=await clock.play(delay*1000);
   if(!finished||disposed||op!==operation)return;
  }
  phase='answer';render();
 }
 function render(){
  stage.replaceChildren();actions.replaceChildren();
  area.classList.toggle('harbor-zoom',zoom);
  if(r.mode==='search')searchBoard();
  if(r.mode==='compare'||r.mode==='observe')comparisonBoard();
  if(r.mode==='place')placeBoard();
  if(r.mode==='actions')actionBoard();
  if(r.mode==='story')storyBoard();
  if(r.mode==='audio')audioBoard();
  if(r.mode==='rhythm')rhythmBoard();
  if(r.mode==='recall')recallBoard();
  if(r.mode==='change')changeBoard();
  if(r.mode==='track'||r.mode==='route')mapTrack(r.mode==='route');
  if(demo)return;
  if(done){actions.append(button('Дальше',()=>next([...response]),true));return;}
  if(['search','compare','place','change','story','recall'].includes(r.mode))actions.append(button(zoom?'Обычный размер':'Увеличить',()=>{zoom=!zoom;render();}));
  if(r.mode==='track'||r.mode==='observe'||r.mode==='route'&&phase==='study'||r.sequential&&phase==='study'||
      r.mode==='actions'&&r.study&&!r.clips?.length&&phase==='study'){
   actions.append(button(seen?'Посмотреть ещё раз':'Начать показ',()=>{void playVisual();},true));
   actions.append(button(slow?'Обычная скорость':'Медленнее',()=>{slow=!slow;if(phase==='running')void playVisual();else render();}));
  }
  if(r.mode==='track'||r.mode==='observe'||r.mode==='route'||r.sequential||phase==='waiting'){
   actions.append(button(paused?'Продолжить показ':'Пауза',()=>{paused=!paused;clock.setPaused(paused);render();}));
  }
  if(r.type==='visualSetMemory'&&phase==='study'&&defaultSample.length>3){
   actions.append(button(r.sample.length===3?'Вернуть весь набор':'Запомнить три предмета',()=>{
    const sample=r.sample.length===3?defaultSample:defaultSample.slice(0,3);
    r={...r,sample,solution:sample};expected=answerFor(r);render();
   }));
  }
  if(r.study&&(phase==='study'||phase==='help')&&!r.clips?.length&&r.mode!=='rhythm'){
   if(r.delay){
    const picker=el('select');picker.setAttribute('aria-label','Пауза между картинками');
    for(const n of [0,2,3,5,8]){
     const option=el('option','',n===0?'Без паузы':n+' сек.');option.value=n;picker.append(option);
    }
    picker.value=delay;picker.addEventListener('change',()=>{delay=Number(picker.value);});actions.append(picker);
   }
   actions.append(button('Готово, скрыть образец',()=>{void hide();},true));return;
  }
  if(r.type==='soundSequenceMemory'&&phase==='study'&&defaultClips.length>2){
   actions.append(button(r.clips.length===2?'Вернуть всю последовательность':'Начать с двух звуков',()=>{
    const full=r.clips.length===2,clips=full?defaultClips:defaultClips.slice(0,2);
    r={...r,clips,solution:full?defaultSolution:defaultSolution.slice(0,2)};expected=answerFor(r);render();
   }));
  }
  if(r.clips?.length||r.mode==='rhythm'){
   actions.append(button(r.mode==='actions'?'Прослушать поручение':'Прослушать образец',()=>{
    if(r.mode!=='actions'||response.length===0)response=[];
    void listen();
   },phase==='study'));
  }
  if(phase==='study'&&r.clips?.length&&!r.clips.every(id=>audio?.has(id))&&['wordSetMemory','wordOrderMemory','auditoryInstruction','storyMemory'].includes(r.type)){
   const aid=el('details','harbor-adult');
   aid.append(el('summary','','Помощь взрослого'),el('p','','Прочитайте это вслух и передайте устройство ребёнку.'),el('p','',r.clips.join(' · ')),
    button('Прочитано, можно ответить',()=>{phase='answer';seen=true;render();}));
   actions.append(aid);
  }
  if(phase==='study'||phase==='waiting'||phase==='listening')return;
  if(r.study&&!r.clips?.length&&r.mode!=='rhythm'){
   actions.append(button('Обучающий режим · посмотреть образец',()=>{
    operation++;clock.stop();phase='help';seen=true;announce('Обучающий режим. Образец снова открыт.');render();
   }));
  }
  const undo=button('Отменить последнее',()=>{
   if(r.mode==='place'){if(slotHistory.length){slots=slotHistory.pop();onEdit({slots});}}
   else {response=response.slice(0,-1);onEdit({response});}
   render();
  });actions.append(undo);
  actions.append(button('Подсказка',()=>{hint=true;announce(r.hint);void audio?.play(r.hint);render();}));
  if(r.mode!=='story'||!r.retell)actions.append(button('Проверить',()=>check(r.mode==='place'?slots:response),true));
 }
 function play(){
  disposed=false;operation++;clock.stop();audio?.stop();response=[];
  if(r.clips?.length||r.mode==='rhythm'){void listen();return;}
  if(['search','route','track','observe','compare','actions'].includes(r.mode)||r.sequential){void playVisual();return;}
  if(r.mode==='place'&&!r.study){slots=[...expected];render();return;}
  render();
  void clock.play(reduced()?230:920).then(ok=>{
   if(!ok||disposed)return;
   phase='answer';if(r.mode==='place')slots=[...expected];else response=[...expected];render();
  });
 }
 render();
 return {dispose,play,pause(){clock.pause();audio?.stop();},resume(){clock.resume();}};
}
