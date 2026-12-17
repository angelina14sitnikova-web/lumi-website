import {el,button} from '../writing/ui.js';
import {downloadImage,printDrawing,toBlob} from '../writing/gallery.js';
import {moduleStars,programUrl} from '../course-model.js';
import {link,medal,style} from './course.js';
import {lanternLight,mapCard} from './scenes.js';
import {lumi} from './art.js';

function diploma(){
 const area=el('section','memo-diploma'), canvas=el('canvas');
 canvas.width=1320;canvas.height=930;
 canvas.setAttribute('aria-label','Диплом Академии Луми. Хранитель внимания и памяти.');
 const ctx=canvas.getContext('2d'), mascot=lumi(), status=el('p','memo-status');
 status.setAttribute('role','status');
 function paint(){
  if(!ctx)return;
  const gradient=ctx.createLinearGradient(0,0,1320,930);
  gradient.addColorStop(0,'#e4ecfa');gradient.addColorStop(.55,'#fff3d7');gradient.addColorStop(1,'#e9dfef');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1320,930);
  ctx.strokeStyle='#ab8d60';ctx.lineWidth=5;ctx.strokeRect(32,32,1256,866);
  ctx.lineWidth=2;ctx.strokeRect(47,47,1226,836);
  ctx.textAlign='center';ctx.fillStyle='#374664';
  ctx.font='bold 40px Georgia';ctx.fillText('ДИПЛОМ АКАДЕМИИ ЛУМИ',660,152);
  ctx.font='bold 59px Georgia';ctx.fillText('Хранитель внимания и памяти',660,266,1150);
  ctx.font='32px sans-serif';ctx.fillText('За любознательность, внимательность, старание',660,361,1160);
  ctx.fillText('и завершение путешествия по Королевству воспоминаний.',660,410,1160);
  if(mascot.naturalWidth){
   const scale=Math.min(282/mascot.naturalWidth,290/mascot.naturalHeight),w=mascot.naturalWidth*scale,h=mascot.naturalHeight*scale;
   ctx.drawImage(mascot,660-w/2,639-h/2,w,h);
  }
  ctx.font='bold 29px sans-serif';ctx.fillText('36 звёзд · 6 фонарей памяти',660,838);
 }
 async function save(print){
  try{
   await mascot.decode();paint();
   const image=await toBlob(canvas);
   if(print)await printDrawing(image);else downloadImage(image,'lumi-khranitel-pamyati.png');
   status.textContent='';
  }catch{status.textContent='Диплом пока не сохранился. Попробуй ещё раз.';}
 }
 mascot.addEventListener('load',paint);paint();
 const controls=el('div','memo-controls');
 controls.append(button('Скачать диплом',()=>save(false)),button('Распечатать',()=>save(true)));
 area.append(el('h2','','Игровой диплом'),canvas,controls,status);
 return area;
}
export function finishMemory67(root,course,complete){
 style();
 document.body.classList.add('memo-finale-page');
 root.classList.add('memory67','ym-hide-content','ym-disable-clickmap','ym-disable-tracklink','ym-disable-submit');
 document.title='Великий фонарь памяти · Академия Луми';
 const counts=course.modules.map(module=>moduleStars(course,module));
 const total=counts.reduce((sum,n)=>sum+n,0);
 const map=mapCard(course,counts,module=>programUrl(course,module));
 const nav=el('nav','memo-controls');
 nav.append(link('Мои награды','#memo-trophies'),link('Вернуться в Академию',course.agePage),
  link('Повторить любимые уроки',programUrl(course)));
 const trophies=el('section','memo-trophies');trophies.id='memo-trophies';
 trophies.setAttribute('aria-label','Награды за шесть модулей');
 for(const [i,module] of course.modules.entries()){
  const lit=counts[i]===module.lessons.length;
  const entry=el('article','memo-trophy');
  entry.append(el('h3','',module.location),el('p','',counts[i]+' из 6 звёзд'));
  if(lit)entry.append(medal(module,i+1),el('p','',module.reward),el('p','',module.memoryLantern));
  else entry.append(lanternLight(i+1,false));
  trophies.append(entry);
 }
 root.replaceChildren(el('h1','',complete?'Великий фонарь памяти снова сияет!':'Королевство воспоминаний'),
  el('p','',total+' из 36 звёзд'),map);
 if(complete){
  const flight=el('section','memo-flight'), flames=el('div','memo-fly-row');
  for(let i=1;i<=6;i++){
   const flame=lanternLight(i,true);
   flame.style.setProperty('--delay',i*120+'ms');flames.append(flame);
  }
  const great=lanternLight(6,true);great.classList.add('memo-great-lantern');
  flight.append(flames,great,button('Остановить анимацию',()=>flight.classList.add('memo-still')));
  const line=el('div','memo-dialogue');
  line.append(lumi(),el('p','','Ты замечаешь важные детали, внимательно слушаешь и запоминаешь картинки, слова и истории. Ты нашёл свои способы запоминать. Я горжусь тобой!'));
  root.append(flight,line,el('h2','','Великий хранитель памяти'),medal(course.modules.at(-1),6),diploma());
 }
 root.append(nav,trophies);
}
