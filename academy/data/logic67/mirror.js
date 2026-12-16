import {arrow, assemble, define, figure, gaps, item, lesson, mosaic, pattern, pick, repeat, rotate, scene, word} from './build.js';
import {mirrorCells, rotateCells} from '../../logic67/model.js';

const f=figure;
export const elbow={label:'Уголок из трёх клеток',cells:[[0,0],[0,1],[1,1]],color:'teal'};
export const asymmetric={label:'Фигура из четырёх клеток',cells:[[0,0],[0,1],[0,2],[1,2]],color:'blue'};
const stair={label:'Ступеньки',cells:[[0,0],[0,1],[1,1],[1,2]],color:'violet'};
const pointer = direction => ({...arrow(direction),color:'blue'});
const poly=(piece,turns)=>({...piece,cells:rotateCells(piece.cells,turns)});
const reflected=piece=>({...piece,cells:mirrorCells(piece.cells)});
const rotation=(text,pieces)=>scene(text,'turn',{items:pieces});
const show=(text,items,kind='line',props={})=>scene(text,kind,{items,...props});
const forms=[f('blue','circle'),f('yellow','triangle'),f('green','square')];
const gridColors=['blue','yellow','violet'].map(color=>f(color,'square'));
const lawn=[word('Пруд','pond'),word('Дерево','plant'),word('Клумба','flower'),word('Камень','stone')];
const house=[['square',1,1,0],['roof',1,0,0]];
const rocket=[['rectangle',1,1,90],['roof',1,0,0],['triangle',0,2,270],['triangle',2,2,180]];
const tree=[['wideRoof',1,0,0],['wideRoof',1,1,0],['wideRoof',1,2,0],['rectangle',1.5,3,90]];
const cat=[['circle',1.5,.5,0],['smallRoof',1.5,0,0],['smallRoof',2,0,0],['oval',1,1.5,0],['tail',3,1.5,0]];
const ship=[['rectangle',1,2,0],['triangle',0,2,270],['triangle',3,2,180],['square',1,1,0],['roof',1,0,0]];
const gate=[['triangle',1,0,0],['triangle',2,0,90],['square',1,1,0],['square',2,1,0]];
const castle=[['square',0,1,0],['square',1,2,0],['square',2,2,0],['square',3,1,0],
  ['roof',0,0,0],['roof',3,0,0],['rectangle',1,1,0]];
const arrangements={
  checker:Array.from({length:16},(_,i)=>(i%4+Math.floor(i/4))%2),
  quilt:[0,1,0,1,2,0,2,0,0,1,0,1,2,0,2,0],
  garden:[0,null,1,null,null,null,2,null,3],
};
const without=(row,holes)=>row.map((value,i)=>holes.includes(i)?null:value);
const symItems=[...gridColors,f('yellow','star')];
export const mirrorRow=[0,1,null,null,1,0,null,2,3,3,2,null,1,null,null,null,null,1];
export const mirrorPractice=mosaic('Восстанови правую половину узора.',symItems,mirrorRow,6,
  mirrorRow.map((value,i)=>i%6<3?value:null));
mirrorPractice.axis=true;
export const keyAssembly=assemble('Поверни детали и собери ключ.',5,4,
  [['square',0,1,0],['rectangle',1,1,0],['rectangle',3,1,90]]);
const mapTile=(label,art)=>word(label,art);

export const mirror=define(5,[
  lesson([
    rotation('Треугольник поворачивается, его форма сохраняется.',[forms[1]]),
    rotation('Стрелка вверх после четверти оборота смотрит вправо.',[pointer('up')]),
    rotation('Клетки поворачиваются вместе. Ничего не отражается.',[elbow]),
  ],
  rotate('Поверни стрелку по часовой стрелке на четверть оборота.',[pointer('up')],[1]),
  rotate('Поверни стрелку вниз на четверть оборота по часовой стрелке.',[pointer('down')],[1]),
  rotate('Совмести уголок с повёрнутым образцом.',[elbow],[1]),
  pick('Найди повёрнутую фигуру.',[reflected(asymmetric),poly(asymmetric,1),reflected(poly(asymmetric,1)),stair],1,
    'Поворот сохраняет порядок выступов. Зеркало меняет его.',{sample:[asymmetric]}),
  rotate('Поверни две детали, чтобы они подошли к контурам.',[elbow,asymmetric],[2,3])),
  lesson([
    show('У зеркала есть ось. Она делит сцену на две стороны.',[word('Луми','lumi')],'mirror'),
    show('Вторая половина бабочки отражается в зеркале.',[word('Бабочка','butterfly-half')],'mirror'),
    show('Зеркальная фигура отличается от повёрнутой.',[asymmetric],'mirror'),
  ],
  pick('Найди отражение стрелки вправо.',[pointer('up'),pointer('right'),pointer('left'),pointer('down')],2,
    'В вертикальном зеркале правая сторона становится левой.',{sample:[pointer('right')]}),
  pick('Дополни бабочку зеркальной половиной.',[item('butterfly-half','Та же половина'),item('butterfly-half','Отражённая половина',{flip:true}),
    item('butterfly-half','Поворот',{turn:90})],1,'Вторая половина должна смотреть в другую сторону.',{sample:[word('Половина бабочки','butterfly-half')]}),
  {...mosaic('Поставь звезду по другую сторону оси.',[f('yellow','star')],[0,null,null,0],4,[0,null,null,null]),axis:true},
  {...mosaic('Отрази четыре клетки фигуры.',[gridColors[0]],
    [0,null,null,null,null,0,0,null,null,null,null,0,0,0,null,null,0,0],6,
    [0,null,null,null,null,null,0,null,null,null,null,null,0,0,null,null,null,null]),axis:true},
  {...mirrorPractice,prompt:'Восстанови зеркало из пяти разноцветных клеток.'}),
  lesson([
    show('Квадрат и треугольник образуют домик.',[forms[2],forms[1]],'story'),
    scene('Детали должны точно совпасть с контуром.','build',{width:4,height:3,silhouette:house}),
    scene('Ракета складывается из четырёх деталей.','build',{width:4,height:4,silhouette:rocket}),
  ],
  assemble('Собери домик из квадрата и треугольника.',4,3,house),
  assemble('Собери ракету из прямоугольника и трёх треугольников.',4,4,rocket),
  assemble('Собери ёлочку из трёх веток и ствола.',4,5,tree),
  assemble('Собери кота по контуру. Поставь уши, голову, туловище и хвост.',4,3,cat),
  assemble('Поверни детали и собери корабль.',5,4,ship)),
  lesson([
    show('Фигуры повторяются на дорожке.',[...forms,...forms]),
    show('У стрелок повторяется направление.',repeat(['up','right','down','left'],2).map(pointer)),
    scene('Шахматный узор повторяется и по строкам, и по столбцам.','grid',{items:gridColors,grid:arrangements.checker,cols:4}),
  ],
  pattern('Продолжи геометрический ряд.',forms,[0,1,2,0,1,2,0],[6]),
  pattern('Какая стрелка будет следующей?', ['up','right','down','left'].map(pointer),[0,1,2,3,0,1,2,3,0],[8]),
  mosaic('Заполни пропуски шахматной раскраски.',gridColors,arrangements.checker,4,without(arrangements.checker,[3,6,9,12])),
  mosaic('Воспроизведи цветной орнамент по образцу.',gridColors,arrangements.quilt,4),
  assemble('Дострой квадрат из четырёх одинаковых деталей.',3,3,
    [['square',0,0],['square',1,0],['square',0,1],['square',1,1]])),
  lesson([
    scene('Сверху столешница круглого стола выглядит как круг.','top',{items:[word('Стол сбоку','table'),forms[0]]}),
    scene('У этой коробки прямоугольная крышка.','top',{items:[word('Коробка','box'),f('blue','rect')]}),
    scene('Смотрим на сад сверху. Левое остаётся слева.','top',{items:[word('Сад','plant'),word('Пруд','pond'),word('Дерево','plant')]}),
  ],
  pick('Как выглядит стол сверху?',[forms[0],forms[2],f('blue','rect')],0,'Посмотри на форму столешницы.',{sample:[word('Стол','table')]}),
  pick('Какая крышка видна сверху?',[forms[2],f('blue','rect'),forms[0]],1,'Две стороны крышки длиннее двух других.',{sample:[word('Коробка','box')]}),
  pick('Найди вид квадратной клумбы сверху.',[forms[0],forms[2],forms[1]],1,'У клумбы четыре одинаковые стороны.',{sample:[word('Квадратная клумба','square-garden')]}),
  pick('На какой карте пруд слева, а дерево справа?',
    [mapTile('Дерево слева','garden-reversed'),mapTile('Пруд слева','garden-left'),mapTile('Пруд вверху','garden-above')],
    1,'Сравни положение пруда и дерева.'),
  mosaic('Построй карту сада. Сохрани положение всех четырёх предметов.',lawn,arrangements.garden,3)),
  lesson([
    scene('Сначала смотрим на чертёж.','build',{width:4,height:4,silhouette:castle}),
    rotation('Затем разворачиваем детали и размещаем их по клеткам.',[elbow,asymmetric]),
    scene('Из деталей получается замок.','build',{width:4,height:4,silhouette:castle}),
  ],
  mosaic('Поставь пять кубиков по клеткам образца.',gridColors,[0,null,1,null,2,null,1,null,0],3),
  rotate('Поверни три детали по трём образцам.',[elbow,asymmetric,stair],[1,3,2]),
  assemble('Собери симметричные ворота.',4,3,gate),
  pick('Где сверху видны пруд слева и дерево справа?',
    [word('Пруд вверху','garden-above'),word('Дерево слева','garden-reversed'),word('Дерево справа','garden-left')],
    2,'Проверь положение предметов на карте.'),
  assemble('Построй замок по образцу. Сверь положение каждой детали.',4,4,castle)),
]);
