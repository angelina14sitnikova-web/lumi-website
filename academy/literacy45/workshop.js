import {step,repeat,word} from '../data/literacy45/builders.js';
import {findCourse,programUrl} from '../course-model.js';
import {mountForestLesson} from '../literacy/forest-lesson.js';
import {el,button} from '../writing/ui.js';
import {openMaterials} from './materials.js';
import {mountCrystalOrgan} from './organ.js';

const course=findCourse('literacy-4-5');
const root=document.querySelector('#crystal-workshop');
const modes=[
 ['Коллекция звуков окружающего мира',1,0,[0,1,4]],
 ['Волшебное эхо',2,3,[0,1,4]],
 ['Поиск рифмующихся слов',1,3,[0,1,2,4]],
 ['Сравнение звучания слов',2,2,[0,1,2,3,4]],
 ['Коллекция первых звуков',3,2,[0,1,2,3,4]],
 ['Лаборатория согласных',4,1,[1,2,4]],
 ['Ритмический оркестр',5,0,[0,1,2,4]],
 ['Театр интонаций',5,3,[0,1,2,3,4]],
 ['Хрустальный орган',6,5,[]],
];
let active,version=0;
const session=new Map();
const load=world=>{
 if(!session.has(world))session.set(world,openMaterials(world).catch(error=>{session.delete(world);throw error;}));
 return session.get(world);
};
const back=()=>button('В мастерскую',menu);
function reset(title){
 active?.dispose();active=null;
 version++;
 root.replaceChildren(el('h1','',title));
}
function menu(){
 reset('Свободная звуковая мастерская');
 const image=el('img','crystal-workshop-cover');image.alt='Дворец хрустального органа';
 image.src=new URL('./media/palace.webp',import.meta.url);
 const grid=el('div','crystal-mode-grid');
 for(const [index,mode] of modes.entries()){
  const control=button(mode[0],()=>index===8?organ():void practice(index,0));
  control.classList.add('crystal-mode');
  grid.append(control);
 }
 const link=el('a','academy-button','К урокам курса');link.href=programUrl(course);
 root.append(image,grid,link);
}
async function practice(index,cursor){
 const [title,world,lessonIndex,selected]=modes[index];
 reset(title);
 const draw=version;
 const nav=el('div','lesson-actions');
 const pane=el('div');nav.append(back());
 root.append(pane,nav);
 try{
  const materials=await load(world);
  if(draw!==version)return;
  const lesson=course.modules[world-1].lessons[lessonIndex];
  const tasks=selected.map(i=>lesson.practice[i]);
  if(index===2)tasks.push(step('Придумай свою рифму',
   'Послушай слово. Придумай своё слово с похожим окончанием.',
   repeat(word('кот')),repeat(word('дом'))));
  nav.append(button('Другое упражнение',()=>void practice(index,(cursor+1)%tasks.length)));
  active=mountForestLesson(pane,{...lesson,practice:[tasks[cursor]]},{
   saved:{mode:'practice',answers:[]},materials,
   finish:()=>{active?.dispose();pane.replaceChildren(el('p','','Получилось!'),
    button('Следующее упражнение',()=>void practice(index,(cursor+1)%tasks.length),true));},
  });
 }catch{
  if(draw!==version)return;
  pane.textContent='Звуковые материалы ещё не загрузились.';
  nav.append(button('Попробовать снова',()=>void practice(index,cursor)));
 }
}
function organ(){
 reset('Музыкальный зал');
 active=mountCrystalOrgan(root);
 root.append(back());
}
menu();
