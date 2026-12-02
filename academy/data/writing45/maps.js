import {regions45} from '../../writing45/map.js';
import {defineModule,scene,task,trace,guide,free,line,item,arch,ring} from './kit.js';

const put=(name,region)=>({name,region});
const map=(pieces,opts={})=>({kind:'spatial',type:'spatialPlacement',pieces,...opts});
const region=(name)=>regions45[name]??name;
function graphic(figure,area,count=1){
  const r=region(area),x=r.x+r.w/2,y=r.y+r.h/2;
  const points=figure==='circle'?ring(x,y,Math.min(r.w,r.h)*.28):figure==='arc'?arch(x,y+30,Math.min(r.w,r.h)*.35,76):figure==='vertical'||figure==='grass'?line(x,y-38,x,y+40):line(x-56,y,x+56,y);
  return guide('spatialDrawing',points,{region:r,figure,count,tolerance:42});
}
const draw=(figures,opts={})=>trace('spatialDrawing',figures.map(args=>graphic(...args)),{guide:'hidden',...opts});
const loc=(x,y,w=105,h=95)=>({x,y,w,h});
const neighbors=[item('tree',174,215,100),item('house',452,215,103)];

export const maps45=defineModule(5,[
  ['Различать верх и низ рабочего листа.',[
    scene('Верх неба','Луми развернул карту. Облако летит к верхнему краю листа.',map([put('cloud','top')])),
    scene('Низ карты','У нижнего края карты растёт цветок. Посмотри, куда он встаёт.',map([put('flower','bottom')])),
    scene('Небо и земля','Сверху размести облако, а снизу проведи короткие травинки. На листе получится пейзаж.',draw([['grass','bottom']],{items:[item('cloud',325,101,110)]})),
  ],task('Помести солнце в верхнюю часть листа',map([put('sun','top')])),
  task('Размести цветы в нижней части',map([put('flower','bottom'),put('flower','bottom'),put('flower','bottom')])),
  task('Нарисуй две короткие линии вверху листа',draw([['short','top',2]])),
  task('Дорисуй три травинки внизу',draw([['grass','bottom',3]],{items:[item('sun',499,82,94)]})),
  {...task('Размести солнце и цветок, затем добавь землю и траву',map([put('sun','top'),put('flower','bottom')]),draw([['grass','bottom',2]],{items:[item('sun',457,111,105),item('flower',166,309,83)]})),title:'Небо и земля'}],
  ['Различать левую и правую части листа в неизменной перспективе.',[
    scene('Левая сторона','Луми ставит печать у левого края карты. Цветок остаётся на той же стороне, даже если ты повернёшь планшет.',map([put('flower','left')])),
    scene('Правая сторона','Дерево отправляется к правой стороне листа. Посмотри, сколько места между ним и краем.',map([put('tree','right')])),
    scene('Две стороны','На одной стороне домик, на другой дерево. Левое и правое места можно показать на листе.',map([put('house','left'),put('tree','right')],{sample:true})),
  ],task('Помести цветок в левую часть',map([put('flower','left')])),
  task('Размести дерево в правой части',map([put('tree','right')])),
  task('Проведи короткую линию слева',draw([['short','left']])),
  task('Нарисуй круг справа',draw([['circle','right']])),
  {...task('Размести облако и дом справа, а цветок слева',map([put('cloud',loc(446,53,111,112)),put('house','bottomRight'),put('flower','left')],{sample:true})),title:'Две стороны волшебной карты'}],
  ['Находить середину листа и размещать элементы относительно соседних объектов.',[
    scene('Вот края листа','Луми находит левый и правый края. Между ними остаётся свободное место.',map([put('star','edgeLeft'),put('star','edgeRight')],{sample:true})),
    scene('Середина между краями','Середина листа находится вдали от краёв. Положи туда крупную звезду.',map([put('star','center')])),
    scene('Цветок в самом центре','У цветов и звёзд на карте разные места: цветок в середине, звёзды с краёв.',map([put('flower','center')],{fixed:[item('star',91,211,65),item('star',548,211,65)],sample:true})),
  ],task('Помести звезду в середину',map([put('star','center')])),
  task('Нарисуй круг в центральной области',draw([['circle','center']])),
  task('Размести цветок между деревом и домиком',map([put('flower',loc(244,145,151,145))],{fixed:neighbors})),
  task('Укрась центр листа простым рисунком',free({paper:'grid',demoPaths:[ring(320,216,78)]})),
  {...task('Создай площадь: поставь домик в середину и укрась края',map([put('house','center'),put('flower','edgeLeft'),put('tree','edgeRight')],{sample:true})),title:'Центральная площадь'}],
  ['Понимать словесные указания о месте и виде графического элемента.',[
    scene('Послание вверху','Послушай просьбу: «Нарисуй короткую линию вверху листа». Луми покажет, где она может быть.',draw([['short','top']])),
    scene('Круг в середине','Послушай: «Нарисуй круг в середине листа». Отступи от краёв и округли линию.',draw([['circle','center']])),
    scene('Две просьбы подряд','Сначала проведи линию слева. Затем нарисуй небольшую дугу справа.',draw([['vertical','left'],['arc','right']])),
  ],task('Нарисуй короткую линию внизу листа',draw([['short','bottom']])),
  task('Нарисуй круг в середине',draw([['circle','center']])),
  task('Проведи вертикальную линию слева',draw([['vertical','left']])),
  task('Нарисуй небольшую дугу справа',draw([['arc','right']])),
  {...task('Нарисуй круг в середине, а под ним короткую линию',draw([['circle','center'],['short',loc(202,304,237,85)]])),title:'Письмо картографа'}],
  ['Закреплять пространственное расположение знакомых фигур.',[
    scene('Круг поднялся','Круглый остров плавает в верхней части карты.',map([put('circle','top')])),
    scene('Квадрат и треугольник','Квадратный остров плывёт влево, а треугольный — вправо.',map([put('square','left'),put('triangle','right')])),
    scene('Карта из трёх островов','Посмотри, где каждая фигура находится на образце. Оставь лист рядом, пока собираешь карту.',map([put('circle','top'),put('square','bottom'),put('triangle','left')],{sample:true})),
  ],task('Помести круг вверху',map([put('circle','top')])),
  task('Размести квадрат внизу',map([put('square','bottom')])),
  task('Помести треугольник слева, а круг справа',map([put('triangle','left'),put('circle','right')])),
  task('Размести три фигуры по видимому образцу',map([put('circle','center'),put('square','topLeft'),put('triangle','bottomRight')],{sample:true})),
  {...task('Размести острова и отметь центр карты',map([put('triangle','left'),put('circle','center'),put('square','bottomRight'),put('star','edgeRight')],{sample:true})),title:'Карта геометрического острова'}],
  ['Воспроизводить расположение элементов по постоянно видимому образцу.',[
    scene('Два места на карте','Луми сверяет: звезда наверху, кораблик внизу. На соседнем листе будет такой же порядок.',map([put('star','top'),put('boat','bottom')],{sample:true})),
    scene('Три места','На образце цветок слева, облако сверху, домик справа. Сверяйся, когда захочешь.',map([put('flower','left'),put('cloud','top'),put('house','right')],{sample:true})),
    scene('Линии меняют место','На образце линия вверху, а короткая черта внизу. Попробуй повторить их положение.',draw([['short','top'],['short','bottom']],{samples:[line(95,99,191,99),line(95,336,191,336)],sampleDivider:line(205,55,205,380)})),
  ],task('Повтори расположение двух фигур',map([put('square','topLeft'),put('circle','bottomRight')],{sample:true})),
  task('Размести три предмета по образцу',map([put('tree','edgeLeft'),put('house','center'),put('cloud','top')],{sample:true})),
  task('Повтори расположение линий на соседней части листа',draw([['short',loc(290,50,270,100)],['short',loc(290,273,270,105)]],{samples:[line(87,102,181,102),line(87,323,181,323)],sampleDivider:line(230,52,230,381)})),
  task('Повтори композицию из круга и линии',draw([['circle',loc(295,85,240,230)],['short',loc(299,317,239,75)]],{samples:[ring(140,179,64),line(99,351,187,351)],sampleDivider:line(236,53,236,378)})),
  {...task('Восстанови две пространственные композиции по образцам',map([put('boat','bottom'),put('star','topLeft'),put('tree','right')],{sample:true}),draw([['vertical',loc(269,130,130,204)],['arc',loc(419,133,173,191)]],{samples:[line(72,152,72,303),arch(165,243,57,79)],sampleDivider:line(218,53,218,379)})),title:'Мастер волшебных карт'}],
]);
