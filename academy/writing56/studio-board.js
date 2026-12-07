import {createDrawing,paintStroke} from '../writing/canvas.js';
import {BOARD,distance} from '../writing/geometry.js';
import {polyline,mark} from '../writing/pictures.js';
import {installDrawingExport} from '../writing/export.js';
import {paperColors} from '../writing/ink.js';
import {button,el,svg} from '../writing/ui.js';
import {P,p,ring,rect,triangle} from '../data/writing56/kit.js';
import {zoomButton} from './ui.js';

export const papers=[['white','Белая'],['cream','Кремовая'],['grid','Крупная клетка'],['dots','Точечная сетка'],
 ['stripes','Широкие полосы'],['frame','Декоративная рамка']];
const palette=[['#547daf','Сапфировый'],['#8e6ab8','Лавандовый'],['#bf6d87','Розовый'],['#569b81','Шалфейный'],
 ['#cb9057','Янтарный'],['#3c4d64','Чернильный'],['#d5a74a','Золотой']];
const angles=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*Math.PI*2,i));
const objects={
 circle:(x,y,r)=>ring(x,y,r),square:(x,y,r)=>rect(x-r,y-r,2*r,2*r),
 triangle:(x,y,r)=>triangle(x,y,r),star:(x,y,r)=>angles(10,(a,i)=>p(x+Math.sin(a)*r*(i%2?.46:1),y-Math.cos(a)*r*(i%2?.46:1))),
 flower:(x,y,r)=>angles(72,a=>p(x+Math.cos(a)*r*(.72+.28*Math.cos(5*a)),y+Math.sin(a)*r*(.72+.28*Math.cos(5*a)))),
 leaf:(x,y,r)=>angles(52,a=>p(x+r*Math.cos(a),y+r*.50*Math.sin(a))),
};
const names={circle:'Круг',square:'Квадрат',triangle:'Треугольник',star:'Звезда',flower:'Цветок',leaf:'Лист'};
const viewBox='0 0 640 430';
export function flood(width,height,rgba,x,y){
 if(x<0||x>=width||y<0||y>=height)return [];
 const root=y*width+x,selected=new Uint8Array(width*height),queue=new Int32Array(width*height);
 selected[root]=1;queue[0]=root;
 const target=[...rgba.slice(root*4,root*4+4)];
 const equal=at=>[0,1,2,3].every(i=>Math.abs(rgba[at*4+i]-target[i])<24);
 let tail=1;
 for(let head=0;head<tail;head++){
  const at=queue[head],col=at%width,candidates=[col>0?at-1:-1,col+1<width?at+1:-1,at-width,at+width];
  for(const candidate of candidates)if(candidate>=0&&candidate<selected.length&&!selected[candidate]&&equal(candidate)){
   selected[candidate]=1;queue[tail++]=candidate;
  }
 }
 const spans=[];
 for(let row=0;row<height;row++){
  let start=-1;
  for(let col=0;col<=width;col++){
   if(col<width&&selected[row*width+col]){if(start<0)start=col;}
   else if(start>=0){spans.push([start,row,col-start]);start=-1;}
  }
 }
 return spans;
}
const drawDot=(x,y)=>svg('circle',{cx:x,cy:y,r:2.5,fill:'#c8b7bd'});
const stripe=(x,y,w,h)=>svg('rect',{x,y,width:w,height:h,fill:'#f3e5e3'});
function paperLayer(name,layer){
 layer.replaceChildren();
 if(name==='grid'||name==='dots'){
  for(let y=42;y<430;y+=50){
   if(name==='grid')layer.append(polyline([p(0,y),p(640,y)],{stroke:'#e9dcdf','stroke-width':2}));
   else for(let x=45;x<640;x+=50)layer.append(drawDot(x,y));
  }
  if(name==='grid')for(let x=45;x<640;x+=50)layer.append(polyline([p(x,0),p(x,430)],{stroke:'#e9dcdf','stroke-width':2}));
 }
 if(name==='stripes')for(let y=80;y<430;y+=125)layer.append(stripe(0,y,640,45));
 if(name==='frame'||name==='rug')for(const margin of [26,39]){
  layer.append(svg('rect',{x:margin,y:margin,width:640-margin*2,height:430-margin*2,rx:23,fill:'none',stroke:'#c391ad','stroke-width':3}));
 }
}
export function studioBoard(spec,{finish,onChange=()=>{},strokes=[],resetResult=()=>{},afterStroke=()=>{},onSave}={}){
 const area=el('section','pen-studio ym-hide-content'),pad=el('div','write-pad pen-drawing'),
  paint=el('canvas','write-ink-canvas'),permanent=svg('svg',{viewBox,class:'write-pad-bg','aria-hidden':'true'}),
  guides=svg('svg',{viewBox,class:'write-pad-overlay','aria-hidden':'true'}),
  paperArt=svg('g'),decor=svg('g'),effects=svg('g'),paletteControls=el('div','write-controls pen-studio-tools'),
  toolControls=el('div','write-controls pen-studio-tools'),edit=el('div','write-controls'),status=el('p','write-status');
 paint.setAttribute('aria-label','Холст для рисования');
 status.setAttribute('role','status');
 const seed=spec.file?.strokes??strokes, past=[],future=[];
 let lines=structuredClone(seed),paper=spec.file?.paper??spec.paper??'white',color=palette[0][0],
  tool='brush',width=15,object='circle',choice=-1,quiet=false,mode=spec.studioMode??'free',used=false;
 const outline=spec.file?.outlines??spec.outlines??[];
 permanent.append(paperArt,decor);guides.append(effects);
 pad.append(permanent,paint,guides);
 area.append(toolControls,paletteControls,pad,edit,status);
 function showPaper(){
  pad.style.background=paperColors[paper]??paperColors.white;paperLayer(paper,paperArt);
  decor.replaceChildren(...outline.map(path=>polyline(path,{stroke:'#ccb3c8','stroke-width':5})));
  effects.replaceChildren();
  if(mode==='symmetry')effects.append(polyline(P([320,22],[320,408]),{stroke:'#a78ca9','stroke-width':3,'stroke-dasharray':'7 8'}));
  if(mode==='trace')effects.append(...(spec.demoPaths??[]).map(path=>polyline(path,{stroke:'#c7b5ca','stroke-width':7,'stroke-dasharray':'7 8'})));
  if(mode==='landscape'){decor.append(mark('cloud',125,100,127),mark('sun',515,84,108));}
 }
 if(mode==='copy'&&spec.demoPaths?.length){
  const sample=svg('svg',{viewBox,class:'pen-reference','aria-label':'Образец'});
  sample.append(...spec.demoPaths.map(path=>polyline(path,{stroke:'#745289','stroke-width':10})));
  area.prepend(sample);
 }
 const snapshot=()=>({lines:structuredClone(lines),paper});
 function commit(previous){
  past.push(previous);if(past.length>24)past.shift();future.length=0;
  choice=-1;notify();
 }
 function notify(){
  onChange(lines);resetResult();afterStroke(lines,effects);
 }
 function apply(state){
  quiet=true;lines=state.lines;paper=state.paper;choice=-1;
  ink.replace(lines);showPaper();quiet=false;notify();
 }
 function change(value){
  if(quiet)return;
  const before=snapshot();lines=structuredClone(value);
  if(mode==='symmetry'&&lines.length>before.lines.length){
   const last=lines.at(-1);
   if(last.points?.length&&!last.object){
    lines.push({...last,points:last.points.map(point=>p(640-point.x,point.y))});
    quiet=true;ink.replace(lines);quiet=false;
   }
  }
  commit(before);
 }
 function replace(value){const before=snapshot();apply({lines:value,paper});commit(before);}
 function stamp(point){
  const x=Math.max(52,Math.min(588,point.x)),y=Math.max(52,Math.min(378,point.y)),size=40;
  replace([...lines,{tool:'brush',color,width,object,x,y,size,points:objects[object](x,y,size)}]);
 }
 function move(point){
  if(choice<0){
   choice=lines.findLastIndex(item=>item.object&&distance(point,item)<item.size+20);
   status.textContent=choice<0?'Коснись фигуры, которую хочешь переместить.':'Теперь укажи для фигуры новое место.';
   return;
  }
  alterObject({x:Math.max(52,Math.min(588,point.x)),y:Math.max(52,Math.min(378,point.y))});
 }
 function alterObject(fields){
  if(choice<0){status.textContent='Выбери фигуру на листе инструментом «Переместить».';return;}
  const index=choice,next=lines.slice(),item={...next[index],...fields};
  item.points=objects[item.object](item.x,item.y,item.size);next[index]=item;
  replace(next);choice=index;
 }
 function fill(point){
  const canvas=el('canvas');canvas.width=BOARD.width/2;canvas.height=BOARD.height/2;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.scale(.5,.5);
  for(const path of outline){
   paintStroke(ctx,{points:path,tool:'pencil',color:'#ccb3c8',width:7});
  }
  for(const stroke of lines)paintStroke(ctx,stroke);
  const x=Math.floor(point.x/2),y=Math.floor(point.y/2),pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  const runs=flood(canvas.width,canvas.height,pixels,x,y);
  if(runs.length>0&&runs.length<=14000)replace([...lines,{tool:'fill',color,runs,points:[]}]);
  else status.textContent='Попробуй залить другую область.';
 }
 const ink=createDrawing(paint,{strokes:lines,sampleDistance:1.3,fixedWidth:true,change,beforeStroke(point){
  if(tool==='shape')stamp(point);
  else if(tool==='move')move(point);
  else if(tool==='fill')fill(point);
  else return false;
  return true;
 }});
 function selectTools(node,value){tool=value;ink.setStyle({tool,color,width});
  for(const option of toolControls.children)if(option.dataset.tool)option.setAttribute('aria-pressed',String(option===node));
 }
 for(const [value,title] of [['pencil','Карандаш'],['brush','Кисть'],['marker','Маркер'],['eraser','Ластик'],['fill','Заливка'],['move','Переместить']]){
  const node=button(title,()=>selectTools(node,value));node.dataset.tool=value;toolControls.append(node);
 }
 const shape=el('select');shape.setAttribute('aria-label','Фигуры и штампы');shape.append(Object.assign(el('option','','Фигуры и штампы'),{value:''}));
 for(const [value,title] of Object.entries(names))shape.append(Object.assign(el('option','',title),{value}));
 shape.addEventListener('change',()=>{if(shape.value){object=shape.value;tool='shape';status.textContent='Коснись места для фигуры.';}});toolControls.append(shape);
 for(const [value,title] of palette){
  const node=button('',()=>{color=value;ink.setStyle({color});paletteControls.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===node)));});
  node.className='write-swatch';node.setAttribute('aria-label',title);node.style.setProperty('--swatch',value);paletteControls.append(node);
 }
 const size=el('input');size.type='range';size.min=5;size.max=48;size.value=width;size.setAttribute('aria-label','Толщина линии');size.addEventListener('input',()=>{width=Number(size.value);ink.setStyle({width});});paletteControls.append(size);
 ink.setStyle({tool,color,width});
 const backgrounds=el('select');backgrounds.setAttribute('aria-label','Вид бумаги');
 for(const [id,title] of papers){const option=Object.assign(el('option','',title),{value:id});backgrounds.append(option);}
 backgrounds.value=paper;
 backgrounds.addEventListener('change',()=>{const before=snapshot();paper=backgrounds.value;showPaper();commit(before);});
 showPaper();
 edit.append(backgrounds,button('Отменить действие',()=>{if(past.length){future.push(snapshot());apply(past.pop());backgrounds.value=paper;}}),
  button('Повторить действие',()=>{if(future.length){past.push(snapshot());apply(future.pop());backgrounds.value=paper;}}),
  button('Увеличить фигуру',()=>alterObject({size:Math.min(87,(lines[choice]?.size??40)+10)})),
  button('Уменьшить фигуру',()=>alterObject({size:Math.max(19,(lines[choice]?.size??40)-10)})),
  button('Убрать фигуру',()=>{if(choice>=0)replace(lines.filter((_,index)=>index!==choice));}),
  zoomButton(area),button('Панель слева или справа',()=>area.classList.toggle('pen-left')),
  button('Очистить',()=>{if(lines.length&&confirm('Очистить лист?'))replace([]);}));
 if(spec.exportable!==false)installDrawingExport({ink,toolbar:edit,backdrop:permanent,readPaper:()=>paper},{
  ...spec.file,course:'writing-5-6',outlines:outline,finalWork:spec.finalWork,onSave,
 });
 if(finish)edit.append(button('Рисунок готов',()=>{
  if(used)return;
  if(!lines.some(line=>line.object||line.points?.length>=2)){status.textContent='Добавь к рисунку линию или фигуру.';return;}
  used=true;finish();
 },true));
 return {view:area,destroy:()=>ink.destroy()};
}
