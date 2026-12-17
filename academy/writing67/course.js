import {isComplete,lessonUrl,moduleStars,programUrl,saveCompletion} from '../course-model.js';
import {activity,demonstration} from './activities.js';
import {button,dot,el,mascot,svg} from './graphics.js';
import {polyline} from '../writing/pictures.js';
import {halves,mirror,point,row,travel} from './paths.js';
import {check} from './model.js';
import {canPrint,printIndex,printSheets} from './print.js';
import {cover,finale,intro,manuscript} from './worlds.js';

const printUrl='program.html?course=writing-6-7&view=print';
const rewardsUrl='celebration.html?course=writing-6-7';
const introKey='lumi.academy.writing67.journey.v1';
export function loadStyle(){
  if(document.querySelector('[data-wm-style]'))return;
  const link=el('link');link.rel='stylesheet';link.href='writing67/style.css';link.dataset.wmStyle='';
  document.head.append(link);
}
const link=(text,url,primary=false)=>{
  const a=el('a',primary?'academy-button':'lesson-secondary',text);a.href=url;return a;
};
const controls=(...buttons)=>{
  const wrap=el('div','wm-controls');wrap.append(...buttons);return wrap;
};
function art(src,alt='',className=''){
  const img=el('img',className);img.src=src;img.alt=alt;img.decoding='async';return img;
}
function theme(root,world){
  root.style.setProperty('--wm-accent',world.color);root.style.setProperty('--wm-wash',world.wash);
}
function speech(text,id,audio=null){
  const box=el('div','wm-speech');
  box.dataset.audioId=id;
  box.append(art(mascot,'Луми'),el('p','',text));
  if(audio){
    const voice=el('audio');voice.controls=true;voice.preload='none';voice.src=audio;box.append(voice);
  }
  return box;
}
function badge(world){
  const node=el('figure','wm-badge'),medal=el('span','wm-medal',world.symbol);
  medal.setAttribute('aria-hidden','true');
  node.append(medal,el('figcaption','',world.reward));
  theme(node,world);return node;
}
function manuscriptPage(world){
  const page=el('figure','wm-manuscript-page');
  const index=manuscript.indexOf(world);
  const preview=svg('svg',{viewBox:'0 0 640 430','aria-hidden':'true',class:'wm-page-drawing'});
  const designs=[
    [],[travel.wave],[],row(['arc','oval','arc','oval']),[...halves.butterfly,...halves.butterfly.map(mirror)],
    row(['bar','hook','oval','loop']),row(['circle','arc','oval','bar']),
  ];
  designs[index].forEach((path,i)=>preview.append(polyline(path,{stroke:world.color,'stroke-width':12,'class':'wm-manuscript-ink','data-order':i})));
  if(index===0)for(let i=0;i<5;i++)preview.append(dot(point(104+108*i,218+(i%2?54:-54)),32,world.color,{opacity:.43+i*.11,class:'wm-manuscript-ink'}));
  if(index===2)for(let i=0;i<9;i++){
    const cx=228+i%3*65,cy=124+Math.floor(i/3)*65;
    preview.append(svg('rect',{x:cx,y:cy,width:59,height:59,rx:9,
      fill:i%2?world.color:'#e8be73',opacity:i%2?'.88':'.66',class:'wm-manuscript-ink'}));
  }
  page.append(preview,el('figcaption','',world.page));theme(page,world);
  return page;
}
function book(complete=false){
  const volume=el('div','wm-book'+(complete?' wm-bound-book':''));
  volume.setAttribute('aria-hidden','true');
  volume.append(el('span','wm-book-leaf','✧'),el('span','wm-book-leaf','✦'));
  return volume;
}
function hero(world,alt,child){
  const stage=el('div','wm-hero-art');
  stage.append(art(cover(world),alt),child);
  return stage;
}
function bookStory(phase){
  const graphic=el('div','wm-story');
  const content=phase==='workbook'?book(true):el('div','wm-story-pages');
  if(phase!=='workbook')for(const world of manuscript.slice(0,6))content.append(manuscriptPage(world));
  graphic.append(art(cover(manuscript[6]),''),content);
  if(phase==='skills')content.classList.add('wm-story-skills');
  const replay=()=>{graphic.classList.remove('wm-play');void graphic.offsetWidth;graphic.classList.add('wm-play');};
  replay();
  return {graphic,replay,pause:()=>graphic.classList.toggle('wm-paused'),destroy(){}};
}
function didBegin(){try{return localStorage.getItem(introKey)==='yes';}catch{return false;}}
function begin(){try{localStorage.setItem(introKey,'yes');}catch{/* The page can continue without storage. */}}

export function mountWritingMap(course,catalog){
  loadStyle();
  if(new URLSearchParams(location.search).get('view')==='print'){
    printIndex(catalog,course,programUrl(course));return;
  }
  const wrap=el('section','wm-course-map academy-frame');
  const opening=el('div','wm-opening');
  const bookArt=hero({art:'library'},'Великая книга мастеров в сказочной библиотеке',book());
  const region=el('div','wm-islands');
  const row=el('div','wm-controls');
  const start=button('Начать путешествие',()=>{
    begin();opening.hidden=true;region.hidden=false;row.hidden=false;region.scrollIntoView({block:'start'});
  },true);
  const repeat=button('Повторить заставку',()=>{
    opening.hidden=false;region.hidden=true;row.hidden=true;
    bookArt.querySelector('.wm-book').replaceWith(book());
    opening.scrollIntoView({block:'start'});
  });
  opening.append(bookArt,speech(intro.text,intro.audioId,intro.audio),controls(start));
  row.append(repeat,link('Мои награды',rewardsUrl),link('Распечатать задания',printUrl));
  course.modules.forEach((module,i)=>{
    const world=manuscript[i],stars=moduleStars(course,module);
    const card=el('a','wm-location-card');card.href=programUrl(course,module);
    theme(card,world);card.append(art(cover(world),''),
      el('strong','',world.location),el('span','wm-location-stars',(stars===6?'★ ':'')+stars+' / 6'));
    region.append(card);
    if(stars===6){
      const entry=catalog.querySelector('#module-'+module.id);
      if(entry){
        const awards=el('div','wm-earned-inline');
        awards.append(badge(world),manuscriptPage(world));
        entry.querySelector('.cmp-module-progress')?.after(awards);
      }
    }
  });
  const began=didBegin();
  opening.hidden=began;row.hidden=!began;region.hidden=false;
  wrap.append(opening,region,row);catalog.prepend(wrap);
}

export function startWriting67({root,course,module,lesson}){
  loadStyle();
  const world=manuscript[course.modules.indexOf(module)];
  const panel=el('section','wm-lesson');
  let scene=-1,taskIndex=0,board,animation,answers=[],solved=false,left=false;
  try{left=localStorage.getItem('lumi.academy.writing67.left')==='yes';}catch{/* Optional preference. */}
  theme(panel,world);panel.classList.toggle('wm-left-handed',left);
  const handed=button(left?'Левая рука':'Правая рука',()=>{
    left=!left;panel.classList.toggle('wm-left-handed',left);handed.textContent=left?'Левая рука':'Правая рука';
    handed.setAttribute('aria-pressed',String(left));
    try{localStorage.setItem('lumi.academy.writing67.left',left?'yes':'no');}catch{/* Optional preference. */}
  });
  handed.title='Переставляет инструменты, поле остаётся на месте';
  handed.setAttribute('aria-pressed',String(left));
  const top=el('div','wm-lesson-top');
  top.append(el('span','course-kicker',world.location),controls(handed,link('Выйти из урока',programUrl(course,module))));
  const content=el('div','wm-lesson-content');panel.append(top,content);root.replaceChildren(panel);
  function cleanup(){board?.destroy();board=null;animation?.destroy();animation=null;for(const audio of content.querySelectorAll('audio'))audio.pause();}
  window.addEventListener('pagehide',event=>{if(!event.persisted)cleanup();},{once:true});
  function replace(next,focus){
    content.replaceChildren(next);
    if(focus){const head=next.querySelector('h2');head.tabIndex=-1;head.focus({preventScroll:true});}
  }
  function showScene(focus=false){
    cleanup();
    const panel=el('div','wm-explanation'),h=el('h2','','Луми объясняет');
    if(scene<0){
      const start=button('Смотреть объяснение',()=>{scene=0;showScene(true);},true);start.dataset.wmBegin='';
      panel.append(h,hero(world,world.location,el('span','wm-location-mark',world.symbol)),controls(start));
      replace(panel,focus);return;
    }
    const current=lesson.scenes[scene];
    animation=current.action.type==='story'?bookStory(current.action.story):demonstration(current.action);
    const stage=el('div','wm-scene-stage');
    stage.append(animation.graphic);
    const back=button('Назад',()=>{scene--;showScene(true);});
    const next=button(scene===2?'Перейти к практике':'Дальше',()=>{
      if(scene===2)showPractice(true);else{scene++;showScene(true);}
    },true);
    next.dataset.wmSceneNext='';
    panel.append(h,el('p','wm-count','Сцена '+(scene+1)+' из 3'),stage,speech(current.text,current.audioId,current.audio),
      controls(button('Повторить показ',()=>animation.replay()),button('Пауза / продолжить',()=>animation.pause()),back,next));
    replace(panel,focus);
  }
  function showPractice(focus){
    cleanup();solved=false;
    const task=lesson.practice[taskIndex];
    const card=el('div','wm-practice'),feedback=el('p','wm-feedback'),mascotBox=el('div','wm-success-mascot');
    mascotBox.append(art(mascot,'Луми радуется'));mascotBox.hidden=true;
    feedback.setAttribute('role','status');
    let misses=0;
    const next=button(taskIndex===4?'Завершить урок':'Следующее упражнение',()=>{
      if(!solved)return;
      if(taskIndex===4){showReward();return;}
      taskIndex++;showPractice(true);
    },true);
    next.hidden=true;next.dataset.wmTaskNext='';
    const verify=button('Проверить',()=>verifyAnswer(),true);verify.dataset.wmVerify='';
    if(task.type==='hand'||task.type==='steps')verify.hidden=true;
    function verifyAnswer(){
      if(solved)return;
      const answer=board.read();
      if(!check(task,answer)){
        misses++;
        feedback.textContent=misses>1?hint(task):'Давай попробуем ещё раз. Можно продолжить рисунок или отменить последнее действие.';
        return;
      }
      solved=true;answers[taskIndex]=answer;board.win?.();card.classList.add('wm-success');mascotBox.hidden=false;
      feedback.textContent=task.pagePart?'Первая часть последней страницы сияет!':'У тебя получилось!';
      next.hidden=false;verify.hidden=true;
      next.focus({preventScroll:true});
    }
    board=activity(task,{changed(direct){if(direct)verifyAnswer();}});
    const alt=button('Отдохнуть',()=>{
      const resting=card.classList.toggle('wm-resting');
      alt.textContent=resting?'Продолжить':'Отдохнуть';
      board.view.inert=resting;
      if(resting)board.rest?.();
      verify.disabled=resting;next.disabled=resting;
    });
    const tail=controls(verify,next,alt);
    if(canPrint(task))tail.append(button('Распечатать упражнение',()=>printSheets(lesson.title,[task])));
    card.append(el('h2','','Практика'),el('p','wm-count','Упражнение '+(taskIndex+1)+' из 5'),
      el('h3','wm-task-prompt',task.prompt),board.view,mascotBox,feedback,tail);
    if(task.note)card.append(el('p','wm-note',task.note));
    replace(card,focus);
  }
  function showReward(){
    cleanup();
    const was=isComplete(course,module,lesson),starsBefore=moduleStars(course,module);
    const persistent=saveCompletion(course,module,lesson,answers);answers=[];
    const last=moduleStars(course,module)===6&&starsBefore===5;
    const complete=course.modules.every(module=>moduleStars(course,module)===6);
    const card=el('div','wm-lesson-reward');
    const award=el('span','wm-reward-star','★');award.setAttribute('aria-hidden','true');
    card.append(award,el('h2','','Урок пройден!'),speech(was?'Сегодня ты снова потренировался. Твоя звезда в книге!':'Здорово! Ты восстановил часть страницы и заслужил звезду.',lesson.id+'-reward'));
    if(!persistent)card.append(el('p','wm-note','Браузер не смог сохранить звезду. Проверь, разрешено ли хранение данных сайта.'));
    if(last){
      const restoration=hero(world,world.location,manuscriptPage(world));
      restoration.classList.add('wm-restoration');
      card.append(restoration);
      const newPage=el('div','wm-unlocked');newPage.append(badge(world),manuscriptPage(world));
      card.append(newPage,speech(world.goodbye,module.id+'-goodbye'));
    }
    const nextLesson=module.lessons[module.lessons.indexOf(lesson)+1];
    const next=complete?link('Открыть Великую книгу мастеров',rewardsUrl,true):
      nextLesson?link('Следующий урок',lessonUrl(course,module,nextLesson),true):
        link('К карте мастерских',programUrl(course),true);
    card.append(controls(next,link('Мои награды',rewardsUrl),link('К списку уроков',programUrl(course,module))));
    replace(card,true);
  }
  showScene();
}

function hint(task){
  if(task.type==='trace')return task.moves?'Сверь стрелки, сосчитай промежутки от золотой точки и проверь углы.':'Посмотри на начало, середину и конец линий. Можно включить более широкую дорожку.';
  if(task.type==='grid')return 'Сравни клетки по рядам. Проверь также пустые места.';
  if(task.type==='hatch')return 'Сверь наклон со стрелками. Расположи штрихи в разных местах внутри контура.';
  if(task.type==='mosaic')return 'Сравни по очереди цвет, форму и размер каждой детали с её местом.';
  return 'Посмотри на образец и попробуй выполнить шаги по очереди.';
}

export function writingFinale(root,course,complete){
  loadStyle();root.classList.add('wm-finale');
  const viewing=new URLSearchParams(location.search).get('view')==='rewards';
  const world=manuscript[6];
  theme(root,world);
  const total=course.modules.reduce((n,module)=>n+moduleStars(course,module),0);
  root.replaceChildren(el('p','course-kicker','Академия Луми'),el('h1','',viewing?'Мои награды':'Великая книга мастеров'),
    el('p','wm-finale-progress','Звёзды · '+total+' / 42'));
  if(!complete||viewing){
    const pages=el('div','wm-reward-grid');
    course.modules.forEach((module,i)=>{
      const world=manuscript[i],count=moduleStars(course,module);
      const card=el('section','academy-frame wm-reward-card');
      theme(card,world);
      card.append(el('h2','',world.location));
      if(count===6)card.append(badge(world),manuscriptPage(world));
      else card.append(el('p','','Звёзды · '+count+' / 6'));
      pages.append(card);
    });
    root.append(pages,controls(link(complete?'Великая книга мастеров':'Продолжить путешествие',complete?rewardsUrl:programUrl(course),true),
      link('Вернуться в Академию','../academy.html')));
    return;
  }
  const animation=el('div','wm-finale-animation');
  const pages=el('div','wm-flying-pages');manuscript.forEach((world,i)=>{
    const page=manuscriptPage(world);page.style.setProperty('--wm-flight',i);pages.append(page);
  });
  const star=el('div','wm-final-star','★');star.setAttribute('aria-hidden','true');
  const fill=el('div','wm-binding');fill.append(pages,book(true),star);
  animation.append(art(cover(world),''),fill);
  function play(){animation.classList.remove('wm-play','wm-paused');void animation.offsetWidth;animation.classList.add('wm-play');}
  const actions=controls(button('Повторить анимацию',play),button('Пауза / продолжить',()=>animation.classList.toggle('wm-paused')));
  const diploma=el('section','wm-diploma');
  diploma.append(el('p','course-kicker','Диплом Академии Луми'),el('h2','','Мастер волшебных линий'),
    art(mascot,'Луми'),el('p','','За старание, творчество, освоение графических умений и успешное завершение путешествия по Королевству волшебных рукописей.'));
  root.append(animation,actions,speech(finale.text,finale.audioId,finale.audio),badge(world),diploma,
    controls(link('Мои награды',rewardsUrl+'&view=rewards',true),link('Вернуться в Академию','../academy.html'),
      link('Повторить любимые уроки',programUrl(course)),link('Распечатать задания',printUrl)));
  play();
}
