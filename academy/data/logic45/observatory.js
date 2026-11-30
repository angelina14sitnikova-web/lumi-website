import {blue,red,yellow,green,square,fields,shape,pick,collect,pair,feature,compare,odd,group,scene,task,lesson,moduleLessons,picture,diff,spot} from './builders.js';

const smallBlue=shape('circle','blue','small');
const smallRed=shape('circle','red','small');
const smallYellow=shape('circle','gold','small');
const blueSquare=shape('square');
const smallBlueSquare=shape('square','blue','small');
const greenTriangle=shape('triangle','mint');
const smallGreenTriangle=shape('triangle','mint','small');
const two=['color','shape'];
const colorSize=['color','size'];
const shapeSize=['shape','size'];
const colorGroup=[red,blue,square,blueSquare];
const colors=['red','blue','gold','mint'];
const forms=['circle','square','triangle','oval','rectangle'];
const labels={color:'цвету',shape:'форме',size:'размеру',purpose:'назначению'};
const makePick=(sample,rule,items)=>pick(sample,rule,items,'Найди предмет, который подходит по '+[].concat(rule).map(field=>labels[field]).join(' и ')+'.');
const chooseTraits=(sample,rule,items)=>({...makePick(sample,rule,items),hideSample:true,showTraits:true});
const sameColor=compare([red,square],'color','Какого цвета эти фигуры? Цвет у них один и тот же?');
const diffShape=compare([red,square],'shape','Луми сравнивает форму. Эти фигуры одной формы?');
const sameStart=compare([blue,smallBlue],two,'У кругов одинаковые цвет и форма?');
const diffSize=compare([blue,smallBlue],'size','Размер у этих кругов одинаковый?');
const redDisk=makePick(red,two,[square,blue,red]);
const goldBig=chooseTraits(yellow,colorSize,[smallYellow,blue,shape('triangle','gold')]);
const circleSize=makePick(smallBlue,shapeSize,[blue,smallBlueSquare,smallRed]);
const blueBig=chooseTraits(blueSquare,fields,[smallBlueSquare,blue,square,blueSquare]);
const redSmall=chooseTraits(smallRed,fields,[red,smallBlue,shape('square','red','small'),smallRed]);
const everything=makePick(greenTriangle,fields,[green,smallGreenTriangle,shape('triangle','blue'),greenTriangle]);
const colorPairs=pair(['apple','balloon:red','pear'],'color','Соедини предметы одного цвета.');
const formPairs=pair(['plate','button','house'],'shape','Найди два круглых предмета.');
const sizePairs=pair(['ball:blue:small','box:red:small','car'],'size','Найди два предмета одинаковой величины.');
const purposePairs=pair(['spoon','fork','car'],'purpose','Соедини предметы, которые нужны за столом для еды.');
const roofCase=diff(picture('#d9efd8',['house',0,0,1]),picture('#d9efd8',['house:cream:big:blue-roof',0,0,1]),[spot('roof','Крыша',[10,10,80,35])]);
const carCase=diff(picture('#e6eef4',['car',0,0,1]),picture('#e6eef4',['car:red:small',0,0,1]),[spot('window','Цвет кузова',[15,44,69,24])],'Покажи на машинке кузов, цвет которого изменился.');
const carFeatures=feature(['car','car:red:small'],[['shape','rectangle'],['color','blue'],['size','big']],'Что у машинок осталось одинаковым?');
const garden=(ids)=>picture('#f3e9cf',...ids.map((id,i)=>[id,[3,92,48][i],[5,9,93][i],.45]));
const gardenA=['house','ball:blue','butterfly'];
const gardenB=['house:cream:big:blue-roof','ball:gold','butterfly:rose'];
const gardenSpots=[spot('roof','Крыша домика',[4,4,36,19]),spot('ball','Мяч',[54,9,42,36]),spot('butterfly','Бабочка',[29,52,44,39])];
const gardenCase=diff(garden(gardenA),garden(gardenB),gardenSpots);
const redSet=collect(red,'color',[blue,red,square,smallRed,yellow],'Собери всё красное. Форма и размер могут отличаться.');
const circleSet=collect(red,'shape',[blue,square,yellow,smallRed,blueSquare],'Собери все круги. Цвет и размер могут отличаться.');
const smallSet=collect(smallRed,'size',[smallBlue,blue,smallYellow,shape('triangle','mint','small')],'Собери маленькие фигуры одного размера.');
const redRule=feature(['apple','balloon:red',square],[['color','red'],['shape','circle'],['size','small']],'Что общего у этих предметов?');
const colorSort=group(colorGroup,'color',[red,blue],'Разложи те же фигуры по цвету.');
const formSort=group(colorGroup,'shape',[red,square],'Теперь разложи фигуры по форме.');
const description=(sample,rule,wrong,prompt)=>feature([sample],[[rule,wrong],[rule,({color:sample.split(':')[1],shape:sample.split(':')[0],size:sample.split(':')[2]})[rule]]],prompt);
const describeColor=description(smallYellow,'color','blue','Какая карточка показывает цвет фигуры?');
const describeShape=description(smallYellow,'shape','square','Какая карточка показывает её форму?');
const describeSize=description(smallYellow,'size','big','По сравнению с большим кругом этот круг маленький. Найди карточку размера.');

const cabinet=colors.flatMap((color,i)=>forms.slice(i,i+1).map((form,j)=>{
 const size=i%2?'big':'small';
 return chooseTraits(shape(form,color,size),fields,[
  shape(form,colors[(i+1)%4],size),shape(forms[(i+j+1)%5],color,size),
  shape(form,color,size==='big'?'small':'big'),shape(form,color,size),
 ]);
}));
const twoTraitCabinet=[redDisk,goldBig,circleSize,makePick(blueSquare,two,[blue,square,smallBlueSquare]),
 makePick(green,colorSize,[smallGreenTriangle,yellow,greenTriangle])];

export const observatory = moduleLessons(1,[
 lesson('Учитывать два свойства одновременно.',[
  scene('В обсерватории Луми нашёл красный круг и красный квадрат. Цвет у них одинаковый. Посмотрим на форму.',diffShape),
  scene('Под лупой два синих круга. Их цвет и форма совпадают, а размер различается.',diffSize),
  scene('Чтобы открыть витрину, Луми ищет и красный цвет, и круглую форму.',redDisk),
 ],[
  task('Красный круг',redDisk),task('Золотая полка',goldBig),
  task('Пара у лупы',pair([red,blue,smallRed,blueSquare],two,'Соедини две фигуры одного цвета и одной формы.')),
  task('Форма и размер',circleSize),task('Волшебная лупа',...twoTraitCabinet),
 ]),
 lesson('Учитывать цвет, форму и размер одновременно.',[
  scene('На столе большой зелёный треугольник. Луми замечает сначала его цвет.',description(greenTriangle,'color','gold','Покажи цвет треугольника.')),
  scene('Луми сравнивает два зелёных треугольника. Один большой, другой маленький.',compare([greenTriangle,smallGreenTriangle],'size','Размер у треугольников одинаковый?')),
  scene('Теперь Луми найдёт точное совпадение. Проверим по очереди цвет, форму и размер.',everything),
 ],[
  task('Маленький красный круг',redSmall),task('Большой синий квадрат',blueBig),task('Точное совпадение',everything),
  task('Не та фигура',odd([greenTriangle,greenTriangle,smallGreenTriangle,greenTriangle],fields,'Найди фигуру, которая отличается от остальных. Сравни цвет, форму и размер.')),
  task('Коллекция идеальных совпадений',...cabinet,redSmall),
 ]),
 lesson('Обнаруживать общее свойство разных предметов.',[
  scene('Луми положил под лупу яблоко и воздушный шарик. Они разные, но у них один цвет.',sameColor),
  scene('Пуговица и тарелка нужны для разных дел. Луми замечает, что обе круглые.',formPairs),
  scene('Ложка и вилка выглядят по-разному. Оба предмета нужны за столом.',purposePairs),
 ],[
  task('Общий цвет',colorPairs),task('Общая форма',formPairs),task('Общая величина',sizePairs),task('Для одного дела',purposePairs),
  task('Мост сходства',colorPairs,formPairs,sizePairs,purposePairs,pair([yellow,shape('square','gold'),red],'color','Найди последнюю пару одного цвета.')),
 ]),
 lesson('Замечать отчётливые различия по цвету, форме и величине.',[
  scene('В зеркальной комнате два кукольных домика. Луми заметил, что крыши у них разного цвета.',roofCase),
  scene('У двух машинок меняются размер и цвет. Луми сравнивает их отдельно.',carFeatures),
  scene('На второй картинке изменились три крупных предмета. Луми проверяет их один за другим.',gardenCase),
 ],[
  task('Другой цвет',odd([red,square,smallRed,blue],'color','Найди предмет другого цвета.')),
  task('Другая форма',odd([red,blue,smallYellow,blueSquare],'shape','Найди предмет другой формы.')),
  task('Две машинки',carCase,compare(['car','car:red:small'],'size','Одинаковый ли размер у машинок?')),
  task('Три изменения',gardenCase),
  task('Тайна зеркальной комнаты',...gardenA.map((id,i)=>pick(id,'image',[gardenB[i],id,gardenA[(i+1)%3]],'Верни предмет по исходному образцу.'))),
 ]),
 lesson('Выделять свойство, которое важно для текущей задачи.',[
  scene('Луми включает красный фильтр лупы. Для этой коллекции важен цвет.',redSet),
  scene('Луми переключает лупу. Теперь коллекция принимает всё круглое.',circleSet),
  scene('Красный круг подходит сразу к двум коллекциям. Луми проверяет, какое правило действует сейчас.',redRule),
 ],[
  task('Всё красное',redSet),task('Всё круглое',circleSet),task('Один размер',smallSet),task('Что общего?',redRule),
  task('Переключатель правил',colorSort,formSort),
 ]),
 lesson('Описывать предмет с помощью карточек свойств.',[
  scene('Луми нашёл маленький жёлтый круг. Сначала подбирает карточку цвета.',describeColor),
  scene('Карточки покажут форму и величину. Луми выбирает карточку формы.',describeShape),
  scene('Спрятанный предмет можно узнать по набору карточек. Луми проверяет каждое свойство.',redSmall),
 ],[
  task('Карточка цвета',describeColor),task('Карточка формы',describeShape),task('Карточка размера',describeSize),
  task('Три свойства',chooseTraits(smallYellow,fields,[yellow,smallRed,blueSquare,smallYellow])),
  task('Загадка исследователя',describeColor,describeShape,describeSize,chooseTraits(smallYellow,fields,[yellow,smallRed,smallYellow,blueSquare])),
 ]),
]);
