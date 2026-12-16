import {el,button,svg,reduced} from '../writing/ui.js';
import {geometryPolygon} from '../logic56/geometry-model.js';
import {initialState,step} from '../logic56/robot-model.js';
import {traitLabels,valueLabel} from '../data/logic67/build.js';
import {checkRound,arrows,steps} from './model.js';
import {itemTile,visual,lumi,swatches,tileShape} from './art.js';

export function shuffle(length) {
  const values=Array.from({length},(_,i)=>i);
  for(let i=length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
}
const say = (node,text)=>{node.textContent=text;};
const add = (host,text,action,primary) => {
  const node=button(text,action,primary);
  host.append(node);
  return node;
};
function pickTile(item,action,id) {
  const node=button('',action);
  node.className='island-piece';
  node.setAttribute('aria-label',item.label||'Предмет');
  node.dataset.piece=id;
  node.append(itemTile(item));
  return node;
}
function drop(target,action) {
  target.addEventListener('dragover',event=>event.preventDefault());
  target.addEventListener('drop',event=>{
    event.preventDefault();
    const id=event.dataTransfer.getData('text/plain');
    if(!target.closest('.island-correct')&&/^\d+$/.test(id))action(Number(id));
  });
}
function carry(node,i) {
  node.draggable=true;
  node.addEventListener('dragstart',event=>event.dataTransfer.setData('text/plain',String(i)));
}
export function selection(host,round) {
  const options=el('div','island-bank');
  const values=new Set(),excluded=new Set();
  const nodes=new Map();
  const multi=round.mode==='multi';
  let erase=false;
  for(const index of shuffle(round.items.length)){
    const node=pickTile(round.items[index],()=>{
      if(erase) {
        if(excluded.has(index))excluded.delete(index);else excluded.add(index);
        values.delete(index);
      } else {
        excluded.delete(index);
        if(values.has(index))values.delete(index);
        else {if(!multi)values.clear();values.add(index);}
      }
      draw();
    },index);
    nodes.set(index,node);options.append(node);
  }
  const draw=()=>{
    for(const [index,node] of nodes) {
      node.setAttribute('aria-pressed',String(values.has(index)));
      node.classList.toggle('island-excluded',excluded.has(index));
    }
  };
  if(round.eliminate) {
    const mode=add(host,'Режим «Отложить»',()=>{
      erase=!erase;
      mode.setAttribute('aria-pressed',String(erase));
      mode.textContent=erase?'Вернуться к выбору':'Режим «Отложить»';
    });
  }
  host.append(options);draw();
  return {
    read:()=>multi?[...values]:[...values][0],
    guide:()=>{
      if(round.correct.length)nodes.get(round.correct[0])?.classList.add('island-guided');
    },
  };
}

export function sorting(host,round) {
  const options=el('div','island-bank'), binsArea=el('div','island-bins');
  const groups=Array(round.items.length).fill(null);
  let chosen=null,trait=round.traits?.[0], bins=round.bins;
  const order=shuffle(round.items.length);
  if(round.mode==='openSort'){
    const area=el('div','island-controls');
    const traits=round.traits.map(name=>add(area,traitLabels[name],()=>{
      trait=name;
      groups.fill(null);chosen=null;
      draw();
      for(const [i,node] of traits.entries())node.setAttribute('aria-pressed',String(round.traits[i]===trait));
    }));
    traits[0].setAttribute('aria-pressed','true');
    host.append(area);
  }
  if(round.venn)binsArea.classList.add('island-venn');
  function place(group,item=chosen){
    if(!Number.isInteger(item)||!round.items[item])return;
    groups[item]=group;chosen=null;draw();
  }
  function draw() {
    if(round.mode==='openSort'){
      bins=[...new Set(round.items.map(item=>item[trait]))].map(value=>({label:valueLabel(value),[trait]:value}));
    }
    options.replaceChildren();
    for(const i of order) {
      if(groups[i]!==null)continue;
      const entry=pickTile(round.items[i],()=>{chosen=i;draw();options.querySelector('[aria-pressed=true]')?.focus();},i);
      carry(entry,i);entry.setAttribute('aria-pressed',String(i===chosen));
      options.append(entry);
    }
    binsArea.replaceChildren();
    for (const [group,bin] of bins.entries()) {
      const zone=el('div','island-bin');
      const placeButton=add(zone,bin.label,()=>place(group));
      if(bin.art||bin.color||bin.shape||bin.size)placeButton.prepend(visual(bin.color||bin.shape||bin.art?bin:{...bin,shape:'circle'}));
      placeButton.dataset.bin=group;
      drop(zone,id=>place(group,id));
      for(const [id,value] of groups.entries()){
        if(value!==group)continue;
        const entry=pickTile(round.items[id],()=>{groups[id]=null;chosen=id;draw();},id);
        entry.setAttribute('aria-label','Достать: '+round.items[id].label);
        carry(entry,id);zone.append(entry);
      }
      binsArea.append(zone);
    }
  }
  draw();
  host.append(options,binsArea);
  return {read:()=>round.mode==='openSort'?{trait,groups}:[...groups],
    guide:()=>binsArea.querySelectorAll('button[data-bin]').forEach(node=>node.classList.add('island-guided'))};
}

export function orderBoard(host,round) {
  const pool=el('div','island-bank'), area=el('div','island-sequence');
  if(round.vertical)area.classList.add('island-vertical');
  const current=Array.from({length:round.items.length},(_,i)=>round.initial?.[i]??null);
  const order=shuffle(round.items.length);
  let chosen=null;
  function place(index,id=chosen){
    if(!Number.isInteger(id)||!round.items[id])return;
    const prev=current.indexOf(id);
    if(prev>=0)current[prev]=current[index];
    current[index]=id;chosen=null;draw();
  }
  function draw(){
    pool.replaceChildren();area.replaceChildren();
    for(const i of order){
      if(current.includes(i))continue;
      const entry=pickTile(round.items[i],()=>{
        const first=current.indexOf(null);
        if(first>=0)place(first,i);else {chosen=i;draw();}
      },i);
      carry(entry,i);pool.append(entry);
    }
    for(const [index,id] of current.entries()){
      const slot=el('div','island-slot');
      if(round.slots?.[index])slot.append(itemTile(round.slots[index]));
      else slot.append(el('span','island-position',String(index+1)));
      const entry=add(slot,id===null?'Поставить':'Убрать',()=>{
        if(chosen!==null)place(index);
        else if(id!==null){current[index]=null;draw();}
      });
      entry.dataset.slot=index;
      if(id!==null){
        entry.prepend(itemTile(round.items[id]));
        carry(entry,id);
        const swap=(other)=>{[current[index],current[other]]=[current[other],current[index]];draw();};
        const switches=el('div','island-slot-controls');
        if(index>0)add(switches,'←',()=>swap(index-1)).setAttribute('aria-label','Переместить раньше');
        if(index<current.length-1)add(switches,'→',()=>swap(index+1)).setAttribute('aria-label','Переместить позже');
        slot.append(switches);
      }
      drop(slot,id=>place(index,id));area.append(slot);
    }
  }
  host.append(pool,area);draw();
  return {read:()=>[...current],guide:()=>area.querySelector('[data-slot="0"]')?.classList.add('island-guided')};
}

export function tileBoard(host,round) {
  const pool=el('div','island-bank'), area=el('div','island-sequence'), sample=el('div','island-sequence island-sample');
  let selected=null;
  const invent=round.mode==='invent';
  const mosaic=round.mode==='mosaic';
  const max=invent?Math.max(...round.lengths):round.correct.length;
  const locked=mosaic?new Set(round.start.flatMap((value,i)=>value==null?[]:[i])):
    round.mode==='pattern'?new Set(round.correct.flatMap((_,i)=>round.unlocked.includes(i)?[]:[i])):new Set();
  const current=Array.from({length:max},(_,i)=>round.prefill?.[i]??round.start?.[i]??null);
  if(mosaic) {
    for(const node of [area,sample]){
      node.classList.add('island-mosaic');
      node.style.setProperty('--columns',round.cols);
    }
    if(round.axis)area.classList.add('has-axis');
    else {
      sample.setAttribute('aria-label','Образец мозаики');
      for(const id of round.correct)sample.append(id===null?el('div','island-tile'):itemTile(round.items[id],{label:false}));
      host.append(el('p','','Образец'),sample);
    }
  }
  function place(i,id){
    if(locked.has(i)||i<0||i>=max||!Number.isInteger(id)||!round.items[id])return;
    current[i]=id;draw();
  }
  const fixed=shuffle(round.items.length);
  function draw(){
    pool.replaceChildren();area.replaceChildren();
    for(const id of fixed){
      const button=pickTile(round.items[id],()=>{
        selected=id;
        if(!mosaic){
          const free=current.findIndex((value,i)=>value===null&&!locked.has(i));
          if(free>=0)place(free,id);else draw();
        } else draw();
      },id);
      button.setAttribute('aria-pressed',String(id===selected));carry(button,id);pool.append(button);
    }
    for(const [i,id] of current.entries()){
      const button=add(area,'',()=>{
        if(locked.has(i))return;
        if(selected!==null&&id!==selected)place(i,selected);
        else {current[i]=null;draw();}
      });
      button.className='island-tile';button.dataset.slot=i;
      button.setAttribute('aria-label',(id===null?'Пустая клетка':round.items[id].label)+' '+(i+1));
      button.disabled=locked.has(i);
      if(id!==null)button.append(itemTile(round.items[id],{label:!mosaic}));
      else button.append(el('span','island-empty-slot',''));
      drop(button,value=>place(i,value));
    }
  }
  host.append(pool,area);draw();
  return {read:()=>{
    if(!invent)return [...current];
    const last=current.findLastIndex(id=>id!==null);
    return current.slice(0,last+1);
  },guide:()=>area.querySelector('button:not([disabled])')?.classList.add('island-guided')};
}

export function rotation(host,round) {
  const area=el('div','island-rotation'), turns=round.pieces.map(()=>0), views=[];
  for(const [i,entry] of round.pieces.entries()){
    const card=el('div','island-rotation-card'), prototype=el('div','island-reference');
    prototype.append(el('p','','Образец'),visual(entry,{turn:round.targets[i]}));
    const stage=el('div','island-rotation-stage');
    views.push(stage);
    const rotate=()=>{
      turns[i]=(turns[i]+1)%4;
      draw(i);stage.firstElementChild?.animate?.(reduced()?[]:[
        {transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],{duration:240});
    };
    card.append(prototype,stage);add(card,'Повернуть вправо',rotate).dataset.rotate=i;area.append(card);
  }
  function draw(i){views[i].replaceChildren(visual(round.pieces[i],{turn:turns[i]}));}
  round.pieces.forEach((_,i)=>draw(i));
  host.append(area);
  return {read:()=>[...turns],guide:()=>area.querySelector('.island-reference')?.classList.add('island-guided')};
}

export function geometryGraphic(round,answer=[],{outline=true}={}) {
  const graph=svg('svg',{viewBox:'0 0 '+round.width+' '+round.height,'aria-hidden':'true',class:'island-geometry-svg'});
  function poly(shape,x,y,angle,attrs){
    const points=geometryPolygon(shape,[x,y,angle??0]).map(point=>point.join(',')).join(' ');
    return svg('polygon',{points,'stroke-width':.026,...attrs});
  }
  if(outline)for(const data of round.silhouette)graph.append(poly(...[...data.slice(0,3),data[3]??0],
    {fill:'#dceae6',stroke:'#577d81','stroke-dasharray':'.09 .05'}));
  for(const [i,placement] of answer.entries()){
    if(placement)graph.append(poly(round.pieces[i],...placement,{fill:Object.values(swatches)[i%9],stroke:'#365277'}));
  }
  return graph;
}
export function assembly(host,round) {
  const area=el('div','island-geometry'), palette=el('div','island-bank'), controls=el('div','island-controls');
  const answer=round.pieces.map(()=>null), turns=round.pieces.map(()=>0);
  let chosen=0;
  const label={rectangle:'Прямоугольник',square:'Квадрат',triangle:'Треугольная деталь',roof:'Крыша',
    wideRoof:'Широкий треугольник',smallRoof:'Маленький треугольник',circle:'Круг',oval:'Овал',tail:'Хвост'};
  function place(x,y,id=chosen){
    if(!round.pieces[id])return;
    chosen=id;answer[id]=[x,y,turns[id]*90];paint();
  }
  function adjust(dx,dy){
    const [x,y]=answer[chosen]??[0,0];
    const after=[x+dx,y+dy];
    if(after[0]>=0&&after[1]>=0&&after[0]<round.width&&after[1]<round.height)place(...after);
  }
  area.style.setProperty('--ratio',round.width+'/'+round.height);
  function paint(){
    const focus = document.activeElement?.dataset.grid;
    area.replaceChildren(geometryGraphic(round,answer));
    const layout=el('div','island-geometry-grid');
    layout.style.setProperty('--columns',round.width*2);
    for(let y=0;y<round.height*2;y++) for(let x=0;x<round.width*2;x++){
      const cell=add(layout,'',()=>place(x/2,y/2));
      cell.dataset.grid=x+'-'+y;
      cell.setAttribute('aria-label','Поставить деталь. Позиция '+(x+1)+', ряд '+(y+1));
      drop(cell,id=>place(x/2,y/2,id));
    }
    area.append(layout);
    if(focus)area.querySelector('[data-grid="'+focus+'"]')?.focus();
    const currentFocus=document.activeElement?.dataset.piece;
    palette.replaceChildren();
    round.pieces.forEach((shape,i)=>{
      const chip=add(palette,'',()=>{chosen=i;paint();});
      chip.dataset.piece=i;chip.className='island-piece';chip.setAttribute('aria-pressed',String(i===chosen));
      chip.setAttribute('aria-label',label[shape]+' '+(i+1));
      chip.append(geometryGraphic({width:2.1,height:2.1,pieces:[shape]},[[0,0,turns[i]*90]],{outline:false}));
      chip.append(el('span','',label[shape]));carry(chip,i);
      if(currentFocus===String(i))chip.focus();
    });
  }
  add(controls,'Повернуть',()=>{turns[chosen]=(turns[chosen]+1)%4;
    if(answer[chosen])answer[chosen][2]=turns[chosen]*90;
    paint();});
  for(const [move,delta] of Object.entries({up:[0,-.5],right:[.5,0],down:[0,.5],left:[-.5,0]})){
    add(controls,arrows[move],()=>adjust(...delta)).setAttribute('aria-label','Сдвинуть '+{up:'вверх',right:'вправо',down:'вниз',left:'влево'}[move]);
  }
  add(controls,'Убрать деталь',()=>{answer[chosen]=null;paint();});
  host.append(palette,area,controls);paint();
  return {read:()=>answer,guide:()=>area.classList.add('island-guided')};
}

export function field(map,state,{predict=false,onCell,chosen}={}) {
  const host=el('div','island-field'),grid=el('div','island-field-grid');
  grid.style.setProperty('--columns',map.width);
  for(let cell=0;cell<map.width*map.height;cell++){
    const passable=!map.walls.includes(cell);
    const node=onCell?button('',()=>onCell(cell)):el('div','');
    node.className='island-cell';
    if(onCell)node.setAttribute('aria-label','Клетка '+(cell+1));
    if(cell===map.start)node.dataset.kind='start';
    if(!passable){node.dataset.kind='wall';node.append(visual({art:'plant',label:'Клумба'}));}
    if(!predict&&cell===map.goal)node.append(visual({art:'chest',color:'yellow',label:'Сундук',mark:'star',lock:'gold'}));
    if(map.via.includes(cell)){node.dataset.kind='via';node.append(el('span','island-waypoint',''));}
    if(map.keys[cell])node.append(visual({art:'gem',label:'Кристалл'}));
    node.dataset.cell=cell;
    grid.append(node);
  }
  const actor=lumi('island-actor');actor.alt='Луми на поле';
  actor.style.width=100/map.width+'%';
  actor.style.height=100/map.height+'%';
  actor.style.transitionDuration=reduced()?'0ms':'220ms';
  function position(next){
    actor.style.transform='translate('+(next.position%map.width)*100+'%,'+Math.floor(next.position/map.width)*100+'%)';
    for(const cell of grid.children){
      const id=Number(cell.dataset.cell);
      cell.classList.toggle('island-visited',next.visited.includes(id));
      cell.classList.toggle('island-collected',!!map.keys[id]&&next.keys.includes(map.keys[id]));
      if(onCell)cell.setAttribute('aria-pressed',String(id===chosen()));
    }
  }
  host.append(grid,actor);position(state);
  return {host,position};
}

export function runAnimation(map,moves,board,status){
  let state=initialState(map);
  board.position(state);
  return (async()=>{
    for(const move of moves){
      if(!board.host.isConnected)break;
      state=step(map,state,move);
      board.position(state);
      if(status)say(status,state.failure??'Команда '+arrows[move]);
      await new Promise(resolve=>setTimeout(resolve,reduced()?10:245));
      if(state.failure)break;
    }
    return state;
  })();
}

export function routeBoard(host,round) {
  const prediction=round.mode==='predict';
  const program=(round.initial??[]).map(move=>({move,count:1}));
  const status=el('p','island-feedback'),strip=el('div','island-commands'),
    controls=el('div','island-controls'),bank=el('div','island-controls');
  let used=null,picked=null,running=false,ran=false,repeat=1;
  status.setAttribute('role','status');
  const board=field(round.map,initialState(round.map),{predict:prediction,chosen:()=>picked,
    onCell:prediction&&((cell)=>{if(!running&&ran){picked=cell;board.position(finalState);}})});
  let finalState=initialState(round.map);
  function invalidate(){used=null;ran=false;draw();}
  if(!prediction){
    for(const [move,arrow] of Object.entries(arrows)){
      const moveButton=add(bank,arrow,()=>{
        if(running||program.length>=24)return;
        program.push({move,count:repeat});repeat=1;if(repeatInput)repeatInput.value='1';invalidate();
      });
      moveButton.setAttribute('aria-label',{up:'Вверх',left:'Влево',down:'Вниз',right:'Вправо'}[move]);
      moveButton.dataset.move=move;
    }
  }
  let repeatInput=null;
  if(round.repeat){
    const label=el('label','','Повтор следующей команды');
    repeatInput=el('select');
    for(const n of [1,2,3,4]){const option=el('option','',String(n));option.value=n;repeatInput.append(option);}
    repeatInput.addEventListener('change',()=>{repeat=Number(repeatInput.value);});
    label.append(repeatInput);bank.append(label);
  }
  const launch=add(controls,prediction?'Выполнить команды':'Запустить',async()=>{
    if(running)return;
    const moves=prediction?round.program:steps(program);
    if(!moves.length){say(status,'Сначала поставь хотя бы одну стрелку.');return;}
    running=true;launch.disabled=true;picked=null;used=null;draw();
    finalState=await runAnimation(round.map,moves,board,status);
    ran=true;running=false;launch.disabled=false;draw();
    if(prediction)say(status,'Теперь отметь клетку, на которой остановился Луми.');
    else {
      used=program.map(command=>({...command}));
      say(status,finalState.failure??(checkRound(round,used)?'Луми выполнил маршрут.':'Луми остановился. Проверь цель и метки на поле.'));
    }
  },true);
  function draw(){
    strip.replaceChildren();
    for(const [i,command] of (prediction?round.program.map(move=>({move,count:1})):program).entries()){
      const tile=el('span','island-command');
      const text=arrows[command.move]+(command.count>1?' × '+command.count:'');
      tile.append(el('strong','',text));
      if(!prediction&&!running){
        const remove=add(tile,'×',()=>{program.splice(i,1);invalidate();});
        remove.setAttribute('aria-label','Убрать команду '+(i+1));
        for(const offset of [-1,1]){
          if(!program[i+offset])continue;
          add(tile,offset<0?'←':'→',()=>{
            [program[i],program[i+offset]]=[program[i+offset],program[i]];invalidate();
          }).setAttribute('aria-label',offset<0?'Переместить команду раньше':'Переместить команду позже');
        }
      }
      strip.append(tile);
    }
  }
  if(!prediction)add(controls,'Очистить команды',()=>{if(!running){program.length=0;invalidate();board.position(initialState(round.map));}});
  host.append(board.host,bank,strip,controls,status);draw();
  return {read:()=>prediction?picked:used,blocked:()=>running||!ran,
    guide:()=>launch.classList.add('island-guided')};
}
