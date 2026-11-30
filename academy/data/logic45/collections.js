import {blue,red,yellow,green,square,shape,r,pick,collect,feature,odd,group,scene,task,lesson,moduleLessons} from './builders.js';

const colorsForms=['color','shape'],formsSizes=['shape','size'];
const blueSquare=shape('square'), yellowSquare=shape('square','gold');
const smallCircle=shape('circle','red','small'), smallSquare=shape('square','red','small');
const palettes=[red,blueSquare,blue,square];
const sizes=[smallCircle,blueSquare,blue,smallSquare];
const switchItems=[red,blueSquare,smallCircle,shape('square','blue','small'),square,blue,shape('circle','blue','small'),smallSquare];
const blueDisks=collect(blue,colorsForms,[red,blue,blueSquare,shape('circle','blue','small')],'Собери все синие круги. Смотри на цвет и форму.');
const yellowBoxes=collect(yellowSquare,colorsForms,[shape('square','gold','small'),blueSquare,yellow,yellowSquare],'Собери все жёлтые квадраты. Смотри на цвет и форму.');
const twoShelves=group([red,square,smallCircle,smallSquare],colorsForms,[red,square],'Разложи красные круги и красные квадраты по своим полкам.');
const colorShapeCabinet=group([...palettes,shape('circle','blue','small'),shape('square','red','small')],colorsForms,palettes,'Смотри на цвет и форму. Разложи фигуры по четырём ящикам.');
const smallDisks=collect(smallCircle,formsSizes,[red,smallCircle,smallSquare,shape('circle','gold','small')],'Собери маленькие круги всех цветов.');
const bigSquares=collect(square,formsSizes,[smallCircle,smallSquare,square,blueSquare],'Собери большие квадраты всех цветов.');
const wrongShelf=odd([smallCircle,'circle:blue:small','circle:gold:small',smallSquare],formsSizes,'Найди фигуру, которая отличается формой или размером.');
const twoSizes=group([smallSquare,red,'circle:gold:small',blue],formsSizes,[smallSquare,smallCircle,blue],'Разложи по форме и размеру.');
const fourSizes=group([...sizes,'circle:gold:small',square],formsSizes,sizes,'Разложи круги и квадраты по четырём ящикам. Смотри на форму и размер.');
const sortColor=group(switchItems,'color',[red,blue],'Карточка правила показывает цвет. Разложи фигуры по цветам.');
const sortShape=group(switchItems,'shape',[red,square],'Правило изменилось. Теперь разложи те же фигуры по форме.');
const sortSize=group(switchItems,'size',[red,smallCircle],'Новое правило показывает размеры. Разложи те же фигуры на большие и маленькие.');
const switchForm=group([shape('square','blue','small')],'shape',[red,square],'В какую группу положить фигуру, если теперь важна форма?');
const switchOne=group([shape('square','blue','small')],'size',[red,smallCircle],'В какую группу положить фигуру, если сейчас важно только её величина?');
const categoryPick=(sample,items,prompt)=>pick(sample,'category',items,prompt);
const dishes=categoryPick('plate',['bowl','apple','hat'],'Дополни коллекцию посуды.');
const clothes=categoryPick('shirt',['doll','scarf','cup'],'Дополни коллекцию одежды.');
const fruit=categoryPick('pear',['carrot','plum','ball'],'Дополни коллекцию фруктов.');
const toy=categoryPick('doll',['train','pear','hat'],'Дополни коллекцию игрушек.');
const commonRed=feature(['apple','balloon:red',square],[['color','red'],['shape','circle'],['size','small']],'Выбери карточку общего цвета.');
const commonShape=feature([blue,red,yellow],[['shape','circle'],['color','blue'],['size','small']],'Какое правило подходит всем этим фигурам?');
const dishRule=feature(['cup','plate','spoon'],[['category','dish'],['category','toy'],['shape','square']],'Что объединяет чашку, тарелку и ложку?');
const fruitRule=feature(['apple','pear','plum'],[['category','fruit'],['category','vegetable'],['color','gold']],'Как назвать эту коллекцию?');
const semantic=(items,representatives,prompt)=>group(items,'category',representatives,prompt);
const toysDishes=semantic(['car','cup','ball','bowl'],['car','cup'],'Разложи игрушки и посуду по корзинам.');
const clothesShoes=semantic(['scarf','shoe','hat','shoe:brown'],['hat','shoe'],'Разложи одежду и обувь.');
const fruitsVeg=semantic(['apple','carrot','pear','beet'],['apple','carrot'],'Разложи фрукты и овощи.');
const threeShelves=semantic(['car','apple','cup','ball','plum','spoon'],['car','apple','cup'],'Собери игрушки, фрукты и посуду.');
const exhibition=semantic(['car','apple','cup','scarf','ball','plum','spoon','hat'],['car','apple','cup','hat'],'Восстанови выставку из четырёх коллекций.');
const redFind=pick(red,'color',[blue,square,green],'Подбери красный предмет к коллекции.');
const circleFind=pick(red,'shape',[blueSquare,square,yellow],'Дополни коллекцию круглой фигурой.');
const ownRule=r('ownGroup','Выбери правило. Собери подходящую коллекцию и объясни свой выбор карточкой или устно.',{
 items:[red,blue,blueSquare,yellow,smallCircle,square],
 options:[['color','red'],['shape','circle'],['size','small']],
});

export const collections=moduleLessons(2,[
 lesson('Группировать по сочетанию цвета и формы.',[
  scene('Во дворце Луми открывает два ящика и разделяет фигуры по цвету.',sortColor),
  scene('Теперь на ящиках нарисованы формы. Луми раскладывает те же фигуры заново.',sortShape),
  scene('Витрина принимает только красные фигуры круглой формы.',collect(red,colorsForms,[red,square,blue,smallCircle],'Собери все красные круги.')),
 ],[
  task('Синие круги',blueDisks),task('Жёлтые квадраты',yellowBoxes),task('Две красные полки',twoShelves),
  task('Разные сочетания',group([red,blueSquare,blue,yellowSquare],colorsForms,[red,blue,blueSquare,yellowSquare],'Разложи фигуры по знакам цвета и формы.')),
  task('Дворцовый каталог',colorShapeCabinet),
 ]),
 lesson('Группировать по форме и величине.',[
  scene('Луми положил рядом круги двух размеров. В ячейку войдут маленькие.',smallDisks),
  scene('Среди квадратов подойдут большие. Цвет может быть разным.',bigSquares),
  scene('Луми расставляет маленькие и большие фигуры на четыре полки.',fourSizes),
 ],[
  task('Маленькие круги',smallDisks),task('Большие квадраты',bigSquares),task('Чужая карточка',wrongShelf),
  task('Форма и размер',group([smallCircle,blueSquare,square,'circle:gold:small'],formsSizes,[smallCircle,square],'Заполни ящики маленьких кругов и больших квадратов.')),
  task('Шкаф геометрических сокровищ',fourSizes,twoSizes),
 ]),
 lesson('Менять правило для тех же предметов.',[
  scene('Первая карточка на машине показывает цвета. Луми использует её как правило.',sortColor),
  scene('Переключатель меняет карточку на круг и квадрат. Теперь важно смотреть на форму.',switchForm),
  scene('Те же фигуры подходят к новым группам. Луми собирает их по форме.',sortShape),
 ],[
  task('Первое правило',sortColor),task('Второе правило',sortShape),task('Третье правило',sortSize),
  task('Новая карточка',switchOne),task('Машина превращения коллекций',sortColor,sortShape,sortSize),
 ]),
 lesson('Находить общее свойство или назначение.',[
  scene('Луми нашёл чашку, тарелку и ложку. На кухонной полке хранится посуда.',dishRule),
  scene('В корзинке яблоко, груша и слива. Луми объединяет их как фрукты.',fruitRule),
  scene('Эти предметы нужны для разных дел. У них общий красный цвет.',commonRed),
 ],[
  task('Что общего у красных предметов?',commonRed),task('Полка посуды',dishes),task('Полка одежды',clothes),
  task('Карточка общего свойства',commonShape),task('Секрет коллекционера',dishes,clothes,fruit,toy,redFind),
 ]),
 lesson('Раскладывать знакомые предметы по смысловым группам.',[
  scene('Луми нашёл игрушечную машинку и шарфик. У каждого своя полка.',semantic(['car','scarf','hat','doll'],['car','hat'],'Отдели игрушки от одежды.')),
  scene('Луми выставляет рядом корзину фруктов и корзину овощей.',fruitsVeg),
  scene('В большом зале работают три полки: игрушки, фрукты и посуда.',threeShelves),
 ],[
  task('Игрушки и посуда',toysDishes),task('Одежда и обувь',clothesShoes),task('Фрукты и овощи',fruitsVeg),
  task('Три тематические полки',threeShelves),task('Большая выставка',exhibition),
 ]),
 lesson('Показывать общую черту, по которой выбран предмет.',[
  scene('Луми выбрал квадрат, потому что он красный. Смотри на карточку цвета.',redFind),
  scene('В следующей коллекции все фигуры круглые. Луми показывает карточку формы.',commonShape),
  scene('Чашка подходит для полки посуды. Посмотрим, что объединяет группу.',dishRule),
 ],[
  task('Объясни цвет',redFind,commonRed),task('Объясни форму',circleFind,commonShape),
  task('Объясни размер',smallDisks,feature([smallCircle,'square:gold:small'],[['size','small'],['shape','triangle'],['color','blue']],'Что общего у этих двух фигур?')),
  task('Объясни назначение',dishes,dishRule),
  task('Маленький хранитель музея',ownRule),
 ]),
]);
