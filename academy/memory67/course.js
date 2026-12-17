import {el,button} from '../writing/ui.js';
import {lessonUrl,programUrl,isComplete,moduleStars,saveCompletion} from '../course-model.js';
import {checkRound} from './model.js';
import {card,lumi,object} from './art.js';
import {buildBoard,picture,mapView,animateRoute} from './boards.js';
import {explanation,lanternLight,mapCard,narrationControls,worldImage} from './scenes.js';
import {memoryAudio} from './audio.js';

export const title='Луми и тайна Хранителей памяти';
export function style(){
 if(document.querySelector('[data-memory67-style]'))return;
 const sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL('./course.css',import.meta.url);
 sheet.dataset.memory67Style='true';document.head.append(sheet);
}
export const link=(label,href)=>{
 const node=el('a','academy-button',label);node.href=href;return node;
};
function shield(root){
 root.classList.add('memory67','ym-hide-content','ym-disable-clickmap','ym-disable-tracklink','ym-disable-submit');
}
export function hero(module,world){
 const node=el('header','memo-hero'), image=el('img');
 image.src=worldImage(world);image.alt='';image.draggable=false;
 node.append(image,el('strong','',module.location),lumi('memo-hero-lumi'));
 return node;
}
export function medal(module,world){
 const section=el('div','memo-reward-icons');
 const icon=el('span','memo-medal');
 icon.setAttribute('role','img');icon.setAttribute('aria-label',module.reward);
 icon.append(object({art:module.memoryIcon,id:module.memoryIcon,label:module.reward}));
 section.append(icon,lanternLight(world,true));
 return section;
}
export function startMemoryMap(course,catalog){
 style();
 const section=el('section','memo-intro');
 shield(section);
 const counts=course.modules.map(module=>moduleStars(course,module));
 const module=course.modules.find(module=>module.lessons.some(lesson=>!isComplete(course,module,lesson)))??course.modules[0];
 const lesson=module.lessons.find(lesson=>!isComplete(course,module,lesson))??module.lessons[0];
 const mood=el('div','memo-map-hero'), panorama=el('img');
 panorama.src=worldImage(6);panorama.alt='';
 mood.append(panorama,lanternLight(6,counts.every(n=>n===6)),lumi('memo-hero-lumi'));
 const message=el('div','memo-dialogue');
 message.append(lumi(),el('p','','Привет, мой друг! В Королевстве воспоминаний исчезли шесть волшебных огоньков. Давай отправимся на поиски. Нам помогут внимание и память!'));
 const controls=el('div','memo-controls');
 controls.append(link(counts.some(Boolean)?'Продолжить путешествие':'Начать путешествие',lessonUrl(course,module,lesson)),
  link('Мои награды','celebration.html?course='+course.id));
 section.append(mood,mapCard(course,counts,module=>programUrl(course,module)),message,controls);
 catalog.prepend(section);
}

function stageStudy(host,study,audio,onReady,preset){
 let cancel=()=>{};
 const advance=button('Я запомнил',()=>{},true);
 let selected=[...(preset??[])], ready=true;
 function update(){
  advance.disabled=!ready || Boolean(study.chooseCount&&selected.length!==study.chooseCount);
 }
 const controls=el('div','memo-controls');
 if(study.audio||study.speech){
  ready=false;
  cancel=narrationControls(host,study,audio,{onPlayed:()=>{ready=true;update();}});
 }
 if(study.map){
  const view=mapView(study.map,true);
  host.append(view.board);
  let run=0;
  ready=false;
  const replay=button('Показать путь',async()=>{
   const id=++run;
   await animateRoute(view,study.map,study.map.steps,()=>view.board.isConnected&&id===run);
   if(id===run){ready=true;update();}
  });
  controls.append(replay,button('Остановить движение',()=>{run++;}));
  cancel=()=>{run++;};
 }
 if(study.items){
  const lookup=new Map(study.items.filter(Boolean).map(item=>[item.id,item]));
  const show=el('div','memo-study-items');
  if(study.layout){
   host.append(picture(study.layout.map(id=>lookup.get(id)),{cols:study.cols,caption:false}));
  } else if(study.chooseCount || study.organize || study.imagine) {
   const ordered=study.items.slice();
   const board=el('div','memo-study-picture');
   const memoryPicture=el('div','memo-scene-row memo-created-image');
   const updatePicture=()=>{
    if(!study.chooseCount)return;
    memoryPicture.replaceChildren(...selected.map(id=>card(lookup.get(id),{caption:false})));
   };
   const picked=new Map();
   const strategyButtons=el('div','memo-controls');
   if(study.organize)strategyButtons.append(button('Объединить в группы',()=>{
    ordered.sort((a,b)=>(a.color??a.shape??category(a.id)).localeCompare(b.color??b.shape??category(b.id)));
    for(const item of ordered)show.append(picked.get(item.id));
    show.classList.toggle('memo-grouped',true);
   }));
   if(study.imagine)strategyButtons.append(button('Соединить в образ',()=>{
    board.classList.toggle('memo-collage');
   }));
   for(const item of ordered){
    const node=button('',()=>{
     if(study.chooseCount){
      if(selected.includes(item.id))selected=selected.filter(id=>id!==item.id);
      else if(selected.length<study.chooseCount)selected.push(item.id);
      node.setAttribute('aria-pressed',String(selected.includes(item.id)));
      update();updatePicture();
     } else {
      const marked=node.getAttribute('aria-pressed')==='true';
      node.setAttribute('aria-pressed',String(!marked));
     }
    });
    node.className='memo-option';node.dataset.studyChoice=item.id;
    node.setAttribute('aria-label',item.label);
    node.setAttribute('aria-pressed',String(selected.includes(item.id)));
    node.append(card(item));show.append(node);picked.set(item.id,node);
   }
   board.append(show);
   host.append(board,strategyButtons);
   if(study.chooseCount){
    host.prepend(el('p','memo-note','Выбери пять предметов для своей картинки.'));
    host.append(memoryPicture);updatePicture();
   }
  } else {
   show.append(...study.items.map(item=>card(item)));
   if(study.story)show.classList.add('memo-story');
   host.append(show);
  }
 }
 advance.addEventListener('click',()=>{cancel();audio.stop();onReady(selected);});
 controls.append(advance);host.append(controls);update();
 return cancel;
}
function category(id){
 const groups=['apple pear plum banana','cup plate bowl spoon','bus car train bicycle','coat hat scarf mitten boot',
  'chair table shelf','ball block doll robot','tree flower leaf'];
 const index=groups.findIndex(group=>group.split(' ').includes(id));
 return index<0?'other':String(index);
}

const feedback=['Отличная работа!','Ты заметил важную деталь!','Как здорово ты запомнил!','У тебя получилось!','Ты настоящий исследователь!'];
export function startMemory67({root,course,module,lesson}){
 style();shield(root);
 root.dataset.memoryWorld=String(lesson.world);
 const audio=memoryAudio();
 let stopView=()=>{};
 const answers=[];
 const panel=el('section','lesson-step memo-panel');
 const navigation=el('div','memo-controls');
 navigation.append(link('Выйти из урока',programUrl(course,module)));
 navigation.addEventListener('click',()=>{stopView();audio.stop();});
 root.replaceChildren(hero(module,lesson.world),navigation,panel);
 addEventListener('pagehide',event=>{stopView();if(!event.persisted)void audio.dispose();else audio.stop();});
 function screen(label,title,focus=true){
  stopView();stopView=()=>{};audio.stop();
  const h=el('h2','',title);h.tabIndex=-1;
  panel.replaceChildren(el('p','memo-step-label',label),h);
  if(focus)h.focus({preventScroll:false});
 }
 function teach(index){
  const part=lesson.scenes[index];
  const label=lesson.id==='memory-67-lesson-6-6'?'Тайна Великого фонаря':'Луми объясняет';
  screen('Сцена '+(index+1)+' из 3',label,index!==0);
  const stage=el('div','memo-teaching');
  const dialog=el('div','memo-dialogue');
  dialog.append(lumi(),el('p','',part.text));
  panel.append(stage,dialog,button(index===2?'К упражнениям':'Следующая сцена',()=>{
   if(index===2)practice(0,0);
   else teach(index+1);
  },true));
  stopView=explanation(stage,part,audio);
 }
 function practice(taskIndex,roundIndex,stage='study',ownSelection){
  const task=lesson.practice[taskIndex],round=task.rounds[roundIndex];
  const count='Упражнение '+(taskIndex+1)+' из 5'+(task.rounds.length>1?' · часть '+(roundIndex+1)+' из '+task.rounds.length:'');
  if(round.study&&stage==='study'){
   screen(count,round.study.audio||round.study.speech?'Сначала послушай':'Сначала запомни');
   const study=el('section','memo-study');
   panel.append(study);
   const stimulus=round.voiceSrc?{...round.study,voiceSrc:round.voiceSrc}:round.study;
   stopView=stageStudy(study,stimulus,audio,choices=>practice(taskIndex,roundIndex,'answer',choices),ownSelection);
   return;
  }
  screen(count,round.prompt);
  const context=el('div','memo-context');
  if(round.signal)context.append(card(round.signal));
  if(round.legend)for(const [signal,rule] of round.legend){
   const pair=el('div','memo-rule');pair.append(card(signal),el('span','memo-arrow','→'),card(rule));context.append(pair);
  }
  if(round.ruleLabel)context.append(el('strong','memo-chip',round.ruleLabel));
  if(!round.study&&round.sample)context.append(...round.sample.map(item=>card(item)));
  if(round.cues)context.append(...round.cues.map(item=>card(item)));
  if(round.after&&round.mode!=='difference')context.append(picture(round.after));
  if(context.childElementCount)panel.append(context);
  const surface=el('div','memo-exercise');
  const board=buildBoard(surface,round,audio,ownSelection);
  const actions=el('div','memo-controls'), status=el('p','memo-status');status.setAttribute('role','status');
  let attempts=0;
  const retry=()=>{
   if(round.study)practice(taskIndex,roundIndex,'study',ownSelection);
  };
  const hint=el('p','memo-hint','');hint.hidden=true;
  function showHint(){
   hint.hidden=false;
   hint.textContent=round.study?'Если нужно, вернись к образцу. Потом попробуй восстановить его по частям.':
    round.mode==='difference'?'Сравни картинки по местам: сначала верх, потом середину и низ.':
    round.mode==='sort'?'Проверь значок нового правила и признак у каждого предмета.':'Проверь один признак или одно место за раз.';
   board.guide?.();
  }
  const submit=button(round.mode==='strategy'?'Готово':'Проверить',async()=>{
   const answer=board.read();
   if(!checkRound(round,answer)){
    status.textContent=attempts++?'Вспомним вместе.':'Давай попробуем ещё раз.';
    if(attempts>1)showHint();
    return;
   }
   submit.disabled=true;
   answers[taskIndex]??=[];answers[taskIndex][roundIndex]=structuredClone(answer);
   surface.classList.add('memo-positive');
   for(const node of surface.querySelectorAll('button'))node.disabled=true;
   if(repeat)repeat.disabled=true;
   audio.stop();
   await board.show?.();
   if(!surface.isConnected)return;
   status.replaceChildren(lumi('memo-joy'),el('span','',feedback[taskIndex]));
   if(round.adult)panel.append(el('p','memo-note',round.adult));
   const next=button('Дальше',()=>{
    if(roundIndex+1<task.rounds.length)practice(taskIndex,roundIndex+1);
    else if(taskIndex+1<lesson.practice.length)practice(taskIndex+1,0);
    else finish();
   },true);
   actions.append(next);next.focus();
  },true);
  actions.append(submit,button('Подсказка',showHint));
  const repeat=round.study?button(round.study.audio||round.study.speech?'Послушать ещё раз':'Посмотреть ещё раз',retry):null;
  if(repeat)actions.append(repeat);
  if(roundIndex>0)actions.append(button('К предыдущей части',()=>practice(taskIndex,roundIndex-1)));
  else if(taskIndex>0)actions.append(button('К предыдущему заданию',()=>practice(taskIndex-1,0)));
  const help=el('details','memo-adult');
  help.append(el('summary','','Помощь взрослого'),el('p','','Прочитайте условие и дайте время подумать. Ребёнок может снова открыть образец.'));
  panel.append(surface,actions,status,hint,help);
 }
 function finish(){
  const before=moduleStars(course,module), known=isComplete(course,module,lesson), saved=saveCompletion(course,module,lesson,answers);
  screen(module.location,'Урок пройден');
  panel.append(el('p','',saved?(known?'Урок повторён.':'Получена звезда за первое прохождение.'):
   'Браузер не смог сохранить прогресс.'));
  if(!saved)panel.append(button('Сохранить ещё раз',finish));
  if(saved&&moduleStars(course,module)===module.lessons.length){
   const reward=el('div','memo-earned');
   if(before<module.lessons.length)reward.classList.add('memo-glow');
   reward.append(medal(module,lesson.world),el('h3','',module.reward),el('p','',module.memoryRewardLine));
   panel.append(reward);
  }
  const nav=el('div','memo-controls');
  const next=module.lessons[module.lessons.indexOf(lesson)+1]??course.modules[lesson.world]?.lessons[0];
  const nextModule=module.lessons.includes(next)?module:course.modules[lesson.world];
  if(next&&nextModule)nav.append(link('Следующий урок',lessonUrl(course,nextModule,next)));
  if(course.modules.every(module=>moduleStars(course,module)===module.lessons.length))
   nav.append(link('Великий фонарь памяти','celebration.html?course='+course.id));
  nav.append(link('К карте королевства',programUrl(course)),button('Повторить урок',()=>{answers.length=0;teach(0);}));
  panel.append(nav);
 }
 teach(0);
}
