import {button,el} from '../writing/ui.js';
import {graphic,link,styles} from '../logic/ui.js';
import {lessonUrl,moduleStars,programUrl,saveCompletion} from '../course-model.js';
import {celebrationUrl,courseCompleted} from '../activities/celebration.js';
import {mountBoard} from './board.js';
import {makeAudio} from './audio.js';
import {correct,check} from './model.js';

export const adult='Если озвучка недоступна, попроси взрослого прочитать инструкцию. Для музыкальных заданий понадобится звук.';
export function harborStyle(){
 styles();
 if(document.querySelector('[data-harbor-style]'))return;
 const sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL('./course.css',import.meta.url);sheet.dataset.harborStyle='';
 document.head.append(sheet);
}
export function cover(module,world){
 const hero=el('figure','harbor-hero');
 hero.append(graphic(module.cover),graphic('memory56/media/lumi-'+world+'.webp','Луми'),
  graphic(module.guideArt,module.guide),el('figcaption','',module.location+' · '+module.guide));
 return hero;
}
export async function startMemory56({root,course,module,lesson}){
 harborStyle();
 const audio=await makeAudio(lesson,lesson.world);
 const key='lumi.academy.memory56.resume.v1.'+lesson.id;
 let saved=null;
 try{saved=JSON.parse(localStorage.getItem(key));}catch{}
 let answers=[],partial=[],index=0,scene=0,sub=0,board,draft=null;
 for(const response of Array.isArray(saved?.answers)?saved.answers:[]){
  if(!lesson.practice[answers.length]||!check(lesson.practice[answers.length],response))break;
  answers.push(response);
 }
 if(answers.length===lesson.practice.length)answers=[];
 index=answers.length;
 for(const response of Array.isArray(saved?.partial)?saved.partial:[]){
  const r=lesson.practice[index].rounds[partial.length];
  if(!r||!correct(r,response))break;
  partial.push(response);
 }
 if(partial.length===lesson.practice[index].rounds.length)partial=[];
 sub=partial.length;scene=Math.min(2,Math.max(0,Number(saved?.scene)||0));
 if(saved?.draft?.round===lesson.practice[index].rounds[sub].id)draft=saved.draft;
 function persist(phase){
  try{localStorage.setItem(key,JSON.stringify({phase,scene,answers,partial,draft}));}catch{}
 }
 function stop(){board?.dispose();audio.stop();}
 addEventListener('pagehide',event=>{stop();if(!event.persisted)void audio.dispose();});
 addEventListener('pageshow',event=>{if(event.persisted){if(answers.length===lesson.practice.length)finish();else if(index||partial.length||saved?.phase==='practice')practice();else explain();}});
 function panel(heading,count,illustrate=false){
  stop();
  const card=el('section','lesson-step harbor-lesson');
  if(illustrate)card.append(cover(module,lesson.world));
  const top=el('h2','lesson-part',heading);top.tabIndex=-1;
  card.append(top,el('p','lesson-count',count));root.replaceChildren(card);top.focus({preventScroll:true});
  return card;
 }
 function voice(card,text){
  const fallback=el('p','harbor-note',audio.has(text)?'':adult);fallback.setAttribute('role','status');
  card.append(audio.tools(text,()=>{fallback.textContent=adult;}),fallback);
 }
 function explain(){
  persist('explain');
  const current=lesson.scenes[scene],card=panel('Объяснение Луми','Сцена '+(scene+1)+' из 3',true);
  card.append(el('p','harbor-instruction',current.text));voice(card,current.text);
  const host=el('div'),menu=el('div','harbor-controls');
  card.append(host,menu);
  board=mountBoard(host,current.example,{demo:true,audio});
  if(!current.example.clips?.length&&current.example.mode!=='rhythm')board.play();
  if(scene>0)menu.append(button('Предыдущая сцена',()=>{scene--;explain();}));
  menu.append(button('Повторить показ',()=>board.play()),button(scene===2?'Перейти к практике':'Следующая сцена',()=>{
   if(scene===2)practice();else{scene++;explain();}
  },true));
 }
 function practice(){
  persist('practice');
  const task=lesson.practice[index],current=task.rounds[sub],card=panel('Практика',
   'Задание '+(index+1)+' из 5'+(task.rounds.length>1?' · Часть '+(sub+1)+' из '+task.rounds.length:''));
  card.append(el('p','harbor-instruction',current.prompt));voice(card,current.prompt);
  const host=el('div');card.append(host);
  board=mountBoard(host,current,{audio,saved:draft,onEdit:(state)=>{draft={...draft,...state,round:current.id};persist('practice');},
   next(response){
    partial.push(response);draft=null;
    if(sub+1<task.rounds.length){sub++;practice();return;}
    answers.push(partial);sub=0;partial=[];
    if(index+1===lesson.practice.length)finish();
    else{index++;practice();}
   }});
  const links=el('div','harbor-controls');
  links.append(button('К объяснению',explain),link('К урокам',programUrl(course,module)));card.append(links);
 }
 function finish(){
  const ok=saveCompletion(course,module,lesson,answers);
  if(ok)try{localStorage.removeItem(key);}catch{}
  const stars=moduleStars(course,module),card=panel('Урок завершён!',stars+' из 6 звёзд острова',true);
  if(ok&&stars===6){
   const awards=el('div','harbor-awards');
   awards.append(graphic(module.memoryMedal,module.reward),graphic(module.crystalArt,module.crystal));
   card.append(awards,el('p','harbor-instruction',module.reward+' · '+module.crystal));
  }else card.append(el('p','harbor-instruction',ok?'Звезда в твоей коллекции.':'Браузер не смог сохранить прогресс.'));
  const nav=el('div','harbor-controls'),following=module.lessons[module.lessons.indexOf(lesson)+1];
  if(following?.scenes.length)nav.append(link('Следующий урок',lessonUrl(course,module,following)));
  if(courseCompleted(course))nav.append(link('Великий маяк',celebrationUrl(course)));
  nav.append(link('К урокам',programUrl(course,module)),button('Повторить урок',()=>{
   scene=0;index=0;sub=0;answers=[];partial=[];draft=null;explain();
  }));card.append(nav);
 }
 if(saved?.phase==='practice')practice();else explain();
}
