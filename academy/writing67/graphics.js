import {mark,polyline} from '../writing/pictures.js';
import {distance,pathPosition} from '../writing/geometry.js';
import {button,el,reduced,svg} from '../writing/ui.js';
import {gridLayout,point} from './paths.js';
import {hatchSample} from './model.js';

export const palette={
  R:['#ce667a','Красный'],B:['#598bbf','Синий'],Y:['#ddae48','Жёлтый'],
  G:['#659a74','Зелёный'],P:['#9e77b7','Фиолетовый'],O:['#cf925d','Оранжевый'],
};
const tints={rose:'#de8fa1',blue:'#7badd0',gold:'#e9bf6e',sage:'#8eb491',lilac:'#b49acd',peach:'#e3a081'};
export const mascot='../enchanted-library/assets/lumi-reading.png';
let ids=0;
export function sheet(label='Графический лист'){
  return svg('svg',{viewBox:'0 0 640 430',role:'img','aria-label':label,class:'wm-sheet'});
}
const line=(x,y,x2,y2,attributes={})=>svg('line',{x1:x,y1:y,x2,y2,...attributes});
export const dot=(p,r,fill,attrs={})=>svg('circle',{cx:p.x,cy:p.y,r,fill,...attrs});
const text=(p,content,attributes={})=>{
  const label=svg('text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'central',...attributes});
  label.textContent=content;
  return label;
};
export function gridLines(layer,cols,rows,origin=gridLayout(cols,rows,true)){
  const {x,y,step}=origin, attributes={stroke:'#d6e0e9','stroke-width':2};
  for(let i=0;i<=cols;i++)layer.append(line(x+i*step,y,x+i*step,y+rows*step,attributes));
  for(let i=0;i<=rows;i++)layer.append(line(x,y+i*step,x+cols*step,y+i*step,attributes));
}
export function filledCells(layer,board,matrix,{active=false,dim=false}={}){
  const grid=gridLayout(board.cols,board.rows,true),{step}=grid;
  matrix.forEach((row,r)=>row.forEach((kind,c)=>{
    if(!kind)return;
    const {x,y}=grid.at(c,r),at=point(x+step/2,y+step/2);
    if(palette[kind]){
      layer.append(svg('rect',{x:x+2,y:y+2,width:step-4,height:step-4,rx:Math.min(7,step*.12),
        fill:palette[kind][0],opacity:dim?.4:1,class:active?'wm-cell-pop':''}));
    }else{
      const names={'*':'star',o:'ball',q:'square'};
      layer.append(kind==='d'?dot(at,7,'#557db0'):mark(names[kind],at.x,at.y,step*.78));
    }
  }));
}
function arrow(layer,path,ratio=.4){
  const a=pathPosition(path,ratio),b=pathPosition(path,ratio+.053);
  const rotate=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  layer.append(svg('path',{d:'M-10 -7 L0 0 L-10 7',transform:`translate(${a.x} ${a.y}) rotate(${rotate})`,
    stroke:'#76539a','stroke-width':3.7,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}));
}
export function labelPoint(layer,p,n){
  layer.append(dot(p,13,'#fff5d5',{stroke:'#ad8650','stroke-width':2}),text(p,n,{'font-size':16,fill:'#513d34','font-weight':700}));
}
const outline=(path,style={})=>polyline(path,{stroke:'#8993ab','stroke-width':3.2,...style});
const regular=(n,r,offset=-Math.PI/2)=>Array.from({length:n+1},(_,i)=>point(r*Math.cos(offset+2*Math.PI*i/n),r*Math.sin(offset+2*Math.PI*i/n)));

export function pieceArt(piece,{ghost=false}={}){
  const n=piece.size??58,fill=tints[piece.tint],stroke=ghost?'#aab7bf':'#675874',x=piece.x??0,y=piece.y??0;
  const g=svg('g',{transform:`translate(${x} ${y}) rotate(${piece.turn??0})`});
  if(piece.shape==='picture'){
    const id='wm-clip-'+ids++,column=piece.art%3,r=Math.floor(piece.art/3),crop=n/2;
    const clip=svg('clipPath',{id});
    clip.append(svg('rect',{x:-crop,y:-crop,width:n,height:n}));
    const inner=svg('g',{'clip-path':`url(#${id})`});
    inner.append(svg('rect',{x:-crop,y:-crop,width:n,height:n,fill:'#f1e7f2'}));
    const picture=svg('g',{transform:`translate(${(1-column)*n} ${(1-r)*n})`});
    picture.append(mark('cloud',-50,-75,87),mark('sun',69,-62,61),mark('house',2,14,140),mark('flower',-76,77,66),mark('tree',77,41,85),mark('leaf',9,79,77));
    inner.append(picture);
    g.append(clip,inner,svg('rect',{x:-crop,y:-crop,width:n,height:n,fill:'none',stroke:'#c2b9c9','stroke-width':1.4}));
    if(ghost)g.setAttribute('opacity','.28');
    return g;
  }
  const opts={fill:ghost?'#f0eef1':fill,stroke,'stroke-width':ghost?2:2.5};
  switch(piece.shape){
    case 'circle':case 'bead':g.append(dot(point(0,0),n/2,opts.fill,opts));break;
    case 'oval':case 'petal':g.append(svg('ellipse',{rx:n*(piece.shape==='petal'?.44:.37),ry:n*(piece.shape==='petal'?.73:.51),...opts}));break;
    case 'triangle':case 'diamond':g.append(polyline(regular(piece.shape==='triangle'?3:4,n*.58),opts));break;
    case 'star':g.append(polyline(regular(10,n*.61).map((p,i)=>i%2?point(p.x*.48,p.y*.48):p),opts));break;
    default:g.append(svg('rect',{x:-n*.5,y:-n*.43,width:n,height:piece.shape==='brick'?38:n*.86,rx:7,...opts}));break;
  }
  if(piece.shape==='bead')g.append(dot(point(0,0),n*.16,'#fff9e9',{stroke,'stroke-width':1.5}));
  if(!ghost)g.append(svg('ellipse',{cx:-n*.16,cy:-n*.19,rx:n*.13,ry:n*.057,fill:'#fff',opacity:'.6'}));
  else g.append(dot(point(0,0),Math.min(7,n*.13),fill));
  return g;
}

export function paintSurface(layer,spec,{wide=false,print=false,reveal=false,matrix=null,demonstration=false}={}){
  if(spec.grid)gridLines(layer,spec.grid.cols,spec.grid.rows);
  if(spec.uniformGrid){
    const step=spec.uniformGrid;
    gridLines(layer,10,5,{x:60,y:89,step});
  }
  const lines=spec.lines??(spec.lined?[148,278]:[]);
  for(const [i,y] of lines.entries())layer.append(line(34,y,606,y,{stroke:i%2?'#c3cfdc':'#d2c9e2','stroke-width':2.5}));
  if(spec.axis)layer.append(line(320,35,320,394,{stroke:'#a5a1bc','stroke-width':3,'stroke-dasharray':'7 7'}));
  if(matrix)filledCells(layer,spec.grid,matrix);
  for(const path of spec.given??[])layer.append(outline(path,{stroke:'#7185a5','stroke-width':4}));
  if(spec.region)layer.append(outline(spec.region,{'stroke-dasharray':'5 5'}));
  if(spec.areas)for(const path of spec.areas)layer.append(outline(path,{'stroke-dasharray':'5 5',opacity:.65}));
  if(spec.frame)layer.append(svg('rect',{x:38,y:121,width:564,height:190,rx:20,fill:'none',stroke:'#d9af67','stroke-width':3}));
  if(spec.lumi)layer.append(svg('image',{href:mascot,x:238,y:134,width:164,height:157}));
  for(const region of spec.regions??[])layer.append(outline(region.outline,{stroke:'#82999a','stroke-width':wide?17:5,'stroke-opacity':wide?.45:1}));
  for(const obstacle of spec.obstacles??[])layer.append(mark('rock',obstacle.x,obstacle.y,50));
  if(!spec.paths)return;
  if(spec.segment)for(let i=0;i<spec.paths.length;i+=spec.segment){
    const group=spec.paths.slice(i,i+spec.segment),xs=group.flat().map(p=>p.x);
    layer.append(svg('rect',{x:Math.min(...xs)-10,y:129,width:Math.max(...xs)-Math.min(...xs)+20,height:176,rx:13,fill:'none',stroke:'#dab675','stroke-width':2}));
  }
  spec.paths.forEach((path,i)=>{
    const guided=(spec.guide!==false&&!spec.dots)||reveal;
    if(guided){
      if(spec.wide)layer.append(outline(path,{stroke:wide?'#ded5ec':'#eee5f2','stroke-width':(spec.tolerance??19)*(wide?2.45:1.75)}));
      layer.append(outline(path,{stroke:reveal?'#a27c39':'#a0aecc','stroke-width':reveal?5:3,'stroke-dasharray':reveal?'none':'6 5'}));
    }
    if(spec.slots&&!guided)layer.append(line(spec.slots[i]-7,(spec.lines?.[i<3?1:3]??281)+6,spec.slots[i]+7,(spec.lines?.[i<3?1:3]??281)+6,{stroke:'#b9bfd0','stroke-width':2}));
    if(spec.anchors)for(let j=0;j<5;j++)layer.append(dot(path[Math.round(j*(path.length-1)/4)],j===0?6:5,'#c7bacf'));
    if(spec.dots)path.forEach((p,j)=>labelPoint(layer,p,j+1));
    if((spec.directed||spec.wide)&&!spec.dots){
      layer.append(dot(path[0],10,'#f8cb78',{stroke:'#a27c39','stroke-width':2}));
      if(!spec.moves){
        if(!guided||reveal||spec.wide)layer.append(dot(path.at(-1),7,'#b4d2bc',{stroke:'#6f9c82','stroke-width':1.5}));
        if(spec.directed)arrow(layer,path);
      }
    }
    if(spec.ends&&i===0){
      const [a,b]=spec.ends;
      layer.append(mark(a,path[0].x,path[0].y-29,52),mark(b==='castle'?'house':b,path.at(-1).x,path.at(-1).y-31,57));
    }
  });
  if(print&&spec.type==='hatch'){
    const example=hatchSample(spec.regions[0])[0];
    if(example)layer.append(outline(example,{stroke:'#818181','stroke-width':2,'stroke-dasharray':'6 6'}));
  }
}

export function kitDemo(spec){
  const graphic=sheet('Наглядное движение карандаша');
  if(spec.sample){
    const sample=svg('g',{transform:'translate(415 14) scale(.29)'});
    sample.append(svg('rect',{width:640,height:430,rx:28,fill:'#fff4dc',stroke:'#d9ac64','stroke-width':4}));
    for(const path of spec.sample)sample.append(outline(path,{stroke:'#535e89','stroke-width':6}));
    graphic.append(sample);
  }
  const surface=svg('g');
  paintSurface(surface,spec,{demonstration:true});
  graphic.prepend(surface);
  const paths=spec.type==='hatch'?spec.regions.flatMap(hatchSample):spec.paths??[];
  if(spec.lesson==='anchors')surface.classList.add('wm-anchor-glow');
  if(spec.lesson==='axis'||spec.lesson==='outline'||spec.lesson==='anchors'){
    const paths=surface.querySelectorAll('path,line');
    for(const [index,path] of [...paths].entries())path.style.animationDelay=(index*90)+'ms';
    surface.classList.add('wm-intro-outline');
    return {graphic,replay:()=>{surface.classList.remove('wm-intro-outline');void surface.getBoundingClientRect();surface.classList.add('wm-intro-outline');},pause:()=>surface.classList.toggle('wm-paused'),destroy(){}};
  }
  const animated=svg('g');
  const useActor=spec.actor==='lumi';
  const cursor=useActor?svg('image',{href:mascot,x:-35,y:-58,width:70,height:64}):
    spec.actor==='ball'?mark('ball',0,0,45):mark('pencil',0,-15,49);
  if(!useActor&&spec.actor!=='ball')cursor.setAttribute('transform','translate(5 -12) rotate(24)');
  const mover=svg('g');
  mover.append(cursor);
  const items=paths.map((path,i)=>{
    const line=outline(path,{stroke:spec.colored?Object.values(palette)[i%6][0]:'#7a67a9','stroke-width':spec.moves?5:6});
    const length=path.slice(1).reduce((sum,p,j)=>sum+distance(path[j],p),0);
    const duration=Math.max(360,Math.min(2350,length*7.7));
    line.style.strokeDasharray=length;
    animated.append(line);
    return {line,path,length,duration};
  });
  graphic.append(animated,mover);
  let frame=0,elapsed=0,last=null,playing=false;
  function show(when){
    let rest=when;
    for(const {line,path,length,duration} of items){
      const ratio=Math.max(0,Math.min(1,rest/duration));
      line.style.strokeDashoffset=length*(1-ratio);
      const p=pathPosition(path,ratio);
      if(rest>=0&&p)mover.setAttribute('transform',`translate(${p.x} ${p.y})`);
      rest-=duration+130;
    }
  }
  const total=items.reduce((sum,item)=>sum+item.duration+130,0);
  function tick(now){
    if(last!==null)elapsed+=now-last;
    last=now;show(elapsed);
    if(elapsed<total&&playing)frame=requestAnimationFrame(tick);
    else playing=false;
  }
  function stop(){playing=false;cancelAnimationFrame(frame);last=null;}
  const replay=()=>{
    stop();elapsed=0;playing=true;show(0);
    if(spec.lesson==='start'){mover.classList.add('wm-start-pulse');return;}
    if(reduced()){show(total);playing=false;}
    else frame=requestAnimationFrame(tick);
  };
  replay();
  return {graphic,replay,pause(){
    if(spec.lesson==='start'){mover.classList.toggle('wm-paused');return;}
    if(playing)stop();
    else if(elapsed<total){playing=true;frame=requestAnimationFrame(tick);}
  },destroy:stop};
}

export function sampleView(paths){
  const view=sheet('Образец для копирования');
  view.classList.add('wm-sample');
  for(const path of paths)view.append(outline(path,{stroke:'#69598c','stroke-width':7}));
  return view;
}
export {button,el,reduced,svg};
