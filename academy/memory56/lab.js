import {el,button} from '../writing/ui.js';
import {link} from '../logic/ui.js';
import {findCourse,programUrl} from '../course-model.js';
import {mountBoard} from './board.js';
import {harborStyle,adult} from './ui.js';
import {makeAudio} from './audio.js';
import {generated} from './generate.js';
import {set,shuffled} from '../data/memory56/make-module.js';
import {echoes} from '../data/memory56/wind.js';

const modes=[
 ['Детектив деталей','search',[1],['search']],
 ['Галерея отличий',null,[1,2],['compare']],
 ['Следопыт',null,[2],['track']],
 ['Сигнальная станция',null,[3,7],['search','actions','audio']],
 ['Волшебные витрины','sets',[4],['recall']],
 ['Комната воспоминаний','room',[4,7],['place','change']],
 ['Музыкальное эхо','sounds',[5],['audio']],
 ['Ритмическая мастерская',null,[5],['rhythm']],
 ['Альбом историй',null,[6],['recall','actions','story']],
 ['Карты памяти','route',[7],['route']],
];
const course=findCourse('memory-5-6'), root=document.querySelector('#memory56-lab');
const query=new URLSearchParams(location.search);
const workshop=query.get('view')==='workshop';
harborStyle();
const heading=el('h1','',workshop?'Мастерская воспоминаний':'Свободная лаборатория');
const nav=el('nav','harbor-controls');
nav.append(link('К курсу',programUrl(course)),link('Карта архипелага','celebration.html?course=memory-5-6'),
 link(workshop?'Свободная лаборатория':'Мастерская воспоминаний',workshop?'memory56-lab.html':'memory56-lab.html?view=workshop'));
root.append(heading,nav);
if(workshop){
 const {mountWorkshop}=await import('./workshop.js');
 await mountWorkshop(root);
}else{
 const modeMenu=el('div','harbor-controls'), difficulty=el('select'), update=button('Другое задание',()=>{seed++;void show();}),
  tools=el('div','harbor-controls'),host=el('section','harbor-lab');
 const titles=['Начальный','Средний','Сложный'];
 titles.forEach((text,index)=>{const item=el('option','',text);item.value=index+1;difficulty.append(item);});
 difficulty.setAttribute('aria-label','Сложность');
 let selected=Math.min(modes.length-1,Math.max(0,Number(query.get('mode'))-1||0)),seed=Date.now()%1000000,board,audio,generation=0;
 const options=modes.map(([text],index)=>button(text,()=>{selected=index;seed++;void show();}));
 modeMenu.append(...options);
 tools.append(difficulty,update);root.append(modeMenu,tools,host);
 difficulty.addEventListener('change',()=>{seed++;void show();});
 function curated(modules,accepted,level){
  const pool=modules.flatMap(number=>course.modules[number-1].lessons.flatMap(lesson=>
   lesson.practice.flatMap((task,index)=>task.rounds.filter(round=>accepted.includes(round.mode)).map(round=>({round,lesson,index})))));
  pool.sort((a,b)=>a.index-b.index);
  const chunk=Math.ceil(pool.length/3);
  const subset=pool.slice((level-1)*chunk,level*chunk);
  return (subset.length?subset:pool)[seed%(subset.length||pool.length)];
 }
 function make(mode,level,modules,accepted){
  if(mode==='sets'){
   const pool=['book','ball','cup','boat','key','clock','lamp','shell','flower'];
   return {round:set('Запомни набор. Затем выбери все знакомые картинки.',shuffled(pool,seed).slice(0,level+2),pool,seed+1)};
  }
  if(mode==='sounds'){
   const bank=['bell','drum','rattle','sticks','xylophone','tambourine'].slice(0,level+2);
   return {round:echoes('Прослушай звуки и повтори их по порядку.',shuffled(bank,seed).slice(0,level+1),bank)};
  }
  if(mode&&!(mode==='room'&&seed%3===0))return {round:generated(mode,level,seed)};
  if(mode==='room')return {round:generated('change',level,seed)};
  return curated(modules,accepted,level);
 }
 async function show(){
  const stamp=++generation;board?.dispose();if(audio)void audio.dispose();audio=null;
  options.forEach((control,index)=>control.setAttribute('aria-pressed',String(index===selected)));
  const [title,mode,modules,accepted]=modes[selected],level=Number(difficulty.value);
  const {round,lesson}=make(mode,level,modules,accepted);
  host.replaceChildren(el('h2','',title),el('p','harbor-instruction',round.prompt));
  const voice=await makeAudio(lesson,lesson?.world);
  if(stamp!==generation){void voice.dispose();return;}
  audio=voice;const notice=el('p','harbor-note',voice.has(round.prompt)?'':adult);
  host.append(voice.tools(voice.has(round.prompt)?round.prompt:null,()=>{notice.textContent=adult;}),notice);
  board=mountBoard(host,round,{audio:voice,next:()=>{seed++;void show();}});
 }
 addEventListener('pagehide',()=>{board?.dispose();if(audio)void audio.dispose();generation++;});
 addEventListener('pageshow',event=>{if(event.persisted)void show();});
 await show();
}
