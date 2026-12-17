import {el,button} from '../writing/ui.js';
import {routes,thing} from '../data/memory67/build.js';
import {shuffle} from '../logic67/boards.js';
import {card,lumi,object} from './art.js';

const directionNames={up:'Вверх',right:'Вправо',down:'Вниз',left:'Влево'};
const offsets={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export function picture(items,{cols=4,backdrop,caption=true}={}){
 const grid=el('div','memo-picture');
 grid.style.setProperty('--columns',cols);
 if(backdrop)grid.dataset.backdrop=backdrop;
 for(const item of items)grid.append(card(item,{caption}));
 return grid;
}
function option(item,fn,id,caption=true){
 const node=button('',fn);
 node.className='memo-option';
 node.dataset.choice=id;
 node.setAttribute('aria-label',item?.label||'Пустое место');
 node.append(card(item,{caption}));
 return node;
}
function drag(node,id){
 node.draggable=true;
 node.addEventListener('dragstart',event=>event.dataTransfer.setData('text/plain',String(id)));
}
function acceptDrop(node,fn){
 node.addEventListener('dragover',event=>event.preventDefault());
 node.addEventListener('drop',event=>{
  event.preventDefault();
  if(!node.closest('.memo-positive'))fn(event.dataTransfer.getData('text/plain'));
 });
}
const bar=()=>el('div','memo-controls');
function choose(host,round,keep){
 const choices=el('div','memo-bank');
 if(round.spatial)choices.classList.add('memo-search-field');
 const ids=round.mode==='ownRecall'?keep:null;
 const selected=new Set();
 const buttons=[];
 const items=round.mode==='difference'?round.after:round.items;
 if(round.mode==='difference'){
  host.classList.add('memo-difference');
  if(!round.study)host.append(picture(round.before,{cols:Math.min(4,round.before.length),backdrop:round.backdrop,caption:false}));
  else host.append(el('p','memo-note','Отметь места, которые изменились.'));
  choices.classList.add('memo-picture');
  choices.style.setProperty('--columns',Math.min(4,items.length));
  if(round.backdrop)choices.dataset.backdrop=round.backdrop;
 } else if(round.spatial)choices.dataset.backdrop=round.backdrop;
 const order=round.mode==='difference'?items.map((_,i)=>i):shuffle(items.length);
 function redraw(){
  for(const entry of buttons)entry.node.setAttribute('aria-pressed',String(selected.has(entry.id)));
 }
 for(const index of order){
  const item=items[index];
  const id=round.mode==='difference'?index:item.id;
  const node=option(item,()=>{
   if(selected.has(id))selected.delete(id);
   else {
    if(round.mode==='pick'&&round.correct.length===1)selected.clear();
    selected.add(id);
   }
   redraw();
  },id,round.mode!=='difference'&&!round.spatial);
  if(round.mode==='difference')node.setAttribute('aria-label','Место '+(index+1)+(item?' · '+item.label:''));
  buttons.push({id,node});choices.append(node);
 }
 host.append(choices);redraw();
 return {read:()=>ids?{chosen:[...ids],answer:[...selected]}:[...selected],
  guide:()=>{choices.classList.add('memo-guided');}};
}
function sorting(host,round){
 const values=round.items.map(()=>null), bank=el('div','memo-bank'), targets=el('div','memo-bins');
 const order=shuffle(round.items.length);
 let selected=null;
 function place(id,bin){
  if(!/^(?:0|[1-9]\d*)$/.test(String(id))||!round.items[Number(id)])return;
  values[Number(id)]=bin;selected=null;paint();
 }
 function paint(){
  bank.replaceChildren();targets.replaceChildren();
  for(const i of order){
   if(values[i]!==null)continue;
   const node=option(round.items[i],()=>{selected=i;paint();bank.querySelector('[aria-pressed=true]')?.focus();},i);
   node.setAttribute('aria-pressed',String(selected===i));drag(node,i);bank.append(node);
  }
  for(const [index,group] of round.groups.entries()){
   const node=el('div','memo-bin');
   const bin=option(group,()=>place(selected,index),index);
   bin.dataset.bin=index;node.append(bin);
   acceptDrop(node,id=>place(id,index));
   for(const [i,value] of values.entries()){
    if(value!==index)continue;
    const placed=option(round.items[i],()=>{values[i]=null;selected=i;paint();},i);
    drag(placed,i);node.append(placed);
   }
   targets.append(node);
  }
 }
 host.append(bank,targets);paint();
 return {read:()=>[...values],guide:()=>targets.classList.add('memo-guided')};
}
function rearrange(host,round,audio){
 const isOrder=round.mode==='order';
 const bank=el('div','memo-bank'), slots=el('div','memo-arrangement'), controls=bar();
 slots.style.setProperty('--columns',round.cols??Math.min(round.correct.length,5));
 if(round.backdrop)slots.dataset.backdrop=round.backdrop;
 const items=new Map(round.items.map(item=>[item.id,item]));
 const fixed=new Set(round.fixed??[]);
 const order=shuffle(round.items.length);
 const row=round.correct.map((value,i)=>fixed.has(i)?value:round.initial?.[i]??null);
 let selected=null;
 if(round.sampleGrid){
  host.append(el('p','memo-note','Образец'),
   picture(round.sampleGrid.map(id=>items.get(id)),{cols:round.cols,backdrop:round.backdrop,caption:false}));
 }
 function place(id,index){
  if(!items.has(id)||fixed.has(index))return;
  if(isOrder&&!round.repeat){
   const previous=row.indexOf(id);
   if(previous>=0)row[previous]=row[index];
  }
  row[index]=id;
  selected=isOrder?null:id;
  paint();
 }
 function paint(){
  bank.replaceChildren();slots.replaceChildren();
  for(const index of order){
   const entry=round.items[index];
   if(isOrder&&!round.repeat&&row.includes(entry.id))continue;
   const tile=option(entry,()=>{
    if(isOrder){
     const first=row.indexOf(null);
     if(first>=0)place(entry.id,first);
     else {selected=entry.id;paint();}
    } else {selected=entry.id;paint();bank.querySelector('[aria-pressed=true]')?.focus();}
   },entry.id);
   drag(tile,entry.id);
   tile.setAttribute('aria-pressed',String(selected===entry.id));bank.append(tile);
  }
  for(const [index,id] of row.entries()){
   const slot=el('div','memo-slot');
   if(round.slots?.[index])slot.append(el('span','memo-slot-label',round.slots[index]));
   const node=option(items.get(id),()=>{
    if(fixed.has(index))return;
    if(selected!==null&&selected!==row[index])place(selected,index);
    else {row[index]=null;paint();}
   },index,isOrder);
   node.dataset.slot=index;
   node.disabled=fixed.has(index);
   if(id!==null)drag(node,id);
   acceptDrop(node,value=>place(value,index));
   if(id===null)node.append(el('span','memo-hole'));
   slot.append(node);
   if(isOrder&&id!==null&&!fixed.has(index)){
    const step=el('div','memo-order-moves');
    for(const delta of [-1,1]){
     const after=index+delta;
     if(after<0||after>=row.length||fixed.has(after))continue;
     const move=button(delta<0?'←':'→',()=>{
      [row[index],row[after]]=[row[after],row[index]];
      paint();
     });
     move.setAttribute('aria-label',delta<0?'Передвинуть раньше':'Передвинуть позже');
     step.append(move);
    }
    slot.append(step);
   }
   slots.append(slot);
  }
 }
 controls.append(button('Очистить',()=>{
  row.forEach((_,i)=>{if(!fixed.has(i))row[i]=null;});
  selected=null;paint();
 }));
 if(round.rhythm){
  const status=el('span','memo-note');
  controls.append(button('Послушать мой ритм',async()=>{
   const notes=row.filter(Boolean);
   if(!notes.length){status.textContent='Сначала собери свой ритм.';return;}
   status.textContent='Звучит твой ритм.';
   const played=await audio.play(notes);
   if(status.isConnected)status.textContent=played?'':'Можно прослушать ещё раз.';
  }),button('Остановить звук',()=>{audio.stop();status.textContent='';}),status);
 }
 const show=()=>{
  if(!round.actions)return Promise.resolve();
  const traces=[...slots.querySelectorAll('.memo-option')];
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve();
  return Promise.all(traces.map((tile,i)=>tile.animate([
   {transform:'translateY(0)'},{transform:'translateY(-11px)',background:'#e8f5e2'},{transform:'translateY(0)'},
  ],{duration:360,delay:i*190}).finished.catch(()=>{})));
 };
 host.append(bank,slots,controls);paint();
 return {read:()=>[...row],guide:()=>slots.classList.add('memo-guided'),show};
}

const nextPosition=(map,[x,y],step)=>{
 const [dx,dy]=offsets[step],after=[x+dx,y+dy];
 return after[0]>=0&&after[0]<map.width&&after[1]>=0&&after[1]<map.height?after:null;
};
export function mapView(map,showPath=false){
 const grid=el('div','memo-field-grid'),board=el('div','memo-field');
 const actor=lumi('memo-walker');
 grid.style.setProperty('--columns',map.width);
 actor.style.width=100/map.width+'%';
 actor.style.height=100/map.height+'%';
 const cells=[];
 for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
  const cell=el('div','memo-cell');
  const name=map.marks[x+','+y];
  if(name)cell.append(object(thing(name)));
  if(x===map.start[0]&&y===map.start[1])cell.dataset.start='true';
  cells.push(cell);grid.append(cell);
 }
 function position([x,y],trail){
  actor.style.transform='translate('+x*100+'%,'+y*100+'%)';
  if(trail)cells[y*map.width+x].classList.add('memo-trail');
 }
 function clear(){
  cells.forEach(cell=>cell.classList.remove('memo-trail'));
  position(map.start,false);
 }
 board.append(grid,actor);clear();
 if(showPath)board.classList.add('memo-study-route');
 return {board,position,clear};
}
export async function animateRoute(view,map,directions,alive=()=>true){
 let current=map.start;view.clear();
 for(const direction of directions){
  if(!alive())return;
  const next=nextPosition(map,current,direction);
  if(!next)break;
  current=next;view.position(current,true);
  await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?15:290));
 }
}
function walk(host,round){
 const map=round.map, view=mapView(map), row=el('div','memo-command-row'), controls=bar();
 const commands=[];
 let current=map.start,playId=0;
 function paint(){
  row.replaceChildren(...commands.map(id=>el('span','memo-step',routes[id])));
  view.clear();
  current=map.start;
  for(const id of commands){
   const next=nextPosition(map,current,id);
   if(next){current=next;view.position(current,true);}
  }
 }
 for(const [id,label] of Object.entries(directionNames)){
  const move=button(routes[id],()=>{
   if(commands.length>=round.correct.length)return;
   if(!nextPosition(map,current,id))return;
   playId++;
   commands.push(id);paint();
  });
  move.dataset.move=id;move.setAttribute('aria-label',label);controls.append(move);
 }
 controls.append(button('Убрать последний шаг',()=>{playId++;commands.pop();paint();}),button('Показать мой путь',()=>{
  const preview=++playId;
  void animateRoute(view,map,[...commands],()=>view.board.isConnected&&preview===playId);
 }),button('Остановить движение',()=>{playId++;paint();}));
 host.append(view.board,row,controls);
 return {read:()=>[...commands],guide:()=>view.board.classList.add('memo-guided')};
}
export function buildBoard(host,round,audio,chosen){
 if(round.mode==='sort')return sorting(host,round);
 if(round.mode==='route')return walk(host,round);
 if(['grid','order'].includes(round.mode))return rearrange(host,round,audio);
 return choose(host,round,chosen);
}
