import { card,name } from '../logic/art.js';
import { mountBoard,drag } from '../logic/board.js';
import { expected } from '../logic/model.js';
import { el,button,reduced } from '../writing/ui.js';

export function mountMultiBuild(host,r,{next=()=>{},demo=false}={}){
 const board=el('section','logic-board');
 const chooser=el('div','logic-field');
 const work=el('div');
 const status=el('p','logic-feedback');
 status.setAttribute('role','status');
 let paths=[],active=null,child,generation=0;
 const finish=button('Дальше',()=>next(paths),true);
 const restart=button('Собрать заново',()=>{child?.dispose();paths=[];active=null;status.textContent='';render();});
 function render(){
  chooser.replaceChildren();
  for(const [i,build] of r.builds.entries()){
   const done=paths.some(path=>path.variant===i);
   const b=button('',()=>show(i));
   b.className='logic-tile'+(done||active===i?' logic-chosen':'');
   b.dataset.variant=i;b.disabled=done||demo;b.setAttribute('aria-label',build.title);
   b.append(card(build.icon),el('span','logic45-tooltext',build.title));chooser.append(b);
  }
  finish.hidden=demo||paths.length<r.builds.length;
  restart.hidden=demo||!paths.length;
  if(active==null)work.replaceChildren();
 }
 function show(i){
  child?.dispose();active=i;render();
  child=mountBoard(work,r.builds[i].round,{demo,next:assembly=>{
   paths.push({variant:i,assembly});active=null;child.dispose();
   status.textContent=paths.length===r.builds.length?'У тебя получилось двумя способами.':'Один способ готов. Собери панель из другого набора.';
   render();
  }});
 }
 board.append(el('p','logic-instruction',r.prompt),chooser,work,status,finish,restart);
 host.replaceChildren(board);render();
 return {
  async play(){
   if(!demo)return;
   const id=++generation;
   paths=[];
   for(const [i,build] of r.builds.entries()){
    show(i);
    await child.play();
    if(generation!==id||!board.isConnected)return;
    paths.push({variant:i,assembly:expected(build.round)});
    await new Promise(resolve=>setTimeout(resolve,reduced()?100:650));
    if(generation!==id||!board.isConnected)return;
   }
   active=null;render();status.textContent='Вот как Луми решил задачу.';
  },
  dispose(){generation++;child?.dispose();},
 };
}

export function mountFreeBuild(host,items){
 const board=el('section','logic-board'),tray=el('div','logic-field'),canvas=el('div','logic45-canvas');
 const controls=el('div','lesson-actions');
 const placed=Array(16).fill(null);
 let selected=null;
 const put=(i,j)=>{placed[j]=i;render();};
 function render(){
  tray.replaceChildren();canvas.replaceChildren();
  for(const [i,id] of items.entries()){
   const b=button('',()=>{selected=selected===i?null:i;render();});
   b.className='logic-tile logic-movable'+(selected===i?' logic-chosen':'');
   b.setAttribute('aria-label',name(id));b.append(card(id));
   const suppress=drag(b,board,i,put);
   b.addEventListener('click',event=>{if(suppress())event.stopImmediatePropagation();},true);
   tray.append(b);
  }
  for(const [j,i] of placed.entries()){
   const b=button('',()=>{if(selected!=null)put(selected,j);else{placed[j]=null;render();}});
   b.className='logic45-canvas-slot';b.dataset.slot=j;
   b.setAttribute('aria-label','Место '+(j+1)+(i==null?'':', '+name(items[i])));
   if(i!=null)b.append(card(items[i]));
   canvas.append(b);
  }
 }
 controls.append(button('Убрать выбор',()=>{selected=null;render();}),button('Очистить поле',()=>{placed.fill(null);selected=null;render();}));
 board.append(el('p','logic-instruction','Выбери фигуру и поставь её на поле. У композиции может быть любая форма.'),canvas,tray,controls);
 host.replaceChildren(board);render();
 return {dispose(){}};
}
