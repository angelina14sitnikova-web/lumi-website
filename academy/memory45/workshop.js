import {findCourse,programUrl} from '../course-model.js';
import {link} from '../logic/ui.js';
import {el,button} from '../writing/ui.js';
import {draw} from './art.js';
import {mountBoard} from './board.js';
import {theme,hero} from './ui.js';
import {createAudio,soundControls} from './lesson.js';
import {diff} from '../data/memory45/builders.js';

const course=findCourse('memory-4-5');
const root=document.querySelector('#memory45-lab');
const games=[
 ['lens','Волшебная лупа','leaf',1,[2],r=>['spot','visualAttention'].includes(r.kind)],
 ['mirrors','Зеркальная галерея','house',1,[3],r=>r.kind==='difference'],
 ['fireflies','Летающие светлячки','firefly',1,[4],r=>r.kind==='track'],
 ['toys','Исчезающие игрушки','bear',2,[2],r=>r.kind==='visualMemory'],
 ['cabinet','Хрустальный шкаф','box',2,[5],r=>r.kind==='spatialMemory'],
 ['forest','Поющий лес','bell',3,[1,2],r=>r.kind==='auditoryAttention'],
 ['music','Музыкальная шкатулка','triangleTone',4,[1,2],r=>r.kind==='auditoryMemory'],
 ['drum','Барабанная мастерская','drum',4,[3],r=>r.kind==='rhythmMemory'],
 ['post','Волшебная почта','basket',3,[5],r=>r.kind==='actionSequence'],
 ['train','Поезд воспоминаний','train',5,[3,6],r=>r.kind==='storyMemory'],
];
theme();
root.classList.add('logic-lesson','memory45-workshop');
const initial=games.find(game=>game[0]===new URLSearchParams(location.search).get('game'));
function menu(){
 const modes=el('div','logic-workshop-options memory45-game-list');
 for(const [id,title,icon] of games){
  const a=link(title,'memory-lab.html?game='+id);
  a.prepend(draw(icon));modes.append(a);
 }
 root.replaceChildren(hero(course.modules[5],6),el('h1','','Лаборатория воспоминаний'),modes,link('К курсу',programUrl(course)));
}
async function open(game){
 const [id,title,,world,lessons,filter]=game;
 const module=course.modules[world-1];
 const rounds=lessons.flatMap(n=>module.lessons[n-1].practice.flatMap(t=>t.rounds)).filter(filter);
 if(id==='mirrors')rounds.push(diff('fair','fair-extra',['roof','ball','tree','door']));
 const audio=rounds.some(r=>r.clips)?await createAudio():null;
 let board,current=0;
 const area=el('div'),size=el('p','logic-step'),nav=el('div','lesson-actions');
 function pick(index){
  current=(index+rounds.length)%rounds.length;
  size.textContent='Вариант '+(current+1)+' из '+rounds.length;
  const round=rounds[current];
  board?.dispose();
  if(round.clips)void audio.preload([...round.clips,...(round.reference??[])]);
  board=mountBoard(area,round,{audio,next:()=>pick(current+1)});
 }
 nav.append(link('Все игры','memory-lab.html'),link('К курсу',programUrl(course,module)),
  button('Начальный вариант',()=>pick(0)),button('Усложнённый вариант',()=>pick(rounds.length-1)),
  button('Другой вариант',()=>pick(current+1)),button('Заново',()=>pick(current)));
 root.replaceChildren(el('h1','',title),size,nav);
 if(audio)root.append(soundControls(audio));
 root.append(area);pick(0);
}
if(initial)await open(initial);else menu();
