import {lesson,round as r} from './builders.js';
const task=(type,...rounds)=>[type,...rounds];
function jigsaw(instruction,picture,dimensions,options={}){
  const [columns,rows]=dimensions;
  const positions=Array.from({length:columns*rows},(_,i)=>i);
  return r('jigsaw',instruction,'Посмотри на край детали и на то, какое место рисунка она продолжает.',
    {picture,columns,rows,positions,cut:positions,...options});
}
const missing=(instruction,picture,dimensions,positions)=>jigsaw(instruction,picture,dimensions,
  {positions,missing:true,support:true});
function compose(instruction,pieces,silhouette,answer,options={}){
  return r('geometry',instruction,'Выбери деталь. Поверни её, если нужно, и поставь внутрь контура.',
    {width:4,height:3,pieces,silhouette,answer,...options});
}
const square=compose('Собери квадрат из двух треугольников.',['triangle','triangle'],[['square',1,1]],[[1,1,0],[1,1,180]]);
const rectangle=compose('Собери прямоугольник из двух квадратов.',['square','square'],[['rectangle',1,1]],[[1,1,0],[2,1,0]]);
const house=compose('Собери домик.',['square','roof'],[['roof',1,0],['square',1,1]],[[1,1,0],[1,0,0]]);
const boat=compose('Заполни силуэт кораблика.',['rectangle','triangle','triangle'],
  [['rectangle',1,1],['square',1,0]],[[1,1,0],[1,0,0],[1,0,180]]);
const gate=compose('Собери ворота из четырёх деталей.',['square','square','triangle','triangle'],
  [['square',0,1],['square',2,1],['square',1,0]],[[0,1,0],[2,1,0],[1,0,0],[1,0,180]]);
const free=compose('Создай свою композицию и сохрани её.',['triangle','square','roof','rectangle'],[],
  [[1,1,0],[0,1,0],[0,0,0],[2,1,0]],{free:true});
const split=(instruction,figure,parts,options={})=>r('split',instruction,'Проверь, накладываются ли части друг на друга.',
  {figure,parts,options:[['vertical',.33],['vertical',.5],['horizontal',.5],['cross',.5]],...options});
const rotate=(instruction,angle,options={})=>r('rotation',instruction,'Заметь, где выступ фигуры. Проследи, куда он повернётся.',
  {angle,options:[0,90,180,270],period:360,...options});
const q4=[2,2], q6=[3,2], q8=[4,2];
export const mosaics=Object.fromEntries([
 lesson(5,1,'Восстанавливать целое изображение из фрагментов.',[
  ['Сначала посмотрю на витраж целиком. В центре дом, слева дерево, вверху луна.',jigsaw('Посмотрим на картину','house',q4,{whole:true})],
  ['Теперь картинка разделилась на четыре настоящих фрагмента.',jigsaw('Четыре части','house',q4,{separate:true})],
  ['Найду, где продолжатся крыша и ветки. Совмещу края и соберу витраж.',jigsaw('Соберём целое','house',q4)],
 ],[
  task('jigsawPuzzle',jigsaw('Собери изображение из четырёх частей по образцу.','house',q4,{support:true})),
  task('jigsawPuzzle',jigsaw('Собери картину из шести частей.','boat',q6,{support:true})),
  task('jigsawPuzzle',jigsaw('Восстанови картину по внешнему контуру.','tower',q6)),
  task('jigsawPuzzle',jigsaw('Собери витраж из восьми частей. Можно включить подсказку.','garden',q8)),
  task('jigsawPuzzle',jigsaw('Мозаичная галерея. Начни с картины «Фонарь».','lamp',q4),jigsaw('Теперь собери картину «Лунный сад».','garden',q8)),
 ]),
 lesson(5,2,'Соотносить целое изображение и недостающие участки.',[
  ['В картине пустое место. Посмотрю на соседние края.',missing('Заметили пропуск','house',q4,[1])],
  ['Один кусочек подходит по краю, но рисунок не продолжается. У подходящего кусочка совпадают и край, и рисунок.',missing('Сверим края и изображение','boat',q6,[3])],
  ['Найду кусочек, который продолжает ветку, и поставлю на место.',missing('Вернём кусочек','garden',q6,[4])],
 ],[
  task('missingFragment',missing('Вставь фрагмент простой картины.','house',q4,[0])),
  task('missingFragment',missing('Найди деталь с подходящим рисунком.','garden',q6,[1])),
  task('missingFragment',missing('Выбери деталь с правильным контуром.','lamp',q6,[4])),
  task('missingFragment',missing('Вставь два недостающих фрагмента.','boat',q6,[2,3])),
  task('missingFragment',missing('Тайны витражей. Восстанови первый витраж.','house',q8,[1,5]),missing('Восстанови второй витраж.','tower',q8,[0,3,7])),
 ]),
 lesson(5,3,'Составлять силуэты из геометрических деталей.',[
  ['Два таких треугольника складываются в квадрат по длинной стороне.',square],
  ['Два одинаковых квадрата рядом образуют прямоугольник.',rectangle],
  ['Квадрат будет стеной домика, а треугольник — крышей.',house],
 ],[
  task('shapeComposition',square),task('shapeComposition',rectangle),task('shapeComposition',house),task('shapeComposition',boat),
  task('shapeComposition',{...gate,instruction:'Геометрическая мастерская. Собери ворота.'},
    {...boat,instruction:'Собери парусник из трёх деталей.'}),
 ]),
 lesson(5,4,'Наглядно делить целое на равные части и совмещать их.',[
  ['Линия через середину круга даёт две равные половинки.',split('Две половинки круга','circle',2)],
  ['Если наложить равные половинки, края совпадут. У частей разной ширины края расходятся.',split('Сравним части','rectangle',2)],
  ['Две линии через середину квадрата делят его на четыре одинаковых квадрата.',split('Четыре квадрата','square',4)],
 ],[
  task('equalPartition',split('Выбери круг с двумя равными частями.','circle',2)),
  task('equalPartition',compose('Соедини две равные части в целое.',['square','square'],[['rectangle',1,1]],[[1,1,0],[2,1,0]])),
  task('equalPartition',split('Проведи направляющую, которая делит прямоугольник на равные части.','rectangle',2)),
  task('equalPartition',compose('Собери целый квадрат из четырёх одинаковых частей.',['square','square','square','square'],
    [['square',1,0],['square',2,0],['square',1,1],['square',2,1]],[[1,0,0],[2,0,0],[1,1,0],[2,1,0]])),
  task('equalPartition',split('Сказочная кондитерская. Подели круглый пирог на две части.','circle',2),
    split('Подели прямоугольное угощение на четыре равные части.','rectangle',4),split('Подели квадратное угощение на четыре равные части.','square',4)),
 ]),
 lesson(5,5,'Предсказывать результат поворота и проверять его.',[
  ['У фигурки есть выступ сбоку. Его положение поможет заметить поворот.',rotate('Смотрим на выступ',0)],
  ['Поверну фигурку вправо на четверть оборота. Выступ займёт новое место.',rotate('Четверть оборота',90)],
  ['После поворота размер фигуры и все её детали сохранились.',rotate('Половина оборота',180)],
 ],[
  task('mentalRotation',rotate('Найди копию после указанного поворота.',90)),
  task('mentalRotation',rotate('Найди деталь, которая подойдёт после половины оборота.',180)),
  task('mentalRotation',rotate('Предскажи, как встанет выступ после четверти оборота.',90,{options:[270,0,90,180]})),
  task('shapeComposition',{...gate,instruction:'Поверни треугольники и собери ворота.'}),
  task('mentalRotation',rotate('Зал мозаик. Предскажи итог поворота вправо и проверь.',270),rotate('Теперь проверь фигуру с одинаковыми сторонами.',90,{period:90,shape:'square'})),
 ]),
 lesson(5,6,'Перемещать и поворачивать детали, находить разные способы заполнения.',[
  ['Для домика я беру квадрат и треугольник.',house],
  ['Подвину и поверну детали, чтобы они заполнили контур.',gate],
  ['Два одинаковых треугольника могут поменяться местами. Квадрат всё равно получится.',{...square,answer:[[1,1,180],[1,1,0]]}],
 ],[
  task('shapeComposition',{...house,instruction:'Собери домик по цветному образцу.',colored:true}),
  task('shapeComposition',{...boat,instruction:'Собери кораблик по одноцветному силуэту.'}),
  task('shapeComposition',{...gate,instruction:'Используй поворот, чтобы заполнить ворота.'}),
  task('shapeComposition',{...square,instruction:'Найди другой способ заполнения квадрата.',preset:[[1,1,0],[1,1,180]],answer:[[1,1,180],[1,1,0]]}),
  task('shapeBuilder',free),
 ]),
]);
