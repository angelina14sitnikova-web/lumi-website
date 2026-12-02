import { el,button } from '../writing/ui.js';
import { moduleStars,programUrl } from '../course-model.js';
import { diploma } from '../speech/finale.js';
import { addStyle } from './course.js';
import { artUrl,labUrl,worlds } from './worlds.js';

const key='lumi.academy.literacy56.heart.v1';
export const certificate='Юный знаток звуков и слов Академии Луми';
export function link(text,href){
  const node=el('a','academy-button',text);node.href=href;return node;
}
function badge(name,alt){
  const node=el('img');node.src=artUrl(name);node.alt=alt;return node;
}
function restored(){
  try{return new Set(JSON.parse(localStorage.getItem(key)??'[]').filter(i=>worlds[i]));}catch{return new Set();}
}
export function mountHeart(root,course,complete){
  addStyle();
  root.classList.add('literacy56-heart','ym-hide-content');
  const stars=course.modules.reduce((sum,module)=>sum+moduleStars(course,module),0);
  const title=el('h1','','Хрустальное сердце речи');
  const nav=el('div','lesson-actions');
  nav.append(link('Звуковая лаборатория',labUrl()),link('Мой звуковой атлас',labUrl()+'?view=atlas'),link('К урокам',programUrl(course)),link('В Академию',course.agePage));
  if(!complete){
    root.replaceChildren(title,el('p','','Собери звёзды всех уроков, чтобы открыть зал. Сейчас звёзд: '+stars+' из 42.'),nav);
    return;
  }
  const collected=restored();
  let selected=null;
  const hall=el('section','literacy56-hall');
  hall.style.backgroundImage='url("'+artUrl('world-8')+'")';
  const mascot=el('img','literacy56-heart-lumi');
  mascot.src='../images/lumi-transparent.png';mascot.alt='Луми';
  const sockets=el('div','literacy56-slots');
  const basket=el('div','literacy56-slots');
  const inventory=el('div','literacy56-slots');
  for(const [index,[,name]] of worlds.entries())inventory.append(badge('medal-'+(index+1),name));
  const result=el('section','literacy56-restored');
  const status=el('p','','Выбери кристалл и помести его в отделение с таким же названием.');
  status.setAttribute('role','status');
  const audio=new Audio(new URL('../literacy/media/forest/success.mp3',import.meta.url));
  audio.volume=.28;
  window.addEventListener('pagehide',()=>audio.pause(),{once:true});
  const award=diploma(course,stars,{certificate,recipient:'Юный знаток звуков и слов',
    rewardText:'7 кристаллов',filename:'lumi-crystal-heart.png',medalCount:7,medalSource:artUrl('medal-7')});
  award.hidden=collected.size!==7;
  function showWorld(index){
    const [location,,,mode]=worlds[index];
    result.replaceChildren(badge('world-'+(index+1),location),el('h2','',location),link(mode,labUrl(index+1)));
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)result.animate([{opacity:.25,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:480});
  }
  function place(index){
    if(collected.has(index)){showWorld(index);return;}
    if(selected!==index){status.textContent='Выбери кристалл с таким же названием.';return;}
    collected.add(index);selected=null;
    try{localStorage.setItem(key,JSON.stringify([...collected]));}catch{status.textContent='Кристалл на месте. Браузер не смог сохранить его.';}
    draw();showWorld(index);
    audio.currentTime=0;void audio.play().catch(()=>{});
    if(collected.size===7){
      award.hidden=false;hall.classList.add('literacy56-heart-complete');
      status.textContent='Сердце речи снова сияет. Луми вручает грамоту!';
    }
  }
  function draw(){
    sockets.replaceChildren();basket.replaceChildren();
    for(const [index,[,,crystal]] of worlds.entries()){
      const slot=button(crystal,()=>place(index));
      slot.dataset.slot=String(index);slot.classList.add('literacy56-slot');
      slot.prepend(collected.has(index)?badge('crystal-'+(index+1),''):el('span','literacy56-empty','◇'));
      slot.addEventListener('dragover',event=>event.preventDefault());
      slot.addEventListener('drop',event=>{event.preventDefault();place(index);});
      sockets.append(slot);
      if(!collected.has(index)){
        const piece=button(crystal,()=>{
          selected=index;status.textContent=crystal+' выбран. Найди его отделение.';draw();
          basket.querySelector('[aria-pressed="true"]')?.focus();
        });
        piece.dataset.crystal=String(index);piece.draggable=true;
        piece.setAttribute('aria-pressed',String(selected===index));
        piece.addEventListener('dragstart',event=>{selected=index;event.dataTransfer.setData('text/plain',crystal);});
        piece.prepend(badge('crystal-'+(index+1),''));basket.append(piece);
      }
    }
  }
  if(collected.size===7)hall.classList.add('literacy56-heart-complete');
  hall.append(mascot,sockets);
  draw();
  const mute=button('Выключить звуковые эффекты',()=>{
    audio.muted=!audio.muted;mute.textContent=audio.muted?'Включить звуковые эффекты':'Выключить звуковые эффекты';
  });
  root.replaceChildren(title,el('p','',stars+' звезды · 7 медалей · 7 кристаллов'),hall,status,basket,result,mute,inventory,award,nav);
}
