import {button,el,svg} from '../writing/ui.js';
import {graphic,link,styles} from '../logic/ui.js';
import {moduleStars,programUrl} from '../course-model.js';
import {exportArtwork,printArtwork} from './project-export.js';

const title='Великий исследователь Королевства загадок Академии Луми';
const key='lumi.academy.logic56.mechanism.v1';
const tone=[392,440,494,523,587,659,784];
function chime(i){
  const Engine=globalThis.AudioContext??globalThis.webkitAudioContext;
  if(!Engine)return;
  try{
    const audio=new Engine(),note=audio.createOscillator(),gain=audio.createGain();
    note.type='sine';note.frequency.value=tone[i];gain.gain.setValueAtTime(.0001,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.13,audio.currentTime+.03);
    gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.45);
    note.connect(gain);gain.connect(audio.destination);
    note.onended=()=>{void audio.close();};note.start();note.stop(audio.currentTime+.46);
  }catch{}
}
function diploma(name){
  const art=svg('svg',{viewBox:'0 0 960 650'});
  art.append(svg('rect',{width:960,height:650,fill:'#fff6d9'}),svg('rect',{x:22,y:22,width:916,height:606,rx:23,
    fill:'none',stroke:'#9d794c','stroke-width':5}),svg('rect',{x:35,y:35,width:890,height:580,rx:19,fill:'none',stroke:'#d5b170','stroke-width':2}));
  function line(text,y,size,fill='#304d4b'){
    const n=svg('text',{x:480,y,'text-anchor':'middle','font-size':size,'font-family':'Georgia, serif',fill});
    n.textContent=text;art.append(n);
  }
  for(const [x,y] of [[85,82],[875,82],[85,565],[875,565]])art.append(svg('path',{
    d:'M'+x+' '+(y-20)+'l7 13 13 7-13 7-7 13-7-13-13-7 13-7z',fill:'#c59a53'}));
  line('Академия Луми',110,35);
  line('Игровая грамота',185,57);
  line('Великий исследователь',290,43);
  line('Королевства загадок Академии Луми',355,36);
  if(name)line(name,445,name.length>32?28:40);
  line('42 звезды · 7 медалей · 7 шестерёнок',535,25);
  return art;
}
export function mountWisdomMechanism(panel,course,complete,stars){
  styles();
  const stylesheet=el('link');stylesheet.rel='stylesheet';stylesheet.href=new URL('./course.css',import.meta.url);document.head.append(stylesheet);
  panel.classList.add('relic-lesson','relic-mechanism');
  document.title='Великий механизм мудрости · Академия Луми';
  const picture=el('figure','relic-cover');
  picture.append(graphic(course.modules[6].cover),graphic('logic56/media/lumi-7.webp','Луми'),graphic('logic56/media/guide-7.webp','Совёнок — хранитель дворца'),el('figcaption','','Центральный зал дворца'));
  const heading=el('h1','','Великий механизм мудрости');
  const status=el('p','relic-instruction');status.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  nav.append(link('Повторить уроки',programUrl(course)),link('Свободная лаборатория','logic56-lab.html'),
    link('Творческая мастерская','logic56-lab.html?view=workshop'),link('В Академию',course.agePage));
  panel.replaceChildren(picture,heading,status,nav);
  const earned=course.modules.filter(module=>moduleStars(course,module)===6);
  status.textContent=stars+' из 42 звёзд · '+earned.length+' из 7 медалей · '+earned.length+' из 7 шестерёнок';
  if(!complete){
    panel.append(el('p','relic-instruction','Пройди все уроки, чтобы открыть центральный зал.'));
    return;
  }
  let installed=new Set(),picked=null,name='';
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved))installed=new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<7));
  }catch{}
  const mechanism=el('div','relic-mechanism-body'),result=el('div');
  panel.append(mechanism,result);
  function paint(fresh=-1){
    const ready=installed.size===course.modules.length;
    mechanism.replaceChildren();
    const tray=el('div','relic-mechanism-tray');
    const slots=el('div','relic-mechanism-slots');
    for(const [i,module] of course.modules.entries()){
      const slot=el('section','relic-mechanism-slot');
      const fired=installed.has(i);
      const n=button(fired?'Работает':'Место '+(i+1),()=>{
        if(picked!==i){status.textContent='Выбери шестерёнку, которая подходит к этому месту.';return;}
        installed.add(i);picked=null;
        try{localStorage.setItem(key,JSON.stringify([...installed]));}catch{}
        status.textContent=module.logicKey+' установлена. '+installed.size+' из 7.';
        chime(i);paint(i);
      });
      n.dataset.gearSlot=i;n.disabled=fired;n.setAttribute('aria-label','Установить: '+module.logicKey);
      if(fired){
        const art=graphic(module.logicKeyArt,module.logicKey);
        art.className='relic-wheel'+(fresh===i?' relic-wheel-new':'');
        n.prepend(art);
      }
      slot.append(n,el('p','',module.logicKey));
      if(fired){
        if(fresh===i){
          const world=graphic(module.cover);
          world.className='relic-world-spark';slot.append(world);
        }
        slot.append(link('Открыть игру','logic56-lab.html?mode='+(i+1)));
      }
      else{
        const gear=button('',()=>{picked=i;paint();});
        gear.dataset.gear=i;gear.setAttribute('aria-pressed',String(picked===i));gear.setAttribute('aria-label',module.logicKey);
        gear.className='relic-install';gear.append(graphic(module.logicKeyArt,''),el('span','',module.logicKey));tray.append(gear);
      }
      slots.append(slot);
    }
    mechanism.append(tray,slots);
    if(ready&&!result.firstElementChild){
      const celebration=el('div','relic-festive');
      celebration.append(el('h2','','Механизм ожил!'),el('p','relic-instruction','В Королевство загадок вернулись узоры, свет и движение.'));
      const awards=el('div','logic-rewards logic-final-rewards');
      for(const module of course.modules)awards.append(graphic(module.logicMedal,module.reward));
      const starsArt=el('div','relic-stars');starsArt.setAttribute('aria-label','42 звезды');
      for(let i=0;i<42;i++){
        const s=svg('svg',{viewBox:'0 0 20 20','aria-hidden':'true'});
        s.append(svg('path',{d:'m10 1 3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z',fill:'#c89143'}));
        starsArt.append(s);
      }
      const diplomaWrap=el('section','relic-graduation'),preview=el('div','relic-diploma-preview');
      const label=el('label','relic-project-label','Имя на грамоте по желанию'),field=el('input');field.maxLength=55;
      field.autocomplete='off';
      const update=()=>{name=field.value.trim();preview.replaceChildren(diploma(name));};
      field.addEventListener('input',update);label.append(field);update();
      const actions=el('div','lesson-actions');
      actions.append(button('Скачать грамоту',()=>exportArtwork(diploma(name),'lumi-logic-diploma.png').catch(()=>{status.textContent='Грамоту не удалось скачать.';})),
        button('Распечатать грамоту',()=>printArtwork(diploma(name)).catch(()=>{status.textContent='Печать недоступна.';})));
      diplomaWrap.append(el('h2','',title),label,preview,actions);
      celebration.append(starsArt,awards,diplomaWrap);result.append(celebration);
      if(fresh!==-1)status.textContent='Все семь деталей на месте. Собрано 42 звезды и открыта грамота!';
    }
  }
  paint();
}
