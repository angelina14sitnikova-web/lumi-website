import {createDrawing,boardPoint} from '../writing/canvas.js';
import {distance} from '../writing/geometry.js';
import {illustration} from '../writing/hand.js';
import {polyline,mark} from '../writing/pictures.js';
import {button,el,filledCells,gridLines,kitDemo,labelPoint,paintSurface,palette,pieceArt,sampleView,sheet,svg,dot,reduced} from './graphics.js';
import {directions,gridLayout,marks,point,symbols} from './paths.js';
import {check,ruleBoard} from './model.js';

const names={open:'Открытая ладонь',fist:'Кулачок',two:'Два пальца',arc:'Дуга в воздухе',tap:'Касание стола',
  leftHand:'Левая рука',rightHand:'Правая рука',greet1:'Большой и указательный',greet2:'Большой и средний',
  greet3:'Большой и безымянный',greet4:'Большой и мизинец',thumb:'Большой палец',middle:'Средний палец',
  ring:'Безымянный палец',little:'Мизинец'};
const colorLabels={...Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,v[1]])),
  '*':'Звезда',o:'Круг',q:'Квадрат',d:'Точка','':'Пустая клетка'};
const pieceNames={circle:'круг',square:'квадрат',diamond:'ромб',triangle:'треугольник',star:'звезда',
  oval:'овал',petal:'лепесток',bead:'бусина',picture:'часть картинки',brick:'плитка'};
const tintNames={rose:'розовый',blue:'голубой',gold:'жёлтый',sage:'зелёный',lilac:'сиреневый',peach:'персиковый'};
const pieceLabel=p=>p.art===undefined?[tintNames[p.tint],pieceNames[p.shape],Math.round(p.size??58)].join(' '):'Фрагмент картинки '+(p.art+1);
const empty=()=>{};
const area=(label,fn)=>button(label,fn);
const live=()=>{
  const text=el('p','wm-status');
  text.setAttribute('role','status');
  return text;
};
function flip(control,state){control.setAttribute('aria-pressed',String(state));}
function undoBar(undo,clear){
  const u=area('Отменить действие',undo),c=area('Очистить',clear);
  u.dataset.wmUndo='';c.dataset.wmClear='';
  return [u,c];
}
function orderedButtons(actions){
  const bar=el('div','wm-controls');
  bar.append(...actions);
  return bar;
}
export function commandText([key,n]){
  return (['','Одна','Две','Три','Четыре'][n]??n)+' '+(n===1?'клетка':(n<5?'клетки':'клеток'))+' '+directions[key].word;
}
function commands(spec){
  const area=el('div','wm-commands'),visual=el('div','wm-command-list');
  const mode=el('div','wm-controls');
  const adult=el('details','wm-adult'),controls=el('div','wm-controls');
  const instruction=el('p','wm-current-command');
  instruction.setAttribute('aria-live','polite');
  const little=el('span','wm-step-indicator');
  let index=0,modeId='visual',audio;
  const labels=spec.moves.map(commandText);
  const commands=spec.moves.map(([key,n],i)=>{
    const chip=el('span','wm-chip',directions[key].arrow+' '+n);
    chip.title=labels[i];chip.setAttribute('aria-label',labels[i]);
    return chip;
  });
  const hasAudio=spec.commandAudio?.length===spec.moves.length;
  const select=(id)=>{
    modeId=id;index=0;update();
  };
  const modes=[['visual','Стрелки'],['adult','Читает взрослый'],['voice','Слушать запись']].map(([id,label])=>{
    const item=button(label,()=>select(id));
    item.dataset.mode=id;
    if(id==='voice'&&!hasAudio){
      item.disabled=true;item.title='Откроется после добавления записи';
    }
    return item;
  });
  const summary=el('summary','','Инструкция для взрослого');
  const list=el('ol');
  labels.forEach(label=>list.append(el('li','',label)));
  adult.append(summary,el('p','','Прочитайте команды вслух по очереди. Закройте список, когда ребёнок начнёт рисовать.'),list);
  const previous=button('Предыдущая команда',()=>{index--;update();});
  const next=button('Следующая команда',()=>{index++;update();});
  const play=button('Прослушать эту команду',()=>{
    audio?.pause();
    audio=new Audio(spec.commandAudio[index]);void audio.play().catch(()=>{instruction.textContent='Запись не открылась. Можно выбрать стрелки или чтение взрослым.';});
  });
  const stop=button('Остановить звук',()=>audio?.pause());
  function update(){
    audio?.pause();adult.open=false;
    for(const item of modes)flip(item,item.dataset.mode===modeId);
    adult.hidden=modeId!=='adult';
    visual.hidden=modeId!=='visual';
    visual.replaceChildren(...(spec.dictation?[commands[index]]:commands));
    controls.hidden=!spec.dictation&&modeId!=='voice'||modeId==='adult';
    play.hidden=stop.hidden=modeId!=='voice';
    instruction.textContent=modeId==='visual'&&spec.dictation?labels[index]:'';
    play.dataset.audioId=spec.commandIds?.[index]??'';
    previous.disabled=index===0;next.disabled=index===spec.moves.length-1;
    little.textContent=(index+1)+' / '+spec.moves.length;
    return modeId;
  }
  mode.append(...modes);
  controls.append(previous,little,next,play,stop);
  if(spec.dictation)area.append(mode);
  area.append(visual,instruction,controls,adult);
  update();
  return {area,destroy:()=>audio?.pause()};
}
const hatchChoices=[[90,'Вертикально ↕'],[0,'Горизонтально ↔'],[-42,'Наклон вправо ↗'],[42,'Наклон влево ↘']];

function hatchLegend(spec){
  const legend=el('div','wm-command-list');
  const unique=[...new Set(spec.regions.map(r=>r.angle))];
  for(const angle of unique)legend.append(el('span','wm-chip',angle===90?'↕':angle===0?'↔':angle<0?'↗':'↘'));
  return legend;
}

function inkActivity(task,{changed=empty,prior=[],carry}={}){
  const view=el('section','wm-activity wm-ink-area'),paper=el('div','wm-paper ym-hide-content');
  const base=sheet('Лист задания'),foreground=sheet('Карандаш на дорожке');
  const canvas=el('canvas','wm-canvas ym-hide-content');
  const status=live();
  canvas.setAttribute('aria-label','Поле для рисования');
  base.setAttribute('aria-hidden','true');foreground.setAttribute('aria-hidden','true');
  base.classList.add('wm-underlay');foreground.classList.add('wm-foreground');
  paper.append(base,canvas,foreground);
  let spec=task,wide=false,angle=90,drawn=[],revealed=false,chosen=task.colors?'P':'B';
  let actor=null;
  function paint(){
    base.replaceChildren();
    paintSurface(base,spec,{wide,reveal:revealed,matrix:task.carryGrid?carry?.matrix:null});
    for(const stroke of prior)base.append(polyline(stroke.points,{stroke:stroke.color??'#7185a5','stroke-width':5,'stroke-opacity':'.62'}));
    if(spec.type==='hatch'){
      for(const region of spec.regions){
        const edge=region.outline;
        const bounds=edge.reduce((r,p)=>[Math.min(r[0],p.x),Math.min(r[1],p.y),Math.max(r[2],p.x),Math.max(r[3],p.y)],[640,430,0,0]);
        const [left,top,right,bottom]=bounds;
        const c=point((left+right)/2,(top+bottom)/2),a=region.angle*Math.PI/180;
        if(!spec.hideSwatch)base.append(polyline([point(c.x-15*Math.cos(a),c.y-15*Math.sin(a)),
          point(c.x+15*Math.cos(a),c.y+15*Math.sin(a))],{stroke:'#a78db0','stroke-width':3,'stroke-dasharray':'4 4'}));
      }
    }
    if(spec.actor){
      actor=svg('g');foreground.replaceChildren(actor);
      const start=spec.paths[0][0];
      if(spec.actor==='lumi')actor.append(svg('image',{href:'../enchanted-library/assets/lumi-reading.png',x:-35,y:-58,width:70,height:64}));
      else actor.append(mark(spec.actor,0,-12,45));
      actor.setAttribute('transform',`translate(${start.x} ${start.y})`);
    }
  }
  paint();
  function beforeStroke(p){
    if(revealed)return true;
    if(!spec.directed)return false;
    const r=(spec.tolerance??19)*(wide?1.32:1);
    const starts=spec.paths.map(path=>path[0]);
    const resumable=drawn.flatMap(stroke=>stroke.points.slice(-2));
    if([...starts,...resumable].some(q=>distance(p,q)<=r*1.65)){
      status.textContent='';return false;
    }
    status.textContent=drawn.length?'Продолжи от конца линии или от другой отмеченной точки.':'Начни с золотой точки.';
    return true;
  }
  const draw=createDrawing(canvas,{fixedWidth:true,multiPointer:spec.twin,beforeStroke,sampleDistance:1.75,change(strokes){
    drawn=strokes;
    const end=strokes.at(-1)?.points.at(-1)??spec.paths?.[0]?.[0];
    if(actor&&end)actor.setAttribute('transform',`translate(${end.x} ${end.y})`);
    changed();
  }});
  draw.setStyle({width:6.5,color:palette[chosen][0],tool:'pencil'});
  const controls=undoBar(()=>draw.undo(),()=>{draw.clear();status.textContent='';});
  if(spec.type==='trace'||spec.type==='hatch'){
    const assist=area('Шире дорожка',()=>{
      wide=!wide;flip(assist,wide);assist.textContent=wide?'Обычная ширина':'Шире дорожка';paint();changed();
    });
    if(!spec.twin)controls.push(assist);
  }
  if(spec.sample){
    const sample=el('details','wm-sample-box');
    sample.open=true;
    sample.append(el('summary','','Образец'),sampleView(spec.sample));
    view.append(sample);
  }
  const cmd=spec.moves?commands(spec):null;
  if(cmd)view.append(cmd.area);
  if(spec.twin){
    const label=el('p','wm-note','Можно вести обе линии двумя пальцами одновременно. На мышке или стилусом пройди их по очереди.');
    view.append(label);
  }
  if(spec.type==='free'||spec.colors){
    const paintColors=Object.entries(palette).map(([k,[color,name]])=>{
      const swatch=area(name,()=>{chosen=k;paintColors.forEach(item=>flip(item,item.dataset.ink===chosen));draw.setStyle({color});});
      swatch.classList.add('wm-swatch');swatch.style.setProperty('--swatch',color);swatch.dataset.ink=k;flip(swatch,k===chosen);
      return swatch;
    });
    view.append(orderedButtons(paintColors));
  }
  if(spec.type==='hatch'){
    if(spec.chooseAngle){
      const picks=hatchChoices.map(([value,label])=>{
        const item=area(label,()=>{angle=value;spec={...task,regions:task.regions.map(region=>({...region,angle}))};picks.forEach(btn=>flip(btn,Number(btn.dataset.angle)===angle));paint();});
        item.dataset.angle=value;flip(item,value===angle);return item;
      });
      view.append(orderedButtons(picks));
    }else view.append(hatchLegend(spec));
  }
  const getDemo=()=>kitDemo(spec);
  let demo;
  if((spec.paths||spec.type==='hatch')&&!spec.dictation){
    const demoHost=el('div','wm-inline-demo');
    const show=area('Повторить демонстрацию',()=>{
      demo?.destroy();demoHost.replaceChildren();
      demo=getDemo();
      const close=area('Закрыть показ',()=>{demo.destroy();demoHost.replaceChildren();});
      demoHost.append(demo.graphic,orderedButtons([area('Пауза / продолжить',()=>demo.pause()),close]));
    });
    view.append(demoHost);
    controls.push(show);
  }
  view.append(paper,orderedButtons(controls),status);
  return {view,read:()=>({strokes:draw.read(),wide,angle}),
    win(){revealed=Boolean(spec.dictation);if(revealed)paint();},
    rest(){cmd?.destroy();demo?.destroy();},
    destroy(){draw.destroy();cmd?.destroy();demo?.destroy();},
  };
}

function selectedCells(task,changed){
  const view=el('section','wm-activity wm-grid-work'), status=live();
  const graphic=sheet('Поле из клеток');graphic.setAttribute('role','group');graphic.classList.add('wm-mobile-grid');
  const grid=gridLayout(task.cols,task.rows,true);
  const {x,y,step}=grid;
  graphic.setAttribute('viewBox',[x-9,y-16,step*task.cols+18,step*task.rows+32].join(' '));
  const fill=svg('g'), buttons=svg('g');
  const history=[];
  const blank=()=>Array.from({length:task.rows},()=>Array(task.cols).fill(''));
  let matrix=blank();
  const kinds=(task.free?Object.keys(palette):[...new Set(task.matrix.flat().filter(Boolean))]);
  let color=kinds[0];
  const options=el('div','wm-controls wm-colors');
  const sample=sheet('Образец рисунка по клеткам');
  sample.classList.add('wm-mini-grid');
  const available=[...kinds,''];
  const swatches=available.map(kind=>{
    const label=kind?colorLabels[kind]:'Ластик';
    const node=area(label,()=>{color=kind;for(const swatch of swatches)flip(swatch,swatch.dataset.cellColor===color);});
    node.classList.add('wm-swatch');node.style.setProperty('--swatch',palette[kind]?.[0]??'#f1e6f4');
    node.dataset.cellColor=kind;flip(node,color===kind);return node;
  });
  options.append(...swatches);
  if(task.sample&&!task.highlight){
    gridLines(sample,task.cols,task.rows);
    filledCells(sample,task,task.matrix);
    const example=el('details','wm-sample-box');example.open=true;
    example.append(el('summary','','Образец'),sample);
    view.append(example);
  }
  if(!task.highlight)view.append(options);
  const marks=svg('g');
  gridLines(graphic,task.cols,task.rows);
  if(task.mirror){
    graphic.append(svg('line',{x1:x+task.cols/2*step,x2:x+task.cols/2*step,y1:y-14,y2:y+task.rows*step+14,stroke:'#9a84bd','stroke-width':3,'stroke-dasharray':'5 5'}));
    filledCells(marks,task,task.matrix.map(row=>row.map((v,i)=>i<task.cols/2?v:'')));
    matrix=task.matrix.map(row=>row.map((v,i)=>i<task.cols/2?v:''));
  }
  if(task.highlight)filledCells(marks,task,task.matrix,{dim:true});
  graphic.append(marks,fill,buttons);
  const initial=structuredClone(matrix);
  function paint(){
    fill.replaceChildren();
    filledCells(fill,task,matrix);
    for(const cell of buttons.children){
      const [r,c]=cell.dataset.wmCell.split(',').map(Number);
      cell.setAttribute('aria-label',`Ряд ${r+1}, клетка ${c+1}. ${colorLabels[matrix[r][c]]}`);
      cell.setAttribute('aria-pressed',String(Boolean(matrix[r][c])));
    }
    changed();
  }
  for(let r=0;r<task.rows;r++)for(let c=0;c<task.cols;c++){
    const p=grid.at(c,r);
    if(task.mirror&&c<task.cols/2)continue;
    const cell=svg('rect',{x:p.x+1,y:p.y+1,width:step-2,height:step-2,rx:4,fill:'transparent',role:'button',tabindex:0});
    cell.dataset.wmCell=[r,c];cell.classList.add('wm-hit');
    function act(){
      history.push(structuredClone(matrix));
      matrix[r][c]=matrix[r][c]===color?'':color;
      paint();
    }
    cell.addEventListener('click',act);
    cell.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();act();}});
    buttons.append(cell);
  }
  const undo=()=>{if(history.length){matrix=history.pop();paint();}};
  const clear=()=>{history.push(structuredClone(matrix));matrix=structuredClone(initial);paint();};
  paint();
  view.append(graphic,orderedButtons(undoBar(undo,clear)),status);
  return {view,read:()=>({matrix:structuredClone(matrix)}),destroy:empty};
}

function handIcon(name){
  const wrap=el('span','wm-hand-icon');
  const arm=illustration();
  wrap.append(arm.sheet);
  const hit=name.match(/^greet([1-4])$/);
  arm.motion(hit?'greet':name==='leftHand'||name==='rightHand'?'tap':name,hit?Number(hit[1]):-1);
  if(name==='leftHand')wrap.classList.add('wm-left-palm');
  return wrap;
}
function handAnimation(spec){
  const graphic=el('div','wm-hand-demo'),poses=el('div','wm-pose-pair'),label=el('p','wm-pose-name');
  const hand=illustration(),partner=spec.both?illustration():null;
  poses.append(hand.sheet);
  if(partner){partner.sheet.classList.add('wm-other-hand');poses.append(partner.sheet);}
  graphic.append(poses,label);
  let index=0,timer=null,paused=false;
  function display(){
    const move=spec.moves[index],hit=move.match(/^greet([1-4])$/),finger=hit?Number(hit[1]):-1;
    const motion=hit?'greet':move==='arc'?'open':move;
    hand.motion(spec.alternate&&index%2?'open':motion,finger);
    partner?.motion(spec.alternate&&index%2===0?'open':motion,finger);
    hand.sheet.classList.toggle('wm-table-tap',move==='tap'&&(!spec.alternate||index%2===0));
    partner?.sheet.classList.toggle('wm-table-tap',move==='tap'&&(!spec.alternate||index%2===1));
    poses.classList.toggle('wm-air-arc',move==='arc');
    label.textContent=spec.alternate&&move==='tap'?(index%2===0?'Левая рука':'Правая рука'):names[move];
    if(index<spec.moves.length-1&&!paused)timer=setTimeout(()=>{index++;display();},reduced()?950:1500);
  }
  function stop(){clearTimeout(timer);hand.destroy();partner?.destroy();poses.classList.remove('wm-air-arc');}
  const replay=()=>{stop();index=0;paused=false;display();};
  replay();
  return {graphic,replay,pause(){paused=!paused;if(paused)stop();else display();},destroy:stop};
}

function handActivity(spec,changed){
  const view=el('section','wm-activity'),demo=handAnimation(spec);
  let tried=false;
  const done=button('Я попробовал',()=>{tried=true;done.textContent='Получилось попробовать';flip(done,true);changed(true);},true);
  done.dataset.wmTried='';
  view.append(demo.graphic,orderedButtons([area('Повторить демонстрацию',demo.replay),area('Пауза / продолжить',demo.pause),done]));
  return {view,read:()=>({tried}),rest:demo.destroy,destroy:demo.destroy};
}
function orderedActivity(task,changed){
  const view=el('section','wm-activity'),answer=el('div','wm-hand-cards'),options=el('div','wm-hand-cards'),sample=el('div','wm-hand-cards wm-order-sample');
  let order=[],tried=false;
  const cards=[...new Set(task.items)].sort();
  for(const name of task.items){
    const face=el('span','wm-pose-card');
    face.append(handIcon(name),el('span','',names[name]));sample.append(face);
  }
  const done=task.offscreen?button('Я попробовал',()=>{tried=true;flip(done,true);changed(true);},true):null;
  if(done){done.dataset.wmTried='';done.hidden=true;}
  function paint(){
    answer.replaceChildren(...task.items.map((_,i)=>{
      const item=area(order[i]?names[order[i]]:'Свободное место',()=>{
        if(i<order.length){order.splice(i,1);tried=false;paint();changed();}
      });
      item.classList.add('wm-pose-card');if(order[i])item.prepend(handIcon(order[i]));
      return item;
    }));
    if(done){done.hidden=!task.items.every((name,i)=>name===order[i]);flip(done,tried);}
  }
  for(const name of cards){
    const item=area(names[name],()=>{if(order.length<task.items.length){order.push(name);tried=false;paint();changed();}});
    item.dataset.wmOrder=name;item.classList.add('wm-pose-card');item.prepend(handIcon(name));options.append(item);
  }
  paint();
  view.append(sample,answer,options,orderedButtons(undoBar(()=>{order.pop();tried=false;paint();changed();},
    ()=>{order=[];tried=false;paint();changed();})));
  if(done)view.append(done);
  return {view,read:()=>({order:[...order],tried}),destroy:empty};
}

function touching(task,changed){
  const view=el('section','wm-activity'),graphic=sheet('Светящиеся точки'),status=live();
  graphic.setAttribute('role','group');
  let order=[];
  const circles=task.points.map((p,i)=>{
    const group=svg('g',{role:'button',tabindex:0,'aria-label':'Точка '+(i+1),'data-wm-tap':i,class:'wm-hit'});
    group.append(dot(p,30,'transparent'));
    labelPoint(group,p,i+1);
    const action=()=>{
      if(i!==order.length){
        status.textContent='Посмотри, какая точка светится сейчас.';
        return;
      }
      order.push(i);paint();changed();
    };
    group.addEventListener('click',action);
    group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});
    graphic.append(group);
    return group;
  });
  function paint(){
    status.textContent='';
    circles.forEach((g,i)=>{g.classList.toggle('wm-glow',i===order.length);g.classList.toggle('wm-touched',i<order.length);});
  }
  paint();
  view.append(graphic,status,orderedButtons(undoBar(()=>{order.pop();paint();changed();},()=>{order=[];paint();changed();})));
  return {view,read:()=>({order:[...order]}),destroy:empty};
}

function mosaicActivity(task,changed){
  const view=el('section','wm-activity'),graphic=sheet('Места для деталей'),bar=el('div','wm-pieces'),status=live();
  graphic.setAttribute('role','group');graphic.classList.add('wm-mosaic-board');
  const ghosts=svg('g'),ready=svg('g'),hits=svg('g'),placed=Array(task.pieces.length).fill(null),history=[];
  let chosen=null,drag=null;
  for(const path of task.given??[])graphic.append(polyline(path,{stroke:'#9f83b3','stroke-width':4}));
  graphic.append(ghosts,ready,hits);
  const shuffle=task.pieces.map((_,i)=>i).sort((a,b)=>(a*17%19)-(b*17%19));
  const controls=shuffle.map(i=>{
    const part=task.pieces[i],art=svg('svg',{viewBox:'-68 -68 136 136','aria-hidden':'true'});
    const control=area('',()=>{chosen=chosen===i?null:i;paint();});
    art.append(pieceArt({...part,x:0,y:0}));control.append(art);
    control.setAttribute('aria-label',pieceLabel(part));control.dataset.wmPiece=i;control.classList.add('wm-piece');
    control.addEventListener('pointerdown',event=>{
      if(event.button!==0||control.disabled)return;
      drag={i,x:event.clientX,y:event.clientY,id:event.pointerId,moved:false};
      try{control.setPointerCapture(event.pointerId);}catch{}
    });
    control.addEventListener('pointermove',event=>{
      if(event.pointerId!==drag?.id)return;
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8&&!drag.moved)return;
      drag.moved=true;
      const at=boardPoint(graphic.getBoundingClientRect(),event.clientX,event.clientY);
      ready.querySelector('.wm-drag')?.remove();
      const proxy=pieceArt({...part,...at});proxy.classList.add('wm-drag');ready.append(proxy);
    });
    control.addEventListener('pointerup',event=>{
      if(event.pointerId!==drag?.id)return;
      const moved=drag.moved;drag=null;
      ready.querySelector('.wm-drag')?.remove();
      if(!moved)return;
      const dest=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-wm-slot]');
      if(dest){chosen=i;put(Number(dest.dataset.wmSlot));}
      else {chosen=i;paint();}
    });
    control.addEventListener('pointercancel',()=>{drag=null;ready.querySelector('.wm-drag')?.remove();});
    bar.append(control);return control;
  });
  function put(slot){
    if(chosen===null&&placed[slot]===null){status.textContent='Сначала выбери деталь внизу.';return;}
    history.push([...placed]);placed[slot]=chosen;chosen=null;status.textContent='';paint();changed();
  }
  task.pieces.forEach((part,i)=>{
    ghosts.append(pieceArt(part,{ghost:true}));
    const target=svg('rect',{x:part.x-Math.max((part.size??50)/2,26),y:part.y-27,width:Math.max(part.size??56,52),height:54,fill:'transparent',
      tabindex:0,role:'button','aria-label':'Место '+(i+1)+' · '+pieceLabel(part),class:'wm-hit','data-wm-slot':i});
    target.addEventListener('click',()=>put(i));
    target.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();put(i);}});
    hits.append(target);
  });
  function paint(){
    ready.replaceChildren();
    placed.forEach((id,i)=>{if(id!==null)ready.append(pieceArt({...task.pieces[id],x:task.pieces[i].x,y:task.pieces[i].y}));});
    for(const control of controls){
      const i=Number(control.dataset.wmPiece);
      control.disabled=placed.includes(i);flip(control,chosen===i);
    }
  }
  paint();
  view.append(el('p','wm-note','Перетащи деталь или выбери её и коснись нужного места.'),graphic,bar,status,orderedButtons(undoBar(()=>{
    if(history.length){placed.splice(0,placed.length,...history.pop());chosen=null;paint();changed();}
  },()=>{history.push([...placed]);placed.fill(null);chosen=null;paint();changed();})));
  return {view,read:()=>({slots:[...placed]}),destroy:empty};
}

function makeRule(task,options){
  const view=el('section','wm-activity'),choices=el('div','wm-controls wm-rule-picks'),host=el('div'),selection=el('p','wm-note');
  let rule=[],board;
  const picks=task.choices.map(name=>{
    const option=area(symbols[name],()=>{
      if(rule.includes(name))rule=rule.filter(item=>item!==name);
      else if(rule.length<task.size)rule.push(name);
      show();options.changed();
    });
    option.dataset.wmRule=name;option.classList.add('wm-mark-button');
    const icon=svg('svg',{viewBox:'-50 -86 100 172','aria-hidden':'true'});
    icon.append(polyline(marks[name],{stroke:'#75639b','stroke-width':6}));
    option.prepend(icon);choices.append(option);return option;
  });
  function show(){
    for(const pick of picks)flip(pick,rule.includes(pick.dataset.wmRule));
    selection.textContent=rule.length?rule.map(name=>symbols[name]).join(' → '):'Выбери элементов: '+task.size;
    board?.destroy();host.replaceChildren();
    if(rule.length===task.size){
      board=inkActivity({...ruleBoard(task,rule),frame:task.frame,colors:task.colors},options);
      host.append(board.view);
    }
  }
  show();view.append(choices,selection,host);
  return {view,read:()=>({...board?.read(),rule:[...rule]}),destroy(){board?.destroy();}};
}
function staged(task,options){
  const view=el('section','wm-activity wm-stages'),status=live(),heading=el('h4','wm-step-label'),host=el('div');
  const parts=[];
  const overview=el('ol','wm-page-overview');
  const areaLabels=['Образец','Орнамент','Клетки','Мой рисунок'];
  const slots=task.page?areaLabels.map(label=>{
    const slot=el('li','wm-page-area');slot.append(el('span','',label));overview.append(slot);return slot;
  }):[];
  function updateOverview(){
    slots.forEach((slot,i)=>{
      slot.classList.toggle('wm-area-completed',i<parts.length);
      if(i===parts.length)slot.setAttribute('aria-current','step');
      else slot.removeAttribute('aria-current');
      const answer=parts[i],part=task.parts[i];
      if(!answer||slot.querySelector('svg'))return;
      const preview=sheet('Выполнено: '+areaLabels[i]);
      if(answer.matrix){gridLines(preview,part.cols,part.rows);filledCells(preview,part,answer.matrix);}
      else for(const stroke of answer.strokes??[])preview.append(polyline(stroke.points,{stroke:stroke.color,'stroke-width':9}));
      slot.append(preview);
    });
  }
  let board;
  function show(){
    board?.destroy();
    const index=parts.length,spec=task.parts[index];
    heading.textContent=(index+1)+' / '+task.parts.length+' · '+spec.prompt;
    updateOverview();
    let prior=[];
    if(index>0&&task.prompt==='Картина великого мастера')prior=parts.flatMap(part=>part.strokes??[]);
    const btn=button(index===task.parts.length-1?'Проверить последний шаг':'Проверить и продолжить',()=>{
      const answer=board.read();
      if(!check(spec,answer)){status.textContent='Посмотри ещё раз на образец и продолжай в своём темпе.';return;}
      parts.push(answer);status.textContent='';
      if(parts.length<task.parts.length){show();heading.tabIndex=-1;heading.focus({preventScroll:true});}
      else{updateOverview();view.classList.add('wm-success');btn.disabled=true;board.win?.();options.changed(true);}
    },true);
    btn.dataset.wmPart='';
    board=activity(spec,{changed:(direct)=>{if(direct&&spec.type==='hand')btn.click();},carry:parts[index-1],prior});
    host.replaceChildren(board.view,status,btn);
  }
  if(task.page)view.append(overview);
  view.append(heading,host);show();
  return {view,read:()=>({parts:structuredClone(parts)}),rest(){board?.rest?.();},destroy(){board?.destroy();}};
}

export function activity(task,options={}){
  const settings={changed:empty,...options};
  if(task.type==='hand')return handActivity(task,settings.changed);
  if(task.type==='order')return orderedActivity(task,settings.changed);
  if(task.type==='tap')return touching(task,settings.changed);
  if(task.type==='mosaic')return mosaicActivity(task,settings.changed);
  if(task.type==='grid')return selectedCells(task,settings.changed);
  if(task.type==='rule')return makeRule(task,settings);
  if(task.type==='steps')return staged(task,settings);
  return inkActivity(task,settings);
}

export function demonstration(spec){
  if(spec.type==='hand')return handAnimation(spec);
  if(spec.type==='order'){
    const graphic=el('div','wm-hand-cards wm-card-demo');
    const cards=spec.items.map(name=>{
      const face=el('div','wm-pose-card');face.append(handIcon(name),el('span','',names[name]));return face;
    });
    graphic.append(...cards);
    function replay(){cards.forEach((card,i)=>{card.getAnimations().forEach(a=>a.cancel());if(!reduced())card.animate([{opacity:.32,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,delay:i*410,fill:'both'});});}
    replay();
    return {graphic,replay,pause(){for(const a of graphic.getAnimations({subtree:true}))a.playState==='paused'?a.play():a.pause();},destroy(){for(const a of graphic.getAnimations({subtree:true}))a.cancel();}};
  }
  if(spec.type==='grid'||spec.type==='mosaic'){
    const graphic=sheet(spec.type==='grid'?'Пример на клетках':'Сборка деталей'),later=svg('g');
    function replay(){
      later.replaceChildren();
      if(spec.type==='grid'){
        const grid=gridLayout(spec.cols,spec.rows,true);
        const first=spec.matrix.flat().findIndex(Boolean);
        if(spec.lesson==='border'){
          const {x,y}=grid.at(first%spec.cols,Math.floor(first/spec.cols)),s=grid.step;
          later.append(svg('rect',{x,y,width:s,height:s,rx:5,fill:'#fff3d4',stroke:'#c19858','stroke-width':5}));
          [point(x,y),point(x+s,y),point(x+s,y+s),point(x,y+s)].forEach(p=>later.append(dot(p,9,'#c29b5d')));
        }else if(spec.lesson!=='reveal')filledCells(later,spec,spec.matrix);
        if(spec.lesson==='line')later.append(polyline([grid.at(1,2),grid.at(3.5,6),grid.at(6,2)],{stroke:'#76639b','stroke-width':4}));
        [...later.children].forEach((shape,i)=>{
          if(!reduced())shape.animate([{opacity:0},{opacity:1}],{duration:430,delay:i*170,fill:'both'});
        });
      }else spec.pieces.forEach((piece,i)=>{
        const holder=svg('g');holder.append(pieceArt(piece));later.append(holder);
        if(!reduced())holder.animate([{transform:'translateY(85px)',opacity:0},{transform:'translateY(0)',opacity:1}],
          {duration:650,delay:i*240,fill:'both',easing:'ease-out'});
      });
    }
    if(spec.type==='grid'){
      const ruling=svg('g');gridLines(ruling,spec.cols,spec.rows);graphic.append(ruling);
      if(spec.lesson==='reveal'){
        const drawGrid=()=>{
          [...ruling.children].forEach((line,i)=>{
            line.getAnimations().forEach(animation=>animation.cancel());
            if(!reduced())line.animate([{opacity:0},{opacity:1}],{duration:500,delay:i*155,fill:'both'});
          });
        };
        graphic.append(later);drawGrid();
        return {graphic,replay:drawGrid,pause(){for(const a of graphic.getAnimations({subtree:true}))a.playState==='paused'?a.play():a.pause();},
          destroy(){for(const a of graphic.getAnimations({subtree:true}))a.cancel();}};
      }
    }
    else for(const piece of spec.pieces)graphic.append(pieceArt(piece,{ghost:true}));
    graphic.append(later);replay();
    return {graphic,replay,pause(){for(const a of graphic.getAnimations({subtree:true}))a.playState==='paused'?a.play():a.pause();},
      destroy(){for(const a of graphic.getAnimations({subtree:true}))a.cancel();}};
  }
  return kitDemo(spec);
}
