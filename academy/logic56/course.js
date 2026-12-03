import {el,button} from '../writing/ui.js';
import {graphic,link} from '../logic/ui.js';
import {lessonUrl,programUrl,saveCompletion,moduleStars,checkAnswer} from '../course-model.js';
import {mountBoard} from './board.js';
import {voice} from './audio.js';
import {artUrl} from './art.js';

export function loadStyle(){
 if(document.querySelector('[data-logic56-style]'))return;
 const node=el('link');node.rel='stylesheet';node.href=new URL('./style.css',import.meta.url);node.dataset.logic56Style='';
 document.head.append(node);
}
export async function startLogic56({root,course,module,lesson}){
 loadStyle();
 let audio;
 try{audio=await voice(lesson.world);}catch{}
 const key='lumi.logic56.'+lesson.id;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key));}catch{}
 const answers=[];
 for(const a of saved?.answers??[]){
  if(!lesson.practice[answers.length]||!checkAnswer(lesson.practice[answers.length],a))break;
  answers.push(a);
 }
 if(answers.length===lesson.practice.length)answers.length=0;
 let index=answers.length,step=0,prior=[],scene=Math.min(2,Math.max(0,Number(saved?.scene)||0)),board;
 const soundStatus=el('span','l56-voice-status');
 const speak=text=>{if(text)void (audio?.say(text)??Promise.reject()).catch(()=>{
  soundStatus.textContent='Озвучка недоступна. Попроси взрослого прочитать подсказку.';
 });};
 const dispose=()=>{audio?.stop();board?.dispose();};
 window.addEventListener('pagehide',()=>{dispose();void audio?.dispose();},{once:true});
 function persist(phase){
  try{localStorage.setItem(key,JSON.stringify({phase,scene,answers}));}catch{}
 }
 function panel(title,subtitle,cover=false){
  dispose();soundStatus.textContent=audio?'':'Озвучка недоступна. Попроси взрослого прочитать инструкцию.';
  const pane=el('section','lesson-step l56-course ym-hide-content');
  if(cover){
   const hero=el('div','l56-hero');
   hero.style.backgroundImage='url("'+artUrl('world-'+lesson.world)+'")';
   hero.append(graphic(new URL('../../images/lumi-transparent.png',import.meta.url),'Луми'));pane.append(hero);
  }
  pane.append(el('h2','lesson-part',title),el('p','lesson-count',subtitle));
  root.replaceChildren(pane);return pane;
 }
 function voiceControls(text){
  const n=el('div','lesson-actions');
  const volume=el('input');volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=audio?.getVolume()??0;
  volume.setAttribute('aria-label','Громкость речи');volume.addEventListener('input',()=>audio?.setVolume(Number(volume.value)));
  n.append(button('Послушать',()=>speak(text),true),button('Остановить звук',()=>audio?.stop()),volume,soundStatus);
  void audio?.preload(text);
  return n;
 }
 function explain(){
  persist('scene');
  const current=lesson.scenes[scene],pane=panel('Объяснение Луми','Сцена '+(scene+1)+' из 3',true);
  const area=el('div');
  pane.append(el('p','',current.narrationText),voiceControls(current.narrationText),area);
  board=mountBoard(area,current.example,{demo:true,speak});
  const nav=el('div','lesson-actions');
  if(scene>0)nav.append(button('Предыдущая сцена',()=>{scene--;explain();}));
  nav.append(button('Повторить показ',()=>{board?.play();speak(current.narrationText);}),
   button(scene===2?'К практике':'Следующая сцена',()=>{if(scene===2)practice();else{scene++;explain();}},true),link('К урокам',programUrl(course,module)));
  pane.append(nav);board.play();
 }
 function practice(){
  persist('practice');
  const task=lesson.practice[index],round=task.rounds[step];
  const pane=panel(task.title,'Упражнение '+(index+1)+' из 5 · Этап '+(step+1)+' из '+task.rounds.length);
  const area=el('div'),nav=el('div','lesson-actions');
  if(round.requiresAdult)pane.append(el('p','','Можно объяснить ответ взрослому.'));
  pane.append(el('p','',round.instructionText),voiceControls(round.narrationText),area,nav);
  nav.append(button('Вернуться к объяснению',explain),link('К урокам',programUrl(course,module)));
  board=mountBoard(area,round,{speak,onNext:value=>{
   prior.push(value);
   if(++step<task.rounds.length){practice();return;}
   answers.push(prior);prior=[];step=0;
   if(++index===lesson.practice.length)finish();else practice();
  }});
 }
 function finish(){
  const ok=saveCompletion(course,module,lesson,answers);
  if(ok)try{localStorage.removeItem(key);}catch{}
  const stars=moduleStars(course,module);
  const pane=panel('Урок завершён!','Звёзды модуля · '+stars+' из 6',true);
  if(stars===6){
   const prizes=el('div','l56-prizes');
   prizes.append(graphic(artUrl('medal-'+lesson.world),module.reward),graphic(artUrl('gear-'+lesson.world),module.logicKey));pane.append(prizes);
  }
  if(!ok)pane.append(el('p','','Браузер не смог сохранить прогресс.'));
  const nav=el('div','lesson-actions');
  const next=module.lessons[module.lessons.indexOf(lesson)+1];
  if(next?.scenes.length)nav.append(link('Следующий урок',lessonUrl(course,module,next)));
  nav.append(link('К урокам',programUrl(course,module)),button('Повторить урок',()=>{
   index=0;step=0;prior=[];scene=0;answers.length=0;explain();
  }));
  pane.append(nav);
 }
 if(saved?.phase==='practice')practice();else explain();
}
