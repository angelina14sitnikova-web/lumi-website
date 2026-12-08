import {findCourse,lessonUrl,programUrl,moduleStars} from '../course-model.js';
import {button,el,reduced} from '../writing/ui.js';
import {hero,graphic,link} from '../speech/ui.js';
import {diploma} from '../speech/finale.js';
import {bookStore,personalKey} from './studio.js';

const sealsKey='lumi.academy.speech67.installedSeals.v1';
export const workshopUrl=(view='lab')=>'speech67-workshop.html?view='+view;
const landscape=world=>'speech67/'+world.cover.replace(/^\.\//,'');
const placeKey=i=>'#module-speech-67-module-'+(i+1);
const title='Великая книга историй';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
export function getStars(course){return course.modules.map(module=>moduleStars(course,module));}
export function mountKingdom(root,course=findCourse('speech-6-7')){
 root.append(hero(1,{name:'Королевство великих рассказчиков',cover:'speech67/media/festival.webp'}),
  el('h1','','Карта королевства'));
 const map=el('section','speech67-map-tiles');
 for(const [i,module] of course.modules.entries()){
  const stars=moduleStars(course,module),achieved=stars===module.lessons.length;
  const tile=el('article','speech67-land');tile.classList.toggle('speech67-land-lit',achieved);
  const caption=el('h2','',module.location);const crest=graphic(landscape(module),module.location);crest.loading='lazy';
  const character=graphic('speech67/'+module.guardianPortrait.replace(/^\.\//,''),module.guardian??'Совёнок Лекс');character.className='speech67-map-guardian';character.loading='lazy';
  tile.append(crest,character,caption,el('p','',character.alt),el('p','',stars+' из '+module.lessons.length+' уроков'));
  if(achieved){const prize=graphic(module.speechMedal,module.reward);prize.className='speech67-crest';tile.append(prize);}
  tile.append(el('p','',module.speechLanternName+(achieved?' открыта':' ждёт тебя')),link('К урокам',programUrl(course)+placeKey(i)));
  map.append(tile);
 }
 root.append(map,link('В зал Великой книги',workshopUrl('finale')));
}
export function mountGreatBook(root,course){
 const stars=getStars(course).reduce((a,b)=>a+b,0),total=course.modules.reduce((n,m)=>n+m.lessons.length,0);
 root.append(hero(1,{name:'Центральный зал',cover:'speech67/media/festival.webp'}),el('h1','',title),el('p','',stars+' из '+total+' звёзд'));
 if(stars!==total){root.append(el('p','','Зал откроет книгу, когда будут пройдены все уроки.'),link('На карту',workshopUrl('map')));return;}
 const collection=el('div','golden-chapters'),slots=el('div','golden-slots'),award=el('section','speech-book-open');
 const restored=el('section','golden-restored'),status=el('p','speech-status');status.setAttribute('role','status');
 const prior=read(sealsKey,[]);
 const installed=new Set(Array.isArray(prior)?prior.filter(i=>Number.isInteger(i)&&i>=0&&i<course.modules.length):[]);
 let selected=-1;
 const bookChoices=el('div','lesson-actions');
 function finish(){
  if(award.childElementCount)return;
  award.append(el('h2','','Великая книга открыта!'),el('p','',total+' звезды · '+course.modules.length+' медалей · '+course.modules.length+' печатей'));
  const portraits=el('div','speech67-guardians');
  portraits.append(graphic('../images/lumi-transparent.png','Луми'));
  for(const module of course.modules)portraits.append(graphic('speech67/'+module.guardianPortrait.replace(/^\.\//,''),module.guardian??'Совёнок Лекс'));
  award.append(portraits,el('p','','Выбери книгу, которую хочешь добавить в свой раздел.'),bookChoices,
   diploma(course,stars,{certificate:'Великий рассказчик Академии Луми',recipient:'Великому рассказчику',
    rewardText:'9 печатей Великой книги',filename:'lumi-great-book-diploma.png'}));
  if(!reduced())award.animate([{opacity:.3,transform:'scale(.97)'},{opacity:1,transform:'none'}],550);
  void bookStore.all().then(books=>{
   let attached;try{attached=localStorage.getItem(personalKey);}catch{}
   const book=books.find(item=>item.id===attached);
   if(book)bookChoices.append(el('p','', 'Великая книга хранит твою историю «'+(book.title.trim()||'Моя история')+'».'));
   bookChoices.append(link(books.length?'Выбрать книгу из библиотеки':'Создать первую историю',workshopUrl(books.length?'choose':'book')));
  }).catch(()=>bookChoices.append(link('Открыть литературную студию',workshopUrl('book'))));
 }
 function draw(){
  collection.replaceChildren();slots.replaceChildren();
  for(const [i,module] of course.modules.entries()){
   const badge=button('',()=>{selected=i;status.textContent='Выбери отделение с таким же названием.';draw();});
   badge.className='golden-chapter';badge.disabled=installed.has(i);
   badge.setAttribute('aria-pressed',String(selected===i));
   badge.append(graphic(module.speechLantern,module.speechLanternName),el('span','',module.speechLanternName));collection.append(badge);
   const slot=button('',()=>{
    if(selected!==i){status.textContent='Сначала нажми на печать с таким же названием.';return;}
    installed.add(i);selected=-1;
    restored.replaceChildren(graphic(landscape(module),module.location),el('h3','',module.location),el('p','','Эта часть книги восстановлена.'));
    status.textContent='В книге '+installed.size+' из '+course.modules.length+' печатей.';
    try{localStorage.setItem(sealsKey,JSON.stringify([...installed]));}catch{status.textContent+=' Браузер не сохранил результат.';}
    draw();
   });
   slot.className='golden-slot';slot.classList.toggle('is-open',installed.has(i));slot.disabled=installed.has(i);
   slot.append(installed.has(i)?graphic(module.speechLantern):el('span','',String(i+1)),el('span','',module.speechLanternName));slots.append(slot);
  }
  if(installed.size===course.modules.length)finish();
 }
 root.append(el('p','','Выбери печать, затем нажми на отделение с тем же названием.'),collection,slots,status,restored,award,
  link('Начать заново',lessonUrl(course,course.modules[0],course.modules[0].lessons[0])),link('К урокам',programUrl(course)));
 draw();
}
