import {by, count, define, evidence, figure, item, lesson, openSort, pick, scene, select, sort, venn, word} from './build.js';

const f=figure;
const redCircle=f('red','circle','big'), littleRed=f('red','circle','small');
const blueCircle=f('blue','circle','big'), littleBlue=f('blue','circle','small');
const redSquare=f('red','square','big'), blueSquare=f('blue','square','big');
const yellowBig=f('yellow','triangle','big'), yellowSmall=f('yellow','triangle','small');
const greenSquare=f('green','square','big'), littleGreen=f('green','circle','small');
const violetTriangle=f('violet','triangle','big');
const mixed=[redCircle,littleBlue,redSquare,blueSquare,greenSquare,littleGreen];
const twoColors=[redCircle,littleBlue,f('red','square','small'),blueSquare];
const red=item('apple','Красное яблоко',{color:'red'}), green=item('apple','Зелёное яблоко',{color:'green'});
const cups=[item('cup','Маленькая чашка',{scale:.6}),item('cup','Большая чашка'),item('cup','Полосатая чашка',{striped:true})];
const dishes=[word('Чашка','cup'),word('Тарелка','plate'),word('Миска','bowl'),word('Мяч','ball'),word('Игрушечная машинка','car')];
const drawing=[word('Карандаш','pencil'),word('Кисть','paintbrush'),word('Фломастер','marker'),word('Ложка','spoon'),word('Расчёска','comb')];
const travel=[word('Автобус','bus'),word('Велосипед','bicycle'),word('Поезд','train'),word('Кресло','armchair'),word('Шкаф','cupboard')];
const fruit=[word('Яблоко','apple'),word('Банан','banana'),word('Груша','pear'),word('Морковь','carrot'),word('Огурец','cucumber')];
const clothing=[word('Шапка','hat'),word('Пальто','winter-coat'),word('Шарф','scarf')];
const footwear=[word('Ботинок','shoe'),word('Сапог','boot'),word('Туфля','slipper'),word('Шарф','scarf'),word('Шапка','hat')];
const vegetables=[word('Морковь','carrot'),word('Свёкла','beet'),word('Огурец','cucumber'),word('Яблоко','apple')];
const show=(text,items,kind='arrive',extra={})=>scene(text,kind,{items,...extra});
const basket=(prompt,items,answers,hint)=>select(prompt,items,answers,hint);
const redOrRound=items=>venn('Разложи фигуры по обручам «красные» и «круглые».',items,
  ['Красные','Круглые'],entry=>entry.color==='red',entry=>entry.shape==='circle');

export const garden = define(1,[
  lesson([
    show('Цвет одинаковый, а размер разный.',[redCircle,littleRed],'compare',{trait:'size'}),
    show('Цвет одинаковый, а форма разная.',[blueCircle,blueSquare],'compare',{trait:'shape'}),
    show('Проверим три признака: цвет, форму и размер.',[redCircle,littleRed],'features',{features:['Цвет','Форма','Размер'],matches:[0,1]}),
  ],
  pick('Найди большой красный круг.',[littleRed,blueCircle,redSquare,redCircle],3,'Проверь цвет, форму и размер.'),
  select('Найди два жёлтых треугольника разного размера.',[yellowBig,redSquare,yellowSmall,blueCircle],[0,2],'Нужна одна и та же форма, но разные размеры.'),
  evidence('Что совпадает у этих фигур?',[['Цвет','palette'],['Форма','triangle'],['Размер','ruler']],[0],'Обе фигуры синие.',),
  basket('Собери все маленькие зелёные фигуры.',
    [littleGreen,greenSquare,littleBlue,f('green','square','small'),redSquare,f('green','triangle','small')],
    [0,3,5],'Зелёная фигура должна быть маленькой. Форма может быть любой.'),
  pick('Подбери точную копию образца.',[yellowBig,f('violet','circle','big'),violetTriangle,
    f('violet','triangle','small'),f('blue','triangle','big')],2,'Сравни фигуры по всем трём признакам.',{sample:[violetTriangle]})),
  lesson([
    show('Яблоки разных цветов всё равно яблоки.',[red,green],'group',{accepted:[0,1]}),
    show('У чашек разный вид. Из каждой можно пить.',cups,'group',{accepted:[0,1,2]}),
    show('Транспорт возит людей и грузы. Ищем по назначению.',[...travel.slice(0,2),dishes[3]],'group',{accepted:[0,1]}),
  ],
  basket('Собери всю посуду.',dishes,[0,1,2],'На посуду кладут еду или наливают питьё.'),
  basket('Собери всё, чем можно рисовать.',drawing,[0,1,2],'Представь, какой след оставляет предмет на бумаге.'),
  basket('Найди транспорт.',travel,[0,1,2],'Выбери то, на чём можно ехать.'),
  basket('Собери фрукты.',fruit,[0,1,2],'Морковь и огурец — овощи.'),
  pick('Какое правило объединяет эти предметы?',[word('Одежда','shirt'),word('Посуда','plate'),word('Игрушки','ball')],0,
    'Эти предметы надевают на себя.',{sample:clothing})),
  lesson([
    show('Первое условие — красный цвет.',[redCircle,littleRed,blueCircle],'features',{features:['Красный'],matches:[0]}),
    show('Второе условие — большой размер.',[redCircle,littleRed,blueCircle],'compare',{trait:'size'}),
    show('В корзину попадут большие красные фигуры.',[redCircle,littleRed,blueCircle,redSquare],'group',{accepted:[0,3]}),
  ],
  basket('Собери все большие синие круги.',[redCircle,blueCircle,littleBlue,blueSquare,blueCircle],[1,4],'Круг должен быть синим и большим.'),
  basket('Найди маленькие жёлтые треугольники.',[yellowBig,yellowSmall,littleGreen,yellowSmall],[1,3],'Большой жёлтый треугольник пропусти.'),
  by('Разложи красные квадраты по размеру.',[redSquare,twoColors[2],redSquare,twoColors[2]],'size',['big','small']),
  basket('Выбери карточки с двумя зелёными предметами.',[count(1,'leaf'),count(2,'leaf'),count(3,'leaf'),count(2,'leaf'),count(4,'leaf')],
    [1,3],'В подходящей группе ровно два зелёных листа.'),
  basket('Собери фигуры, которые и круглые, и синие.',[redCircle,blueCircle,littleBlue,blueSquare,yellowSmall],[1,2],
    'Размер не важен. Проверь цвет и форму.')),
  lesson([
    show('Сначала раскладываем по цвету.',twoColors,'group',{accepted:[0,2],traits:['Красные','Синие']}),
    show('Теперь правило меняется. Смотрим на форму.',twoColors,'features',{features:['Цвет','Форма'],matches:[1]}),
    show('Те же фигуры переходят в другие корзины.',twoColors,'group',{accepted:[0,1],traits:['Круги','Квадраты']}),
  ],
  by('Разложи по цвету.',twoColors,'color',['red','blue']),
  by('Те же фигуры разложи по форме.',twoColors,'shape',['circle','square']),
  by('Теперь разложи по размеру.',twoColors,'size',['big','small']),
  by('Значки поменялись. Снова сортируем по цвету.',twoColors,'color',['red','blue']),
  ['color','shape','size'].map((trait,i)=>by(['Этап 1. Цвет.','Этап 2. Форма.','Этап 3. Размер.'][i],twoColors,trait,
    [['red','blue'],['circle','square'],['big','small']][i]))),
  lesson([
    show('Два обруча обозначают две группы.',[redSquare,blueCircle],'venn',{targets:[0,2],traits:['Красные','Круглые']}),
    show('Красный круг подходит в оба обруча.',[redCircle],'venn',{targets:[1],traits:['Красные','Круглые']}),
    show('Подходят обе группы, одна или ни одной.',[blueCircle,redSquare,redCircle,yellowSmall],'venn',{targets:[2,0,1,3],traits:['Красные','Круглые']}),
  ],
  ...[redSquare,blueCircle,redCircle,yellowSmall].map(entry=>redOrRound([entry])),
  venn('Разложи шесть фигур. Обручи — «большие» и «синие».',
    [redCircle,littleBlue,blueCircle,yellowSmall,greenSquare,f('blue','triangle','medium')],
    ['Большие','Синие'],entry=>entry.size==='big',entry=>entry.color==='blue')),
  lesson([
    show('Карандаш, кисть и мелок рисуют.',[...drawing.slice(0,2),word('Мелок','crayon'),drawing[3]],'group',{accepted:[0,1,2]}),
    show('Свой выбор можно объяснить картинкой.',[word('Рисование','paintbrush'),word('Еда','apple'),word('Одежда','shirt')],
      'features',{features:['Чем рисуют?'],matches:[0]}),
    show('Одни фигуры можно собрать и по цвету, и по форме.',twoColors,'regroup',{first:[0,2],second:[0,1]}),
  ],
  [basket('Собери обувь.',footwear,[0,1,2],'Обувь надевают на ноги.'),
    pick('Зачем нужны эти предметы?',[word('Надевают на ноги','shoe'),word('Рисуют','paintbrush'),word('Едят','plate')],0,'Подумай, где носят обувь.')],
  [basket('Собери овощи.',vegetables,[0,1,2],'Найди морковь, свёклу и огурец.'),
    pick('Где выращивают эти овощи?',[word('Огород','plant'),word('Гараж','car'),word('Пруд','water')],0,'Овощи растут на грядках.')],
  [basket('Выбери две фигуры одинаковой формы.',[redCircle,blueCircle,greenSquare],[0,1],'Найди два круга разных цветов.'),
    evidence('Какой признак совпал?',[['Форма','triangle'],['Цвет','palette'],['Размер','ruler']],[0],'Круг — это форма.')],
  [pick('Выбери красный круг.',[redCircle,redSquare,blueCircle],0,'Нужны одновременно красный цвет и круглая форма.'),
    evidence('Покажи оба условия.',[['Цвет','palette'],['Форма','triangle'],['Размер','ruler']],[0,1],'Мы проверили цвет и форму.')],
  openSort(mixed)),
]);

// The comparison includes a visual reference as well as the feature buttons.
garden['logic-67-lesson-1-1'].practice[2].rounds[0].sample=[blueSquare,littleBlue];
garden['logic-67-lesson-1-6'].practice[2].rounds[0].items[1]=littleBlue;
