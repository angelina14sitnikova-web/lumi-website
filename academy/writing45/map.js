import {BOARD} from '../writing/geometry.js';
import {mark} from '../writing/pictures.js';
import {button,el,reduced,svg} from '../writing/ui.js';

const margin=14;
const viewBox=`0 0 ${BOARD.width} ${BOARD.height}`;
export const regions45={
  top:{x:68,y:40,w:504,h:130}, bottom:{x:68,y:259,w:504,h:132},
  left:{x:43,y:55,w:195,h:320}, right:{x:402,y:55,w:195,h:320},
  center:{x:209,y:112,w:222,h:206}, topLeft:{x:48,y:43,w:196,h:132},
  topRight:{x:402,y:43,w:187,h:132}, bottomLeft:{x:48,y:251,w:196,h:134},
  bottomRight:{x:402,y:251,w:187,h:134}, edgeLeft:{x:36,y:136,w:114,h:162}, edgeRight:{x:492,y:136,w:114,h:162},
};
const labels={sun:'Солнце',flower:'Цветок',tree:'Дерево',star:'Звезда',cloud:'Облако',house:'Домик',circle:'Круг',square:'Квадрат',rectangle:'Прямоугольник',oval:'Овал',triangle:'Треугольник',leaf:'Листочек',boat:'Кораблик',basket:'Корзинка'};
const inside=(p,b)=>p.x>=b.x-margin&&p.y>=b.y-margin&&p.x<=b.x+b.w+margin&&p.y<=b.y+b.h+margin;
const center=b=>({x:b.x+b.w/2,y:b.y+b.h/2});
function figure(name,x,y,size){
  const d=size*.42, fill={circle:'#77b7c8',square:'#dfab63',triangle:'#a690c9',rectangle:'#83b593',oval:'#cc8eac'}[name];
  if(!fill)return mark(name,x,y,size);
  if(name==='circle')return svg('circle',{cx:x,cy:y,r:d,fill,stroke:'#6f536e','stroke-width':3});
  if(name==='oval')return svg('ellipse',{cx:x,cy:y,rx:d,ry:d*.68,fill,stroke:'#6f536e','stroke-width':3});
  if(name==='rectangle')return svg('rect',{x:x-d,y:y-d*.61,width:d*2,height:d*1.22,rx:9,fill,stroke:'#795b59','stroke-width':3});
  if(name==='square')return svg('rect',{x:x-d,y:y-d,width:d*2,height:d*2,rx:9,fill,stroke:'#795b59','stroke-width':3});
  return svg('path',{d:`M${x} ${y-d}L${x+d} ${y+d}H${x-d}Z`,fill,stroke:'#6f536e','stroke-width':3,'stroke-linejoin':'round'});
}
function sheet(){return svg('svg',{viewBox,class:'write-map-sheet','aria-hidden':'true'});}

export function spatialBoard(spec,{finish,resetResult=()=>{},onChange=()=>{},strokes=[],example=false}={}){
  const view=el('section','write-map');
  const layout=el('div','write-map-layout');
  const items=el('div','write-items');
  const workspace=el('button','write-map-workspace');workspace.type='button';
  workspace.setAttribute('aria-label','Рабочий лист. Выбери место на листе.');
  const paper=sheet(), placed=svg('g'), hints=svg('g'), still=svg('g');
  const status=el('p','write-status');status.setAttribute('role','status');
  const controls=el('div','write-controls');
  const choices=[], resolved=new Set(), placements=[];
  let active=0, frame, demoIndex=0, drag;
  const space=piece=>regions45[piece.region]??piece.region;
  const fixed=spec.fixed??[];
  for(const a of fixed)still.append(figure(a.name,a.x,a.y,a.size??80));
  function addGrid(target){
    if(!spec.grid)return;
    const {columns,rows}=spec.grid;
    target.append(svg('rect',{x:40,y:34,width:560,height:362,rx:10,fill:'none',stroke:'#cdbcc5','stroke-width':2}));
    for(let i=1;i<columns;i++)target.append(svg('line',{x1:40+i*560/columns,x2:40+i*560/columns,y1:34,y2:396,stroke:'#dacbd1','stroke-width':2}));
    for(let i=1;i<rows;i++)target.append(svg('line',{x1:40,x2:600,y1:34+i*362/rows,y2:34+i*362/rows,stroke:'#dacbd1','stroke-width':2}));
  }
  addGrid(paper);
  paper.append(still,hints,placed);workspace.append(paper);
  if(spec.sample){
    const sample=sheet();addGrid(sample);
    for(const a of fixed)sample.append(figure(a.name,a.x,a.y,a.size??80));
    for(const a of spec.pieces){const p=center(space(a));sample.append(figure(a.name,p.x,p.y,a.size??78));}
    const reference=el('figure','write-map-reference');reference.append(sample,el('figcaption','','Образец'));layout.append(reference);
  }
  layout.append(workspace);
  function pick(i){
    if(example||resolved.has(i))return;
    active=i;choices.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===i)));
    status.textContent='Выбери место на листе.';
  }
  function hint(){
    if(active<0)return;
    const area=space(spec.pieces[active]);
    hints.replaceChildren(svg('rect',{x:area.x,y:area.y,width:area.w,height:area.h,rx:20,fill:'#bce2db','fill-opacity':'.48',stroke:'#76abac','stroke-width':4,'stroke-dasharray':'12 9'}));
  }
  function drop(i,point){
    if(example||i<0||resolved.has(i))return;
    const piece=spec.pieces[i];
    if(!inside(point,space(piece))){status.textContent='Попробуй соседнюю часть листа.';hint();return;}
    resolved.add(i);choices[i].disabled=true;hints.replaceChildren();
    const placement=figure(piece.name,Math.max(33,Math.min(607,point.x)),Math.max(33,Math.min(397,point.y)),piece.size??74);
    placed.append(placement);
    if(spec.pen56){placements.push({index:i,point,element:placement});onChange(placements.map(({index,point})=>({index,point})));}
    status.textContent='На месте!';
    const next=choices.findIndex((_,index)=>!resolved.has(index));
    if(next<0){active=-1;finish?.();}else{pick(next);status.textContent='На месте! Выбери место для следующей фигуры.';}
  }
  const point=event=>{
    const bounds=paper.getBoundingClientRect();
    return {x:(event.clientX-bounds.left)/bounds.width*BOARD.width,y:(event.clientY-bounds.top)/bounds.height*BOARD.height};
  };
  workspace.addEventListener('click',event=>{if(event.detail)drop(active,point(event));else hint();});
  function show(nextOnly=false){
    cancelAnimationFrame(frame);
    const i=nextOnly?active:demoIndex++%spec.pieces.length;
    if(i<0)return;
    const piece=spec.pieces[i], dest=center(space(piece));
    const start=performance.now();
    function update(now){
      if(!view.isConnected)return;
      const t=reduced()?1:Math.min(1,(now-start)/1050), eased=t*t*(3-2*t);
      hints.replaceChildren(figure(piece.name,52+(dest.x-52)*eased,365+(dest.y-365)*eased,piece.size??74));
      if(t<1)frame=requestAnimationFrame(update);
    }
    frame=requestAnimationFrame(update);
  }
  spec.pieces.forEach((piece,i)=>{
    const control=button('',()=>pick(i));control.dataset.mapPiece=i;
    control.setAttribute('aria-label',labels[piece.name]??piece.name);control.setAttribute('aria-pressed',String(i===0));
    const icon=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});icon.append(figure(piece.name,50,50,83));control.append(icon);
    choices.push(control);items.append(control);
    if(example)control.disabled=true;
    control.addEventListener('pointerdown',event=>{
      if(example||drag||event.button!==0||resolved.has(i))return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      try{control.setPointerCapture(event.pointerId);}catch{}
    });
    control.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      const x=event.clientX-drag.x,y=event.clientY-drag.y;
      if(Math.hypot(x,y)>8)drag.moved=true;
      if(drag.moved)control.style.transform=`translate(${x}px,${y}px)`;
    });
    for(const eventName of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(eventName,event=>{
      if(drag?.id!==event.pointerId)return;
      const moved=drag.moved;drag=null;control.style.transform='';
      if(moved&&eventName==='pointerup'){pick(i);drop(i,point(event));}
    });
  });
  controls.append(button('Показать движение',()=>show(),true),button('Остановить показ',()=>cancelAnimationFrame(frame)));
  if(!example){
    controls.append(button('Подсказка',hint));
    if(spec.pen56)controls.append(button('Отменить размещение',()=>{
      const record=placements.pop();if(!record)return;
      record.element.remove();resolved.delete(record.index);choices[record.index].disabled=false;
      pick(record.index);resetResult();onChange(placements.map(({index,point})=>({index,point})));
    }));
    const keys=el('div','write-map-keys');
    for(const [name,x,y] of [['Слева вверху',145,111],['Вверху',320,105],['Справа вверху',501,111],['У левого края',92,216],['Слева',169,215],['В середине',320,215],['Справа',481,215],['У правого края',549,215],['Внизу',320,328],...(spec.pen56?[['Слева внизу',134,332]]:[]),['Справа внизу',495,324]]){
      keys.append(button(name,()=>drop(active,{x,y})));
    }
    const support=el('details','write-map-support');support.append(el('summary','','Выбрать часть листа кнопкой'),keys);view.append(support);
  }
  view.prepend(items,layout,status,controls);
  if(spec.pen56&&!example&&strokes?.length)queueMicrotask(()=>{
    if(!view.isConnected)return;
    for(const entry of strokes)if(spec.pieces[entry.index]&&entry.point)drop(entry.index,entry.point);
  });
  return {view,destroy(){cancelAnimationFrame(frame);}};
}

export function speechControls(text){
  const view=el('div','write-controls write-speech');
  const note=el('p','write-status');note.setAttribute('role','status');
  const canSpeak=()=>typeof SpeechSynthesisUtterance==='function'&&Boolean(window.speechSynthesis);
  const guidance=()=>{note.textContent='Попроси взрослого прочитать инструкцию вслух.';};
  function stop(){if(canSpeak())window.speechSynthesis.cancel();}
  function speak(){
    stop();
    if(!canSpeak()){guidance();return;}
    const voice=speechSynthesis.getVoices().find(v=>/^ru\b/i.test(v.lang)&&v.localService);
    if(!voice){guidance();return;}
    note.textContent='';
    const message=new SpeechSynthesisUtterance(text);message.voice=voice;message.lang='ru-RU';message.rate=.87;
    message.onerror=event=>{if(!['canceled','interrupted'].includes(event.error))guidance();};
    speechSynthesis.speak(message);
  }
  view.append(button('Прослушать инструкцию',speak),button('Остановить озвучивание',stop),note);
  return {view,stop};
}
