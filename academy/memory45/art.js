import {artTitle,picture,painting,regions} from '../memory/art.js';
import {card,image} from '../logic/art.js';
import {object} from '../logic/model.js';

export const zones={...regions,
 'shapes-garden':{circle:[[21,40]],square:[[53,69]],triangle:[[79,34]]},
 'shapes-cottage':{circle:[[38,56]],square:[[68,55]],triangle:[[54,24]]},
};
const drawings={
 'shapes-garden':'<rect x="5" y="5" width="170" height="170" rx="22" fill="#d7e7c5"/><circle cx="38" cy="72" r="24" fill="#dcaa68"/><rect x="73" y="99" width="47" height="47" rx="2" fill="#83a5c7"/><path d="M142 32l28 46h-54z" fill="#c1748b"/><path d="M103 147q4-29 34-37-2 24-34 37m-10 7q-28-12-26-34 22 3 26 34M20 145q4-25 20-27 4 21-20 27" fill="#6d9b70"/>',
 'shapes-cottage':'<rect x="5" y="5" width="170" height="170" rx="22" fill="#dcebef"/><rect x="37" y="68" width="108" height="90" rx="5" fill="#edcea0"/><path d="M24 71 97 20l65 51z" fill="#c7796d"/><circle cx="68" cy="101" r="15" fill="#6ea7c2"/><rect x="108" y="84" width="30" height="31" fill="#76a7cc"/><rect x="81" y="117" width="24" height="41" rx="3" fill="#9f8269"/>',
 roof:'<path d="M25 114 90 51l65 63z" fill="#739aba"/>',
 window:'<rect x="42" y="42" width="96" height="96" rx="12" fill="#8cb9d0"/><path d="M90 45v90m-46-45h91" stroke="#f7f0cf" stroke-width="7"/>',
 yes:'<path d="m39 95 30 30 73-72" fill="none" stroke="#528d72" stroke-width="14" stroke-linecap="round"/>',
 no:'<path d="m58 58 64 64m0-64-64 64" stroke="#976d91" stroke-width="12" stroke-linecap="round"/>',
 same:'<path d="M43 71h94m-94 38h94" stroke="#598d83" stroke-width="12" stroke-linecap="round"/>',
 different:'<path d="M43 71h94m-94 38h94m-18-57-60 76" stroke="#966983" stroke-width="10" stroke-linecap="round"/>',
};
const labels={'roof-pink':'Розовая крыша','roof-blue':'Голубая крыша','window-clear':'Голубое окно','window-shut':'Сиреневое окно','choice-one':'Первый вариант','choice-two':'Второй вариант',yes:'Да',no:'Нет',same:'Одинаково',different:'По-разному',up:'Поднять руки',down:'Опустить руки',clap:'Хлопнуть',side:'Руки в стороны',shoulders:'Коснуться плеч',triangleTone:'Музыкальный треугольник',doorSound:'Дверь',rain:'Дождь',stream:'Ручей',paper:'Шелест бумаги',rhythm:'Ритмический рисунок'};
const arms={up:'M68 83 47 44m65 39 21-39',down:'M68 83 62 130m50-47 6 47',clap:'M68 83 83 72m29 11-15-11',side:'M68 83H35m77 0h33',shoulders:'M68 83 54 101l17-23m41 5 14 18-17-23'};
const ownCards=new Set(['circle','square','triangle','rectangle','house','pear','plum','spoon','shirt','scarf','carrot','beet','lamp','plant','box','pot','watering','key','gear','gem','paintbrush','paint','platform','train','umbrella','switch','door','chest']);
const environmental=new Set(['bell','drum','bird','cat','dog','duck','rain','stream','paper','rattle','leaves','cow']);
const events={
 'event-train-lake':['Остановка у ручья','stream','train'],
 'event-train-bell':['Остановка у колокольчика','bell','train'],
 'event-train-flower':['Остановка у цветов','flower','train'],
 'event-bear-desk':['Мишка у столика','desk','bear'],
 'event-bear-shelf':['Мишка на полке','shelf','bear'],
 'event-bear-basket':['Мишка у корзинки','basket','bear'],
 'event-bear-window':['Мишка у окна','window','bear'],
 'train-started':['Паровоз отправился','leaf','train'],
};
export function title(id){return events[id]?.[0]??labels[id]??(ownCards.has(id)?object(id)?.label:artTitle(id));}
export function draw(id){
 if(events[id]){
  const [,place,actor]=events[id];
  const view=image('<rect x="4" y="4" width="172" height="172" rx="18" fill="#e1edf2"/><path d="M4 112q88-14 172 0v56H4z" fill="#cbdfc0"/>');
  const placeArt=draw(place);
  const scenery=placeArt.tagName==='IMG'?(() => {
   const embedded=document.createElementNS('http://www.w3.org/2000/svg','image');
   embedded.setAttribute('href',placeArt.src);
   return embedded;
  })():placeArt;
  const figure=draw(actor);
  for(const [node,x,y,w] of [[scenery,14,19,109],[figure,72,69,100]]){
   node.setAttribute('x',x);node.setAttribute('y',y);node.setAttribute('width',w);node.setAttribute('height',w);view.append(node);
  }
  return view;
 }
 if(arms[id])return image('<circle cx="90" cy="48" r="18" fill="#dbab83"/><path d="M68 83h44v43H68z" fill="#8ab8a7"/><path d="'+arms[id]+'M80 124l-8 37m28-37 8 37" stroke="#526a77" stroke-width="8" fill="none" stroke-linecap="round"/>');
 if(id==='fair-extra')return image(painting('fair-changed')+'<rect x="31.4" y="63.5" width="8.2" height="13.2" rx="2.8" fill="#518f8b"/><circle cx="37" cy="70.5" r="1.05" fill="#fde29b"/>','0 0 120 120');
 if(['roof-pink','roof-blue'].includes(id))return image(drawings.roof.replace('#739aba',id==='roof-pink'?'#dd819d':'#5caddb'));
 if(['window-clear','window-shut'].includes(id))return image(drawings.window.replace('#8cb9d0',id==='window-clear'?'#8cb9d0':'#9b7499'));
 if(drawings[id])return image(drawings[id]);
 if(id.startsWith('petals-')){
  const count={four:4,five:5,six:6}[id.split('-')[1]];
  return image(Array.from({length:count},(_,i)=>'<ellipse cx="90" cy="51" rx="18" ry="26" fill="#db8da3" transform="rotate('+(360*i/count)+' 90 90)"/>').join('')+'<circle cx="90" cy="90" r="22" fill="#f2c968"/>');
 }
 if(id==='triangleTone')return image('<path d="M90 34 35 137h109l-36-68" stroke="#a37c43" stroke-width="10" fill="none" stroke-linecap="round"/><path d="m117 104 36-38" stroke="#547c8f" stroke-width="7" stroke-linecap="round"/>');
 if(id==='doorSound')return card('door');
 if(id==='choice-one'||id==='choice-two')return image('<circle cx="90" cy="90" r="54" fill="#d9e8e4"/><text x="90" y="109" text-anchor="middle" font-size="56" fill="#42677d">'+(id==='choice-one'?'1':'2')+'</text>');
 const placed={
  'bear-in-basket':['basket','bear'],'car-on-shelf':['shelf','car'],
  'apple-in-box':['open-box','apple'],'bell-in-box':['open-box','bell'],
  'ball-in-box':['open-box','ball'],'doll-in-box':['open-box','doll'],'bear-on-shelf':['shelf','bear'],
 };
 if(id==='shelf')return card(id);
 if(id==='tray')return card('platform');
 if(placed[id]){
  const [container,item]=placed[id];
  const view=image('');
  const holder=draw(container);holder.setAttribute('x','10');holder.setAttribute('y','25');holder.setAttribute('width','160');holder.setAttribute('height','150');
  const artwork=draw(item),contents=artwork.tagName==='IMG'?picture(item):artwork;contents.setAttribute('x','50');contents.setAttribute('y','9');contents.setAttribute('width','80');contents.setAttribute('height','80');
  view.append(contents,holder);
  holder.style.opacity='.68';
  return view;
 }
 if(id.startsWith('role-'))return card(id.slice(5));
 if(environmental.has(id)){
  const el=document.createElement('img');el.src=new URL('../literacy/media/forest/'+id+'.webp',import.meta.url);el.alt='';el.draggable=false;return el;
 }
 if(ownCards.has(id))return card(id);
 return picture(id);
}
export function rhythmArt(gaps){
 const span=gaps.reduce((a,b)=>a+b,0);
 let elapsed=0;
 const times=[0,...gaps.map(gap=>elapsed+=gap)];
 return image('<path d="M22 90h136" stroke="#c9b5d0" stroke-width="6"/>'+times.map(x=>'<circle cx="'+(22+136*x/span)+'" cy="90" r="12" fill="#8d689e"/>').join(''));
}
