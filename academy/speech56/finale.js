import {button,el,reduced} from '../writing/ui.js';
import {style,hero,graphic,link} from '../speech/ui.js';
import {diploma} from '../speech/finale.js';
import {lessonUrl,programUrl} from '../course-model.js';
import {worlds} from '../data/speech56/metadata.js';
import {workshopUrl,bookUrl} from './workshop.js';

const key='lumi.academy.speech56.golden-book.v1';
export function mountSpeech56Finale(panel,course,complete,stars){
 style();const css=el('link');css.rel='stylesheet';css.href=new URL('./golden.css',import.meta.url);document.head.append(css);
 panel.classList.add('speech-lesson','speech-finale','golden-course','ym-hide-content');document.body.classList.add('speech-finale-page');
 const title='Дворец Золотой книги';document.title=title+' · Академия Луми';
 const header=hero(10,{name:title,cover:'speech56/media/world-10.webp'});
 const nav=el('nav','lesson-actions');nav.append(link('К урокам курса',programUrl(course)),link('В речевую мастерскую',workshopUrl()),link('Моя книга историй',bookUrl),link('В Академию','../academy.html'));
 if(!complete){panel.replaceChildren(header,el('h1','',title),el('p','',`Пройдено ${stars} из 60 уроков. Дворец откроется после завершения курса.`),nav);return;}
 nav.append(link('Пройти курс ещё раз',lessonUrl(course,course.modules[0],course.modules[0].lessons[0])));
 let selected=-1,restored=new Set(),drag;
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))restored=new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<10));}catch{}
 const gallery=el('div','golden-chapters');gallery.setAttribute('aria-label','Собранные главы');
 const book=el('div','golden-slots');book.setAttribute('aria-label','Отделения Золотой книги');
 const status=el('p','speech-status');status.setAttribute('role','status');
 const restoredWorld=el('article','golden-restored');const award=el('section');
 const chapters=[],slots=[];
 const starsRow=el('div','speech-final-stars');starsRow.setAttribute('aria-label',`${stars} звёзд`);
 for(let i=0;i<stars;i++){const star=el('span','','★');star.setAttribute('aria-hidden','true');starsRow.append(star);}
 function select(i){
  if(restored.has(i)){showWorld(i);return;}
  selected=i;chapters.forEach((item,index)=>item.setAttribute('aria-pressed',String(i===index)));status.textContent='Теперь выбери отделение с той же главой.';
 }
 function showWorld(i){
  const [name,,chapter,,,summary]=worlds[i];
  restoredWorld.replaceChildren(graphic(course.modules[i].cover),el('h3','',chapter),el('p','',name+'. '+summary),link('Попробовать в мастерской',workshopUrl(i)));
  if(!reduced())restoredWorld.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],580);
 }
 function refresh(){
  for(const [i,module] of course.modules.entries()){
   chapters[i].setAttribute('aria-pressed',String(selected===i));
   slots[i].classList.toggle('is-open',restored.has(i));
   slots[i].setAttribute('aria-label',module.speechLanternName+(restored.has(i)?', восстановлена':', пустое отделение'));
   slots[i].replaceChildren(restored.has(i)?graphic(module.speechLantern):el('span','',String(i+1)),el('span','',module.speechLanternName));
  }
  if(restored.size!==course.modules.length||award.childElementCount)return;
  award.classList.add('speech-book-open');
  if(!reduced())award.animate([{opacity:.15,transform:'scale(.96)'},{opacity:1,transform:'none'}],650);
  award.append(el('h2','','Золотая книга восстановлена!'),el('p','speech-model','Луми поздравляет тебя и вручает игровую грамоту.'),diploma(course,stars,{
   certificate:'Великий сказочник Академии Луми',recipient:'Великому сказочнику',rewardText:'10 глав Золотой книги',filename:'lumi-golden-book-diploma.png',
  }));
 }
 function place(i){
  if(restored.has(i)){showWorld(i);return;}
  if(selected<0){status.textContent='Сначала выбери главу.';return;}
  if(i!==selected){status.textContent='Попробуй отделение с таким же названием главы.';return;}
  restored.add(i);selected=-1;showWorld(i);refresh();status.textContent=`В книге ${restored.size} из 10 глав.`;
  try{localStorage.setItem(key,JSON.stringify([...restored]));}catch{status.textContent+=' Браузер не сохранил положение глав.';}
 }
 for(const [i,module] of course.modules.entries()){
  const tile=button('',()=>select(i));tile.className='golden-chapter';tile.append(graphic(module.speechMedal,module.reward),graphic(module.speechLantern),el('span','',module.speechLanternName));
  const slot=button('',()=>place(i));slot.className='golden-slot';slots.push(slot);book.append(slot);chapters.push(tile);gallery.append(tile);
  tile.addEventListener('pointerdown',event=>{if(event.button!==0||drag||restored.has(i))return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};try{tile.setPointerCapture(event.pointerId);}catch{}});
  tile.addEventListener('pointermove',event=>{
   if(drag?.id!==event.pointerId)return;const x=event.clientX-drag.x,y=event.clientY-drag.y;
   if(Math.hypot(x,y)>8)drag.moved=true;if(drag.moved)tile.style.transform=`translate(${x}px,${y}px)`;
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])tile.addEventListener(name,event=>{
   if(drag?.id!==event.pointerId)return;const moved=drag.moved;drag=null;tile.style.transform='';
   if(!moved||name!=='pointerup')return;
   const target=slots.findIndex(item=>{const box=item.getBoundingClientRect();return event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom;});
   if(target>=0){select(i);place(target);}
  });
 }
 panel.replaceChildren(header,el('h1','',title),starsRow,el('p','speech-model','Перенеси каждую главу на её место. Можно нажать на главу, а затем на отделение.'),gallery,book,status,restoredWorld,award,nav);refresh();
}
