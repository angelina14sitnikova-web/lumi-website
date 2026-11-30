import { drag } from '../logic/board.js';
import { card,drawing,image } from '../logic/art.js';
import { el,button,reduced } from '../writing/ui.js';
import { choices,prediction,initialInputs,observe,experimentExample,meets,experimentAnswer,differentOutcome,experimentHint } from './experiment-model.js';

const panel=(x,y,w,h,color,rx=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" rx="'+rx+'"/>';
const orb=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
const line=(d,color,width)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
const silhouette=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
const sprite=(id,x,y,scale=1,cls='')=>'<g class="'+cls+'" transform="translate('+x+' '+y+') scale('+scale+')">'+drawing(id)+'</g>';
const animated=(markup,x,y,kind)=>'<g class="logic45-'+kind+'" style="--dx:'+x+'px;--dy:'+y+'px">'+markup+'</g>';
const field=(className='')=>el('div','logic-field '+className);

function worldArt(r,input,outcome){
 const out=outcome??{};
 let art=panel(0,0,390,220,'#e5f3ea',18)+panel(0,155,390,65,'#d9e2c1',0);
 if(r.world==='rain'){
  const x=input.position==='under'?267:114;
  art+=panel(14,158,363,49,out.roadWet?'#87abb6':'#eacfa6',16);
  if(out.roadWet){for(const [i,y] of [183,191,176,199].entries())art+='<ellipse cx="'+(43+i*103)+'" cy="'+y+'" rx="26" ry="4" fill="#c2e4ed"/>';}
  art+=sprite('canopy',228,51,.64)+sprite('bear',x,102,.52);
  if(input.shelter!=='none')art+=sprite(input.shelter,x-16,58,.7);
  art+=sprite('cloud',30,-11,.72)+sprite('cloud',182,-20,.75);
  if(out.roadWet)for(let i=0;i<24;i++){
   const left=10+i*16,top=75+(i%3)*19;
   const hidden=(i>=15&&i<=21)||(input.shelter!=='none'&&Math.abs(left-(x+40))<49);
   if(!hidden)art+='<g class="logic45-raindrop">'+line('M'+left+' '+top+'l-4 13','#5697ba',3)+'</g>';
  }
  if(out.wet)art+=orb(x+28,156,3,'#63b8d7')+orb(x+47,143,3,'#63b8d7')+orb(x+56,162,3,'#63b8d7');
 }else if(r.world==='plant'){
  art+=panel(25,17,108,106,'#b5d3de',12)+line('M80 17v105M25 70h108','#fff5d4',6);
  if(input.light==='light')art+=silhouette('M96 83 205 176H97L42 82z','#fff6bd');
  const x=input.light==='light'?128:235;
  const mark=input.water==='none'?'pot':input.tool==='can'?'watering':'paintbrush';
  art+=sprite(mark,32,105,.5);
  art+=out.growth?animated(sprite('plant',x,50,.8),0,18,'sprout'):sprite('pot',x,51,.8);
  if(out.soil==='dry')art+=line('M'+(x+52)+' 115l12 5 5-6 10 4','#563e2a',2);
  if(out.soil==='moist'||out.soil==='soggy')art+='<ellipse cx="'+(x+72)+'" cy="114" rx="34" ry="7" fill="'+(out.soil==='soggy'?'#72b7d4':'#5d544b')+'"/>';
  if(outcome)art+=sprite('sun',270,6,.28)+sprite('sun',305,6,.28)+sprite('sun',340,6,.28);
 }else if(r.world==='light'){
  art=panel(0,0,390,220,outcome?(out.left&&out.right?'#edf4e4':'#5f7083'):'#8897a4',18)+panel(0,161,390,59,'#a4a99c',0);
  if(outcome&&(out.left||out.right)&&!(out.left&&out.right))art+=silhouette(out.left?'M185 75 5 188 183 188z':'M201 75 209 188 385 188z','#f5eeb4');
  art+=sprite('lamp:'+(input.lamp==='on'?'gold':'gray'),150,3,.5);
  art+='<g opacity="'+(outcome&&out.left?1:.19)+'">'+sprite('ball',35,105,.6)+'</g>';
  art+='<g opacity="'+(outcome&&out.right?1:.19)+'">'+sprite('bear',244,96,.62)+'</g>';
  art+=sprite(input.beam==='none'?'torch:gray':'torch',155,90,.45);
 }else if(r.world==='motion'){
  art+=panel(10,167,170,18,'#a89375',8)+panel(200,167,180,18,'#a89375',8);
  if(input.support!=='none')art+=sprite(input.support==='base'?'platform':'block',45,76,.6);
  art+=outcome&&!out.stable?animated(sprite('block',56,103,.45),0,-62,'move'):sprite('block',56,41,.45);
  art+=line(input.ramp==='slope'?'M208 75 364 157':'M208 120h156','#9f744d',13);
  art+=out.rolled?animated(sprite('ball',320,118,.37),-134,-83,'move'):sprite('ball',186,input.ramp==='slope'?36:80,.37);
 }else if(r.world==='bridge'){
  art+=panel(130,115,130,105,'#91c9d8',0)+panel(0,125,135,82,'#b9d09c',0)+panel(252,125,138,82,'#b9d09c',0);
  art+=sprite(input.span==='arch'?'bridge':input.span==='plank'?'plank':'plank:brown:small',115,58,.9);
  art+=out.success?animated(sprite('car',295,82,.48),-261,0,'move'):sprite('car',outcome?78:30,82,.48);
 }else if(r.world==='route'){
  art+=panel(142,16,83,122,'#b0dce9',18)+line('M62 166Q45 54 95 58L320 58','#b1a072',16)+line('M65 172q111 44 181 10t72-123','#b1a072',16);
  art+=sprite('house',295,20,.45)+sprite('plant',189,120,.37)+sprite('plant',244,121,.38)+sprite('block',175,51,.33);
  const routeClass=input.path==='wood'?'route-wood':'route-river';
  art+=out.success?animated(sprite('car',298,71,.42),-250,91,routeClass):sprite('car',36,143,.42);
 }else if(r.world==='box'){
  art+=sprite('bear',39,103,.52)+sprite('box:cream:'+input.size+':open',137,31,1.1);
  if(outcome)art+=out.success?animated(sprite('bear',190,94,.37),-138,26,'move'):sprite('bear',115,116,.49);
 }else if(r.world==='lock'){
  art+=sprite('door',135,9,1);
  art+=sprite('key:gray:big:'+({tri:'triangle',round:'circle',square:'square'})[r.target??'round'],246,69,.57);
  art+=sprite(choices.lock.key.find(([value])=>value===input.key)[2],68,83,.55);
  if(out.success)art+=animated(sprite('gem',162,90,.52),0,19,'sprout');
 }else if(r.world==='fit'){
  art+=panel(146,42,138,137,'#e1b77f')+sprite((r.target??'triangle')+':gray',158,51,.65);
  art+=out.success?animated(sprite(input.part+':blue',158,51,.65),-127,48,'move'):sprite(input.part+':blue',31,99,.59);
 }
 return image(art,'0 0 390 220');
}

const audioSafeLabels={
 wet:{true:'Игрушка намокла',false:'Игрушка сухая'},growth:{true:'Подходящие условия для роста',false:'Растению нужен другой уход'},
 visibility:{true:'Игрушку видно',false:'Игрушку трудно разглядеть'},stable:{true:'Кубик остался на опоре',false:'Кубик опустился вниз'},
 rolled:{true:'Мяч скатился',false:'Мяч остался на месте'},success:{true:'Получилось',false:'Нужен другой способ'},
};
function summary(r,out){
 if(r.world==='rain')return (out.roadWet?'Дорожка мокрая. ':'Дорожка сухая. ')+audioSafeLabels.wet[out.wet]+'.';
 if(r.world==='plant')return 'Прошло несколько условных дней. '+{dry:'Почва сухая.',moist:'Почва увлажнена.',soggy:'В почве слишком много воды.'}[out.soil]+' '+audioSafeLabels.growth[out.growth]+'.';
 if(r.world==='light')return (out.left?'Мяч слева видно. ':'Мяч слева трудно разглядеть. ')+(out.right?'Медвежонка справа видно.':'Медвежонка справа трудно разглядеть.');
 if(r.world==='motion')return audioSafeLabels.stable[out.stable]+'. '+audioSafeLabels.rolled[out.rolled]+'.';
 if(r.world==='bridge')return out.success?'Мостик достаёт до обоих берегов. Машинка проехала.':'Мостик не достаёт до другого берега. Машинка остановилась.';
 if(r.world==='route')return out.success?'По этой тропе машинка добралась до домика.':'Эта тропа закрыта. Машинка остановилась.';
 return audioSafeLabels.success[out.success]+'.';
}

export function mountExperiment(host,r,{next=()=>{},demo=false}={}){
 const board=el('section','logic-board logic45-experiment');
 const stage=el('div','logic-stage');
 const heading=el('p','logic-instruction',r.prompt);
 const feedback=el('p','logic-feedback');
 feedback.setAttribute('role','status');
 const nav=el('div','lesson-actions');
 let trials=[],input=initialInputs(r),guess=null,outcome=null,verified=false,final=false,generation=0,history=[],hint=false;
 const done=()=>final||trials.length===r.goals.length;
 const goal=()=>r.goals[Math.min(trials.length,r.goals.length-1)];
 const tool=(id,label,value,fn,active,disabled)=>{
  const item=button('',fn);
  item.className='logic-tile'+(active?' logic-chosen':'');
  item.setAttribute('aria-label',label);item.setAttribute('aria-pressed',String(active));item.disabled=disabled;
  item.append(card(id),el('span','logic45-tooltext',label));
  item.dataset.labOption=value;
  return item;
 };
 function reset(){
  input=initialInputs(r);guess=null;outcome=null;verified=false;hint=false;
 }
 function check(){
  if(r.guess&&guess==null){feedback.textContent='Сначала выбери, что может произойти.';return;}
  const trial={inputs:{...input},guess};
  outcome=observe(r,input);
  const unique=differentOutcome(r,trial,trials);
  verified=unique&&meets(r,trial,goal());
  const result=summary(r,outcome);
  const compared=r.guess?(guess===(outcome[r.guess]?'yes':'no')?' Догадка подтвердилась.':' Теперь мы увидели, что получилось в этих условиях.'):'';
  feedback.textContent=result+compared+(verified?'':unique?' Попробуем другой способ.':' Этот способ уже найден. Проверь другой вариант.');
  if(verified){trials.push(trial);history.push(result);}
  render();
 }
 function worldPlacement(frame){
  const rain=r.world==='rain';
  const key=rain?'position':'beam';
  const values=rain?['open','under']:['left','right'];
  const regions=el('div','logic45-world-regions');
  for(const [i] of values.entries()){
   const area=el('span','logic45-world-drop');
   area.dataset.slot=i;area.setAttribute('aria-hidden','true');
   regions.append(area);
  }
  const move=i=>{
   if(!values[i])return;
   input={...input,[key]:values[i]};hint=false;render();
  };
  const handle=button('',()=>move(input[key]===values[0]?1:0));
  handle.className='logic45-world-handle logic-movable';
  handle.style.left=rain?(input.position==='under'?'80%':'41%'):'50%';
  handle.style.top=rain?'68%':'59%';
  handle.setAttribute('aria-label',rain?'Передвинуть игрушку':'Направить фонарик');
  const suppress=drag(handle,frame,0,(_,j)=>move(j));
  handle.addEventListener('click',event=>{if(suppress())event.stopImmediatePropagation();},true);
  frame.append(regions,handle);
 }
 function render(){
  stage.replaceChildren();
  nav.replaceChildren();
  const frame=el('div','logic45-lab-world');
  frame.append(worldArt(r,input,outcome));
  if(!demo&&!outcome&&['rain','light'].includes(r.world))worldPlacement(frame);
  stage.append(frame);
  if(!outcome)stage.append(el('p','logic-step',goal().label));
  if(r.compare&&history.length){
   const historyRow=field('logic45-history');
   for(const [i,trial] of trials.entries()){
    const sample=el('figure','logic-figure');
    sample.append(worldArt(r,trial.inputs,observe(r,trial.inputs)),el('figcaption','',history[i]));
    historyRow.append(sample);
   }
   stage.append(historyRow);
  }
  if(!outcome){
   const allowed=r.controls??Object.keys(choices[r.world]);
   for(const [name,options] of Object.entries(choices[r.world])){
    if(!allowed.includes(name))continue;
    const row=field();
    for(const [value,label,id] of options)row.append(tool(id,label,name+':'+value,()=>{
     input={...input,[name]:value};hint=false;render();
    },input[name]===value,demo));
    stage.append(row);
   }
   if(r.guess){
    const row=field();
    stage.append(el('p','logic-step','Как ты думаешь, что получится?'));
    for(const [value,label,id] of prediction[r.guess])row.append(tool(id,label,'guess:'+value,()=>{guess=value;hint=false;render();},guess===value,demo));
    stage.append(row);
   }
   if(!demo)nav.append(button('Подсказка',()=>{hint=true;render();}),button('Проверить',check,true));
  }else if(!demo){
   if(verified&&!done())nav.append(button('Следующий опыт',()=>{reset();feedback.textContent='';render();},true));
   if(verified&&done())nav.append(button('Дальше',()=>{if(experimentAnswer(r,trials))next(trials);},true));
   nav.append(button(verified?'Повторить этот опыт':'Изменить условия',()=>{
    if(verified){trials.pop();history.pop();}
    outcome=null;verified=false;feedback.textContent='Давай проверим.';render();
   }));
  }
  if(hint){
   const example=experimentHint(r,trials.length,trials,input);
   for(const [key,value] of Object.entries(example.inputs)){
    if(input[key]!==value)stage.querySelector('[data-lab-option="'+key+':'+value+'"]')?.classList.add('logic-hint');
   }
   feedback.textContent=r.hintText;
  }
 }
 board.append(heading,stage,feedback,nav);host.replaceChildren(board);render();
 return {
  async play(){
   if(!demo)return;
   const id=++generation;
   const delay=()=>new Promise(resolve=>setTimeout(resolve,reduced()?80:470));
   reset();trials=[];history=[];final=false;render();
   if(r.showInitialAttempt){
    await delay();
    if(id!==generation||!board.isConnected)return;
    outcome=observe(r,input);render();
    feedback.textContent=summary(r,outcome);
    await delay();
    if(id!==generation||!board.isConnected)return;
    reset();render();
   }
   const examples=experimentExample(r);
   for(const [i,example] of examples.entries()){
    if(i){reset();render();}
    const changes=Object.entries(example.inputs).filter(([key,value])=>input[key]!==value);
    for(const [key,value] of changes){
     stage.querySelector('[data-lab-option="'+key+':'+value+'"]')?.classList.add('logic-focus');
     await delay();if(id!==generation||!board.isConnected)return;
     input={...input,[key]:value};render();
    }
    guess=example.guess;render();await delay();
    if(id!==generation||!board.isConnected)return;
    check();
    if(i+1<examples.length)await delay();
    if(id!==generation||!board.isConnected)return;
   }
   final=true;feedback.textContent='Вот как Луми решил задачу.';
  },
  dispose(){generation++;},
 };
}
