import {button,el,svg} from '../writing/ui.js';
import {graphic,link} from '../logic/ui.js';
import {moduleStars,programUrl} from '../course-model.js';
import {exportArtwork,printArtwork} from '../logic56/project-export.js';
import {harborStyle,cover} from './ui.js';
import {makeAudio} from './audio.js';

const positions=[[17,30],[48,18],[79,29],[25,71],[54,48],[80,74],[51,86]];
const key='lumi.academy.memory56.crystals.v1',nameKey='lumi.academy.memory56.diploma.v1';
export function mapView(course,lit=new Set()){
 const figure=el('section','harbor-archipelago'),grid=el('div','harbor-islands');
 const sea=svg('svg',{viewBox:'0 0 1000 560','aria-hidden':'true',preserveAspectRatio:'none'});
 sea.innerHTML='<defs><linearGradient id="memory-sea" x2="1" y2="1"><stop stop-color="#214965"/><stop offset="1" stop-color="#427d8f"/></linearGradient></defs><rect width="1000" height="560" fill="url(#memory-sea)"/><g fill="none" stroke="#90d5d8" stroke-opacity=".5" stroke-dasharray="9 10" stroke-width="3"><path d="M170 168 Q244 54 480 101T790 162 Q674 323 540 269 Q396 274 250 398 Q364 465 510 482T800 414"/><path d="M540 269 Q617 365 510 482M170 168 Q89 320 250 398"/></g>';
 figure.append(sea,grid);
 course.modules.forEach((module,index)=>{
  const progress=moduleStars(course,module),card=link('',programUrl(course,module)),[x,y]=positions[index];
  card.className='harbor-island';card.style.setProperty('--x',x+'%');card.style.setProperty('--y',y+'%');
  card.classList.toggle('harbor-lighted',lit.has(index)||progress===module.lessons.length);
  card.append(graphic(module.cover),el('strong','',module.location),el('span','',module.guide),
   el('span','',progress+' из '+module.lessons.length+' уроков'));
  if(progress===module.lessons.length)card.append(graphic(module.crystalArt,module.crystal),graphic(module.memoryMedal,module.reward));
  grid.append(card);
 });
 return figure;
}
const greetings=['Ори благодарит тебя за внимательные поиски.','Тилли радуется, что мельницы снова освещены.',
 'Флик зажигает станцию и машет флажком.','Мира открывает сияющие витрины.','Мелоди приглашает на концерт.',
 'Архивариус открывает освещённую библиотеку.','Норд видит, как маяк освещает море.'];
function diploma(value){
 const art=svg('svg',{viewBox:'0 0 900 640',xmlns:'http://www.w3.org/2000/svg'});
 art.innerHTML='<rect width="900" height="640" rx="38" fill="#162f52"/><rect x="28" y="28" width="844" height="584" rx="28" fill="#fffae7" stroke="#e0b56d" stroke-width="8"/><path d="M101 492 Q254 548 450 493T799 492M110 153h680" stroke="#c89d51" stroke-width="3" fill="none"/><circle cx="450" cy="455" r="44" fill="#80b7c9"/><path d="m450 416 25 24-9 37-16 16-17-16-9-37z" fill="#d3eff1" stroke="#2b566e" stroke-width="3"/>';
 const lines=[['Академия Луми',96,25],['Игровая грамота',210,42],['Великий Хранитель воспоминаний',287,36],['Академии Луми',336,31],[value,394,26],['42 звезды · 7 медалей · 7 кристаллов',568,22]];
 for(const [text,y,size] of lines){
  const node=svg('text',{x:450,y,'text-anchor':'middle',fill:'#294f6b','font-size':size,'font-family':'Georgia, serif'});
  node.textContent=text;art.append(node);
 }
 return art;
}
export function mountLighthouse(root,course,unlocked,stars){
 harborStyle();root.classList.add('harbor-lesson','harbor-finale');
 let installed=new Set();
 try{if(unlocked)installed=new Set(JSON.parse(localStorage.getItem(key)??'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<7));}catch{}
 const audioPromise=makeAudio(null);
 let recipient='';
 try{recipient=localStorage.getItem(nameKey)??'';}catch{}
 const top=el('h1','','Архипелаг воспоминаний'),status=el('p','harbor-status'),map=el('div'),center=el('section','harbor-lighthouse'),actions=el('nav','harbor-controls');
 status.setAttribute('role','status');
 actions.append(link('К урокам',programUrl(course)),link('Свободная лаборатория','memory56-lab.html'),
  link('Мастерская воспоминаний','memory56-lab.html?view=workshop'),link('В Академию',course.agePage));
 root.replaceChildren(top,el('p','',stars+' из 42 звёзд'),actions,status,map,center);
 function render(){
  map.replaceChildren(mapView(course,installed));
  center.replaceChildren(el('h2','','Великий маяк воспоминаний'));
  if(!unlocked){center.append(el('p','','Заверши все уроки, чтобы открыть центральный зал.'));return;}
  const complete=installed.size===course.modules.length;
  center.append(cover(course.modules[6],7),el('p','',complete?'Маяк снова светит!':'Установи собранные кристаллы.'));
  const sockets=el('div','harbor-sockets');sockets.classList.toggle('harbor-lit',complete);
  course.modules.forEach((module,index)=>{
   const placed=installed.has(index);
   const item=button('',async()=>{
    installed.add(index);
    try{localStorage.setItem(key,JSON.stringify([...installed]));}catch{}
    status.textContent=greetings[index];render();center.querySelectorAll('button')[index+1]?.focus({preventScroll:true});
    const audio=await audioPromise;void audio.play('bell');
   });
   item.className='harbor-socket';item.disabled=placed;item.setAttribute('aria-label',(placed?'Установлен · ':'Установить · ')+module.crystal);
   item.append(graphic(module.crystalArt),el('span','',module.crystal));sockets.append(item);
  });
  center.append(sockets,el('p','','Установлено '+installed.size+' из 7'));
  if(!complete)return;
  center.classList.add('harbor-restored');
  const party=el('div','harbor-party');
  for(const module of course.modules)party.append(graphic(module.guideArt,module.guide));
  const form=el('div','harbor-controls'),input=el('input'),sheet=el('figure','harbor-diploma');
  input.value=recipient;input.maxLength=42;input.placeholder='Имя для грамоты (по желанию)';input.setAttribute('aria-label','Имя для грамоты');
  function redraw(){sheet.replaceChildren(diploma(recipient));}
  input.addEventListener('input',()=>{
   recipient=input.value.trim();redraw();try{localStorage.setItem(nameKey,recipient);}catch{}
  });
  form.append(input,button('Скачать грамоту',async()=>{
   try{await exportArtwork(diploma(recipient),'lumi-memory-diploma.png');}catch{status.textContent='Не удалось сохранить грамоту.';}
  }),button('Печать грамоты',async()=>{
   try{await printArtwork(diploma(recipient));}catch{status.textContent='Не удалось подготовить печать.';}
  }));
  redraw();center.append(party,el('h2','','Великий Хранитель воспоминаний Академии Луми'),form,sheet,actions.cloneNode(true));
 }
 addEventListener('pagehide',()=>{void audioPromise.then(audio=>audio.stop());});
 render();
}
