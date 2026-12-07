import {button,el,svg} from '../writing/ui.js';
import {mark,polyline} from '../writing/pictures.js';
import {regions45} from '../writing45/map.js';
import {findCourse} from '../course-model.js';
import {free,P,rect,butterfly,p} from '../data/writing56/kit.js';
export const categories=[
 ['lines','Прямые и наклонные линии',2,1],['strokes','Короткие и длинные штрихи',2,3],['curves','Волны и дуги',3,2],
 ['round','Круги, петли и спирали',3,4],['shapes','Геометрические контуры',4,2],['contours','Предметные контуры',4,4],
 ['mirror','Симметричные рисунки',4,5],['grid','Ориентировка на листе',5,4],['ornament','Графические орнаменты',6,4],
 ['maze','Лабиринты',7,1],['copy','Рисунки по образцу',5,6],['free','Свободные творческие задания',7,6],
];
export const printable=[
 ...categories.flatMap(([kind,label,m,l])=>{
  if(kind==='free')return [
   free('Нарисуй картину по своему замыслу.'),
   free('Создай рисунок для открытки.',{outlines:[rect(49,44,542,340)]}),
   free('Придумай узор на крыльях бабочки.',{outlines:[butterfly,butterfly.map(({x,y})=>p(640-x,y))]}),
   free('Дорисуй сказочный пейзаж.',{outlines:[P([43,321],[207,295],[390,326],[597,291])]}),
   free('Придумай свой орнамент внутри рамки.',{outlines:[rect(37,36,566,358),rect(70,69,500,292)]}),
  ].map((spec,i)=>({kind,label,number:i+1,spec}));
  const c=findCourse('writing-5-6').modules[m-1];
  return c.lessons[l-1].practice.map((task,i)=>({kind,label,number:i+1,spec:task.rounds[0]}));
 }),
 ...[3,5].flatMap(l=>findCourse('writing-5-6').modules[2].lessons[l-1].practice.map((task,i)=>({
  kind:'round',label:'Круги, петли и спирали',number:i+(l===3?6:11),spec:task.rounds[0],
 }))),
];
function sheet(spec,mono,{sample=false}={}){
 const art=svg('svg',{viewBox:'0 0 640 430','aria-hidden':'true'});
 const edge=mono?'#545454':'#74718c',guide=mono?'#8b8b8b':'#9e7e99',faint=mono?'#ddd':'#e5e3d3';
 art.append(svg('rect',{x:5,y:5,width:630,height:420,rx:13,fill:'#fff',stroke:edge,'stroke-width':2}));
 if(sample){
  art.append(...spec.reference.map(path=>polyline(path,{stroke:edge,'stroke-width':7})));
  return art;
 }
 if(spec.paper==='grid'||spec.grid){
  const cols=spec.grid?.columns??8,rows=spec.grid?.rows??5;
  for(let i=1;i<cols;i++)art.append(svg('line',{x1:i*640/cols,x2:i*640/cols,y1:8,y2:421,stroke:faint,'stroke-width':2}));
  for(let i=1;i<rows;i++)art.append(svg('line',{x1:8,x2:632,y1:i*430/rows,y2:i*430/rows,stroke:faint,'stroke-width':2}));
 }
 if(spec.mode==='route'){
  const paths=[...spec.corridors,...(spec.branches??[])];
  art.append(...paths.map(p=>polyline(p,{stroke:edge,'stroke-width':spec.width*2+4})));
  art.append(...paths.map(p=>polyline(p,{stroke:'#fff','stroke-width':spec.width*2})));
  art.append(...[spec.start,...(spec.checkpoints??[]),spec.end].map(({x,y},i)=>svg('circle',{cx:x,cy:y,r:12,fill:i===0?guide:'#fff',stroke:edge,'stroke-width':3})));
 }else{
  art.append(...(spec.outlines??[]).map(path=>polyline(path,{stroke:edge,'stroke-width':4})),...(spec.samples??[]).map(path=>polyline(path,{stroke:edge,'stroke-width':6})));
  if(spec.sampleDivider)art.append(polyline(spec.sampleDivider,{stroke:guide,'stroke-width':3,'stroke-dasharray':'7 8'}));
  for(const entry of spec.targets??[]){
   if(!spec.reference&&!entry.dots&&spec.type!=='symmetryCompletion'&&(!spec.samples||spec.type==='combinedCurveTracing')){
    art.append(polyline(entry.points,{stroke:guide,'stroke-width':4,'stroke-dasharray':'5 12'}));
   }
   for(const point of entry.dots??(spec.reference?[]:[entry.points[0],entry.points.at(-1)])){
    art.append(svg('circle',{cx:point.x,cy:point.y,r:7,fill:guide}));
   }
  }
  if(spec.kind==='spatial'){
   spec.pieces.forEach(({name,region})=>{
    const b=regions45[region]??region;
    art.append(svg('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:18,fill:'none',stroke:edge,'stroke-width':2,'stroke-dasharray':'6 9'}));
   });
  }
 }
 return art;
}
export function worksheetPage(entry,mono=false){
 const page=el('section','pen-worksheet'),spec=entry.spec;
 page.append(el('p','course-kicker','Академия Луми · Подготовка руки к письму'),el('h2','',entry.label),el('p','',spec.prompt));
 if(spec.reference)page.append(el('p','','Образец'),sheet(spec,mono,{sample:true}));
 if(spec.kind==='spatial'){
  const objects=svg('svg',{viewBox:'0 0 640 100'});
  spec.pieces.forEach(({name},i)=>objects.append(mark(name,70+i*112,48,67)));
  page.append(el('p','','Нарисуй эти предметы в нужных областях.'),objects);
  if(spec.sample){
   const example=sheet(spec,mono);
   for(const {name,region} of spec.pieces){const b=regions45[region]??region;example.append(mark(name,b.x+b.w/2,b.y+b.h/2,64));}
   page.append(el('p','','Образец'),example);
  }
 }
 page.append(sheet(spec,mono),el('p','pen-worksheet-foot','Можно остановиться и продолжить, когда руке удобно.'));
 if(mono)page.classList.add('pen-mono');
 return page;
}
export function mountPrint(root){
 const category=el('select'),tasks=el('select'),preview=el('div','pen-preview'),options=el('div','write-controls');
 const mono=el('input');mono.type='checkbox';const label=el('label','','Чёрно-белый режим');label.prepend(mono);
 category.setAttribute('aria-label','Категория шаблона');tasks.setAttribute('aria-label','Задание для печати');
 let entry;
 for(const [id,title] of categories)category.append(Object.assign(el('option','',title),{value:id}));
 function render(){entry=printable.filter(item=>item.kind===category.value)[Number(tasks.value)]??entry;preview.replaceChildren(worksheetPage(entry,mono.checked));}
 function populate(){
  tasks.replaceChildren(...printable.filter(item=>item.kind===category.value).map((item,i)=>Object.assign(el('option','','Задание '+item.number),{value:i})));
  render();
 }
 category.addEventListener('change',populate);tasks.addEventListener('change',render);mono.addEventListener('change',render);
 function print(all){
  const area=el('div','pen-print-only');
  area.append(...(all?printable.filter(item=>item.kind===category.value):[entry]).map(item=>worksheetPage(item,mono.checked)));
  document.body.append(area);
  const cleanup=()=>area.remove();
  addEventListener('afterprint',cleanup,{once:true});
  try{window.print();}finally{cleanup();}
 }
 options.append(category,tasks,label,button('Печать задания A4',()=>print(false),true),button('Печать всей категории',()=>print(true)));
 root.append(el('p','write-prompt','Распечатайте задания, чтобы дополнить занятия с экраном упражнениями на бумаге.'),options,preview);
 populate();
}
