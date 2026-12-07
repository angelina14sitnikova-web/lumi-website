import {image,card} from '../logic/art.js';
import {object} from '../logic/model.js';
import {draw,title} from '../memory45/art.js';
import {gem} from '../logic56/art.js';
import {base} from '../logic56/model.js';
import {propertyLabels} from '../data/memory56/build.js';

const palette={blue:'#629bc2',red:'#ca7581',gold:'#ddb55e',mint:'#71ab8e',purple:'#9976b7',rose:'#b981a9'};
const ink='#4b6269';
const p=(d,fill='none',stroke=ink,w=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const c=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'"/>';
const patterns=(pattern,x=90,y=90)=>pattern==='stripes'?p('M45 79q45-15 90 0M36 99q50-15 106 0m-96 25q46-14 89-2','none','#f8eaca',6):
 pattern==='dots'?[[x-24,y-16],[x+22,y-12],[x,y+15]].map(([x,y])=>c(x,y,7,'#f8eaca')).join(''):'';
const detailMark=(n,x=135,y=137)=>n?Array.from({length:Math.min(5,n)},(_,i)=>c(x-8*i,y,3,'#493f5c')).join(''):'';
const own={
 shell:(f,n)=>p('M33 126C3 110 37 40 77 40c19-20 62-4 72 24 18 15 24 52-6 63-28 15-89 16-110-1z',f)+
  p('M87 129 46 '+(64+n%4*11)+'m47 63-13-83m14 84 19-78m-13 81 43-'+(49+n%5*4),'none','#efdbc1',5)+detailMark(Math.max(0,n-2)),
 leaf:(f,n)=>p(n%2?'M30 147 55 130 47 104l25-5-3-24 23 5 5-24 20 9 23-22 8 34-7 16 6 22-24 0-5 24-19-7-13 18z':
  'M25 149C26 84 77 43 149 40c1 71-45 114-109 110z',f)+p('M24 153 126 62m-67 58-5-31m30 7 28 1m-47 20 35 6'+(n>1?'M104 79l-9-28':''),'none','#305d59',5)+detailMark(Math.max(0,n-1)),
 butterfly:(f,n)=>p('M86 89C64 26 26 23 19 64 1 101 27 107 52 107 26 119 28 145 50 146c21 5 35-20 40-42m0-16c19-67 63-69 70-32 19 36-7 49-36 49 26 22 17 42-1 43-16 5-33-21-35-42',f)+p('M90 73v58m0-48-15-18m15 18 15-18','none','#4f5367',6)+
  (n%2?p('M35 64l26 27m52-1 25-27','none','#fff1bb',7):c(52,68,11,'#fff1c0')+c(129,68,11,'#fff1c0'))+detailMark(Math.max(0,n-1),117,125),
 key:(f,n)=>p('M66 79h84v16h-11v'+(n%3===0?19:n%3===1?10:4)+'h-15v-'+(n%3===0?19:n%3===1?10:4)+'h-11v'+(n>=3?22:14)+'h-14v-'+(n>=3?22:14)+'H66z',f)+
  '<circle cx="53" cy="88" r="31" fill="'+f+'" stroke="'+ink+'" stroke-width="4"/>'+c(53,88,n>=5?17:12,'#fcf1d7')+detailMark(Math.max(0,n-2),129,80),
 flower:(f,n)=>p('M88 87v69m0-17q-36-5-31-23 27 2 31 16m2-9q13-25 34-19-4 21-33 25','#69a382')+
  Array.from({length:n%3+5},(_,i)=>'<ellipse cx="90" cy="51" rx="17" ry="25" fill="'+f+'" transform="rotate('+(360*i/(n%3+5))+' 90 88)"/>').join('')+c(90,88,20,'#e7b76b'),
 seal:(f,n)=>c(90,90,52,f)+p(n%2?'M58 90h63m-31-32v64':'M58 59l64 63m-63 0 64-64','none','#fff0bc',8)+detailMark(Math.max(0,n-1),114,136),
 boat:(f)=>p('M31 107h119l-31 34H58z',f)+p('M92 32v76m-6-67-40 55h40zm12 9 28 46H98z','#f8dfaf')+p('M38 151q13-7 26 0t26 0 26 0 26 0','none','#7dbac8',5),
 balloon:f=>p('M92 115q-22 17-11 38','none','#8a725c')+'<ellipse cx="91" cy="71" rx="44" ry="52" fill="'+f+'"/>'+c(72,52,10,'#ffffff6b'),
 lantern:f=>rect(58,54,65,84,f)+p('M46 59h88l-18-28H65z','#657580')+p('M71 68v57m37-56v55','none','#fff1b7',6),
 flag:f=>p('M54 31v121m4-120h79l-16 20 18 17H58z',f),
 book:f=>p('M27 42q34-9 63 12 27-21 62-12v90q-34-4-62 15-26-20-63-15z',f)+p('M90 55v89m-48-84 30 9m36 0 28-9','none','#ffeac3',5),
 crate:f=>rect(40,52,101,83,f)+p('M44 76h95m-94 36h93m-92 19 90-74','none','#ffe7bd',6),
 case:f=>rect(33,52,114,86,f)+p('M36 77h109m-58 6v22m-13-51V38h34v15','none','#fce9c8',6),
 wheel:f=>c(90,90,58,f)+c(90,90,45,'#f6dfaa')+p('M41 90h98M90 42v97m-34-84 70 70m-70 0 70-70','none','#9b6c4a',8),
 clock:f=>c(90,90,55,f)+c(90,90,46,'#ffefcc')+p('M89 62v31h28','none','#596875',6),
 sticks:f=>p('M55 140 119 37m-16 102-49-91','none',f,16),
 xylophone:f=>[35,59,83,107,131].map((x,i)=>rect(x,47+i*3,19,94-i*9,[f,'#c2869a','#d7ad60','#6aa998','#829dc9'][i])).join(''),
 tambourine:f=>c(90,90,60,f)+c(90,90,42,'#fff0c1')+[0,1,2,3,4,5].map(i=>c(90+52*Math.cos(i*Math.PI/3),90+52*Math.sin(i*Math.PI/3),8,'#718f9f')).join(''),
 star:f=>p('m90 28 16 37 43 3-32 28 12 42-39-22-39 22 12-42-32-28 43-3z',f),
};
const assetFiles={lumi:'lumi-7.webp',fox:'keeper-3.webp',hedgehog:'keeper-6.webp'};
const sharedDrawings=new Set(['chair','robot','kite','cloud','sun','window','doll','bunny','shelf','basket','umbrella']);
const extraDrawings={
 ear:f=>p('M45 80q-2-49 48-49 41 0 42 39 0 23-25 43-12 9-16 29-8 22-27 12-15-9-10-29',f)+p('M67 83q-8-30 20-30 24 1 24 23 0 15-24 34','none','#f8eaca',6),
 eye:f=>p('M20 88q71-83 140 0-68 84-140 0z',f)+c(90,88,27,'#ebf3df')+c(90,88,14,ink)+c(85,82,5,'#fff'),

 oval:f=>'<ellipse cx="90" cy="90" rx="57" ry="36" fill="'+f+'" stroke="#436e7b" stroke-width="4"/>',
 fish:f=>p('M37 89q53-83 107 0-48 83-107 0zM40 89 13 56v68z',f)+c(115,79,6,'#354658'),
 bus:f=>rect(23,48,136,82,'#d7ad58')+rect(30,57,120,40,'#b5dae2')+p('M64 59v37m41-37v37','none','#688c94',4)+c(54,130,16,ink)+c(127,130,16,ink),
 banana:()=>p('M40 43q18 82 100 48-38 87-98 45-30-31-2-93z','#e5ba58','#a48242',5),
 orange:()=>c(88,97,51,'#e3a057')+p('M90 45q14-32 44-17-12 21-44 17z','#79a17b')+c(69,75,9,'#ffecb3'),
 peach:()=>p('M90 58q26-22 49 9 23 38-22 72l-28 15-27-15q-45-32-21-69 17-28 49-12z','#e88d7e')+p('M89 51q8-30 37-30-3 24-37 30z','#79a17b'),
 watermelon:()=>p('M20 68h140q-22 82-70 82T20 68z','#52936f')+p('M29 70h122q-23 64-61 64T29 70z','#df8288')+p('M66 81v7m25-8v10m23-9v7M79 104v6m25-6v6','none',ink,4),
 grapes:()=>p('M92 59q-8-35 22-38','none','#6c9370',8)+[[68,67],[105,69],[124,94],[89,95],[53,96],[107,122],[73,123],[90,147]].map(([x,y])=>c(x,y,20,'#9b7cb8')).join(''),
 pillow:f=>p('M29 43q69 12 122 0-13 48 0 94-60-15-122 0 14-50 0-94z',f)+p('M43 58q49 12 94 0m-93 64q48-12 92 0','none','#f8eaca',4),
 tree:()=>rect(79,94,23,61,'#a88061')+c(90,63,38,'#76a584')+c(64,85,36,'#76a584')+c(117,84,38,'#76a584')+c(89,91,36,'#76a584'),
 bench:()=>p('M44 101v51m92-51v51','none',ink,8)+rect(29,63,124,30,'#b48661')+rect(23,101,135,22,'#ddae77'),
 bag:f=>p('M51 78l-13 67h104l-13-67z',f)+p('M66 76V62q0-24 24-24t24 24v14','none',ink,8),
 garden:()=>'<rect width="180" height="180" rx="14" fill="#dbe5b9"/>'+p('M20 147q18-20 142-13','none','#b49871',14)+c(58,66,33,'#89ae83')+own.flower('#dc8a91',1),
};
const locations={library:'island-6.webp',harbor:'island-2.webp',station:'island-3.webp'};
function normalize(value){
 if(typeof value!=='string')return value;
 const [art,color]=value.split(':');
 return {art,...(color?{color}:{})};
}
const names={shape:'Кристалл',shell:'Ракушка',leaf:'Лист',butterfly:'Бабочка',key:'Ключ',flower:'Цветок',seal:'Знак',boat:'Лодка',
 balloon:'Шар',lantern:'Фонарь',flag:'Флажок',book:'Книга',crate:'Деревянный ящик',case:'Чемодан',wheel:'Колесо',
 clock:'Часы',sticks:'Деревянные палочки',xylophone:'Металлофон',tambourine:'Бубен',light:'Свет',star:'Звезда',
 footsteps:'Шаги',water:'Вода',doorSound:'Дверь',lumi:'Луми',fox:'Лисёнок Флик',hedgehog:'Ёжик Архивариус',
 fish:'Рыбка',bus:'Автобус',banana:'Банан',orange:'Апельсин',peach:'Персик',watermelon:'Арбуз',grapes:'Виноград',
 pillow:'Подушка',tree:'Дерево',bench:'Скамейка',bag:'Сумка',garden:'Сад',library:'Библиотека',harbor:'Пристань',station:'Станция',oval:'Овал'};
export function name(value){
 const item=normalize(value);
 const label=item.label??names[item.art]??object(item.art)?.label??title(item.art)??item.art;
 const props=['color','shape','size','pattern'].filter(key=>item[key]&&key!=='shape'||key==='shape'&&item.art==='shape')
  .map(key=>propertyLabels[key]?.[item[key]]).filter(Boolean);
 return [label,...props,...(item.detail?[String(item.detail)]:[])].join(' · ');
}
export function picture(value){
 const item=normalize(value);
 if(item.art==='shape')return gem({...base,color:item.color??'mint',shape:item.shape??'circle',pattern:item.pattern??'plain',size:item.size??'big'});
 const f=palette[item.color]??'#8aa99b',n=item.detail??0;
 const file=assetFiles[item.art]??locations[item.art];
 if(file){
  const node=document.createElement('img');node.src=new URL('media/'+file,import.meta.url).href;node.alt='';node.draggable=false;return node;
 }
 if(extraDrawings[item.art])return image(extraDrawings[item.art](f));
 if(own[item.art]){
  const scale=item.size==='small'?.68:1;
  return image('<g transform="translate(90 90) scale('+scale+') translate(-90 -90)">'+(item.lit?c(90,91,79,'#ffde8068'):'')+own[item.art](f,n)+patterns(item.pattern)+'</g>');
 }
 const src=object(item.art)&&(item.color||sharedDrawings.has(item.art))?card(item.art+(item.color?':'+item.color:'')):draw(item.art);
 if(src.tagName.toLowerCase()==='svg'&&(item.lit!==undefined||n>0)){
  const addition=image(item.lit?c(90,86,59,'#ffdc7f52'):detailMark(n));
  if(item.lit)src.prepend(...addition.children);
  else src.append(...addition.children);
 }
 if(item.size==='small')src.classList.add('harbor-small-art');
 return src;
}
export function marker(key,value){
 if(key==='category')return picture(value);
 if(key==='color'||key==='shape'||key==='size'||key==='pattern')return picture({art:'shape',[key]:value});
 return picture('seal');
}
