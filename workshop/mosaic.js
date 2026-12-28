import {button,el,group,row} from './ui.js';
import {pixelColors} from './art/mosaics.js';

const names={R:'Розовый',Y:'Жёлтый',G:'Зелёный',B:'Голубой',P:'Сиреневый',O:'Оранжевый',N:'Коричневый',C:'Кремовый',W:'Молочный',K:'Тёмно-фиолетовый','':'Пустая'};
export const blank=n=>Array.from({length:n},()=>Array(n).fill(''));
export const matches=(a,b)=>a.length===b.length&&a.every((r,i)=>r.length===b[i].length&&r.every((c,j)=>c===b[i][j]));
export function pixels(matrix,cls='ws-pixels'){
 const n=matrix.length, node=el('div',cls);node.style.setProperty('--pixels',n);
 for(const line of matrix)for(const value of line){
  const cell=el('span');cell.style.background=pixelColors[value]??'#fffdf9';node.append(cell);
 }
 return node;
}
export function mosaicEditor({initial,target,onchange,oncheck}) {
 let state=initial,past=[],future=[],color='R',last=null,drag=null;
 const view=el('div','ws-mosaic-editor'),surface=el('div','ws-pixels ws-play-grid'),stand=el('div','ws-grid-window');
 stand.append(surface);
 const controls=el('div','ws-mosaic-tools'),example=el('div','ws-mosaic-example'),message=el('p','ws-status');message.setAttribute('role','status');
 view.append(controls,example,stand,message);
 function set(key,value){state[key]=value;draw();onchange(state);}
 function mutate(matrix){
  past.push(structuredClone(state.matrix));if(past.length>45)past.shift();future=[];
  state.matrix=matrix;onchange(state);message.textContent='';
 }
 function draw(){
  surface.style.setProperty('--pixels',state.matrix.length);
  surface.replaceChildren();
  for(const [r,line] of state.matrix.entries())for(const [c,col] of line.entries()){
   const hint=state.mode==='clue'?target?.[r]?.[c]:'';
   const cell=button(col?'':hint??'',()=>{});
   cell.dataset.cell=r+','+c;cell.setAttribute('aria-label',`Ряд ${r+1}, клетка ${c+1}: ${names[col]}${hint?', подсказка '+names[hint]:''}`);
   cell.style.background=pixelColors[col]??(hint?pixelColors[hint]+'34':'#fffdf9');
   surface.append(cell);
  }
  example.hidden=state.mode!=='sample';
 }
 function write(cell){
  if(!cell?.dataset.cell||last===cell.dataset.cell)return;
  last=cell.dataset.cell;
  const [r,c]=last.split(',').map(Number);
  state.matrix[r][c]=color;
  cell.style.background=pixelColors[color]??'#fffdf9';if(color)cell.textContent='';
  else if(state.mode==='clue'){const clue=target[r][c];cell.textContent=clue;cell.style.background=clue?pixelColors[clue]+'34':'#fffdf9';}
  cell.setAttribute('aria-label',`Ряд ${r+1}, клетка ${c+1}: ${names[color]}`);
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag!==null)return;
  const before=structuredClone(state.matrix);mutate(state.matrix);past[past.length-1]=before;
  drag=e.pointerId;last=null;write(e.target);e.preventDefault();
  try{surface.setPointerCapture(e.pointerId);}catch{}
 });
 surface.addEventListener('pointermove',e=>{if(e.pointerId===drag)write(document.elementFromPoint(e.clientX,e.clientY));});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,e=>{
  if(e.pointerId!==drag)return;drag=null;last=null;onchange(state);
 });
 surface.addEventListener('click',e=>{
  if(e.detail||!e.target.dataset.cell)return;
  if(e.pointerType)return;
  mutate(state.matrix);last=null;write(e.target);onchange(state);
 });
 const available=Object.keys(pixelColors), swatches=available.map(key=>{
  const swatch=button(names[key],()=>{color=key;press();});swatch.classList.add('ws-cell-color');swatch.style.setProperty('--paint',pixelColors[key]);swatch.dataset.paint=key;return swatch;
 });
 const erase=button('Ластик',()=>{color='';press();});erase.dataset.paint='';
 function press(){for(const b of [...swatches,erase])b.setAttribute('aria-pressed',String(color===b.dataset.paint));}
 const options=el('div','ws-row');
 const check=button('Сравнить с образцом',()=>{
  const ok=matches(state.matrix,target);
  message.textContent=ok?'Узор совпал! Можно сохранить мозаику.':'Попробуй сравнить клеточки по рядам. В творчестве столько интересных возможностей!';
  oncheck(ok);if(ok)surface.classList.add('ws-celebrate');
 });
 if(target){
  for(const [id,title] of [['sample','По образцу'],['clue','По подсказкам'],['free','Свободная мозаика']]){
   const b=button(title,()=>{set('mode',id);check.hidden=id==='free';message.textContent='';selectMode();});b.dataset.mode=id;options.append(b);
  }
  example.append(el('strong','','Образец'),pixels(target));options.append(check);
 }
 function selectMode(){for(const b of options.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));}
 const gridControls=row(button('Отменить',()=>{
  if(past.length){future.push(state.matrix);state.matrix=past.pop();draw();onchange(state);}
 }),button('Вернуть',()=>{
  if(future.length){past.push(state.matrix);state.matrix=future.pop();draw();onchange(state);}
 }),button('Очистить',()=>{if(confirm('Очистить мозаику? Это действие можно отменить.')){mutate(blank(state.matrix.length));draw();}}),
 button('Увеличить поле',e=>{const zoom=stand.classList.toggle('ws-zoom');e.currentTarget.textContent=zoom?'Обычный размер':'Увеличить поле';}));
 controls.append(options,group('Цвета',row(...swatches,erase)),gridControls);
 if(!target){
  const size=el('select');size.setAttribute('aria-label','Размер поля');
  for(const n of [4,5,6,7,8,10,12]){
   const option=el('option','',n+' × '+n);option.value=n;size.append(option);
  }
  size.value=state.matrix.length;
  size.onchange=()=>{if(state.matrix.some(r=>r.some(Boolean))&&!confirm('Открыть пустое поле другого размера?')){size.value=state.matrix.length;return;}
   mutate(blank(+size.value));draw();};
  controls.prepend(row(size));
 }
 const blob=()=>new Promise(resolve=>{
  const c=Object.assign(document.createElement('canvas'),{width:600,height:600}),ctx=c.getContext('2d'),size=600/state.matrix.length;
  state.matrix.forEach((line,r)=>line.forEach((value,k)=>{
   ctx.fillStyle=pixelColors[value]??'#fffdf9';
   ctx.fillRect(Math.floor(k*size),Math.floor(r*size),Math.ceil(size),Math.ceil(size));
   ctx.strokeStyle='#cbbbd8';ctx.lineWidth=1;ctx.strokeRect(k*size,r*size,size,size);
  }));c.toBlob(resolve,'image/png');
 });
 draw();press();selectMode();check.hidden=state.mode==='free';
 return {view,read:()=>state,blob};
}
