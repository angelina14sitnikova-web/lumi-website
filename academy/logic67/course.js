import {el,button} from '../writing/ui.js';
import {lessonUrl,programUrl,isComplete,moduleStars,saveCompletion} from '../course-model.js';
import {checkRound} from './model.js';
import {assembly,orderBoard,routeBoard,rotation,selection,sorting,tileBoard} from './boards.js';
import {experiment} from './experiments.js';
import {artImage,islandArt,itemTile,lumi,visual,accents} from './art.js';
import {archipelago,lighthouse,scenePlayer} from './scenes.js';

export function addStyle(){
  if(document.querySelector('link[data-logic67]'))return;
  const css=el('link');
  css.rel='stylesheet';
  css.href=new URL('./course.css',import.meta.url);
  css.dataset.logic67='';
  document.head.append(css);
}
export function link(label,href){
  const anchor=el('a','academy-button',label);
  anchor.href=href;
  return anchor;
}
export function header(module,world){
  const box=el('header','island-hero');
  box.append(artImage(islandArt(world),''),el('strong','',module.location),lumi('island-hero-lumi'));
  return box;
}

function demoSample(round) {
  const box=el('div','island-sample island-scene-row');
  box.setAttribute('aria-label','Образец или условие');
  box.append(...round.sample.map(entry=>itemTile(entry)));
  return box;
}
const renderers={pick:selection,multi:selection,sort:sorting,openSort:sorting,order:orderBoard,
  pattern:tileBoard,mosaic:tileBoard,invent:tileBoard,route:routeBoard,predict:routeBoard,
  rotate:rotation,assemble:assembly,observe:experiment};
const gates=['Ворота признаков','Мост закономерностей','Лабиринт алгоритмов','Зеркальный зал','Башня мудрости'];

export function startLogic67({root,course,module,lesson}){
  addStyle();
  root.classList.add('logic67','ym-hide-content','ym-disable-clickmap','ym-disable-tracklink','ym-disable-submit');
  root.style.setProperty('--island-accent',accents[lesson.world-1]);
  const panel=el('section','lesson-step island-panel'), answers=[];
  const banner=header(module,lesson.world);
  root.replaceChildren(banner,panel);
  const finalLesson=lesson.id==='logic-67-lesson-7-6';
  function stage(label,title){
    const heading=el('h2','',title);
    heading.tabIndex=-1;
    panel.replaceChildren(el('p','island-step-label',label),heading);
    return heading;
  }
  function teaching(index,moveFocus=false){
    const part=lesson.scenes[index];
    const heading=stage('Сцена '+(index+1)+' из 3','Луми объясняет');
    const screen=el('div','island-screen'), caption=el('div','island-dialogue');
    scenePlayer(screen,part,course);
    caption.append(lumi(),el('p','',part.text));
    const next=button(index===2?'К упражнениям':'Следующая сцена',()=>{
      if(index===2)practice(0,0);
      else teaching(index+1,true);
    },true);
    panel.append(screen,caption,next);
    if(moveFocus)heading.focus();
  }
  function practice(taskIndex,roundIndex){
    const task=lesson.practice[taskIndex], round=task.rounds[roundIndex];
    const heading=stage((finalLesson?gates[taskIndex]+' · ':'')+'Упражнение '+(taskIndex+1)+' из 5'+
      (task.rounds.length>1?' · часть '+(roundIndex+1)+' из '+task.rounds.length:''),round.prompt);
    if(round.sample)panel.append(demoSample(round));
    const surface=el('div','island-surface');
    const interact=renderers[round.mode](surface,round);
    const status=el('p','island-feedback');status.setAttribute('role','status');
    const hint=el('div','island-hint');hint.hidden=true;
    hint.append(lumi(),el('p','',round.hint));
    const actions=el('div','island-controls');
    let errors=0;
    function reveal(){hint.hidden=false;interact.guide?.();}
    const check=button('Проверить',()=>{
      if(interact.blocked?.()){
        status.textContent=round.mode==='observe'?'Сначала выбери догадку и запусти опыт.':'Сначала выполни команды.';
        return;
      }
      const result=interact.read();
      if(!checkRound(round,result)){
        errors++;
        status.textContent='Давай посмотрим внимательнее!';
        if(errors>=2)reveal();
        return;
      }
      answers[taskIndex]??=[];
      answers[taskIndex][roundIndex]=structuredClone(result);
      surface.classList.add('island-correct');
      for(const control of surface.querySelectorAll('button,select'))control.disabled=true;
      for(const draggable of surface.querySelectorAll('[draggable=true]'))draggable.draggable=false;
      check.disabled=true;
      status.replaceChildren(lumi('island-feedback-lumi'),el('span','',
        finalLesson&&roundIndex===task.rounds.length-1?'Ворота открылись!':'Получилось!'));
      const next=button('Дальше',()=>{
        if(roundIndex+1<task.rounds.length)practice(taskIndex,roundIndex+1);
        else if(taskIndex<4)practice(taskIndex+1,0);
        else finish();
      },true);
      actions.append(next);
      next.focus();
    },true);
    actions.append(check,button('Подсказка',reveal));
    const help=el('details','island-adult');
    help.append(el('summary','','Помощь взрослого'),el('p','',
      'Прочитайте короткое условие и предложите ребёнку показать ответ на экране. Дайте время проверить выбор. Можно вместе обсудить, почему он подходит.'));
    panel.append(surface,actions,status,hint,help);
    heading.focus();
  }
  function finish(){
    const already=isComplete(course,module,lesson);
    const before=moduleStars(course,module);
    const saved=saveCompletion(course,module,lesson,answers);
    const complete=moduleStars(course,module)===module.lessons.length;
    const heading=stage(module.location,'Урок пройден');
    panel.append(el('p','',saved?(already?'Ты снова прошёл урок.':'Получена звезда за урок.'):
      'Не удалось сохранить прогресс в браузере.'));
    if(!saved){
      panel.append(button('Сохранить ещё раз',finish));
    } else if(complete) {
      const reward=el('section','island-module-reward');
      if(before<module.lessons.length)reward.classList.add('island-ignition');
      const exhibit=el('div','island-reward-view');
      exhibit.append(artImage(islandArt(lesson.world),''),lighthouse(true));
      reward.append(exhibit,rewardIcon(module),el('h3','',module.reward),
        el('p','','Кристалл мудрости · '+module.crystalColor),el('p','',module.logicFinalLine));
      panel.append(reward);
    }
    const nav=el('div','island-controls');
    const next=module.lessons[module.lessons.indexOf(lesson)+1]??course.modules[lesson.world]?.lessons[0];
    const nextModule=module.lessons.includes(next)?module:course.modules[lesson.world];
    if(next&&nextModule)nav.append(link('Следующий урок',lessonUrl(course,nextModule,next)));
    if(course.modules.every(world=>moduleStars(course,world)===world.lessons.length)){
      nav.append(link('Семь сияющих островов','celebration.html?course='+course.id));
    }
    nav.append(link('К карте островов',programUrl(course)),button('Повторить урок',()=>{
      answers.length=0;teaching(0,true);
    }));
    panel.append(nav);heading.focus();
  }
  teaching(0);
}
export function rewardIcon(module){
  const group=el('div','island-prize');
  const medal=el('span','island-medal');
  medal.append(visual({art:module.logicMedalSymbol,label:module.reward}));
  medal.setAttribute('role','img');
  medal.setAttribute('aria-label',module.reward);
  const crystal=el('span','island-crystal');
  crystal.style.background=module.logicCrystalColor;
  crystal.setAttribute('role','img');crystal.setAttribute('aria-label','Кристалл мудрости');
  group.append(medal,crystal);
  return group;
}
export function startMap(course,catalog) {
  addStyle();
  const intro=el('section','logic67 island-intro');
  intro.setAttribute('aria-label','Карта семи островов');
  const counts=course.modules.map(module=>moduleStars(course,module));
  const map=archipelago(course,counts,{links:true,url:module=>programUrl(course,module)});
  const speech=el('div','island-dialogue');
  speech.append(lumi(),el('p','','Привет, исследователь! На островах мудрости погасли волшебные маяки. Будем искать закономерности, разгадывать загадки и делать открытия!'));
  const first=course.modules.find(module=>module.lessons.some(lesson=>!isComplete(course,module,lesson)))??course.modules[0];
  const lesson=first.lessons.find(lesson=>!isComplete(course,first,lesson))??first.lessons[0];
  intro.append(map,speech,link(counts.some(Boolean)?'Продолжить путешествие':'Начать путешествие',lessonUrl(course,first,lesson)),
    link('Посмотреть мои награды','celebration.html?course='+course.id));
  catalog.prepend(intro);
}
