import {button,el,reduced} from '../writing/ui.js';
import {lessonUrl,moduleStars,programUrl,saveCompletion} from '../course-model.js';
import {celebrationUrl,courseCompleted} from '../activities/celebration.js';
import {board56} from './board.js';
import {speech56} from './audio.js';
import {style56,locationArt,nav,link,graphic} from './ui.js';
import {check56} from './check.js';
import {congratulations,journey} from './text.js';

export async function startWriting56({root,course,module,lesson}){
 style56();root.classList.add('write-lesson','pen-lesson','ym-hide-content');
 const audio=await speech56(lesson),key='lumi.academy.writing56.lesson.'+lesson.id;
 let state=null;try{state=JSON.parse(localStorage.getItem(key));}catch{}
 let scene=0,answers=[],rounds=[],draft=[],phase='scene',current,board,screen;
 if(state&&Array.isArray(state.answers)&&state.answers.length<lesson.practice.length&&state.answers.every((value,i)=>check56(lesson.practice[i],value))){
  answers=state.answers;
  const task=lesson.practice[answers.length];
  if(Array.isArray(state.rounds)&&state.rounds.length<task.rounds.length&&state.rounds.every((id,i)=>id===task.rounds[i].id)){
   rounds=state.rounds;draft=Array.isArray(state.draft)?state.draft:[];
  }
  scene=Math.min(2,Math.max(0,Number(state.scene)||0));
  phase=state.phase==='practice'?'practice':'scene';
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({scene,answers,rounds,draft,phase}));}catch{}}
 function clear(){board?.destroy();audio.stop();board=null;}
 function panel(headline,count,...elements){
  clear();
  const header=el('h2','lesson-part',headline);
  header.tabIndex=-1;
  screen=el('section','pen-screen');screen.append(el('p','course-kicker',count),header,...elements);
  root.replaceChildren(screen);header.focus({preventScroll:true});return screen;
 }
 const visibility=()=>{if(document.hidden)audio.stop();};
 document.addEventListener('visibilitychange',visibility);
 addEventListener('pagehide',event=>{clear();if(!event.persisted){void audio.dispose();document.removeEventListener('visibilitychange',visibility);}});
 addEventListener('pageshow',event=>{if(event.persisted){if(phase==='done')reward(false);else resume();}});
 const navigation=()=>link('К урокам',programUrl(course,module));
 function pause(){
  save();panel('Перерыв','',el('p','write-prompt','Можно отдохнуть и вернуться к заданию.'),nav(button('Продолжить',resume,true),navigation()));
 }
 function resume(){if(phase==='practice')practice();else explain();}
 function explain(){
  phase='scene';const info=lesson.scenes[scene];
  const view=panel('Объяснение Луми','Сцена '+(scene+1)+' из 3',locationArt(module,lesson.world),el('p','write-prompt',info.description));
  view.append(audio.tools(info.description));
  if(scene===0){const story=el('details','pen-story');story.append(el('summary','','Золотое перо'),el('p','',journey),audio.tools(journey));view.append(story);}
  board=board56(info.board,{example:true,audio});
  view.append(board.view,nav(
   ...(scene>0?[button('Предыдущая сцена',()=>{scene--;explain();})]:[]),
   button(scene===2?'К упражнениям':'Следующая сцена',()=>{if(scene===2)practice();else{scene++;explain();}},true),
   button('Перерыв',pause),navigation()));
  if(!reduced())requestAnimationFrame(()=>{
   if(board?.view!==view.querySelector('.pen-tiles,.write-ink,.write-map,.write-hand-board'))return;
   [...board.view.querySelectorAll('button')].find(button=>button.textContent==='Показать движение')?.click();
  });
  save();
 }
 function practice(){
  phase='practice';const lessonTask=lesson.practice[answers.length];
  current=lessonTask.rounds[rounds.length];
  const view=panel('Практика','Упражнение '+(answers.length+1)+' из 5'+(lessonTask.rounds.length>1?' · Часть '+(rounds.length+1)+' из '+lessonTask.rounds.length:''),
   el('p','write-prompt',current.prompt),audio.tools(current.prompt));
  const status=el('p','write-feedback');status.setAttribute('role','status');
  let done=false;
  const next=button('Дальше',()=>{
   if(!done)return;
   rounds=[...rounds,current.id];draft=[];
   if(rounds.length===lessonTask.rounds.length){answers=[...answers,rounds];rounds=[];}
   if(answers.length===lesson.practice.length)reward();else practice();
  },true);next.hidden=true;
  board=board56(current,{audio,strokes:draft,onChange(value){draft=value;save();},finish(){
   if(done)return;done=true;status.textContent=congratulations;next.hidden=false;void audio.play(congratulations);
  },resetResult(){done=false;next.hidden=true;status.textContent='';}});
  view.append(board.view,status,nav(button('Перерыв',pause),button('К объяснению',explain),navigation(),next));
  save();
 }
 function reward(write=true){
  phase='done';const saved=!write||saveCompletion(course,module,lesson,answers);
  if(saved)try{localStorage.removeItem(key);}catch{}
  const stars=moduleStars(course,module),view=panel('Урок завершён!','Звёзды мастерской · '+stars+' из 6',locationArt(module,lesson.world));
  if(stars===6){
   const awards=el('div','pen-awards');awards.append(graphic(module.writingMedal,module.reward),graphic(module.writingBrushImage,module.writingBrush));
   view.append(awards,el('p','write-prompt',module.reward+' · '+module.writingBrush));
  }
  if(!saved)view.append(el('p','write-status','Браузер не смог записать звёздочку.'));
  const nextModule=course.modules[lesson.world],inModule=module.lessons[module.lessons.indexOf(lesson)+1],
   next=inModule??nextModule?.lessons[0];
  view.append(nav(...(next?.scenes.length?[link('Следующий урок',lessonUrl(course,inModule?module:nextModule,next))]:[]),
   ...(courseCompleted(course)?[link('К Золотому перу',celebrationUrl(course))]:[]),navigation(),
   button('Повторить урок',()=>{scene=0;answers=[];rounds=[];draft=[];explain();})));
 }
 resume();
}
