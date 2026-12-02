import {button,el} from '../writing/ui.js';
import {makeGallery,pictures} from '../writing/gallery.js';
import {writingDiploma} from '../writing/finale.js';
import {lessonUrl,programUrl} from '../course-model.js';
import {modeForWorld,studioUrl} from './studio.js';

const slotKey='lumi.academy.writing45.palette.v1';
const colors=['#d58f42','#57a687','#ac83ca','#51a7aa','#6ea6d9','#d5aa4a'];
const worlds=['Детали и мозаика снова украшают город.', 'Мосты и дорожки соединили всю долину.', 'В сад вернулись волны, петли и спирали.', 'На картинках снова появились контуры.', 'Бумажные острова вернулись на карты.', 'Во дворце снова готовы залы для картин.'];
const link=(text,href)=>{const a=el('a','academy-button',text);a.href=href;return a;};
function image(src,alt){const img=el('img');img.src=src;img.alt=alt;return img;}

export function mountWriting45Finale(panel,course,complete,stars,date){
  const css=el('link');css.rel='stylesheet';css.href=new URL('../writing/writing.css',import.meta.url);document.head.append(css);
  panel.classList.add('write-finale','write-art-finale','ym-hide-content');
  const title='Королевская выставка';
  document.title=title+' · Академия Луми';
  const nav=el('nav','write-controls');
  const firstModule=course.modules[0];
  nav.append(link('Свободная мастерская',studioUrl()),link('К урокам курса',programUrl(course)),link('В Академию','../academy.html'));
  if(!complete){
    panel.replaceChildren(el('h1','',title),el('p','',`Пройдено ${stars} из 36 уроков. Выставочный зал откроется после последнего урока.`),nav);
    return;
  }
  nav.prepend(link('Пройти курс ещё раз',lessonUrl(course,firstModule,firstModule.lessons[0])));
  const hero=el('div','write-art-hero');
  hero.append(image('writing45/media/lumi-world-6.webp','Луми во Дворце великих художников'));
  const constellation=el('div','write-stars');constellation.setAttribute('aria-label',`${stars} звёзд`);
  for(let i=0;i<stars;i++){const star=el('span','','★');star.setAttribute('aria-hidden','true');constellation.append(star);}
  const awards=el('div','write-medals'), palette=el('div','write-brush-palette');
  palette.setAttribute('aria-label','Волшебная палитра');
  const status=el('p','write-feedback');status.setAttribute('role','status');
  const scene=el('article','write-restored-world');
  const slots=[], brushes=[];
  const closing=el('div','write-final-gallery');
  const gallery=makeGallery({course:course.id,exhibition:true});
  const galleryLink=link('Открыть «Мои шедевры»',studioUrl()+'#my-masterpieces');
  const workLink=link('Создать первую картину',studioUrl());
  let placed=new Set(), active=-1, drag, galleryMounted=false;
  try{const saved=JSON.parse(localStorage.getItem(slotKey));if(Array.isArray(saved))placed=new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<6));}catch{}
  function pick(i){
    if(placed.has(i))return;
    active=i;brushes.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===i)));
    status.textContent='Выбери для кисти отделение того же цвета.';
  }
  function showWorld(i){
    const m=course.modules[i];
    const art=image(m.cover,'');
    scene.replaceChildren(art,el('h3','',m.location),el('p','',worlds[i]),link('Попробовать в мастерской',studioUrl(modeForWorld[i])));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],450);
  }
  function showExhibition(){
    if(placed.size!==6||galleryMounted)return;
    galleryMounted=true;
    closing.append(el('h2','','Луми открыл твою выставку!'),gallery.view,workLink,galleryLink,writingDiploma(course,date));
    void gallery.show();
    void pictures(course.id).then(files=>{
      if(files.length){workLink.hidden=true;const picture=files.find(file=>file.finalWork);if(picture)gallery.view.prepend(el('p','write-status','Среди экспонатов — твоя итоговая королевская картина.'));}
    }).catch(()=>{});
  }
  function refresh(){
    for(let i=0;i<6;i++){
      const module=course.modules[i], done=placed.has(i);
      slots[i].classList.toggle('is-lit',done);
      slots[i].replaceChildren(done?image(module.writingBrushImage,''):el('span','','Пустое отделение'));
      slots[i].setAttribute('aria-label',module.writingBrush+(done?', на месте':', пустое отделение'));
      brushes[i].disabled=done;
      brushes[i].setAttribute('aria-pressed',String(active===i));
    }
  }
  function place(i){
    if(placed.has(i)){showWorld(i);return;}
    if(active<0){status.textContent='Сначала выбери кисть.';return;}
    if(active!==i){status.textContent='Попробуй отделение того же цвета, что и кисть.';return;}
    placed.add(i);active=-1;refresh();showWorld(i);
    status.textContent=`На палитре ${placed.size} из 6 кистей.`;
    try{localStorage.setItem(slotKey,JSON.stringify([...placed]));}catch{status.textContent+=' Браузер не сохранил положение кистей.';}
    showExhibition();
  }
  course.modules.forEach((module,i)=>{
    const award=el('figure','write-medal');
    award.append(image(module.writingMedal,module.reward),el('figcaption','',module.reward));
    const brush=button('',()=>pick(i));brush.className='write-palette-brush';
    brush.setAttribute('aria-label',module.writingBrush);brush.append(image(module.writingBrushImage,''),el('span','',module.writingBrush));
    brushes.push(brush);award.append(brush);awards.append(award);
    const slot=button('',()=>place(i));slot.className='write-palette-slot';slot.style.setProperty('--paint',colors[i]);
    slots.push(slot);palette.append(slot);
    brush.addEventListener('pointerdown',event=>{
      if(event.button!==0||drag)return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
      try{brush.setPointerCapture(event.pointerId);}catch{}
    });
    brush.addEventListener('pointermove',event=>{
      if(drag?.id!==event.pointerId)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(Math.hypot(dx,dy)>9)drag.moved=true;
      if(drag.moved)brush.style.transform=`translate(${dx}px,${dy}px)`;
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])brush.addEventListener(name,event=>{
      if(drag?.id!==event.pointerId)return;
      const {moved}=drag;drag=null;brush.style.transform='';
      if(!moved||name!=='pointerup')return;
      const target=slots.findIndex(slot=>{
        const box=slot.getBoundingClientRect();return event.clientX>=box.left&&event.clientX<=box.right&&event.clientY>=box.top&&event.clientY<=box.bottom;
      });
      if(target>=0){pick(i);place(target);}
    });
  });
  panel.replaceChildren(hero,el('h1','',title),constellation,awards,el('h2','','Волшебная палитра'),
    el('p','','Перенеси каждую кисть в отделение её цвета. Можно нажать на кисть, а затем на отделение.'),palette,status,scene,closing,nav);
  refresh();
  if(placed.size===6)showWorld(5);
  showExhibition();
}
