import {button,el} from '../writing/ui.js';
import {graphic,link} from '../logic/ui.js';
import {findCourse,programUrl} from '../course-model.js';
import {base,clues,crystal,traits} from './model.js';
import {generateRiddle,spatialAnswers} from './riddles-model.js';
import {mazeRiddle} from '../data/logic56/palace.js';
import {createNarrator,adultMessage} from './audio.js';
import {mountBoard} from './board.js';
import {mountPattern} from './pattern-view.js';
import {mountGeometry} from './geometry-view.js';
import {mountMazeEditor} from './maze-editor.js';
import {mountCollection} from './collection-editor.js';
import {apparatus} from './experiment-model.js';
import {experimentView} from './experiment-view.js';
import {listProjects,removeProject} from './projects.js';

const labModes=['Лаборатория признаков','Волшебный сортировщик','Фабрика закономерностей','Программируемый помощник',
  'Геометрическая студия','Лаборатория экспериментов','Генератор логических загадок'];
const root=document.querySelector('#logic56-lab'),course=findCourse('logic-5-6');
const params=new URLSearchParams(location.search);
const narrator=createNarrator();
const pattern=course.modules[2].lessons[5].practice[0].rounds[0];
let view=params.get('view')==='workshop'?'workshop':'lab',selected=Math.min(7,Math.max(1,Number.parseInt(params.get('mode'),10)||1)),
  active=null, authored=0, generation=0, seed=Date.now()>>>0,level=1;
function dispose(){active?.dispose();active=null;narrator.stop();}
addEventListener('pagehide',dispose);
document.addEventListener('visibilitychange',()=>{if(document.hidden)narrator.stop();});
const titleFor=()=>view==='lab'?'Свободная лаборатория логики':'Мастерская юного изобретателя';
const title=el('h1'),hero=el('figure','relic-cover'),body=el('div'),menu=el('div','lesson-actions');
const tabs=el('div','lesson-actions'),courses=el('div','lesson-actions');
hero.append(graphic(course.modules[0].cover),graphic('../images/lumi-transparent.png','Луми'),el('figcaption','','Королевство загадок'));
tabs.append(button('Свободная лаборатория',()=>{view='lab';show();}),button('Творческая мастерская',()=>{view='workshop';show();}));
courses.append(link('К урокам',programUrl(course)),link('В Академию',course.agePage));
root.append(hero,title,tabs,menu,body,courses);
function frame(){
  generation++;dispose();
  body.replaceChildren();body.append(el('p','relic-audio-note',adultMessage));
}
function playRound(round,again){
  frame();
  body.append(el('p','relic-instruction',round.instruction),narrator.controls(round.instruction));
  active=mountBoard(body,round,{narrator,next:again});
}
function drills(index,modes){
  const found=course.modules[index].lessons.flatMap(lesson=>lesson.practice).flatMap(task=>task.rounds)
    .filter(round=>modes.includes(round.mode));
  if(!found.length)return;
  playRound(found[authored++%found.length],()=>drills(index,modes));
}
function numeral(labels,value,change){
  const input=el('select');input.setAttribute('aria-label','Выбор уровня или набора');
  labels.forEach((text,i)=>{
    const option=el('option','',text);option.value=i+1;input.append(option);
  });
  input.value=value;input.addEventListener('change',()=>change(Number(input.value)));
  return input;
}
function attributes(){
  frame();
  const panel=el('div','lesson-actions');
  panel.append(button('Свободный конструктор',attributes),button('Проверять признаки',()=>{selectedCount(2);}));
  body.append(panel);
  const object={mode:'builder',keys:traits,start:base,instruction:'Создай предмет по своему замыслу.',hint:'Меняй признаки по очереди.'};
  body.append(el('p','relic-instruction',object.instruction));
  active=mountBoard(body,object,{narrator,free:true});
}
function selectedCount(count){
  const different=[
    crystal('blue','triangle','small','dots','2'),
    crystal('mint','square','medium','stripes','1'),
    crystal('gold','triangle','medium','dots','3'),
  ];
  const target=different[authored%different.length], keys=traits.slice(0,count);
  const objects=keys.map(key=>({...target,[key]:base[key]}));
  objects.splice(authored++%(keys.length+1),0,target);
  playRound({mode:'choose',instruction:'Подбери предмет по карточке.',conditions:clues(target,keys),objects,
    hint:'Проверь признаки от первого до последнего.'},()=>selectedCount(count));
  body.prepend(numeral(['Два признака','Три признака','Четыре признака','Пять признаков'],count-1,n=>selectedCount(n+1)));
}
function freePattern(initial=null,onSaved=null){
  frame();
  body.append(el('p','relic-instruction','Собери повторяющийся кусочек или выкладывай детали свободно.'));
  active=mountPattern(body,{...pattern,objects:initial?.palette??pattern.objects,named:false},{free:true,initial,onSaved,narrator});
}
function freeGeometry(initial=null,onSaved=null,projectType='geometry'){
  frame();
  const r={mode:'geometry',width:initial?.width??5,height:initial?.height??4,free:true,silhouette:[],projectType,
    pieces:initial?.pieces??(projectType==='mosaic'?Array(10).fill('square'):
      ['triangle','square','roof','rectangle','triangle','wideRoof','square','roof'])};
  active=mountGeometry(body,r,{free:true,initial,onSaved,narrator});
}
function experiments(kind='gate'){
  frame();
  const bank=el('div','lesson-actions');
  for(const [id,item] of Object.entries(apparatus))bank.append(button(item.parameter,()=>experiments(id)));
  body.append(bank,el('p','relic-instruction','Игровая модель. Выбери условие, сделай предположение и проверь его.'));
  active=experimentView(body,{mode:'investigate',apparatus:kind,setting:0,hint:'Сравни увиденное с предположением.'},{narrator,free:true});
}
function mystery(kind='objects'){
  const again=()=>mystery(kind);
  seed=(seed+1)>>>0;
  let round=kind==='route'?mazeRiddle(seed,level):generateRiddle(seed,level);
  if(kind==='space'){
    const tasks=course.modules[6].lessons[2].practice.flatMap(task=>task.rounds);
    const task=tasks[(level-1)*2+(seed%2===0?0:1)]??tasks[0];
    const rotate=seed%task.objects.length;
    round={...task,seed,objects:task.objects.slice(rotate).concat(task.objects.slice(0,rotate))};
    if(!spatialAnswers(round).length)throw Error('Не найдена расстановка.');
  }
  playRound(round,again);
  const bar=el('div','lesson-actions');
  bar.append(numeral(['Первый уровень','Второй уровень','Третий уровень'],level,n=>{level=n;again();}),
    button('Признаки',()=>mystery('objects')),button('Расстановка',()=>mystery('space')),button('Маршруты',()=>mystery('route')),
    button('Другая загадка',again));
  body.prepend(bar);
}
function launchLab(){
  authored=0;
  switch(selected){
    case 1:attributes();break;
    case 2:drills(1,['group','openGroup']);break;
    case 3:{
      freePattern();
      const challenge=button('Потренироваться на заданных узорах',()=>drills(2,['pattern','patternBlock']));
      body.prepend(challenge);break;
    }
    case 4:frame();active=mountMazeEditor(body,{narrator});break;
    case 5:{
      freeGeometry();
      body.prepend(button('Собрать пазл или силуэт',()=>drills(4,['jigsaw','geometry','rotation'])));break;
    }
    case 6:experiments();break;
    case 7:mystery();break;
  }
}
function beginProject(type,initial=null){
  if(type==='pattern')freePattern(initial);
  else if(type==='geometry'||type==='mosaic')freeGeometry(initial,null,type);
  else{
    frame();
    active=type==='maze'?mountMazeEditor(body,{initial,narrator}):mountCollection(body,{initial});
  }
  body.append(button('К сохранённым работам',gallery));
}
async function gallery(){
  frame();const current=generation;
  const list=el('div','relic-projects');
  body.append(el('h2','','Мои работы'),list);
  try{
    const projects=await listProjects();
    if(generation!==current)return;
    if(!projects.length)list.append(el('p','','Здесь появятся работы, которые ты сохранишь на этом устройстве.'));
    for(const entry of projects.sort((a,b)=>b.updated-a.updated)){
      const row=el('section','relic-project'), del=button('Удалить',async()=>{
        if(!confirm('Удалить работу «'+entry.title+'»?'))return;
        try{await removeProject(entry.id);await gallery();}
        catch{row.append(el('p','relic-feedback','Удаление недоступно.'));}
      });
      row.append(el('h3','',entry.title),button('Открыть',()=>beginProject(entry.type,entry)),del);list.append(row);
    }
  }catch{if(generation===current)list.append(el('p','relic-feedback','Хранилище работ недоступно.'));}
}
function show(){
  menu.replaceChildren();title.textContent=titleFor();
  if(view==='lab'){
    labModes.forEach((name,index)=>{
      const b=button(name,()=>{selected=index+1;show();});b.setAttribute('aria-pressed',String(selected===index+1));menu.append(b);
    });
    launchLab();
  }else{
    for(const [id,name] of [['pattern','Орнамент'],['geometry','Геометрическая картина'],['mosaic','Мозаика'],
      ['maze','Лабиринт и программа'],['collection','Коллекция']])menu.append(button(name,()=>beginProject(id)));
    menu.append(button('Мои работы',gallery));void gallery();
  }
}
show();
