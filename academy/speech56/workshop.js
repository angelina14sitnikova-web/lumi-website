import {findCourse,programUrl} from '../course-model.js';
import {mountRound} from '../speech/board.js';
import {hero,link} from '../speech/ui.js';
import {button,el} from '../writing/ui.js';
import {picture} from '../speech/art.js';
import {worlds} from '../data/speech56/metadata.js';
import {mountGoldenActivity} from './activity.js';
import {openGoldenVoice} from './voice.js';
import {mountBook} from './book.js';

export const modes=[
 ['Сокровищница слов',1,5,2],['Волшебные сравнения',2,6,2],['Фабрика слов',3,6,2],['Конструктор предложений',4,1,5],
 ['Театр голосов',5,4,2],['Мастерская диалогов',6,6,5],['Музей описаний',7,1,5],['Живые картинки',8,5,1],
 ['Конструктор сказочных героев',9,4,5],['Студия историй',9,5,5],
];
export const workshopUrl=i=>`speech56-workshop.html${i==null?'':`?mode=${i+1}`}`;
export const bookUrl='speech56-workshop.html?view=book';
const root=globalThis.document?.querySelector('#golden-workshop');
if(root){
 const course=findCourse('speech-5-6'),query=new URLSearchParams(location.search),work=el('div');
 const navigation=el('div','lesson-actions');
 navigation.append(link('К урокам курса',programUrl(course)),link('Мастерская',workshopUrl()),link('Моя книга историй',bookUrl));
 root.append(navigation);
 if(query.get('view')==='book'){
  document.title='Моя книга историй · Академия Луми';root.append(el('h1','','Моя книга историй'));mountBook(root);
 }else{
  root.append(hero(10,{name:'Дворец Золотой книги',cover:'speech56/media/world-10.webp'}),el('h1','','Свободная речевая мастерская'));
  const menu=el('nav','speech-workshop-menu');menu.setAttribute('aria-label','Режимы мастерской');
  const status=el('p','speech-status');status.setAttribute('role','status');root.append(menu,work,status);
  let board,voice,version=0;
  async function select(index,roundIndex=0){
   board?.dispose();voice?.dispose();
   const current=++version, [label,m,l,n]=modes[index];
   const exercise=course.modules[m-1].lessons[l-1].practice[n-1];
   const round=exercise.rounds[roundIndex], area=el('div');
   controlButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   status.textContent='';work.replaceChildren(el('h2','',label),area);
   const active=await openGoldenVoice(m);
   if(current!==version){active.dispose();return;}voice=active;
   const controls=el('div','speech-audio-settings');const volume=el('input');volume.type='range';volume.min='0';volume.max='1';volume.step='.05';volume.value=String(voice.getVolume());
   volume.addEventListener('input',()=>voice.setVolume(Number(volume.value)));const tag=el('label','','Громкость');tag.append(volume);
   controls.append(tag,button('Остановить звук',voice.stop),button('Повторить игру',()=>void select(index,roundIndex)));
   work.prepend(controls);
   const render=['creative','branch'].includes(round.responseMode)?mountGoldenActivity:mountRound;
   board=render(area,round,()=>{if(roundIndex+1<exercise.rounds.length)void select(index,roundIndex+1);else status.textContent='Можно сыграть ещё раз или выбрать другую мастерскую.';},{voice});
  }
  const controlButtons=modes.map(([label],i)=>{const control=button('',()=>void select(i));control.className='speech-menu-choice';control.append(picture(worlds[i][3]),el('span','',label));menu.append(control);return control;});
  const requested=Number(query.get('mode'));void select(Number.isInteger(requested)&&requested>=1&&requested<=modes.length?requested-1:0);
 }
}
