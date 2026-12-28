import {boardPoint,paintStroke} from '../academy/writing/canvas.js';
import {art,palette,stampIds,objectLabels} from './art/shapes.js';
import {button,el,row,group,vector} from './ui.js';

const W=640,H=430;
const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
const pathCache=new Map();
const path=d=>pathCache.get(d)??(pathCache.set(d,new Path2D(d)),pathCache.get(d));
const point=(x,y)=>({x,y});
const between=(p,a,b)=>Math.max(a,Math.min(p,b));
export const backgrounds=['Белый лист','Кремовая бумага','Розовый лист','Голубой фон','Пастельный градиент','Лист в клетку','Звёздное небо','Сказочный пейзаж'];
export const shapes=['circle','oval','square','triangle','star','rectangle'];
const tools={pencil:'Карандаш',marker:'Фломастер',brush:'Мягкая кисть',water:'Акварель',pastel:'Пастель',glow:'Светящийся карандаш',
 eraser:'Ластик',bucket:'Заливка области',background:'Заливка фона',shape:'Фигуры',stamp:'Штампы',dropper:'Пипетка',select:'Передвинуть объект'};
const dotPatterns=[
 [point(153,260),point(233,135),point(319,266),point(404,135),point(489,260),point(319,340),point(153,260)],
 [point(141,283),point(141,195),point(320,86),point(498,195),point(498,283),point(141,283)],
 [point(103,225),point(210,144),point(356,144),point(466,201),point(556,146),point(556,304),point(466,249),point(356,308),point(210,306),point(103,225)]
];
function object(ctx,o,outline=false){
 const parts=art[o.id];
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate((o.angle??0)*Math.PI/180);
 if(o.text!==undefined){
  ctx.fillStyle=o.tint??'#67449d';ctx.font=`600 ${Math.max(14,o.s*.28)}px system-ui`;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.text,0,0,o.s*3.1);ctx.restore();return;
 }
 if(parts){
  ctx.scale(o.s/100,o.s/100);ctx.translate(-50,-50);
  for(const p of parts){
   ctx.save();
   if(p.angle){ctx.translate(50,50);ctx.rotate(p.angle*Math.PI/180);ctx.translate(-50,-50);}
   if(p.c!==null){ctx.fillStyle=outline?'#ffffff':o.tint??p.c;ctx.fill(path(p.d),'evenodd');}
   ctx.strokeStyle=outline?'#302637':'#775871';
   ctx.lineWidth=outline?Math.max(1.7,175/o.s):1.9;ctx.lineJoin='round';ctx.lineCap='round';
   ctx.stroke(path(p.d));ctx.restore();
  }
 }
 ctx.restore();
}
export function paintBackground(ctx,page,coloring=false){
 const fill=['#fff','#fff5e0','#fae6ef','#dceefa',null,'#fffdf7','#34355f','#e3edf8'];
 ctx.fillStyle=fill[page.bg]??'#fff';
 if(page.bg===4){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fce5f1');g.addColorStop(.52,'#eee0fb');g.addColorStop(1,'#daeff4');ctx.fillStyle=g;
 }
 if(page.bgColor)ctx.fillStyle=page.bgColor;
 ctx.fillRect(0,0,W,H);
 if(page.bgColor||coloring)return;
 if(page.bg===5){
  ctx.strokeStyle='#d9d3e4';ctx.lineWidth=1;ctx.beginPath();
  for(let x=0;x<W;x+=24){ctx.moveTo(x,0);ctx.lineTo(x,H);}
  for(let y=0;y<H;y+=24){ctx.moveTo(0,y);ctx.lineTo(W,y);}ctx.stroke();
 }
 if(page.bg===6)for(let i=0;i<38;i++)object(ctx,{id:i%4?'star':'moon',x:(29+i*107)%W,y:(27+i*i*41)%H,s:i%4?10+i%6:24});
 if(page.bg===7){
  for(const [fill,d] of [['#bad2d9','M0 260Q139 163 312 250Q462 144 640 239V430H0Z'],['#b9d1a2','M0 316Q150 226 342 310Q547 235 640 280V430H0Z'],['#d8dfb7','M0 355Q146 305 358 355Q508 302 640 330V430H0Z']]){
   ctx.fillStyle=fill;ctx.fill(path(d));
  }
  object(ctx,{id:'sun',x:509,y:86,s:79});object(ctx,{id:'cloud',x:125,y:82,s:105});
 }
}
function line(ctx,stroke){
 const {tool,points,width,color,alpha,mirror}=stroke;
 const variants=[points];
 if(mirror)variants.push(points.map(p=>mirror==='v'?point(W-p.x,p.y):point(p.x,H-p.y)));
 for(const points of variants){
  ctx.save();
  ctx.globalAlpha=alpha;
  if(tool==='water'){
   paintStroke(ctx,{points,width:width*1.6,color,tool:'marker',opacity:alpha*.50});
   ctx.globalAlpha=alpha*.78;paintStroke(ctx,{points,width:width*.85,color,tool:'marker',opacity:alpha*.68});
  }else if(tool==='pastel'){
   paintStroke(ctx,{points,width:width*.91,color,tool:'wax',opacity:alpha});
   ctx.globalAlpha=alpha*.55;
   for(let i=0;i<points.length;i++){
    const p=points[i],n=(i*17%13-6)/7;
    ctx.fillStyle=color;ctx.fillRect(p.x+n*width,p.y-n*width*.76,1.4,1.4);
   }
  }else if(tool==='glow'){
   ctx.shadowBlur=width*1.55;ctx.shadowColor=color;
   paintStroke(ctx,{points,width:width*1.25,color,tool:'marker',opacity:alpha});
   ctx.shadowBlur=0;paintStroke(ctx,{points,width:width*.38,color:'#fff2fa',tool:'pencil',opacity:alpha});
  }else{
   const kind=tool==='marker'?'pencil':tool;
   paintStroke(ctx,{points,width:tool==='marker'?width*1.55:tool==='pencil'?width*.63:width,color,tool:kind,opacity:alpha});
  }
  ctx.restore();
 }
}

// Flood fill four-connected pixels using the actual composited outlines and paint as barriers.
export function flood(data,w,h,x,y,rgba,tolerance=25){
 const pixels=data.data, start=y*w+x;
 if(x<0||y<0||x>=w||y>=h)return data;
 const base=pixels.slice(start*4,start*4+4);
 if(base.every((v,i)=>Math.abs(v-rgba[i])<3))return data;
 const visited=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,end=1;queue[0]=start;visited[start]=1;
 while(head<end){
  const k=queue[head++],i=k*4;
  if(Math.abs(pixels[i]-base[0])+Math.abs(pixels[i+1]-base[1])+Math.abs(pixels[i+2]-base[2])+Math.abs(pixels[i+3]-base[3])>tolerance)continue;
  pixels.set(rgba,i);
  const c=k%w;
  for(const n of [c?k-1:-1,c<w-1?k+1:-1,k-w,k+w]){
   if(n<0||n>=w*h||visited[n])continue;visited[n]=1;queue[end++]=n;
  }
 }
 return data;
}
const rgb=hex=>[Number('0x'+hex.slice(1,3)),Number('0x'+hex.slice(3,5)),Number('0x'+hex.slice(5,7)),255];
export function newSurface(objects=[]){return {pages:[{strokes:[],objects:structuredClone(objects),fills:[],bg:0,dots:0}],page:0,step:0};}

export function painter({session64,kind,scene=[],outline=null,items=[],book=false,preset=0,updated,guide=()=>[]}) {
 let state=session64;
 const view=el('div','ws-editor'),workspace=el('div','ws-canvas-wrap'),surface=canvas(),under=canvas(),ink=canvas(),preview=canvas();
 workspace.append(surface,preview);
 surface.className=preview.className='ws-paint';
 preview.classList.add('ws-preview');surface.setAttribute('aria-label','Рабочая область для рисования');
 const ctx=surface.getContext('2d',{willReadFrequently:true}), guideInk=preview.getContext('2d');
 const inkCtx=ink.getContext('2d',{willReadFrequently:true}),paper=under.getContext('2d',{willReadFrequently:true});
 const sidebar=el('aside','ws-tools'),toolsDrawer=el('details','ws-drawer');toolsDrawer.open=true;
 toolsDrawer.append(el('summary','','Инструменты'),sidebar);
 view.append(toolsDrawer,workspace);
 let ongoing,selected=-1,tool='pencil',color='#7657b1',size=13,alpha=1,mirror=state.mirror??(preset===1?'v':''),shape='circle',stamp='star',asset=items[0],dotIndex=state.dotIndex??(preset===2?0:-1),overlay=false;
 let past=[],future=[];
 const page=()=>state.pages[state.page];
 // Strokes are immutable after pointerup. Share their point arrays across
 // history entries, and copy objects because dragging modifies their position.
 const snapshot=()=>({...state,pages:state.pages.map(page=>({...page,
  strokes:[...page.strokes],objects:page.objects.map(item=>({...item})),
 }))});
 const remember=()=>{past.push(snapshot());if(past.length>30)past.shift();future=[];};
 const refresh=()=>{
  paintBackground(paper,page(),kind==='color');
  if(outline)paper.drawImage(outline,0,0,W,H);
  else for(const item of scene)object(paper,item,true);
  for(const item of page().objects)object(paper,item);
  rebuildInk();
  paint();
 };
 function rebuildInk(){
  inkCtx.clearRect(0,0,W,H);
  for(const stroke of page().strokes){
   if(stroke.tool==='bucket'){
    const scratch=canvas(),s=scratch.getContext('2d',{willReadFrequently:true});
    s.drawImage(under,0,0);s.drawImage(ink,0,0);
    const before=s.getImageData(0,0,W,H),out=new ImageData(new Uint8ClampedArray(before.data),W,H);
    flood(out,W,H,stroke.x,stroke.y,rgb(stroke.color));
    const pixels=inkCtx.getImageData(0,0,W,H);
    for(let i=0;i<out.data.length;i+=4)if(out.data[i]!==before.data[i]||out.data[i+1]!==before.data[i+1]||out.data[i+2]!==before.data[i+2])pixels.data.set(out.data.subarray(i,i+4),i);
    inkCtx.putImageData(pixels,0,0);
   }else line(inkCtx,stroke);
  }
 }
 function paint(){
  ctx.clearRect(0,0,W,H);ctx.drawImage(under,0,0);ctx.drawImage(ink,0,0);
  guideInk.clearRect(0,0,W,H);
  guideInk.lineWidth=2;guideInk.lineCap='round';guideInk.lineJoin='round';
  if(mirror){guideInk.strokeStyle='#9866b9';guideInk.setLineDash([6,7]);guideInk.beginPath();
   guideInk.moveTo(mirror==='v'?W/2:0,mirror==='v'?0:H/2);guideInk.lineTo(mirror==='v'?W/2:W,mirror==='v'?H:H/2);guideInk.stroke();guideInk.setLineDash([]);}
  for(const d of guide()){
   guideInk.save();guideInk.globalAlpha=.43;guideInk.translate(120,12);guideInk.scale(4,4);guideInk.lineWidth=.85;guideInk.strokeStyle='#835caf';guideInk.stroke(path(d));guideInk.restore();
  }
  if(dotIndex>=0){
   const dots=dotPatterns[dotIndex];dots.forEach((p,i)=>{
    guideInk.beginPath();guideInk.fillStyle=i===page().dots?'#efba66':'#e5d6ef';guideInk.arc(p.x,p.y,14,0,Math.PI*2);guideInk.fill();
    guideInk.font='bold 14px sans-serif';guideInk.textAlign='center';guideInk.textBaseline='middle';guideInk.fillStyle='#594470';guideInk.fillText(String(i+1),p.x,p.y);
   });
  }
  if(overlay&&page().objects[selected]){
   const item=page().objects[selected];guideInk.strokeStyle='#815aa7';guideInk.setLineDash([5,4]);
   guideInk.strokeRect(item.x-item.s/2,item.y-item.s/2,item.s,item.s);guideInk.setLineDash([]);
  }
 }
 function changes(){updated(state);sync();}
 const coords=e=>boardPoint(surface.getBoundingClientRect(),e.clientX,e.clientY);
 function brushAt(p){return {tool,points:[p],color,width:size,alpha:tool==='eraser'?1:alpha,mirror};}
 function pickAt(p){return page().objects.findLastIndex(o=>Math.abs(p.x-o.x)<o.s*(o.text?.length?1.5:.53)&&Math.abs(p.y-o.y)<o.s*.55);}
 function insert(id,p){
  remember();page().objects.push({id,x:p.x,y:p.y,s:between(size*4,32,220),angle:0,...(tool==='shape'?{tint:color}:{})});selected=page().objects.length-1;overlay=true;refresh();changes();
 }
 function down(e){
  if(e.button!==0||ongoing)return;
  const p=coords(e);e.preventDefault();
  if(tool==='dropper'){
   const [r,g,b]=ctx.getImageData(Math.floor(p.x),Math.floor(p.y),1,1).data;
   color='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');colorInput.value=color;
   choose('pencil');return;
  }
  if(tool==='shape'||tool==='stamp'){insert(tool==='shape'?shape:stamp,p);return;}
  if(tool==='background'){remember();page().bgColor=color;refresh();changes();return;}
  if(tool==='bucket'){
   remember();page().strokes.push({tool,x:Math.floor(p.x),y:Math.floor(p.y),color});refresh();changes();return;
  }
  if(tool==='select'){
   selected=pickAt(p);overlay=true;paint();sync();
   if(selected<0)return;
   remember();ongoing={id:e.pointerId,object:page().objects[selected],from:p,at:{...page().objects[selected]}};
  }else if(dotIndex>=0&&page().dots<dotPatterns[dotIndex].length){
   const list=dotPatterns[dotIndex],n=page().dots,goal=list[n];
   if(Math.hypot(p.x-goal.x,p.y-goal.y)>34)return;
   remember();page().dots++;
   if(n)page().strokes.push({...brushAt(list[n-1]),points:[list[n-1],goal]});
   refresh();changes();return;
  }else{
   remember();ongoing={id:e.pointerId,stroke:brushAt(p)};
   line(ctx,ongoing.stroke);
  }
  try{surface.setPointerCapture(e.pointerId);}catch{}
 }
 function move(e){
  if(e.pointerId!==ongoing?.id)return;
  const p=coords(e);p.x=between(p.x,0,W);p.y=between(p.y,0,H);
  if(ongoing.object){
   Object.assign(ongoing.object,{x:between(ongoing.at.x+p.x-ongoing.from.x,0,W),y:between(ongoing.at.y+p.y-ongoing.from.y,0,H)});
   refresh();return;
  }
  const stroke=ongoing.stroke,events=e.getCoalescedEvents?.(),samples=events?.length?events.map(coords):[p];
  for(const q of samples){
   const prev=stroke.points.at(-1),next=point(between(q.x,0,W),between(q.y,0,H));
   if(Math.hypot(next.x-prev.x,next.y-prev.y)<1.2)continue;
   stroke.points.push(next);
   if(stroke.tool==='eraser'){inkCtx.clearRect(0,0,W,H);rebuildInk();line(inkCtx,stroke);paint();}
   else line(ctx,{...stroke,points:[prev,next]});
  }
 }
 function up(e){
  if(e.pointerId!==ongoing?.id)return;
  const {stroke}=ongoing;ongoing=null;
  if(stroke){
   page().strokes.push(stroke);
   if(stroke.tool==='eraser')rebuildInk();else line(inkCtx,stroke);
   paint();
  }else refresh();
  changes();
 }
 surface.addEventListener('pointerdown',down);
 surface.addEventListener('pointermove',move);
 for(const type of ['pointerup','lostpointercapture','pointercancel'])surface.addEventListener(type,up);
 function choose(next){
  tool=next;overlay=next==='select';
  for(const item of toolset) item.setAttribute('aria-pressed',String(item.dataset.tool===tool));
  paint();sync();
 }
 const showTools=kind==='draw'||kind==='collage'?Object.keys(tools):['pencil','brush','water','eraser','bucket','dropper'];
 const toolset=showTools.map(key=>{
  const b=button(tools[key],()=>choose(key));b.dataset.tool=key;return b;
 });
 const colorInput=el('input');colorInput.type='color';colorInput.value=color;colorInput.setAttribute('aria-label','Свой цвет');colorInput.oninput=()=>{color=colorInput.value;};
 const colors=palette.map(hex=>{
  const b=button('',()=>{color=hex;colorInput.value=hex;for(const x of colors)x.setAttribute('aria-pressed',String(x.dataset.color===color));});
  b.classList.add('ws-swatch');b.style.background=hex;b.dataset.color=hex;b.setAttribute('aria-label','Цвет '+hex);return b;
 });
 function slider(label,min,max,value,handler,step=1){
  const box=el('label','ws-range',label),input=el('input');input.type='range';input.min=min;input.max=max;input.value=value;input.step=step;input.oninput=()=>handler(+input.value);box.append(input);return box;
 }
 const pick=(fn,labels)=>{
  const select=el('select');labels.forEach(([key,label])=>{const option=el('option','',label);option.value=key;select.append(option);});select.onchange=()=>fn(select.value);return select;
 };
 const support=row(button('Отменить',()=>{
  if(past.length){future.push(snapshot());state=past.pop();selected=-1;refresh();changes();}
 }),button('Вернуть',()=>{
  if(future.length){past.push(snapshot());state=future.pop();selected=-1;refresh();changes();}
 }),button('Очистить',()=>{
  if(!confirm('Очистить текущий лист? Это действие можно отменить.'))return;
  remember();Object.assign(page(),{strokes:[],objects:kind==='collage'?structuredClone(session64.initial??[]):[],dots:0});
  selected=-1;refresh();changes();view.dispatchEvent(new Event('lumi-retry'));
 }));
 const details=group('Кисти и цвет',row(...toolset),row(...colors,colorInput),slider('Толщина и размер',3,55,size,v=>{size=v;}),slider('Прозрачность',.15,1,1,v=>{alpha=v;},.05),support);
 sidebar.append(details);
 const config=el('div');
 const bg=pick(v=>{remember();page().bg=+v;delete page().bgColor;refresh();changes();},backgrounds.map((b,i)=>[i,b]));
 bg.setAttribute('aria-label','Фон листа');
 const objGroup=group('Выбранный объект'),edit=el('div','ws-object-controls');
 objGroup.append(edit);
 function editItem(fn){
  if(!page().objects[selected])return;
  remember();fn(page().objects[selected]);refresh();changes();
 }
 function sync(){
  bg.value=page().bg;
  const current=page().objects[selected];
  edit.hidden=!current;
  objGroup.hidden=!current||!['draw','collage'].includes(kind);
  if(current)edit.querySelector('.ws-object-size input').value=current.s;
 }
 const resize=slider('Размер объекта',15,340,100,v=>editItem(o=>{o.s=v;}));resize.classList.add('ws-object-size');
 edit.append(resize,row(button('Повернуть влево',()=>editItem(o=>{o.angle=(o.angle??0)-15;})),button('Повернуть вправо',()=>editItem(o=>{o.angle=(o.angle??0)+15;})),
  button('Перекрасить',()=>editItem(o=>{o.tint=color;})),button('Удалить объект',()=>editItem(()=>{page().objects.splice(selected,1);selected=-1;})),
  button('На передний план',()=>editItem(o=>{page().objects.splice(selected,1);page().objects.push(o);selected=page().objects.length-1;})),
  button('На задний план',()=>editItem(o=>{page().objects.splice(selected,1);page().objects.unshift(o);selected=0;}))));
 if(['draw','collage','steps'].includes(kind))config.append(group('Фон',bg));
 if(['draw','collage'].includes(kind)){
  const pickCards=(ids,fn)=>{
   const list=el('div','ws-object-library');
   for(const name of new Set(ids)){
    const card=button('',()=>fn(name));card.title=objectLabels[name]??name;card.setAttribute('aria-label',card.title);card.append(vector(name));list.append(card);
   }
   return list;
  };
  const make=group('Фигуры и штампы',pickCards(shapes,id=>{shape=id;choose('shape');}),pickCards(stampIds,id=>{stamp=id;choose('stamp');}));make.open=false;
  config.append(make,objGroup);
  if(kind==='collage'){
   const library=pickCards(items,id=>{asset=id;insert(asset,point(320,216));choose('select');});
   for(const [i,card] of [...library.children].entries()){
    const id=[...new Set(items)][i];card.draggable=true;card.ondragstart=e=>e.dataTransfer.setData('text/plain',id);
   }
   workspace.ondragover=e=>e.preventDefault();
   workspace.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(items.includes(id)){insert(id,coords(e));choose('select');}};
   config.prepend(group('Детали композиции',library));
  }
 }
 if(kind==='draw'){
  const mirrorSelect=pick(v=>{mirror=v;state.mirror=v;paint();changes();},[['','Без зеркала'],['v','Вертикальная ось'],['h','Горизонтальная ось']]);
  mirrorSelect.value=mirror;
  mirrorSelect.setAttribute('aria-label','Зеркальное рисование');
  const dotSelect=pick(v=>{dotIndex=+v;state.dotIndex=dotIndex;page().dots=0;paint();changes();},[['-1','Без точек'],['0','Сердечко'],['1','Домик'],['2','Рыбка']]);
  dotSelect.value=dotIndex;
  dotSelect.setAttribute('aria-label','Рисование по точкам');
  config.append(group('Рисование по точкам и с зеркалом',mirrorSelect,dotSelect));
 }
 if(book||kind==='collage'){
  const words=el('input');words.type='text';words.maxLength=55;words.placeholder='Надпись с помощью взрослого';words.setAttribute('aria-label',words.placeholder);
  const insertText=button('Добавить надпись',()=>{
   const value=words.value.trim();if(!value)return;remember();
   page().objects.push({text:value,x:W/2,y:H/2,s:110,tint:color});selected=page().objects.length-1;words.value='';choose('select');refresh();changes();
  });
  config.append(group('Надпись',row(words,insertText)));
 }
 if(book){
  const pages=['Обложка','Страница 1','Страница 2','Страница 3'];
  const select=pick(v=>{state.page=+v;selected=-1;refresh();changes();},pages.map((name,i)=>[i,name]));
  select.value=state.page;select.setAttribute('aria-label','Страница книги');
  config.prepend(group('Страницы книги',select));
 }
 sidebar.append(config);
 const blob=()=>new Promise((resolve,reject)=>surface.toBlob(x=>x?resolve(x):reject(new Error('PNG unavailable')),'image/png'));
 choose(preset===3?'shape':'pencil');refresh();sync();
 const bookBlob=()=>new Promise((resolve,reject)=>{
  const book=canvas();book.width=W*2;book.height=H*2;
  const target=book.getContext('2d'),active=state.page;
  try{
   state.pages.forEach((_,i)=>{state.page=i;refresh();target.drawImage(surface,W*(i%2),H*Math.floor(i/2));});
  }finally{state.page=active;refresh();}
  book.toBlob(file=>file?resolve(file):reject(new Error('PNG unavailable')),'image/png');
 });
 return {view,read:()=>state,refresh,paint,blob,bookBlob};
}
