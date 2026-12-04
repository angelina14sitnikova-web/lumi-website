import {button,el} from '../writing/ui.js';
import {graphic,link,styles} from '../logic/ui.js';
import {lessonUrl,moduleStars,programUrl,saveCompletion} from '../course-model.js';
import {courseCompleted,celebrationUrl} from '../activities/celebration.js';
import {narratedLesson} from '../data/logic56/narration.js';
import {stageAnswer} from './model.js';
import {mountBoard} from './board.js';
import {createNarrator} from './audio.js';

const lessonKey=id=>'lumi.academy.logic56.draft.'+id;
export async function startLogic56({root,course,module,lesson:sourceLesson}) {
  const lesson=await narratedLesson(sourceLesson,course.modules.indexOf(module)+1);
  styles();
  const sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL('./course.css',import.meta.url);
  document.head.append(sheet);
  const narrator=createNarrator(lesson.narration);
  let scene=0,index=0,sub=0,answers=[],roundAnswers=[],board;
  const key=lessonKey(lesson.id);
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(key));}catch{}
  for(const entry of Array.isArray(saved?.answers)?saved.answers:[]){
    const exercise=lesson.practice[answers.length];
    if(!exercise||!Array.isArray(entry)||entry.length!==exercise.rounds.length||
      !exercise.rounds.every((round,i)=>stageAnswer(round,entry[i])))break;
    answers.push(entry);
  }
  if(answers.length===lesson.practice.length)answers=[];
  index=answers.length;
  for(const entry of Array.isArray(saved?.roundAnswers)?saved.roundAnswers:[]){
    const current=lesson.practice[index].rounds[roundAnswers.length];
    if(!current||!stageAnswer(current,entry))break;
    roundAnswers.push(entry);
  }
  if(roundAnswers.length===lesson.practice[index].rounds.length)roundAnswers=[];
  sub=roundAnswers.length;
  if(Number.isInteger(saved?.scene)&&lesson.scenes[saved.scene])scene=saved.scene;
  const stop=()=>{board?.dispose();narrator.stop();};
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  function persist(phase){
    try{localStorage.setItem(key,JSON.stringify({phase,scene,answers,roundAnswers}));}catch{}
  }
  function panel(label,indicator,hero=false){
    stop();
    const card=el('section','lesson-step relic-lesson');
    if(hero){
      const cover=el('figure','relic-cover');
      const world=course.modules.indexOf(module)+1;
      const companion=['Ёжик-исследователь','Белочка из архива','Бабочка из долины узоров','Механический помощник',
        'Зайчиха-реставратор','Выдра-изобретатель','Совёнок — хранитель дворца'][world-1];
      cover.append(graphic(module.cover),graphic('logic56/media/lumi-'+world+'.webp','Луми'),
        graphic('logic56/media/guide-'+world+'.webp',companion));
      cover.append(el('figcaption','',module.location));
      card.append(cover);
    }
    const heading=el('h2','lesson-part',label);
    card.append(heading,el('p','lesson-count',indicator));
    root.replaceChildren(card);
    heading.tabIndex=-1;heading.focus({preventScroll:true});
    return card;
  }
  function explain(){
    persist('scene');
    const data=lesson.scenes[scene],card=panel('Объяснение Луми','Сцена '+(scene+1)+' из 3',true);
    const area=el('div'),nav=el('div','lesson-actions');
    card.append(el('p','relic-instruction',data.text),narrator.controls(data.text,data.audioSrc),area,nav);
    board=mountBoard(area,data.example,{demo:true,narrator});
    board.play();
    if(scene>0)nav.append(button('Предыдущая сцена',()=>{scene--;explain();}));
    nav.append(button('Повторить показ',()=>board.play()),button(scene===2?'Перейти к практике':'Следующая сцена',()=>{
      if(scene===2)exercise();else{scene++;explain();}
    },true));
  }
  function exercise(){
    persist('practice');
    const task=lesson.practice[index],current=task.rounds[sub];
    const card=panel('Практика','Задание '+(index+1)+' из 5'+(task.rounds.length>1?' · Часть '+(sub+1)+' из '+task.rounds.length:''));
    const area=el('div');
    card.append(el('p','relic-instruction',current.instruction),narrator.controls(current.instruction,current.audioSrc),area);
    board=mountBoard(area,current,{narrator,forbiddenRule:current.distinct?roundAnswers.at(-1)?.key:null,next(answer){
      roundAnswers.push(answer);
      if(sub+1<task.rounds.length){sub++;exercise();return;}
      answers.push(roundAnswers);roundAnswers=[];sub=0;
      if(index+1===lesson.practice.length)finish();
      else{index++;exercise();}
    }});
    const nav=el('div','lesson-actions');
    nav.append(button('К объяснению',explain),link('К урокам',programUrl(course,module)));
    card.append(nav);
  }
  function finish(){
    const saved=saveCompletion(course,module,lesson,answers);
    if(saved)try{localStorage.removeItem(key);}catch{}
    const stars=moduleStars(course,module),card=panel('Урок завершён!',stars+' из 6 звёзд',true);
    const nav=el('div','lesson-actions');
    if(stars===module.lessons.length){
      const awards=el('div','logic-rewards');
      awards.append(graphic(module.logicMedal,module.reward),graphic(module.logicKeyArt,module.logicKey));
      card.append(awards,el('p','relic-instruction',module.reward+' · '+module.logicKey));
    }else card.append(el('p','relic-instruction',saved?'Звезда в твоей коллекции.':'Браузер не смог сохранить прогресс.'));
    const following=module.lessons[module.lessons.indexOf(sourceLesson)+1];
    if(following?.scenes.length)nav.append(link('Следующий урок',lessonUrl(course,module,following)));
    if(courseCompleted(course))nav.append(link('Великий механизм мудрости',celebrationUrl(course)));
    nav.append(link('К урокам',programUrl(course,module)),button('Повторить урок',()=>{
      scene=0;index=0;sub=0;answers=[];roundAnswers=[];explain();
    }));
    card.append(nav);
  }
  if(saved?.phase==='practice')exercise();
  else explain();
}
