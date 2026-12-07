import {button,el,svg} from '../writing/ui.js';
import {mark} from '../writing/pictures.js';
import {makeGallery,pictures} from '../writing/gallery.js';
import {exportArtwork,printArtwork} from '../logic56/project-export.js';
import {programUrl,moduleStars} from '../course-model.js';
import {style56,nav,link,graphic,locationArt} from './ui.js';
import {studioBoard} from './studio-board.js';
import {samplePath} from '../writing/geometry.js';
const marks=[[16,24],[47,18],[78,26],[28,59],[66,56],[17,82],[64,84]];
const storage='lumi.academy.writing56.quill',nameKey=storage+'.recipient';
const lab='writing56-hall.html',studio=lab+'?view=studio';
const entries=['Тоби запускает мастерскую изобретателей.','Бруно встречает гостей у восстановленных мостов.',
 'Виола возвращает плавные линии в долину.','Адель открывает выставочный зал.','Атлас разворачивает волшебную карту.',
 'Руна запускает станок для узоров.','Леонардо зажигает огни Академии.'];
function map(course,placed){
 const layer=el('section','pen-kingdom'),sky=svg('svg',{viewBox:'0 0 1000 565','aria-hidden':'true',preserveAspectRatio:'none'});
 sky.innerHTML='<rect width="1000" height="565" fill="#dbe8d6"/><path d="M-20 369Q143 191 358 227T684 232 1020 87V179Q825 329 657 319T357 308 0 449Z" fill="#accfd6"/><path d="M160 136Q306 46 470 102T780 147 Q932 255 660 316Q469 373 280 333 Q64 385 170 463Q392 555 640 474" fill="none" stroke="#ab8d62" stroke-width="5" stroke-dasharray="11 16"/>';
 const cards=el('div','pen-places');layer.append(sky,cards);
 course.modules.forEach((module,i)=>{
  const progress=moduleStars(course,module),full=progress===module.lessons.length,[x,y]=marks[i];
  const a=link('',programUrl(course,module));a.className='pen-place';
  a.style.setProperty('--x',x+'%');a.style.setProperty('--y',y+'%');a.classList.toggle('pen-shining',placed.has(i)||full);
  a.append(graphic(module.cover),el('strong','',module.location),el('span','',module.guide),
   el('span','',progress+' из 6 уроков'),el('span','',placed.has(i)?'Камень установлен':full?'Камень собран':'Камень ждёт'));
  if(full)a.append(graphic(module.writingMedal,module.reward),graphic(module.writingBrushImage,module.writingBrush));
  cards.append(a);
 });
 return layer;
}
function certificate(name){
 const image=svg('svg',{viewBox:'0 0 960 650'});
 image.innerHTML='<rect width="960" height="650" rx="35" fill="#243f66"/><rect x="26" y="26" width="908" height="598" rx="22" fill="#fffae8" stroke="#d6af60" stroke-width="8"/><path d="M100 121H860M120 522Q316 585 480 523T840 522" fill="none" stroke="#ddb76d" stroke-width="3"/><path d="M457 487Q465 433 525 417Q516 470 468 483L453 504m15-22 34-40" fill="#e1af55" stroke="#a6773e" stroke-width="4"/>';
 for(const [text,y,size] of [['Академия Луми',92,28],['Игровая грамота',208,44],['Мастер Золотого пера',292,47],['Академии Луми',351,31],[name,401,32],['42 звезды · 7 медалей · 7 драгоценных камней',580,23]]){
  const line=svg('text',{x:480,y,'text-anchor':'middle','font-family':'Georgia, serif','font-size':size,fill:'#2b4d70'});line.textContent=text;image.append(line);
 }
 return image;
}
function effect(strokes,layer){
 const points=strokes.filter(stroke=>stroke.tool!=='eraser'&&stroke.points.length>=2).flatMap(stroke=>samplePath(stroke.points,37)).slice(-45);
 const art=points.map(({x,y},i)=>mark(['star','flower','flowerGold'][i%3],x,y,20+6*(i%3)));
 art.forEach((node,i)=>{node.classList.add('pen-spark');node.style.setProperty('--delay',Math.min(i*37,850)+'ms');});
 layer.replaceChildren(...art);
}
export function mountQuill(root,course,unlocked,stars){
 root.classList.add('write-lesson','pen-lesson','ym-hide-content');style56();
 let placed=new Set(),recipient='',canvas,gallery=null,activated=false;
 try{
  if(unlocked)placed=new Set(JSON.parse(localStorage.getItem(storage)??'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<7));
  recipient=localStorage.getItem(nameKey)??'';activated=unlocked&&localStorage.getItem(storage+'.line')==='1';
 }catch{}
 const top=el('section'),hall=el('section','pen-quill-hall'),mapHost=el('div'),status=el('p','write-status');
 status.setAttribute('role','status');
 const navigation=()=>nav(link('К урокам',programUrl(course)),link('Свободная лаборатория',lab),link('Художественная студия',studio),link('В Академию',course.agePage));
 top.append(el('h1','','Королевство живых рисунков'),el('p','write-prompt',stars+' из 42 звёзд'),navigation());
 root.replaceChildren(top,mapHost,status,hall);
 function render(){
  canvas?.destroy();gallery?.destroy();gallery=null;
  mapHost.replaceChildren(map(course,placed));
  hall.replaceChildren(el('h2','','Академия Золотого пера'));
  if(!unlocked){hall.append(el('p','write-prompt','Заверши 42 урока, чтобы открыть зал Золотого пера.'));return;}
  const complete=placed.size===7;
  hall.classList.toggle('pen-awake',complete);
  hall.append(locationArt(course.modules[6],7),el('p','write-prompt',complete?'Золотое перо снова светится!':'Установи семь драгоценных камней.'));
  const machine=el('div','pen-mechanism'),quill=svg('svg',{viewBox:'0 0 760 145',class:'pen-quill','aria-label':'Золотое перо'});
  quill.innerHTML='<defs><linearGradient id="quill-gold"><stop stop-color="#aa6929"/><stop offset=".43" stop-color="#f8d37a"/><stop offset="1" stop-color="#fff3ae"/></linearGradient></defs><path d="M92 114Q160 65 294 55Q399 46 678 25Q629 81 505 91Q411 117 290 103Q229 110 214 95L93 127Z" fill="url(#quill-gold)" stroke="#936633" stroke-width="4"/><path d="M93 122Q164 103 241 88Q396 76 626 48M233 88l43-22m26 17 58-26m15 17 55-23m-57 24 48 16m48-30 52 16" fill="none" stroke="#a56f31" stroke-width="4" stroke-linecap="round"/>';
  machine.append(quill);
  const sockets=el('div','pen-sockets');
  course.modules.forEach((module,i)=>{
   const inPlace=placed.has(i),node=button('',()=>{
    placed.add(i);try{localStorage.setItem(storage,JSON.stringify([...placed]));}catch{}
    status.textContent=entries[i];render();hall.querySelector('.pen-socket:not([disabled])')?.focus({preventScroll:true});
   });
   node.className='pen-socket';node.disabled=inPlace;node.dataset.gem=i;
   node.setAttribute('aria-label',(inPlace?'Установлен · ':'Установить · ')+module.writingBrush);
   node.append(graphic(module.writingBrushImage),el('span','',module.writingBrush));sockets.append(node);
  });
  machine.append(sockets);hall.append(machine,el('p','write-status','Установлено '+placed.size+' из 7'));
  if(!complete)return;
  hall.append(el('h2','','Волшебная линия'),el('p','write-prompt','Проведи свою линию. Посмотри, как вдоль неё расцветут цветы и звёзды.'));
  canvas=studioBoard({exportable:false},{afterStroke(lines,layer){
   if(lines.some(stroke=>stroke.points.length>=2)){effect(lines,layer);}
  },finish(){activated=true;try{localStorage.setItem(storage+'.line','1');}catch{}party.classList.remove('pen-await');}});
  hall.append(canvas.view);
  const party=el('section',activated?'pen-party':'pen-party pen-await');
  hall.append(party);
  const keepers=el('div','pen-keepers');for(const module of course.modules)keepers.append(graphic(module.guideArt,module.guide));
  const title=el('h2','','Великие маленькие художники');
  gallery=makeGallery({course:course.id,exhibition:true,open:id=>{location.href=studio+'&project='+encodeURIComponent(id);}});
  party.append(keepers,title,gallery.view,nav(link('Создать иллюстрацию',studio)));
  void gallery.show();
  const field=el('input','ym-disable-keys');field.maxLength=46;field.value=recipient;field.placeholder='Имя для грамоты (по желанию)';
  field.setAttribute('aria-label','Имя для грамоты');
  const sheet=el('figure','pen-certificate');
  const update=()=>sheet.replaceChildren(certificate(recipient));update();
  field.addEventListener('input',()=>{
   recipient=field.value.trim();update();try{localStorage.setItem(nameKey,recipient);}catch{}
  });
  const action=(operation)=>async()=>{try{await operation(certificate(recipient));}catch{status.textContent='Не удалось подготовить грамоту.';}};
  party.append(el('h2','','Мастер Золотого пера Академии Луми'),sheet,nav(field,
   button('Скачать грамоту',action(art=>exportArtwork(art,'lumi-golden-quill.png')),true),button('Распечатать грамоту',action(printArtwork))),navigation());
 }
 addEventListener('pagehide',event=>{canvas?.destroy();if(!event.persisted)gallery?.destroy();});
 addEventListener('pageshow',event=>{if(event.persisted)render();});render();
}
