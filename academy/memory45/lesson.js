import {el,button} from '../writing/ui.js';
import {link,styles,graphic} from '../logic/ui.js';
import {lessonUrl,moduleStars,programUrl,saveCompletion} from '../course-model.js';
import {courseCompleted,celebrationUrl} from '../activities/celebration.js';
import {mountBoard} from './board.js';
import {check,checkRound} from './model.js';
import {createLessonAudio} from '../memory/audio.js';

export function theme(){
 styles();
 if(document.querySelector('[data-memory45-style]'))return;
 const css=el('link');
 css.dataset.memory45Style='';css.rel='stylesheet';css.href=new URL('style.css',import.meta.url);
 document.head.append(css);
}
export function hero(module,index){
 const panel=el('div','logic-hero');
 panel.append(graphic(module.cover),graphic(new URL('media/lumi-'+index+'.webp',import.meta.url),'Луми'),el('p','',module.location));
 return panel;
}
export function soundControls(audio,changed=()=>{}){
 const section=el('div','lesson-actions memory45-audio');
 const volume=el('input');
 volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=audio.getVolume();
 const label=el('label','','Громкость ');
 let previous=audio.getVolume()||.65;
 function change(value){audio.setVolume(value);volume.value=value;toggle.textContent=value?'Выключить звук':'Включить звук';changed(value);}
 const toggle=button(audio.getVolume()?'Выключить звук':'Включить звук',()=>{
  const level=audio.getVolume();if(level)previous=level;change(level?0:previous);
 });
 volume.addEventListener('input',()=>change(Number(volume.value)));
 label.append(volume);section.append(label,toggle);return section;
}
const manifestUrl=new URL('media/sounds.json',import.meta.url);
export async function createAudio(){
 try{
  const response=await fetch(manifestUrl);
  if(!response.ok)throw Error('Audio index unavailable');
  const data=await response.json();
  const entries=Object.entries(data).map(([id,record])=>[id,{...record,url:new URL(record.file,manifestUrl).href}]);
  const manifest=Object.fromEntries(entries.map(([,record])=>[record.url,record.url]));
  const clips=Object.fromEntries(entries.map(([id,record])=>[id,{sound:record.url,offset:record.offset??0,duration:record.duration,gain:record.gain??.72}]));
  const audio=createLessonAudio(manifest);
  const resolve=list=>list.map(id=>clips[id]??id);
  return {...audio,has:id=>Object.hasOwn(clips,id),play:(ids,options)=>audio.play(resolve(ids),options),preload:(ids)=>audio.preload(resolve(ids))};
 }catch{return createLessonAudio({});}
}
export async function startMemory45({root,course,module,lesson}){
 theme();
 const needsAudio=lesson.scenes.some(s=>s.example.clips)||lesson.practice.some(t=>t.rounds.some(r=>r.clips));
 const audio=needsAudio?await createAudio():null;
 const key='lumi.academy.memory45.resume:'+lesson.id;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key));}catch{}
 const answers=[];
 for(const [i,value] of (Array.isArray(saved?.answers)?saved.answers:[]).entries()){
  if(!lesson.practice[i]||!check(lesson.practice[i],value))break;
  answers.push(value);
 }
 if(answers.length===lesson.practice.length){answers.length=0;saved=null;}
 let index=answers.length,scene=Math.max(0,Math.min(2,saved?.scene??0)),part=[],board;
 for(const [i,value] of (Array.isArray(saved?.part)?saved.part:[]).entries()){
  if(i>=lesson.practice[index].rounds.length-1||!checkRound(lesson.practice[index].rounds[i],value))break;
  part.push(value);
 }
 const bar=audio?soundControls(audio):null;
 function persist(phase){try{localStorage.setItem(key,JSON.stringify({phase,scene,answers,part}));}catch{}}
 function view(title,caption,withHero){
  board?.dispose();audio?.stop();
  const panel=el('section','lesson-step logic-lesson memory45-lesson');
  if(withHero)panel.append(hero(module,lesson.world));
  panel.append(el('h2','lesson-part',title),el('p','lesson-count',caption),link('К урокам',programUrl(course,module)));
  if(bar)panel.append(bar);
  root.replaceChildren(panel);return panel;
 }
 function explain(){
  persist('scene');
  const panel=view('Объяснение Луми','Сцена '+(scene+1)+' из трёх',true);
  const {text,example}=lesson.scenes[scene],area=el('div');
  const nav=el('div','lesson-actions');
  panel.append(el('p','logic-caption',text),area,nav);
  board=mountBoard(area,example,{demo:true,audio});
  if(example.clips)void audio?.preload(example.clips);
  nav.append(button(example.clips?'Послушать и посмотреть':'Смотреть ещё раз',()=>board.play()));
  if(scene)nav.append(button('Предыдущая сцена',()=>{scene--;explain();}));
  nav.append(button(scene===2?'К упражнениям':'Следующая сцена',()=>{if(scene===2)practice();else{scene++;explain();}},true));
  if(!example.clips)void board.play();
 }
 function practice(){
  persist('practice');
  const task=lesson.practice[index],round=task.rounds[part.length];
  const panel=view(task.title,'Игра '+(index+1)+' из пяти'+(task.rounds.length>1?' · Этап '+(part.length+1)+' из '+task.rounds.length:''),false);
  const area=el('div');
  panel.append(area);
  if(round.clips)void audio?.preload([...round.clips,...(round.reference??[]),...(!round.support&&audio?.has?.('cue:'+round.prompt)?['cue:'+round.prompt]:[])]);
  board=mountBoard(area,round,{audio,next(value){
   part.push(value);
   if(part.length<task.rounds.length){practice();return;}
   answers.push(part);part=[];
   if(++index===lesson.practice.length)finish();
   else practice();
  }});
 }
 function finish(){
  const completed=saveCompletion(course,module,lesson,answers);
  if(completed)try{localStorage.removeItem(key);}catch{}
  const count=moduleStars(course,module),panel=view('Урок завершён!',count+' из '+module.lessons.length+' звёзд модуля',true);
  if(count===module.lessons.length){
   const reward=el('div','logic-rewards');
   reward.append(graphic(module.memoryMedal,module.reward),graphic(module.memoryShard,module.shardName));
   panel.append(reward,el('p','logic-caption',module.reward+' · '+module.shardName));
  }
  const nav=el('div','lesson-actions'),next=module.lessons[module.lessons.indexOf(lesson)+1];
  if(next?.scenes.length)nav.append(link('Следующий урок',lessonUrl(course,module,next)));
  if(courseCompleted(course))nav.append(link('Кристалл воспоминаний',celebrationUrl(course)));
  nav.append(button('Повторить урок',()=>{index=0;scene=0;answers.length=0;part=[];explain();}));
  panel.append(nav);
 }
 if(saved?.phase==='practice')practice();else explain();
}
