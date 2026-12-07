import {continuation45, spatialDrawing45, traceWriting45} from '../writing45/check.js';
import {createDrawing} from './canvas.js';
import {BOARD,drawnRoute,pathPosition,samplePath,traceProgress} from './geometry.js';
import {mark,polyline} from './pictures.js';
import {button,el,reduced,svg} from './ui.js';

export const paperColors={plain:'#fffdf6',garden:'#f3fbec',clouds:'#f4f2ff',sunshine:'#fff1d8',grid:'#fffdf7',frame:'#fff5ed',rug:'#f7eef8',white:'#ffffff',cream:'#fff2d6',dots:'#fffdf7',stripes:'#fffdf5'};
const colors=[['#437eb5','Синий'],['#bd6885','Розовый'],['#538b73','Зелёный'],['#b96a48','Оранжевый'],['#8664ad','Фиолетовый'],['#a47a20','Жёлтый']];
const tools=[['pencil','Карандаш'],['brush','Кисть'],['wax','Мелок'],['eraser','Ластик']];
const viewBox=`0 0 ${BOARD.width} ${BOARD.height}`;
const circle=(point,r,fill)=>svg('circle',{cx:point.x,cy:point.y,r,fill});

function atPosition(ids,node,point,size){
  node.replaceChildren(mark(ids,point.x,point.y,size));
}

function addMarkers(layer,path,kind){
  if(kind==='points'){
    layer.append(circle(path[0],12,'#c78491'),circle(path.at(-1),12,'#6998aa'));
  }else if(kind==='dots'){
    for(const point of samplePath(path,25)) layer.append(circle(point,4.5,'#bba0b1'));
  }else if(kind!=='sample'&&kind!=='hidden') {
    layer.append(circle(path[0],12,'#d9997c'));
    if(path[0]!==path.at(-1))layer.append(circle(path.at(-1),7,'#6897a4'));
  }
}

export function inkBoard(spec,{finish,resetResult=()=>{},example=false,strokes=[],onChange=()=>{},exportControls}={}){
  const scene=el('section','write-ink');
  const pad=el('div','write-pad ym-hide-content');
  const backdrop=svg('svg',{class:'write-pad-bg',viewBox,'aria-hidden':'true'});
  const canvas=el('canvas','write-ink-canvas ym-hide-content');
  canvas.setAttribute('aria-label','Холст для рисования');
  const overlay=svg('svg',{class:'write-pad-overlay',viewBox,'aria-hidden':'true'});
  const paperArt=svg('g');
  const border=svg('g'), guides=svg('g'), permanent=svg('g'), revealLayer=svg('g'), moving=svg('g'), demo=svg('g');
  const instructions=el('p','write-status');
  instructions.setAttribute('role','status');
  const toolbar=el('div','write-controls write-toolbar');
  const palette=el('div','write-controls write-palette');
  const routeMode=spec.mode==='route';
  const drawingMode=spec.mode==='free';
  const markMode=spec.mode==='marks';
  const landmarks=[...(spec.items??[])];
  const stickerKinds=[['star','Звезда'],['flower','Цветок'],['house','Домик'],['ball','Круг'],['square','Квадрат'],['triangle','Треугольник']];
  const stickers=el('div','write-controls write-stickers');
  const studioTools=spec.type&&drawingMode;
  let sticker=null;
  const corridors=spec.corridors??[];
  const traceCheck=spec.traceCheck,routeCheck=spec.routeCheck??drawnRoute,nextPoint=spec.nextPoint??continuation45;
  const targets=spec.targets??[];
  const templates=routeMode?corridors:targets.map(t=>t.points);
  const styles={tool:'brush',color:spec.color??colors[0][0],width:18};
  let routed=null,frame,step=0,sampleIndex=0,playing=null,assist=false,ink,complete=false;
  let selectedPaper=spec.paper??'plain';
  pad.style.background=paperColors[selectedPaper]??paperColors.plain;
  backdrop.append(paperArt,border,revealLayer,guides,permanent);
  overlay.append(demo,moving);
  pad.append(backdrop,canvas,overlay);
  scene.append(pad,instructions,toolbar);
  const actor=spec.actor??'lumi';
  const actorMark=routeMode?mark(actor,spec.start.x,spec.start.y,74):null;
  if(spec.traveler){const first=targets[0].start;moving.append(mark('lumi',first.x,first.y,62));}
  if(routeMode){
    permanent.append(circle(spec.start,40,'#f3dba6'),circle(spec.end,40,'#cce4de'),actorMark,mark(spec.goal,spec.end.x,spec.end.y,79));
    for(const obstacle of spec.obstacles??[]){
      permanent.append(circle(obstacle,obstacle.r,'#dbe3c4'),mark(obstacle.name??'rock',obstacle.x,obstacle.y,obstacle.r*1.52));
    }
  }
  function setPaper(name){
    selectedPaper=paperColors[name]?name:'plain';
    pad.style.background=paperColors[selectedPaper];
    paperArt.replaceChildren();
    if(selectedPaper==='clouds')paperArt.append(mark('cloud',94,73,110),mark('cloud',537,87,100));
    if(selectedPaper==='garden')paperArt.append(mark('flowerGold',550,352,77),mark('leaf',605,382,71),mark('flower',72,357,70));
    if(selectedPaper==='grid'){
      for(let x=45;x<640;x+=51)paperArt.append(polyline([{x,y:0},{x,y:430}],{stroke:'#e9ded8','stroke-width':2}));
      for(let y=42;y<430;y+=51)paperArt.append(polyline([{x:0,y},{x:640,y}],{stroke:'#e9ded8','stroke-width':2}));
    }
    if(selectedPaper==='frame'||selectedPaper==='rug'){
      for(const inset of [20,32])paperArt.append(svg('rect',{x:inset,y:inset,width:640-inset*2,height:430-inset*2,rx:23,fill:'none',stroke:'#c391ad','stroke-width':3}));
    }
    if(selectedPaper==='sunshine')paperArt.append(mark('sun',526,85,113),mark('cloud',143,87,93));
  }
  setPaper(selectedPaper);
  const added=svg('g');permanent.append(added);
  function drawItems(){added.replaceChildren(...landmarks.map(({name,x,y,size})=>mark(name,x,y,size)));}
  drawItems();
  for(const outline of spec.outlines??[])border.append(polyline(outline,{'stroke':spec.outlineColor??'#d7aebd','stroke-width':spec.area?14:9}));
  if(spec.reference?.length){
    const sample=svg('svg',{viewBox,class:'pen-reference','aria-label':'Образец'});
    sample.append(...spec.reference.map(path=>polyline(path,{stroke:'#775d97','stroke-width':12})));
    const ref=el('figure','pen-reference-pane');ref.append(sample,el('figcaption','','Образец'));
    scene.prepend(ref);
  }
  if(spec.sampleDivider)border.append(polyline(spec.sampleDivider,{stroke:'#d6c2c0','stroke-width':3,'stroke-dasharray':'9 11'}));
  for(const sample of spec.samples??[])border.append(polyline(sample,{stroke:'#a66e90','stroke-width':13}));
  function guide(active=[],lines=[]){
    guides.replaceChildren();
    templates.forEach((path,index)=>{
      const style=routeMode?(spec.guide??'wide'):(targets[index].guide??spec.guide??'wide');
      if(style==='wide'||assist){
        guides.append(polyline(path,{stroke:active[index]?'#b8dfc6':'#eee5d9','stroke-width':routeMode?spec.width*1.68:targets[index].tolerance*(assist?2.16:1.62)}));
      }
      if(spec.type==='connectDots'){
        const dots=targets[index].dots??targets[index].checkpoints;
        const next=nextPoint(lines,targets[index],assist);
        const nearest=dots.findIndex(point=>Math.hypot(point.x-next.x,point.y-next.y)<30);
        dots.forEach((point,i)=>guides.append(circle(point,i===nearest?12:9,i===nearest?'#c3789d':'#83a8b2')));
      }else if(style==='wide'||style==='dots'||style==='points'||assist){
        addMarkers(guides,path,style==='wide'?'wide':style);
      }
      if(spec.type&&(['straightLine','diagonalLine','continuousPath','wave','arc','spiral','loop'].includes(spec.type)||targets[index]?.direction)&&(style==='wide'||assist)){
        const initial=samplePath(path,12);
        const start=path[0], toward=initial[Math.min(3,initial.length-1)];
        const angle=Math.atan2(toward.y-start.y,toward.x-start.x)*180/Math.PI;
        guides.append(svg('path',{d:'M-5-7L5 0L-5 7',transform:`translate(${toward.x} ${toward.y}) rotate(${angle})`,stroke:'#a8796f','stroke-width':4,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}));
      }
      if(!active[index]&&spec.type==='continuousPath'&&lines.length){
        guides.append(circle(nextPoint(lines,targets[index],assist),14,'#68bb9d'));
      }
    });
    if(routeMode&&spec.branches)for(const path of spec.branches)
      guides.append(polyline(path,{stroke:'#eee5d9','stroke-width':spec.width*1.68}));
  }
  guide();
  function reveal(){
    if(!spec.reveal)return;
    pad.classList.add('write-reveal');
    const closed=targets.filter(t=>t.closed).map(t=>polyline(t.points,{fill:'#cadfc4','fill-opacity':'.78'}));
    const rewards=(spec.rewardItems??[]).map(({name,x,y,size})=>mark(name,x,y,size));
    revealLayer.replaceChildren(...closed,...rewards);
    if(!reduced())revealLayer.animate([{opacity:0},{opacity:1}],{duration:680});
  }
  function change(lines){
    if(example)return;
    onChange(lines);
    if(complete){
      complete=false;
      resetResult();
      pad.classList.remove('write-reveal');
      revealLayer.replaceChildren();
    }
    if(playing?.success)stopMotion();
    demo.replaceChildren();
    if(routeMode){
      actorMark.removeAttribute('visibility');
      moving.replaceChildren();
      routed=spec.routeCheck?routeCheck(lines,spec,assist):drawnRoute(lines,{...spec,width:spec.width*(assist?1.22:1)});
      go.hidden=!routed;
      instructions.textContent=routed?'Путь готов. Запусти героя.':lines.length?'Можно продолжить дорожку.':'';
      return;
    }
    if(drawingMode){return;}
    if(markMode){
      const {x,y,w,h}=spec.area;
      const within=p=>p.x>=x-14&&p.x<=x+w+14&&p.y>=y-14&&p.y<=y+h+14;
      const marks=lines.filter(stroke=>{
        const first=stroke.points[0],last=stroke.points.at(-1);
        if(stroke.tool==='eraser'||!first||!last)return false;
        const dx=Math.abs(last.x-first.x),dy=Math.abs(last.y-first.y);
        return within(first)&&within(last)&&dy>=22&&dy<=132&&dy>=dx*(assist?.75:1.22);
      }).length;
      instructions.textContent=marks?'Капельки появляются под облаком.':'Нарисуй короткие штрихи под облаком.';
      if(marks>=spec.count){
        complete=true;
        if(spec.reveal){
          reveal();
          if(!reduced())permanent.animate([{opacity:.55},{opacity:1}],700);
        }
        finish?.();
      }
      return;
    }
    const completed=targets.map(target=>target.region?spatialDrawing45(lines,target,assist):traceCheck?traceCheck(lines,target,assist):target.type?traceWriting45(lines,target,assist).done:traceProgress(lines,target,assist));
    if(spec.ordered){
      let start=0;
      targets.forEach((target,i)=>{
        const offset=lines.slice(start).findIndex(stroke=>traceWriting45([stroke],target,assist).done);
        completed[i]=offset>=0; if(offset>=0)start+=offset+1;
      });
    }
    guide(completed,lines);
    instructions.textContent=lines.length&&!completed.every(Boolean)?'Продолжи линию. Подсказка рядом.':'';
    if(completed.every(Boolean)){
      complete=true;
      reveal();
      if(spec.traveler){
        const target=targets[0];
        const drawn=drawnRoute(lines,{start:target.start,end:target.end,corridors:[target.points],width:target.tolerance*(assist?1.32:1)});
        if(drawn)animateRoute(drawn,true,true);
      }
      finish?.();
    }
  }
  const go=button('В путь',()=>animateRoute(routed,true),true);
  go.hidden=true;
  function stopMotion(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;playing=null;
  }
  function completeRoute(){
    complete=true;
    instructions.textContent='Добрались!';
    finish?.();
  }
  function animateRoute(points,success=false,traveler=false,onEnd){
    if(!points?.length) return;
    stopMotion();
    demo.replaceChildren();
    playing={points,success,onEnd,traveler};
    step=0;
    moving.replaceChildren();
    if(routeMode)actorMark.setAttribute('visibility','hidden');
    let elapsed=0,previous=null;
    function update(t){
      const location=pathPosition(points,t);
      atPosition(routeMode?actor:traveler?'lumi':'pencil',moving,location,routeMode||traveler?69:57);
      if(!routeMode&&!traveler){
        const count=Math.max(1,Math.floor(points.length*t));
        demo.replaceChildren(polyline([...points.slice(0,count),location],{stroke:'#d18eab','stroke-width':12}));
      }
    }
    playing.update=update;
    if(reduced()){update(spec.pen56?1:traveler?1:0);if(spec.pen56&&success&&!traveler)completeRoute();return;}
    const duration=success?2300:2250;
    function draw(now){
      if(!scene.isConnected||!playing)return;
      if(!document.hidden){if(previous!==null)elapsed+=Math.min(65,now-previous);previous=now;}else previous=null;
      const t=Math.min(1,elapsed/duration);
      update(t);
      if(t<1)frame=requestAnimationFrame(draw);
      else {
        stopMotion();
        if(success&&!traveler)completeRoute();
        onEnd?.();
      }
    }
    frame=requestAnimationFrame(draw);
  }
  function nextFrame(){
    if(!playing)return;
    step++;
    playing.update(Math.min(1,step/4));
    if(step>=4){
      const {success,traveler,onEnd}=playing;
      stopMotion();if(success&&!traveler) completeRoute();
      onEnd?.();
    }
  }
  function show(){
    const parts=templates.length?templates:(spec.demoPaths??[]);
    if(!parts.length)return;
    if(example&&spec.type){
      function playPart(i){if(i<parts.length)animateRoute(samplePath(parts[i],11),false,false,()=>playPart(i+1));}
      playPart(0);
    }else animateRoute(samplePath(parts[sampleIndex++%parts.length],11));
  }
  if(templates.length||spec.demoPaths?.length){
    toolbar.append(button('Показать движение',show,true),button('Следующий кадр',nextFrame));
    if(spec.type)toolbar.append(button('Остановить показ',stopMotion));
  }
  if(!example){
    ink=createDrawing(canvas,{strokes,change,fixedWidth:Boolean(spec.type),beforeStroke(point){
      if(!sticker)return false;
      landmarks.push({name:sticker,x:Math.max(28,Math.min(612,point.x)),y:Math.max(28,Math.min(402,point.y)),size:86});
      sticker=null;canvas.classList.remove('is-stamping');drawItems();instructions.textContent='Фигура на листе.';return true;
    }});
    toolbar.append(button('Подсказка',()=>{
      assist=true;if(spec.type&&ink&&!drawingMode)change(ink.read());else guide();
      if(!drawingMode)show();
    }),button('Вернуть штрих',()=>ink.undo()),button('Очистить',()=>{if(!spec.type||window.confirm('Очистить лист?')){ink.clear();if(studioTools){landmarks.splice((spec.items?.length??0)-(spec.insertedCount??0));drawItems();}}}));
    if(routeMode)toolbar.append(go);
    if(spec.pen56&&!drawingMode)toolbar.append(button('Повторить штрих',()=>ink.redo()));
    if(drawingMode){
      scene.insertBefore(palette,pad);
      function select(group,node,settings) {
        ink.setStyle(settings);
        for(const option of group) option.setAttribute('aria-pressed',String(option===node));
      }
      const swatches=el('div','write-controls');
      const moreColors=spec.extraColors??[];
      for(const [color,name] of [...colors,...moreColors]){
        const choice=button('',()=>select(swatches.children,choice,{color,tool:'brush'}));
        choice.style.setProperty('--swatch',color==='rainbow'?'linear-gradient(115deg,#cf678a,#e5b74a,#77ac9b,#698fcd,#9673b6)':color);
        choice.setAttribute('aria-label',name);
        choice.className='write-swatch';
        swatches.append(choice);
      }
      palette.append(swatches);
      const penTools=el('div','write-controls');
      for(const [tool,label] of tools){
        const choice=button(label,()=>select(penTools.children,choice,{tool}));
        penTools.append(choice);
      }
      palette.append(penTools);
      const sizes=el('div','write-controls');
      for(const [width,label] of [[9,'Тонкий'],[18,'Средний'],[32,'Широкий']]){
        const choice=button('',()=>select(sizes.children,choice,{width}));
        choice.setAttribute('aria-label',label);
        choice.style.setProperty('--size',String(width*.67)+'px');
        choice.className='write-width';
        sizes.append(choice);
      }
      palette.append(sizes);
      toolbar.append(button('Повторить штрих',()=>ink.redo()));
      if(studioTools){
        const names=el('div','write-controls');
        for(const [name,label] of [['plain','Чистый лист'],['grid','Крупная сетка'],['frame','Рамка'],['garden','Сад'],['clouds','Небо'],['sunshine','Солнце'],['rug','Коврик']]){
          names.append(button(label,()=>setPaper(name)));
        }
        const header=el('details','write-studio-options');
        header.append(el('summary','','Фон и фигуры'),names,stickers);
        scene.append(header);
        const addStatus=el('p','write-status','Выбери фигуру, затем коснись места на листе.');
        for(const [name,label] of stickerKinds)stickers.append(button(label,()=>{
          sticker=name;canvas.classList.add('is-stamping');instructions.textContent=addStatus.textContent;
        }));
        stickers.append(button('Убрать последнюю фигуру',()=>{
          if(landmarks.length>(spec.items?.length??0)-(spec.insertedCount??0)){landmarks.pop();drawItems();}
        }));
      }
      if(finish)toolbar.append(button('Готово',()=>{complete=true;finish();},true));
    }
    ink.setStyle(styles);
    if(strokes.length&&!drawingMode)queueMicrotask(()=>{if(scene.isConnected)change(strokes);});
  }else{
    canvas.hidden=true;
  }
  const exportBackdrop=()=>{
    const clean=backdrop.cloneNode(true);
    clean.children[2].replaceChildren();clean.children[3].replaceChildren();
    clean.querySelectorAll('image').forEach(image=>image.remove());
    if(spec.sampleDivider||spec.samples?.length){clean.children[1].replaceChildren(...Array.from(border.children).slice(0,spec.outlines?.length??0).map(node=>node.cloneNode(true)));}
    return clean;
  };
  exportControls?.({toolbar,pad,backdrop,exportBackdrop,ink,
    setPaper,readItems:()=>structuredClone(landmarks),
    readPaper:()=>selectedPaper});
  return {view:scene,destroy(){stopMotion();ink?.destroy();}};
}
