import {button,el,svg,reduced} from '../writing/ui.js';
import {mark} from '../writing/pictures.js';
const colors={rose:'#cf758e',blue:'#69a4c7',gold:'#dbb44f',mint:'#70a593'};
const names={rose:'Розовый',blue:'Синий',gold:'Золотой',mint:'Зелёный',circle:'круг',square:'квадрат',
 triangle:'треугольник',button:'пуговица',gear:'шестерёнка',beadSmall:'маленькая бусина',beadLarge:'большая бусина'};
function token(id){
 const [color,kind]=id.includes(':')?id.split(':'):[id,'circle'];
 const name=names[kind]??kind;
 const art=svg('svg',{viewBox:'0 0 90 90','aria-hidden':'true'});
 const fill=colors[color]??'#a48db2',stroke='#735b78';
 const shape=kind==='triangle'?svg('path',{d:'M45 13L78 73H12Z',fill,stroke,'stroke-width':4}):
  kind==='square'?svg('rect',{x:17,y:17,width:56,height:56,rx:9,fill,stroke,'stroke-width':4}):
  kind==='gear'?svg('path',{d:'M34 10h22l2 12 10 5 11-2 10 18-9 9-1 11-9 3-7 12H41l-4-10-12-5-9 2L5 46l9-10 3-13 12-1Z',fill,stroke,'stroke-width':3}):
  svg('circle',{cx:45,cy:45,r:kind==='beadSmall'?20:32,fill,stroke,'stroke-width':4});
 art.append(shape);
 if(kind==='button'||kind.startsWith('bead')||kind==='gear'){
  for(const x of kind==='button'?[38,52]:[45])art.append(svg('circle',{cx:x,cy:45,r:kind==='button'?3:7,fill:'#fff8e6'}));
 }
 if(colors[color]){const badge=svg('text',{x:73,y:86,'font-size':15,'font-weight':700,fill:'#3c465f'});badge.textContent=String(Object.keys(colors).indexOf(color)+1);art.append(badge);}
 return {art,name:colors[color]?[names[color],name].join(' · '):name};
}
function cell(id,tag,click){
 const {art,name}=token(id),node=tag==='button'?button('',click):el('div','pen-token');
 node.classList.add('pen-token');node.append(art);
 node.setAttribute('aria-label',name);return node;
}
export function tileBoard(spec,{finish,resetResult=()=>{},example=false,strokes,onChange=()=>{}}={}){
 const area=el('section','pen-tiles'),bank=el('div','pen-bank'),board=el('div','pen-pieces'),
  controls=el('div','write-controls'),status=el('p','write-status');
 status.setAttribute('role','status');
 const sort=spec.kind==='sort', slots=sort?spec.bins:spec.slots;
 board.style.setProperty('--columns',sort?slots.length:spec.columns);
 const artists=sort?spec.pieces.map(p=>[p.id,p.art]):spec.pieces.map(id=>[id,id]);
 const preset=sort?{}:Object.fromEntries((spec.preset??[]).flatMap((value,i)=>value?[[i,value]]:[]));
 let selected=null, placement={...preset,...(strokes?.[0]??{})}, past=[],timer,position=0;
 const matches=()=>sort?spec.pieces.every(p=>placement[p.id]===p.goal):slots.every((id,i)=>(placement[i]??null)===id);
 function apply(next){
  past.push(placement);placement=next;selected=null;onChange([placement]);resetResult();render();
  if(matches()){status.textContent='Все детали на месте.';finish?.();}
 }
 function put(i,id=selected){
  if(example||(!sort&&preset[i]))return;
  if(sort){if(!id)return;apply({...placement,[id]:slots[i]});}
  else {const next={...placement};if(!id)delete next[i];else next[i]=id;apply(next);}
 }
 function render(){
  bank.replaceChildren();board.replaceChildren();
  artists.forEach(([id,art])=>{
   const b=cell(art,'button',()=>{selected=id;render();});b.disabled=example;b.dataset.piece=id;
   b.setAttribute('aria-pressed',String(selected===id));
   b.addEventListener('pointerdown',event=>{
    if(example||event.button!==0)return;
    const {pointerId,startX,startY}={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY};
    try{b.setPointerCapture(pointerId);}catch{}
    for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,function end(point){
     if(point.pointerId!==pointerId)return;
     for(const event of ['pointerup','pointercancel','lostpointercapture'])b.removeEventListener(event,end);
     if(name!=='pointerup'||Math.hypot(point.clientX-startX,point.clientY-startY)<8)return;
     const target=document.elementFromPoint(point.clientX,point.clientY)?.closest('[data-slot]');
     if(target&&board.contains(target))put(Number(target.dataset.slot),id);
    });
   });
   bank.append(b);
  });
  slots.forEach((value,i)=>{
   const b=button('',()=>put(i));b.className='pen-slot';b.dataset.slot=i;b.disabled=example||Boolean(preset[i]);
   if(sort){
    const header=cell(value,'div');header.append(el('span','',names[value]??value));b.append(header);
    for(const [id,art] of artists)if(placement[id]===value)b.append(cell(art,'div'));
   }else if(placement[i])b.append(cell(placement[i],'div'));
   else b.append(el('span','',String(i+1)));
   b.setAttribute('aria-label',sort?(names[value]??value):'Ячейка '+(i+1));board.append(b);
  });
 }
 function step(){
  const target=sort?spec.pieces[position]:slots[position];
  if(sort&&target)placement[target.id]=target.goal;
  else if(target)placement[position]=target;
  render();
  board.children[sort?slots.indexOf(target?.goal):position]?.classList.add('pen-active');
  position++;
  if(position<(sort?spec.pieces.length:slots.length)&&!reduced())timer=setTimeout(step,390);
 }
 function play(){clearTimeout(timer);position=0;if(example)placement={...preset};step();}
 if(!sort){
  const sample=el('div','pen-pieces pen-pattern');sample.style.setProperty('--columns',spec.columns);
  slots.forEach(id=>sample.append(id?cell(id,'div'):el('div','pen-token')));
  if(!preset[0]&&!spec.preset?.some(Boolean))area.append(el('p','write-status','Образец'),sample);
 }
 controls.append(button('Показать движение',()=>{if(example)play();else{
  const i=sort?spec.pieces.findIndex(p=>placement[p.id]!==p.goal):slots.findIndex((id,j)=>(placement[j]??null)!==id);
  if(i>=0){board.children[sort?slots.indexOf(spec.pieces[i].goal):i]?.classList.add('pen-active');status.textContent='Сверь эту ячейку с образцом.';}
 }}),button('Остановить показ',()=>clearTimeout(timer)));
 if(!example)controls.append(button('Убрать деталь',()=>{selected=null;status.textContent='Коснись ячейки, чтобы освободить её.';render();}),
  button('Отменить действие',()=>{if(past.length){placement=past.pop();onChange([placement]);resetResult();render();if(matches())finish?.();}}),
  button('Подсказка',()=>controls.querySelector('button').click()));
 area.append(bank,board,status,controls);render();
 return {view:area,play,destroy(){clearTimeout(timer);}};
}
export function sequenceBoard(spec,{finish,example=false}={}){
 const area=el('section','pen-tiles'),keys=el('div','pen-bank'),progress=el('p','write-status'),steps=el('div','pen-bank');
 let index=0,frame=0,timer;
 const icon=(id,i)=>{
  const art=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});
  art.append(mark(spec.keys===2?(id===0?'leaf':'sun'):'star',50,50,73));
  const text=svg('text',{x:50,y:83,'text-anchor':'middle','font-size':24,fill:'#324962'});text.textContent=String(id+1);art.append(text);return art;
 };
 spec.expected.forEach((id,i)=>{const b=el('div','pen-token');b.append(icon(id,i));steps.append(b);});
 function paint(){[...steps.children].forEach((node,i)=>node.classList.toggle('pen-active',i===(example?frame:index)));}
 for(let i=0;i<spec.keys;i++){
  const name=spec.keys===2?(i===0?'Левая сторона':'Правая сторона'):'Клавиша '+(i+1);
  const b=button('',()=>{
   if(i!==spec.expected[index]){progress.textContent='Сверься со следующей карточкой.';return;}
   index++;paint();progress.textContent=index+' из '+spec.expected.length;
   if(index===spec.expected.length)finish?.();
  });
  b.disabled=example;b.classList.add('pen-token');b.setAttribute('aria-label',name);b.dataset.key=i;b.append(icon(i));keys.append(b);
 }
 function play(){
  clearTimeout(timer);frame=0;
  function show(){paint();keys.children[spec.expected[frame]]?.classList.add('pen-active');
   if(!reduced()&&frame+1<spec.expected.length)timer=setTimeout(()=>{keys.children[spec.expected[frame++]].classList.remove('pen-active');show();},600);}
  show();
 }
 const controls=el('div','write-controls');
 controls.append(button('Показать движение',play),button('Остановить показ',()=>clearTimeout(timer)));
 area.append(steps,keys,progress,controls);paint();return {view:area,play,destroy(){clearTimeout(timer);}};
}
