import {mountMachine} from './machine-board.js';
import {el,button} from '../writing/ui.js';
import {mountExperiment} from '../logic45/experiment.js';
import {features,labels,vocabulary} from './attributes.js';
import {description,artwork} from './art.js';
import {answer,example} from './model.js';
import {commands,marks,coords,point,initial,transition,reached,execute} from './grid.js';
import {mountMosaic} from './mosaic-board.js';
import {propertyText} from '../data/logic56/builders.js';

export function card(o,action){
 const n=button(o.name??'',action);
 n.classList.add('l56-card');n.setAttribute('aria-label',description(o)||String(o.id));n.prepend(artwork(o));
 return n;
}
export function region(host,name){
 const node=el('div',name);host.append(node);return node;
}
export function gridView(host,map,state,click=()=>{}){
 host.style.setProperty('--columns',map.width);
 host.classList.add('l56-grid');
 const children=[];
 for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
  const id=point(x,y),blocked=map.walls.includes(id);
  const object=state.cell===id?{art:'robot',name:'Помощник'}:blocked?{art:'block',name:'Препятствие'}:
   map.doors[id]?{art:'door',name:state.keys.includes(map.doors[id])?'Открытая дверь':'Закрытая дверь'}:
   map.keys[id]&&!state.keys.includes(map.keys[id])?{art:'key',name:'Ключ'}:
   id===map.goal?{art:'house',name:'Цель'}:
   state.items[id]?{art:'gem',name:'Кристалл'}:
   map.waypoints.includes(id)?{symbol:String(map.waypoints.indexOf(id)+1),name:'Отметка '+(map.waypoints.indexOf(id)+1)}:{name:'Свободная клетка'};
  const n=card({...object,id},()=>click(id));
  n.dataset.cell=id;
  n.setAttribute('aria-label',object.name+' · '+(x+1)+', '+(y+1));
  if(blocked)n.classList.add('l56-wall');
  if(id===map.goal)n.classList.add('l56-target');
  children.push(n);
 }
 host.replaceChildren(...children);
}
export function mountBoard(host,r,{onNext=()=>{},demo=false,speak=()=>{},onSave}={}){
 if(r.validationRule==='machine')return mountMachine(host,r,{demo,next:onNext,speak});
 if(r.validationRule==='experiment'){
  const board=mountExperiment(host,r,{demo,next:onNext});
  return {dispose:()=>board.dispose(),play:()=>board.play()};
 }
 const status=el('p','l56-status');status.setAttribute('role','status');
 const controls=el('div','lesson-actions');
 const body=el('div','l56-board');
 const next=button('Дальше',()=>onNext(value()),true);next.hidden=true;
 const check=button('Проверить',()=>validate());
 const hint=button('Подсказка',()=>{status.textContent=r.hint??'Сверь условия по одному.';speak(r.hint);host.classList.add('l56-hint');});
 if(!demo)controls.append(check,hint,next);
 const condition=el('div','l56-conditions');
 for(const item of r.conditions??[]){
  const text=typeof item==='string'?item:propertyText(item);
  const n=button(text,()=>speak(text));condition.append(n);
 }
 if(r.reference){
  const n=el('div','l56-reference');n.append(el('span','','Образец'),artwork(r.reference));condition.prepend(n);
 }
 host.replaceChildren(condition,body,status,controls);
 const mosaic=['puzzle','composition','rotation'].includes(r.validationRule)?mountMosaic(body,r,onSave):null;
 let selected=[],sequence=r.row?.slice()??[],placement=[],item=r.initial?{...r.initial}:null,rule=0,highlight=-1;
 let program=r.initialProgram?.slice()??[],state=r.map?initial(r.map):null,step=0,running=null,terminal=false,lastError=null;
 const restart=()=>{clearInterval(running);running=null;state=initial(r.map);step=0;lastError=null;};
 const pick=id=>{
  if(r.responseMode==='pattern-edit'){if(highlight>=0){sequence[highlight]=id;highlight=-1;draw();}return;}
  if(r.responseMode==='ordered'){sequence.push(id);draw();return;}
  if(r.responseMode==='single')selected=[id];
  else if(selected.includes(id))selected=selected.filter(value=>value!==id);
  else if(['pair','rule-pair'].includes(r.responseMode))selected=[...selected.slice(-1),id];
  else selected.push(id);
  draw();
 };
 function value(){
  if(mosaic)return mosaic.value();
  switch(r.validationRule){
   case 'program':return program.slice();
   case 'object':return {...item};
   case 'sort':return {rule,placed:placement.slice()};
   case 'rule-pair':return {rule,pair:selected.slice()};
   case 'pattern-edit':case 'ordered':case 'pattern-build':return sequence.slice();
   case 'confirm':return true;
   default:return r.responseMode==='single'?selected[0]:selected.slice();
  }
 }
 function validate(){
  if(terminal)return;
  if(r.validationRule==='program'){
   if(!step||step!==program.length||running||lastError||!reached(r.map,state)){
    status.textContent='Запусти программу и посмотри, достиг ли помощник цели.';return;
   }
  }
  if(answer(r,value())){
   terminal=true;status.textContent='Получилось!';next.hidden=false;check.disabled=true;speak('Получилось!');
  }else{
   status.textContent='Попробуй ещё раз. Можно изменить ответ.';speak('Попробуй ещё раз.');
  }
 }
 function tile(row,o,handler){
  const n=card(o,()=>{if(!terminal)handler();});
  n.dataset.choice=String(o.id);
  if(selected.includes(o.id))n.setAttribute('aria-pressed','true');
  row.append(n);return n;
 }
 function rulePicker(){
  if(r.rules.length<2)return;
  const row=region(body,'l56-row');
  r.rules.forEach((entry,index)=>{
   const fields=Array.isArray(entry)?entry:entry.fields;
   const n=button(fields.map(id=>labels[id]).join(' и '),()=>{
    if(terminal)return;
    rule=index;selected=[];highlight=-1;draw();
   });
   n.setAttribute('aria-pressed',String(index===rule));row.append(n);
  });
 }
 function drawSort(){
  rulePicker();
  const binArea=region(body,'l56-bins');
  const fields=r.rules[rule],bins=r.bins[rule];
  if(fields.length===2){
   const columns=[...new Set(bins.map(bin=>bin[1]))];
   binArea.classList.add('l56-table');binArea.style.setProperty('--columns',columns.length+1);
   binArea.append(el('span','','Строка / столбец'));
   for(const value of columns)binArea.append(el('strong','',vocabulary[fields[1]][value]??value));
  }
  if(r.categoryRoot)body.prepend(el('h3','l56-tree-root',r.categoryRoot));
  bins.forEach((bin,index)=>{
   if(fields.length===2&&(index===0||bins[index-1][0]!==bin[0]))binArea.append(el('strong','',vocabulary[fields[0]][bin[0]]??bin[0]));
   const pickBin=()=>{
    if(highlight<0||terminal)return;
    placement[highlight]=index;highlight=-1;draw();
   };
   const n=button(bin.map((item,i)=>vocabulary[fields[i]]?.[item]??item).join(' · '),pickBin);
   n.classList.add('l56-bin');n.dataset.bin=String(index);n.addEventListener('dragover',event=>event.preventDefault());
   n.addEventListener('drop',event=>{event.preventDefault();pickBin();});
   binArea.append(n);
  });
  const row=region(body,'l56-row');
  r.objects.forEach((o,index)=>{
   const n=tile(row,o,()=>{highlight=index;draw();});
   n.draggable=true;n.addEventListener('dragstart',event=>{highlight=index;event.dataTransfer.setData('text/plain',o.id);});
   if(index===highlight)n.setAttribute('aria-pressed','true');
   if(placement[index]!=null)binArea.querySelector('[data-bin="'+placement[index]+'"] strong')?.remove();
   if(placement[index]!=null)binArea.querySelector('[data-bin="'+placement[index]+'"]').append(artwork(o));
  });
 }
 function drawProgram(){
  const mapArea=region(body,'l56-grid');
  gridView(mapArea,r.map,state,id=>{
   if(terminal||running||!r.direct||program.length>=40)return;
   const origin=execute(r.map,program).state;
   const [x,y]=coords(id),[ox,oy]=coords(origin.cell);
   const dir=x===ox?(y===oy-1?'up':y===oy+1?'down':null):y===oy?(x===ox-1?'left':x===ox+1?'right':null):null;
   if(dir){program.push(dir);restart();draw();}
  });
  const track=region(body,'l56-row l56-track');
  program.forEach((command,index)=>{
   const n=tile(track,{id:'command-'+index,name:commands[command],symbol:marks[command]},()=>{highlight=index;draw();});
   if(index===highlight||index===step-1)n.setAttribute('aria-pressed','true');
  });
  const choices=region(body,'l56-row');
  for(const [command,label] of Object.entries(commands))tile(choices,{id:command,name:label,symbol:marks[command]},()=>{
   if(running||program.length>=40&&highlight<0)return;
   if(highlight>=0){program[highlight]=command;highlight=-1;}else program.push(command);
   restart();speak(label);draw();
  });
  const edits=region(body,'lesson-actions');
  const advance=()=>{
   if(step>=program.length||lastError){clearInterval(running);running=null;return;}
   const result=transition(r.map,state,program[step]);
   if(result.error){lastError=result.error;status.textContent='Команда '+(step+1)+'. '+result.error;clearInterval(running);running=null;highlight=step;}
   else {state=result.state;step++;if(step===program.length){clearInterval(running);running=null;status.textContent=reached(r.map,state)?'Помощник достиг цели!':'Проверь, достигнута ли цель.';}}
   draw();
  };
  if(!demo){
   edits.append(button('Удалить команду',()=>{if(terminal)return;if(highlight<0)program.pop();else program.splice(highlight,1);highlight=-1;restart();draw();}),
    ...[-1,1].map(offset=>button(offset<0?'Команду левее':'Команду правее',()=>{
     const target=highlight+offset;
     if(terminal||highlight<0||target<0||target>=program.length)return;
     [program[highlight],program[target]]=[program[target],program[highlight]];highlight=target;restart();draw();
    })),
    button('Запустить программу',()=>{
     if(terminal||!program.length)return;
     restart();highlight=-1;
     const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?85:360;
     running=setInterval(advance,duration);advance();
    },true),button('Один шаг',()=>{if(!terminal&&!running)advance();}),
    button('Остановить',()=>{clearInterval(running);running=null;}),
    button('Сбросить сцену',()=>{restart();status.textContent='';draw();}));
  }
 }
 function draw(){
  if(mosaic)return;
  body.replaceChildren();
  if(r.validationRule==='program'){drawProgram();return;}
  if(r.validationRule==='sort'){drawSort();return;}
  if(r.validationRule==='object'){
   const figure=region(body,'l56-result');figure.append(artwork(item));
   for(const field of r.fields){
    const row=region(body,'l56-row');row.append(el('strong','',labels[field]));
    for(const [code,label] of Object.entries(vocabulary[field])){
     const val=field==='ornaments'?Number(code):code;
     const picture=field==='color'||field==='shape'||field==='pattern'||field==='size'||field==='ornaments'?{...item,[field]:val}:{};
     const n=tile(row,{...picture,id:field+'-'+code,name:label},()=>{item={...item,[field]:val};draw();});
     n.setAttribute('aria-pressed',String(item[field]===val));
    }
   }
   if(onSave)body.append(button('Сохранить в мастерскую',()=>onSave('object',item)));
   return;
  }
  if(r.validationRule==='rule-pair')rulePicker();
  if(r.validationRule==='confirm'){body.append(el('p','','Расскажи о своём решении. Затем нажми «Проверить».'));return;}
  if(r.options?.length&&r.objects?.length){
   const group=region(body,'l56-samples');
   for(const o of r.objects){const n=el('div','l56-sample');n.append(artwork(o));if(o.name)n.append(el('span','',o.name));group.append(n);}
  }
  if(r.patternBlock){
   const rule=region(body,'l56-row l56-samples');
   for(const id of r.patternBlock)rule.append(artwork(r.options.find(item=>item.id===id)));
  }
  if(r.row){
   const lane=region(body,'l56-row l56-track');
   sequence.forEach((id,index)=>{
    const o=(r.options??r.objects).find(item=>item.id===id);
    const n=card({...o,id:'slot-'+index,name:'Место '+(index+1),symbol:id==null?'?':undefined},()=>{if(!terminal){highlight=index;draw();}});
    if(highlight===index)n.setAttribute('aria-pressed','true');
    lane.append(n);
    lane.lastChild.dataset.position=String(index+1);
   });
  }
  const options=r.options?.length?r.options:r.objects;
  if(Array.isArray(options)){
   const row=region(body,'l56-row');
   for(const o of options)tile(row,o,()=>pick(o.id));
  }
  if(['ordered','pattern-build'].includes(r.validationRule)){
   const row=region(body,'l56-row l56-track');
   sequence.forEach((id,index)=>{
    const o=options.find(item=>item.id===id);
    tile(row,{...o,id:'sequence-'+index},()=>{sequence.splice(index,1);draw();});
    if(index)row.append(button('←',()=>{[sequence[index],sequence[index-1]]=[sequence[index-1],sequence[index]];draw();}));
   });
   body.append(button('Убрать последнюю карточку',()=>{if(!terminal){sequence.pop();draw();}}));
   if(r.validationRule==='pattern-build')body.append(button('Повторить блок',()=>{if(!terminal){sequence.push(...sequence.slice(0,r.structure.length));draw();}}));
   if(onSave)body.append(button('Сохранить узор',()=>onSave('pattern',sequence)));
  }
 }
 function play(){
  const v=example(r);
  if(mosaic){mosaic.demonstrate(v);return;}
  if(r.validationRule==='program'){
   program=v?.slice()??[];restart();draw();
   if(program.length)running=setInterval(()=>{
    if(step>=program.length){clearInterval(running);running=null;return;}
    const result=transition(r.map,state,program[step++]);
    if(result.state)state=result.state;else{clearInterval(running);running=null;}
    draw();
   },matchMedia('(prefers-reduced-motion: reduce)').matches?65:340);
   return;
  }
  if(r.validationRule==='object')item={...v};
  else if(r.validationRule==='sort'){rule=v.rule;placement=v.placed;}
  else if(r.validationRule==='rule-pair'){rule=v.rule;selected=v.pair;}
  else if(['pattern-edit','ordered','pattern-build'].includes(r.validationRule))sequence=v?.slice()??[];
  else selected=Array.isArray(v)?v.slice():v==null?[]:[v];
  draw();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   [...body.querySelectorAll('[aria-pressed="true"],.l56-track>*,.l56-bin,.l56-result')].forEach((node,i)=>
    node.animate([{transform:'scale(.84)',opacity:.4},{transform:'scale(1)',opacity:1}],{duration:330,delay:i*120,fill:'backwards'}));
 }
 draw();
 return {play,dispose(){clearInterval(running);host.getAnimations({subtree:true}).forEach(a=>a.cancel());}};
}
