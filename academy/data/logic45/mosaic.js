import {r,picture,scene,task,lesson,moduleLessons} from './builders.js';

const table='#f6e8d2';
const pictures={
 apple:picture('#f6e3cd',['apple',0,0,1]),
 butterfly:picture('#e1f1de',['butterfly:purple:big:spots',0,0,1]),
 house:picture('#e2eef5',['house',0,0,1]),
 kite:picture('#f2e3e8',['kite',0,0,1]),
 flower:picture('#f4f1d5',['flower',0,0,1]),
 fountain:picture('#dff3e8',['fountain',0,0,1]),
 window:picture('#e8e1f1',['glass',0,0,1]),
};
const layouts={3:'shaped',4:'four',5:'five',6:'six'};
function puzzle(subject,count,support=true){
 const order=Array.from({length:count},(_,i)=>i);
 return r('puzzle','Поставь фрагменты на свои места. Можно перетащить часть или сначала нажать на неё и затем на место.',{
  picture:pictures[subject],layout:layouts[count],support,
  items:[...order.slice(1).reverse(),0],slots:order.map(piece=>({piece})),
  hintText:'Покажи целое и сравни цвета около краёв и контуры фрагмента.',
 });
}
const cut=(subject,count,piece,options)=>r('pieceChoice','Рассмотри целое изображение. Найди фрагмент, который подойдёт к отмеченному месту.',{
 picture:pictures[subject],layout:layouts[count],piece,options:options.map(([name,id])=>({picture:pictures[name],piece:id,subject:name})),subject,
});
const slots=(...entries)=>entries.map(([accepts,...area])=>({accepts:[].concat(accepts),area}));
const complete=(picture,items,positions,prompt,result)=>r('construct',prompt,{picture,items,slots:positions,result});
const car=complete(picture(table,['car:blue:big:no-wheel',0,0,1]),['roof','wheel','window'],slots(['wheel',14,52,30,36]),'Подбери колесо и поставь на место по образцу.', 'car');
const umbrella=complete(picture('#e6eef0',['umbrella:rose:big:no-handle',0,0,1]),['gear','umbrellaHandle','ribbon'],slots(['umbrellaHandle',39,45,25,47]),'Восстанови ручку зонтика.', 'umbrella:rose');
const chair=complete(picture(table,['chair:brown:big:no-leg',0,0,1]),['door','chairLeg','roof'],slots(['chairLeg',26,58,21,33]),'Вставь ножку, которая была у стула на образце.', 'chair');
const cup=complete(picture('#f5e6e9',['cup:rose:big:no-handle',0,0,1]),['wheel','ear','handle'],slots(['handle',59,32,37,42]),'Восстанови чашку с ручкой.', 'cup');
const missingHouse=complete(picture('#e6f1f6',['house:cream:big:no-roof',0,0,1]),['wheel','roof','petal'],slots(['roof',6,5,87,44]),'Верни домику треугольную крышу.', 'house');
const bear=complete(picture('#f4e8e8',['bear:cream:big:no-ear',0,0,1]),['ear','window','bow','wheel'],slots(['ear',17,11,29,31],['bow',36,52,27,24]),'По изображению медвежонка найди потерянные ухо и бант.', 'bear:cream:big:bow');
const formPart=complete(picture('#f4edd7'),['circle:blue','triangle:blue','square:blue'],slots(['circle:blue',26,24,48,48]),'Подбери круглую деталь и заполни отверстие.','circle:blue');
const sizePart=complete(picture('#f4edd7'),['circle:blue','circle:blue:small','circle:blue:medium'],slots(['circle:blue:medium',25,25,50,50]),'Выбери круг такой же величины, как на контуре.','circle:blue:medium');
const doublePart=complete(picture('#f4edd7'),['circle:gold','square:mint','circle:mint','triangle:gold'],slots(['circle:gold',9,31,37,37],['square:mint',53,31,37,37]),'Закрой оба окошка фигурами нужной формы и цвета.');
const geometry=(items,positions,prompt)=>complete(picture('#f5efd7'),items,positions,prompt);
const houseShapes=geometry(['square:gold','triangle:red','circle:blue'],slots(['square:gold',23,41,56,54],['triangle:red',13,4,76,50]),'Поставь треугольную крышу над квадратными стенами.');
const snowman=geometry(['circle:blue:small','circle:blue:big','circle:blue:medium','oval:blue'],slots(
 ['circle:blue:small',34,5,31,31],['circle:blue:medium',30,27,40,40],['circle:blue:big',22,51,56,48]),'Собери снеговика из кругов: маленький наверху, остальные ниже.');
const carShapes=geometry(['rectangle:red','rectangle:gold:small','circle:blue:small','circle:blue:small'],slots(
 ['rectangle:red',9,34,82,38],['rectangle:gold:small',34,16,48,34],['circle:blue:small',15,57,28,32],['circle:blue:small',58,57,28,32]),'Поставь корпус, кабину и два колеса.');
const boat=geometry(['rectangle:gold','triangle:mint','triangle:blue','circle:red'],slots(
 ['rectangle:gold',10,56,80,32],['triangle:mint',16,13,39,48],['triangle:blue',47,9,38,51]),'Собери лодку из корпуса и двух парусов.');
const tower=geometry(['square:blue','square:gold','square:mint','triangle:red','rectangle:blue','circle:gray'],slots(
 ['square:blue',14,45,35,39],['square:gold',50,45,35,39],['square:mint',32,23,33,39],['triangle:red',27,2,46,29],['circle:gray',42,63,15,15]),'Сложи сторожевую башню по контурам.');
const butterflyPart=cut('butterfly',4,0,[['flower',0],['butterfly',0],['house',0]]);
const roofPart=cut('house',3,0,[['house',2],['house',0],['apple',0]]);
const fountainPart=cut('fountain',4,2,[['fountain',3],['window',2],['fountain',2]]);
const stainedGlass=puzzle('window',5,false);
const setResult=(round,id)=>({...round,result:id});
export { puzzle,geometry,houseShapes,boat,car,carShapes };

export const mosaic=moduleLessons(5,[
 lesson('Собирать цельное изображение из крупных фрагментов.',[
  scene('Луми рассматривает целую бабочку. Затем картинка делится на три части.',puzzle('butterfly',3)),
  scene('Луми двигает фрагменты и совмещает края рисунка.',puzzle('butterfly',4)),
  scene('Картинку домика можно собрать в любом порядке, если каждый фрагмент займёт своё место.',puzzle('house',4)),
 ],[
  task('Яблоко из трёх частей',puzzle('apple',3)),task('Бабочка из четырёх частей',puzzle('butterfly',4)),
  task('Разноцветный домик',puzzle('house',4)),task('Образец по запросу',puzzle('kite',4,false)),
  task('Мозаичная галерея',puzzle('flower',4),puzzle('window',5),puzzle('fountain',6,false)),
 ]),
 lesson('Подбирать отсутствующие части по цельному образцу.',[
  scene('На картинке машинки не видно одного колеса. Луми показывает, куда поставить круглую деталь.',car),
  scene('На образце у чашки есть ручка. Луми возвращает её в нужное место.',cup),
  scene('У игрушечного домика на исходной картинке треугольная крыша.',missingHouse),
 ],[
  task('Колесо машинки',car),task('Ручка зонтика',umbrella),task('Ножка стула',chair),
  task('Две детали медвежонка',bear),task('Мастерская ремонта',car,cup,missingHouse,umbrella,chair),
 ]),
 lesson('Сопоставлять форму, величину и рисунок деталей.',[
  scene('Луми подносит круглую деталь к круглому контуру.',formPart),
  scene('Два круга выглядят похоже. Луми сравнивает их величину с контуром.',sizePart),
  scene('Осколок витража подходит туда, где совпадают линии и цвет.',stainedGlass),
 ],[
  task('Форма детали',formPart),task('Размер детали',sizePart),task('Рисунок детали',roofPart),task('Два окошка',doublePart),
  task('Волшебные витражи',doublePart,stainedGlass),
 ]),
 lesson('Конструировать знакомые предметы из простых фигур.',[
  scene('Луми ставит треугольник над квадратом. Получается силуэт домика.',houseShapes),
  scene('Круги трёх размеров превращаются в снеговика.',snowman),
  scene('Прямоугольник и два треугольника образуют лодку с парусами.',boat),
 ],[
  task('Треугольная крыша',houseShapes),task('Снеговик',snowman),task('Машинка из фигур',carShapes),
  task('Парусная лодка',boat),task('Архитектор королевства',houseShapes,carShapes,tower),
 ]),
 lesson('Узнавать часть целого и находить её место.',[
  scene('Луми рассматривает на образце домик. Сначала ищет его верхнюю часть.',roofPart),
  scene('Подходящий фрагмент крыши продолжает верхнюю линию рисунка.',puzzle('house',3)),
  scene('Луми узнал пятнышки на фрагменте крыла бабочки и подобрал нужное место.',butterflyPart),
 ],[
  task('Фрагмент крыши',roofPart),task('Место крыла',puzzle('butterfly',3)),task('Похожие части',fountainPart),
  task('Несколько фрагментов',puzzle('flower',5)),task('Охота за потерянными деталями',roofPart,butterflyPart,puzzle('kite',5,false)),
 ]),
 lesson('Собирать изображение, подбирать деталь и создавать силуэт.',[
  scene('Луми соединяет части мозаичного фонтана.',puzzle('fountain',4)),
  scene('У игрушки потерялась часть. Луми возвращает её в мозаичной мастерской.',car),
  scene('Из простых фигур получается новое изображение лодки.',boat),
 ],[
  task('Четыре фрагмента',puzzle('window',4)),task('Деталь для домика',missingHouse),task('Мозаичный силуэт',boat),
  task('Фрагменты по образцу',butterflyPart,puzzle('butterfly',4)),task('Большая мозаичная мастерская',fountainPart,puzzle('fountain',6),setResult(doublePart,'fountain')),
 ]),
]);
