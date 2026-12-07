import {findCourse,programUrl} from '../course-model.js';
import {makeGallery,readDrawing} from '../writing/gallery.js';
import {button,el} from '../writing/ui.js';
import {style56,nav,link} from './ui.js';
import {generate,modes,levels} from './generate.js';
import {board56} from './board.js';
import {mountPrint} from './print.js';
import {free,waves,ring,house,rect} from '../data/writing56/kit.js';
import {speech56} from './audio.js';

const root=document.querySelector('#pen-hall'),course=findCourse('writing-5-6'),query=new URLSearchParams(location.search);
const hallUrl='writing56-hall.html',view=query.get('view')??'lab';
const pages={lab:'Свободная графическая лаборатория',studio:'Художественная студия',print:'Мастерская бумажных заданий'};
style56();
root.append(el('h1','',pages[view]??pages.lab),nav(link('К урокам',programUrl(course)),
 ...Object.entries(pages).filter(([id])=>id!==view).map(([id,title])=>link(title,hallUrl+'?view='+id)),
 link('Карта мастерских','celebration.html?course=writing-5-6')));
if(view==='print')mountPrint(root);
else if(view==='studio')await studio();
else lab();

async function studio(){
 const editor=el('section','pen-studio-host'),toolbar=el('div','write-controls'),status=el('p','write-status'),host=el('div');
 const modes=[
  ['free','Свободный рисунок','white'],['copy','Рисунок по образцу','cream'],['trace','Обведение','white'],
  ['symmetry','Симметричный рисунок','grid'],['ornament','Орнамент','stripes'],['card','Открытка','frame'],
  ['cover','Книжная обложка','frame'],['landscape','Сказочный пейзаж','cream'],
 ];
 let board,work={strokes:[]},active='free';
 const gallery=makeGallery({course:course.id,open:async id=>{
  try{const item=await readDrawing(id);if(item?.course===course.id){work=item;open();editor.scrollIntoView({block:'start'});}}
  catch{status.textContent='Не удалось открыть сохранённую работу.';}
 }});
 gallery.view.id='pen-gallery';
 root.append(nav(link('Мои рисунки','#pen-gallery')),editor,status,gallery.view);editor.append(toolbar,host);
 const select=el('select');select.setAttribute('aria-label','Режим студии');
 for(const [id,title] of modes)select.append(Object.assign(el('option','',title),{value:id}));
 toolbar.append(select,button('Новая работа',()=>{
  if(work.strokes.length&&!confirm('Открыть новый лист? Сохрани текущий рисунок, если хочешь к нему вернуться.'))return;
  work={strokes:[]};open();
 }));
 select.addEventListener('change',()=>{active=select.value;open();});
 async function open(){
  board?.destroy();host.replaceChildren();
  const [,title,paper]=modes.find(mode=>mode[0]===active);
  const demoPaths=active==='ornament'?[waves(87,551,132,34,3),waves(87,551,294,34,3)]:
   active==='trace'?[ring(320,217,127)]:house.slice(0,3);
  const spec=free(title,{studioMode:active,paper,file:work.id||work.strokes.length?work:undefined,
   outlines:work.outlines??(['cover','card'].includes(active)?[rect(49,43,542,344)]:[]),demoPaths});
  board=board56(spec,{strokes:work.strokes,onChange(lines){work={...work,strokes:lines};},onSave(item){work=item;void gallery.show();}});
  host.append(board.view);
 }
 const requested=query.get('project');
 try{if(requested){const file=await readDrawing(requested);if(file?.course===course.id)work=file;}}catch{}
 await open();void gallery.show();
 addEventListener('pagehide',event=>{board?.destroy();if(!event.persisted)gallery.destroy();});
 addEventListener('pageshow',event=>{if(event.persisted){void open();void gallery.show();}});
}

function lab(){
 const menu=el('div','write-controls pen-lab-menu'),host=el('section','pen-lab'),config=el('div','write-controls'),level=el('select');
 const note=el('p','write-status'),status=el('p','write-status');
 level.setAttribute('aria-label','Сложность');levels.forEach((value,i)=>level.append(Object.assign(el('option','',value),{value:i+1})));
 let index=Math.max(0,modes.findIndex(([id])=>id===query.get('mode'))),seed=Date.now()%1000000,board,audio,renderId=0;
 const moduleByMode=[1,2,3,4,4,5,6,7,7,1];
 const byMode=[['hand'],['straightLineTracing','diagonalLineTracing','continuousPath','corridorTracing'],['waveTracing','arcTracing','spiralTracing','loopTracing','circleTracing'],
  ['shapeTracing','complexContourTracing'],['symmetryCompletion'],['gridPlacement','pageOrientation'],['patternContinuation','borderDrawing','patternCopying'],['mazeDrawing'],
  ['sequentialDrawingInstruction','guidedIllustration'],['mosaicComposition']];
 const controls=modes.map(([,title],i)=>button(title,()=>{index=i;seed++;void show();}));
 menu.append(...controls);config.append(level,button('Другое задание',()=>{seed++;void show();}));
 level.addEventListener('change',()=>{seed++;void show();});root.append(menu,config,note,host,status);
 async function show(){
  const stamp=++renderId;
  board?.destroy();if(audio)void audio.dispose();audio=null;
  status.textContent='';note.textContent='';
  const [kind,title]=modes[index],difficulty=Number(level.value),number=moduleByMode[index];
  controls.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
  const pool=course.modules[number-1].lessons.flatMap(lesson=>lesson.practice.flatMap((task,i)=>task.rounds
   .filter(round=>byMode[index].includes(round.type)||byMode[index].includes(round.kind)).map(round=>({lesson,round,i}))));
  let spec,lesson;
  if(seed%2===0&&pool.length){
   const available=pool.filter(x=>difficulty===1?x.i<2:difficulty===2?x.i>=1&&x.i<4:x.i>=3);
   ({lesson,round:spec}=(available.length?available:pool)[seed%(available.length||pool.length)]);
  }else spec=generate(kind,difficulty,seed);
  host.replaceChildren(el('h2','',title),el('p','write-prompt',spec.prompt));
  const voice=await speech56(lesson);
  if(stamp!==renderId){void voice.dispose();return;}
  audio=voice;host.append(audio.tools(spec.prompt));
  board=board56(spec,{audio,finish(){status.textContent='Готово! Можно выбрать новое задание.';},resetResult(){status.textContent='';}});
  host.append(board.view);
 }
 addEventListener('pagehide',()=>{renderId++;board?.destroy();if(audio)void audio.dispose();});
 addEventListener('pageshow',event=>{if(event.persisted)void show();});void show();
}
