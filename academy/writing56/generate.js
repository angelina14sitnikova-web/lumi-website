import {draw,road,mirror,mosaic,spatial,dots,ring,line,arch,waves,spiral,P,free,hand,guided,rect} from '../data/writing56/kit.js';
import {ornament} from '../data/writing56/ornaments.js';
import {copy} from '../data/writing56/maps.js';
import {valid56} from './check.js';
export const levels=['Начальный','Средний','Сложный'];
export const modes=[
 ['hands','Пальчиковый театр'],['lines','Город дорожек'],['curves','Танцующие линии'],['contours','Галерея контуров'],
 ['mirror','Зеркальная мастерская'],['grid','Волшебные клетки'],['ornament','Фабрика орнаментов'],
 ['maze','Лабиринты художника'],['secret','Секретные рисунки'],['mosaic','Мозаичная мастерская'],
];
export function generate(kind,level,seed){
 if(!Number.isInteger(seed)||!levels[level-1])throw RangeError('Настройки задания');
 let state=seed>>>0;
 const next=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n);};
 const y=176+next(71),x=115+next(36),height=34+next(33),offset=61+next(23);
 let spec;
 switch(kind){
 case 'hands':{
  const open=['open','fist','greet1','greet2','greet3','greet4'];
  spec=hand(level===1?'fingerImitation':'fingerSequence','Повтори движения вне экрана.',Array.from({length:level+1},()=>open[next(open.length)]),{both:level===3});
  break;
 }
 case 'lines':
  spec=draw(level===1?'straightLineTracing':level===2?'diagonalLineTracing':'continuousPath','Проведи линию от начала до конца.',[level===1?line(x,y,550,y):level===2?line(x,y+88,552,y-72):P([x,y+90],[279,y+90],[279,y-68],[547,y-68])],{direction:true});
  break;
 case 'strokes':
  spec=draw('strokeLengthPractice','Повтори короткие и длинные штрихи.',Array.from({length:level+2},(_,i)=>line(107+i*106,302,119+i*106,302-(i%2?124:52)-next(25))),{direction:true,guide:'points',tolerance:23});
  break;
 case 'curves':
  spec=draw(level===1?'waveTracing':level===2?'arcTracing':'spiralTracing','Проведи плавную линию, следуя начальной отметке.',[
   level===1?waves(x,552,y,height,1+next(2)):level===2?arch(320,y+88,174+next(36),height+52):spiral(320,y,124+next(24),1.37,Boolean(next(2))),
  ],{direction:true,tolerance:31});
  break;
 case 'contours':
  spec=draw('shapeTracing','Обведи контур. Если нужно, продолжи отдельным штрихом.',[
   level===1?ring(320,y,123+next(21)):level===2?rect(x,y-99,355,187):ring(320,y,187,86+next(16)),
  ],{closed:true});
  break;
 case 'mirror':
  spec=mirror('Дорисуй вторую половину.',level===1?[ring(320,y,122,121,-Math.PI/2,-Math.PI)]:
   [arch(208,y,79,66),...(level===3?[ring(199,y+108,36+next(9))]:[])]);
  break;
 case 'dots':
  spec=dots('Нарисуй линию через точки по очереди.',P(...Array.from({length:level+2},(_,i)=>[105+i*(417/(level+1)),i%2?y-83:y+offset])));
  break;
 case 'grid':{
  const cols=level===1?2:3,rows=level===3?3:2,cells=Array.from({length:cols*rows},(_,i)=>i),items=['sun','cloud','tree','house','flower','boat'];
  const pieces=Array.from({length:level+1},(_,i)=>{
   const at=cells.splice(next(cells.length),1)[0],w=550/cols,h=350/rows;
   return [items[(i+next(5))%items.length],{x:45+(at%cols)*w+8,y:40+Math.floor(at/cols)*h+8,w:w-16,h:h-16}];
  });
  spec=spatial('gridPlacement','Размести фигуры на клетках по образцу.',pieces,{sample:true,grid:{columns:cols,rows}});
  break;
 }
 case 'ornament':{
  const blocks=[['V','A'],['H','O'],['A','H','H'],['V','V','L'],['D','U','O'],['o','O']];
  spec=ornament('Продолжи узор в том же порядке.',blocks[(level-1)*2+next(2)],{hidden:level+1,gap:level===3});
  break;
 }
 case 'maze':case 'corridor':{
  const midX=219+next(83),midY=145+next(79);
  const a=P([75,329],[midX,329],[midX,midY],[554,midY],[554,92]);
  const alternate=P([75,329],[75,92],[554,92]);
  spec=road(kind==='maze'?'Нарисуй путь к звезде через лабиринт.':'Проведи дорогу между границами.',
   kind==='maze'?a:level===1?line(92,y,548,y):waves(85,552,y,height,level-1),
   {width:47-level*4,type:kind==='maze'?'mazeDrawing':'corridorTracing',
     alternates:kind==='maze'&&level>1?[alternate]:[],branches:kind==='maze'&&level===3?[P([midX,midY],[midX,87],[midX+90,87])]:[]});
  break;
 }
 case 'secret':{
  const circle=draw('guidedIllustration','Нарисуй круг в середине.',[ring(320,y,76)],{guide:'points'});
  const foot=draw('guidedIllustration','Добавь дорожку снизу.',[line(136,330,506,330)],{guide:'points'});
  const flower=draw('guidedIllustration','Добавь верхнюю дугу слева.',[arch(154,146,69,55)],{guide:'points'});
  spec=guided('Слушай или читай по одному шагу.',[circle,foot,...(level>1?[flower]:[]),...(level===3?[draw('guidedIllustration','Добавь линию справа.',[line(481,127,481,246)],{guide:'points'})]:[])]);
  break;
 }
 case 'mosaic':{
  const palette=['rose:circle','blue:square','gold:triangle','mint:circle'];
  const cols=level===1?2:3,rows=level===3?3:2;
  spec=mosaic('Собери панно по образцу.',cols,Array.from({length:cols*rows},()=>palette[next(palette.length)]));
  break;
 }
 case 'copy':
  spec=copy('Повтори видимый образец.',[P([x,y+68],[269,y-67],[378,y+68],[553,y-67]),...(level>1?[ring(407,290,39)]:[])],{guide:'points'});
  break;
 case 'free':spec=free('Создай свой рисунок на этом листе.');break;
 default:throw RangeError('Режим мастерской');
 }
 if(!valid56(spec))throw Error('Не удалось подготовить задание '+kind+' '+seed);
 return {...spec,seed,level};
}
