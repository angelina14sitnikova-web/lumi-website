import {oval,pictures,point,poly,travel} from '../../writing67/paths.js';
import {connect,hand,moduleLessons,mosaic,motion,order,piece,route,steps,tap,trace} from './build.js';

const fingers=['greet1','greet2','greet3','greet4'];
const warm=hand('Медленно соедини большой палец с каждым пальчиком. Можно сделать паузу.',fingers);
const open=hand('Открой ладошку, собери мягкий кулачок и снова раскрой ладонь.',['open','fist','open']);
const two=hand('Одновременно раскрой обе ладони, мягко закрой их и снова раскрой.',['open','fist','open'],{both:true});
const table=hand('Коснись стола левой рукой, затем правой.',['tap','tap'],{both:true,alternate:true});
const inAir=hand('Нарисуй обеими руками в воздухе по большой дуге.',['open','arc','arc'],{both:true});
const colors=['rose','blue','gold','sage','lilac','peach'];
const rounds=mosaic('Перенеси шесть круглых деталей к совпадающим ободкам.',colors.map((c,i)=>piece(112+207*(i%3),111+203*Math.floor(i/3),'circle',c,{size:35+8*(i%3)})));
const tower=mosaic('Собери башню. Самая широкая деталь внизу, остальные всё меньше.',Array.from({length:5},(_,i)=>piece(320,342-i*63,'brick',colors[i],{size:116-i*16})));
const tiles=mosaic('Заполни восемь мест мозаики. Сопоставь цвет и форму.',Array.from({length:8},(_,i)=>piece(99+147*(i%4),132+152*Math.floor(i/4),i<4?'diamond':'square',colors[i%6],{size:48})));
const positions=poly([77,302],[163,152],[279,253],[428,135],[558,305],[518,65],[321,56]);
const touches=tap('Коснись пяти точек по очереди, от первой до пятой.',positions.slice(0,5));
const seq=order('Собери открытую ладонь, кулачок, два пальца и ладонь. Затем попробуй руками.',
  ['open','fist','two','open'],{offscreen:true});
const support=['leftHand','rightHand','rightHand','leftHand'];
const alternating=order('Собери карточки касаний по образцу, затем повтори руками.',support,{offscreen:true,both:true});
const twin=trace('Соедини пары точек двумя пальцами одновременно или выполни движения по очереди.',
  [poly([264,113],[162,309]),poly([376,113],[478,309])],{directed:true,twin:true,tolerance:26});
const pair=trace('Соедини точки дугами. По сторонам получатся зеркальные движения.',[oval(171,247,90,90,180,360),oval(469,247,90,90,180,360)],{axis:true,tolerance:28});
const cutouts=mosaic('Соедини шесть деталей с углублениями такой же формы.',colors.map((c,i)=>piece(117+202*(i%3),122+189*Math.floor(i/3),
  ['circle','square','triangle','star','diamond','oval'][i],c,{size:64})));
const flower=(n,label)=>mosaic(label,[piece(320,215,'circle','gold',{size:56}),
  ...Array.from({length:n-1},(_,i)=>{
    const a=2*Math.PI*i/(n-1);
    return piece(320+121*Math.sin(a),215-121*Math.cos(a),'petal',colors[i%6],{size:45,turn:a*180/Math.PI});
  })]);
const beads=mosaic('Нанижи семь бусин по цветовому образцу на нитке.',Array.from({length:7},(_,i)=>
  piece(68+84*i,215,'bead',['rose','gold','sage','blue','rose','gold','lilac'][i],{size:45})),[travel.straight]);
const puzzle=(n,label)=>mosaic(label,Array.from({length:n},(_,i)=>{
  const col=i%(n===9?3:4),r=Math.floor(i/(n===9?3:4));
  return piece(320+(col-(n===9?1:1.5))*74,215+(r-1)*74,n===9?'picture':'diamond',colors[i%6],{size:n===9?74:58,art:n===9?i:undefined});
}));
const straight=route('Проведи шарик от первой точки до второй по прямой.',travel.straight,{actor:'ball'});
const wave=route('Проведи Луми по широкой волнистой тропинке.',travel.wave,{actor:'lumi'});
const obstacles=route('Проведи линию между препятствиями, проходя четыре поворота.',travel.bends,{actor:'ball',
  obstacles:[point(214,278),point(277,182),point(377,241),point(141,237)]});
const house=connect('Соедини отмеченные точки и восстанови контур домика.',pictures.basicHouse[0]);
const balloon=mosaic('Собери игрушечный воздушный шар из пяти деталей.',[
  piece(320,76,'circle','gold',{size:62}),piece(253,149,'oval','rose',{size:77}),piece(387,149,'oval','lilac',{size:77}),
  piece(320,211,'circle','blue',{size:68}),piece(320,276,'triangle','sage',{size:47,turn:180}),
]);
const string=trace('Дорисуй ниточку воздушного шара.',[pictures.balloon[2]],{given:pictures.balloon.slice(0,2)});
const demo=(a,b,c)=>[motion(a[0],a[1]),motion(b[0],b[1]),motion(c[0],c[1])];
export const motors=moduleLessons(1,[
  [demo(['Разомнём пальчики. Большой пальчик здоровается с каждым по очереди.',warm],
     ['Мягкий кулачок закрывается, а потом ладошка снова раскрывается.',open],
     ['Спокойное движение помогает уложить деталь точно в отверстие.',rounds]),
   [warm,touches,rounds,tower,tiles]],
  [demo(['Посмотри на три движения. Ладонь, кулачок, ладонь.',open],
     ['Большой пальчик по очереди касается остальных.',warm],
     ['Карточки подсказывают, какое движение делать дальше.',seq]),
   [open,warm,hand('Теперь начни с мизинца и двигайся к указательному.',fingers.slice().reverse()),seq,
     steps('Повтори пять касаний на экране и сделай пальчиковое упражнение.',tap('Коснись пяти точек по показанному порядку.',positions.slice(1,6)),
       hand('Попробуй пять мягких касаний стола пальцами, один за другим.',['thumb','tap','middle','ring','little']))]],
  [demo(['Две ладошки раскрываются одновременно.',two],['Посмотри, как руки по очереди касаются стола.',table],
     ['Нарисуем двумя руками одинаковые дуги в воздухе.',inAir]),
   [two,table,alternating,twin,steps('Сначала попробуй движение в воздухе. Потом нарисуй узор.',inAir,pair)]],
  [demo(['Из отдельных деталей получается мозаика.',tiles],['Поверни взгляд к углублению. У него такая же форма, как у детали.',cutouts],
     ['Когда все лепестки на своих местах, цветок готов.',flower(8,'Мозаичный цветок')]),
   [cutouts,flower(8,'Собери цветок из восьми элементов.'),beads,puzzle(9,'Собери картинку из девяти деталей.'),
     {...puzzle(12,'Выложи орнамент из двенадцати мозаичных элементов.'),note:'Дома можно собрать похожую мозаику из подходящих крупных деталей вместе со взрослым.'}]],
  [demo(['Веди взгляд от начала до конца прямой дорожки.',straight],
     ['На волнистой дорожке движение плавно меняет направление.',wave],
     ['Смотри немного вперёд, чтобы заметить следующий поворот.',obstacles]),
   [straight,connect('Соедини пять точек последовательно.',positions.slice(0,5)),wave,obstacles,house]],
  [demo(['Вспомним короткую разминку для пальчиков.',open],['Найди место для каждого лепестка.',flower(10,'Цветок мастера')],
     ['Теперь проведём шарик по извилистой дорожке.',route('Дорожка шарика',travel.arches,{actor:'ball'})]),
   [hand('Раскрой ладошку, сожми мягкий кулачок и соедини большой и указательный пальцы.',['open','fist','greet1']),
    flower(10,'Собери цветок из десяти деталей.'),connect('Соедини семь точек в показанном порядке.',positions),
    route('Проведи волшебный шарик по извилистой дорожке.',travel.arches,{actor:'ball'}),
    steps('Собери воздушный шар и дорисуй ниточку.',balloon,string)]],
]);
