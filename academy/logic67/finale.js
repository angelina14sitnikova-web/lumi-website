import {el,button} from '../writing/ui.js';
import {downloadImage,printDrawing,toBlob} from '../writing/gallery.js';
import {moduleStars,programUrl} from '../course-model.js';
import {addStyle,link,rewardIcon} from './course.js';
import {archipelago,lighthouse} from './scenes.js';
import {lumi} from './art.js';

function diploma(){
  const group=el('section','island-diploma'), canvas=el('canvas');
  canvas.width=1320;canvas.height=930;
  canvas.setAttribute('aria-label','Диплом Академии Луми. Мастер логики.');
  const context=canvas.getContext('2d'), mascot=lumi(),status=el('p','island-feedback');
  status.setAttribute('role','status');
  function paint(){
    if(!context)return;
    const gradient=context.createLinearGradient(0,0,1320,930);
    gradient.addColorStop(0,'#e2f3ef');gradient.addColorStop(.58,'#fff6dc');gradient.addColorStop(1,'#eadcf5');
    context.fillStyle=gradient;context.fillRect(0,0,1320,930);
    context.strokeStyle='#a88a56';context.lineWidth=5;context.strokeRect(33,33,1254,864);
    context.lineWidth=2;context.strokeRect(48,48,1224,834);
    context.fillStyle='#334665';context.textAlign='center';
    context.font='bold 38px Georgia';context.fillText('ДИПЛОМ АКАДЕМИИ ЛУМИ',660,154);
    context.font='bold 80px Georgia';context.fillText('Мастер логики',660,278);
    context.font='32px sans-serif';
    context.fillText('За прохождение путешествия по семи островам мудрости,',660,370,1140);
    context.fillText('любознательность, смекалку и стремление к открытиям.',660,419,1140);
    if(mascot.naturalWidth){
      const size=Math.min(300/mascot.naturalWidth,285/mascot.naturalHeight);
      const w=mascot.naturalWidth*size,h=mascot.naturalHeight*size;
      context.drawImage(mascot,660-w/2,640-h/2,w,h);
    }
    context.font='bold 28px sans-serif';context.fillText('42 звезды · 7 островов · Великий исследователь',660,839,1140);
  }
  async function exportImage(print){
    try{
      await mascot.decode();
      paint();
      const blob=await toBlob(canvas);
      if(print)await printDrawing(blob);
      else downloadImage(blob,'lumi-master-logiki.png');
      status.textContent='';
    }catch{status.textContent='Грамота пока не сохранилась. Попробуй ещё раз.';}
  }
  mascot.addEventListener('load',paint);
  const actions=el('div','island-controls');
  actions.append(button('Скачать диплом',()=>exportImage(false)),button('Распечатать',()=>exportImage(true)));
  group.append(el('h2','','Игровой диплом'),canvas,actions,status);paint();
  return group;
}

export function mountWisdomIslands(root,course,complete){
  addStyle();
  document.body.classList.add('island-finale-page');
  root.classList.add('logic67','ym-hide-content','ym-disable-clickmap','ym-disable-tracklink','ym-disable-submit');
  document.title='Награды семи островов · Академия Луми';
  const counts=course.modules.map(module=>moduleStars(course,module));
  const total=counts.reduce((sum,n)=>sum+n,0);
  const map=archipelago(course,counts,{links:true,url:module=>programUrl(course,module)});
  if(complete)map.classList.add('island-final-flight');
  const trophies=el('section','island-trophies');
  trophies.id='island-trophies';trophies.setAttribute('aria-label','Награды островов');
  for(const [i,module] of course.modules.entries()){
    const card=el('article','island-trophy');
    const lit=counts[i]===module.lessons.length;
    card.append(el('h3','',module.location),lighthouse(lit),
      el('p','',counts[i]+' из '+module.lessons.length+' звёзд'));
    if(lit)card.append(rewardIcon(module),el('p','',module.reward),el('p','','Кристалл мудрости · '+module.crystalColor));
    trophies.append(card);
  }
  const nav=el('nav','island-controls');
  nav.append(link('Посмотреть мои награды','#island-trophies'),
    link('Вернуться в Академию',course.agePage),link('Повторить любимые уроки',programUrl(course)));
  const title=el('h1','',complete?'Семь островов снова сияют!':'Карта островов мудрости');
  root.replaceChildren(title,el('p','',total+' из 42 звёзд'),map);
  if(complete){
    const stars=el('div','island-constellation');
    stars.setAttribute('role','img');stars.setAttribute('aria-label','Созвездие из семи звёзд');
    for(let i=0;i<7;i++){
      const star=el('i','island-star');
      star.style.setProperty('--star-delay',i*120+'ms');
      stars.append(star);
    }
    const line=el('div','island-dialogue');
    line.append(lumi(),el('p','','Посмотри, сколько открытий мы сделали вместе! Ты умеешь сравнивать, искать закономерности, составлять планы и проверять свои идеи. Я горжусь тобой!'));
    const grand=el('div','island-grand-medal');
    grand.append(rewardIcon(course.modules.at(-1)),el('h2','','Великий исследователь'));
    root.append(stars,line,grand,diploma());
  }
  root.append(nav,trophies);
}
