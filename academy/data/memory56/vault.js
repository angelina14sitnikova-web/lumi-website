import {moduleOf,set,arr,object as o,altered} from './make-module.js';
const toys=['ball','doll','train','robot','kite','drum','bear','boat'];
const fruits=['apple','pear','plum','banana','orange','grapes','peach','watermelon'];
const home=['lamp','book','plant','bowl','cup','clock','pillow','chair'];
const park=['house','tree','cloud','flower','bird','fountain','bench','sun'];
const selection=(prompt,items,n,options=items,seed=12)=>set(prompt,items.slice(0,n),options,seed);
const moment=(text,example)=>[text,example];
const shelf=(prompt,items,columns,extra={})=>arr(prompt,items,columns,true,extra);
const scene=(prompt,items,columns=3,other=park)=>shelf(prompt,items,columns,{type:'sceneReconstruction',other});
const rooms=(prompt,items)=>scene(prompt,items,3,home);
const objects=names=>names.map((art,position)=>o(art,art,{position}));
const original=objects(['plant','clock','book','cup','lamp']);
const swapped=[...original.slice(0,2),o('ball','ball',{position:2}),...original.slice(3)];
const missing=altered('Что исчезло?',original,original.filter(item=>item.id!=='book'),['missing']);
const added=altered('Какой предмет появился?',original,[...original,o('shell','shell',{position:7})],['added']);
const replaced=altered('Какой предмет исчез и какой занял его место?',original,swapped,['missing','added']);
const moved=altered('Какой предмет поменял место?',original,original.map(item=>item.id==='cup'?{...item,position:7}:item),['moved']);
export const vault=moduleOf(4,[
 ['Запоминать и узнавать четыре предмета.',[
  moment('В витрине Миры четыре игрушки. Рассмотри их столько, сколько тебе нужно.',selection('Витрина игрушек',toys,4)),
  moment('Я называю картинки и придумываю связь: кукла везёт мяч в поезде, а робот ждёт на станции.',selection('Игрушки в истории',toys,4)),
  moment('Закроем витрину, когда ты будешь готов. Вспомним предметы в любом порядке.',selection('Открываем витрину по памяти',toys,4))],
  [selection('Запомни четыре игрушки. Найди их среди шести игрушек.',toys,4,toys.slice(0,6)),
   selection('Запомни четыре фрукта. Найди их среди восьми картинок.',fruits,4),
   selection('Запомни мяч, яблоко, лампу и книгу.',[toys[0],fruits[0],...home],4,[...home,...fruits,...toys].slice(0,18)),
   selection('Восстанови набор из четырёх предметов. Порядок не важен.',home,4),
   [selection('Секретные витрины. Вспомни игрушки из второй витрины.',toys.slice(4),4,toys),selection('Запомни фруктовую витрину Миры.',fruits.slice(4),4,fruits)]]],
 ['Группировать и вспоминать пять предметов.',[
  moment('Рассмотрю все пять предметов, прежде чем закрыть витрину.',selection('Рассматриваем пять предметов',home,5)),
  moment('Здесь три фрукта и две игрушки. Попробуй вспомнить их двумя группами.',selection('Две знакомые группы',[...fruits.slice(0,3),...toys.slice(0,2)],5)),
  moment('Я назову знакомые предметы и найду их после закрытия витрины.',selection('Называем и ищем',toys,5))],
  [selection('Запомни пять знакомых предметов.',home,5),selection('Выбери пять увиденных игрушек среди восьми.',toys,5),
   selection('Запомни три фрукта и две игрушки.',[...fruits.slice(2,5),...toys.slice(1,3)],5,[...fruits.slice(2,7),...toys.slice(0,4)]),
   selection('Восстанови пять фруктов среди десяти картинок.',fruits.slice(1),5,[...fruits,'ball','cup']),
   [selection('Коллекция Миры. Запомни пять вещей на полке.',home.slice(2),5,home),selection('Рассмотри и запомни пять предметов в саду.',park,5)]]],
 ['Восстанавливать места предметов на полке и на поле.',[
  moment('На полке стоят растение, книга и чашка. Посмотри, что слева, в середине и справа.',shelf('Три места на полке',['plant','book','cup'],3)),
  moment('Вспомню, что книга между растением и чашкой.',shelf('Предметы и места',['plant','book','cup'],3)),
  moment('Полку закроем и расставим те же предметы по местам.',shelf('Восстанавливаем полку',['plant','book','cup'],3))],
  [shelf('Размести по памяти три предмета на полке.',home.slice(0,3),3),shelf('Размести три предмета на поле два на два. Одна клетка пустая.',['ball',null,'book','cup'],2),
   shelf('Восстанови полку из четырёх предметов.',home.slice(2,6),4),
   shelf('Размести четыре предмета на поле три на три.',['lamp',null,'book',null,'plant',null,null,'bowl',null],3),
   [shelf('Комната сокровищ. Вспомни, что лежало на двух полках.',['pear',null,'ball','cup','doll',null],3),
    rooms('Восстанови вторую комнату.',['chair','book',null,null,'plant',null,'lamp',null,'clock'])]]],
 ['Запоминать состав и определять конкретное изменение.',[
  moment('В шкафчике были вещи. Закроем его, затем проверим, чего не хватает.',missing),
  moment('В другом шкафчике появилась ракушка. Вспомни, была ли она там сначала.',added),
  moment('Иногда один предмет исчезает, а вместо него приходит другой.',replaced)],
  [missing,added,altered('Какая игрушка заняла место книги?',original,swapped,['added']),replaced,
   [altered('Волшебные шкафчики. Найди исчезнувший предмет.',original,original.slice(1),['missing']),
    altered('Найди новый предмет в шкафчике.',original.slice(0,4),original,['added']),moved]]],
 ['Восстанавливать целую композицию по памяти.',[
  moment('В картине есть дом, дерево и облако. Посмотри, где каждый находится.',scene('Дом, дерево и облако',['cloud',null,null,'house','tree',null])),
  moment('Запоминаю по рядам. Вверху облако, внизу дом и дерево.',scene('Разные зоны',['cloud',null,null,'house','tree',null])),
  moment('После закрытия картины верну каждую деталь в подходящую область.',scene('Собираем пейзаж',['cloud',null,null,'house','tree',null]))],
  [scene('Восстанови картинку из трёх деталей.',['cloud',null,null,'house','tree',null]),
   scene('Вспомни места четырёх деталей пейзажа.',[null,'sun','cloud','flower',null,'house']),
   scene('Восстанови композицию с цветными флажками.',[null,'flag:rose','flag:blue','house','flag:gold',null],3,['flag:mint']),
   scene('Верни пять предметов картины на их места.',['sun','cloud','bird',null,'tree','flower']),
   [scene('Галерея воспоминаний. Восстанови вид из окна.',['sun',null,'cloud',null,'house','tree']),scene('Восстанови двор.',['bird',null,'tree','bench','flower',null])]]],
 ['Группировать детали комнаты по зонам.',[
  moment('В комнате Миры есть несколько знакомых вещей. Оглянись вокруг.',selection('Коллекция в комнате',home,4)),
  moment('Вспоминаю верхнюю полку отдельно от нижней.',rooms('Две зоны комнаты',['book',null,'clock','plant','lamp',null])),
  moment('Мира переставила чашку. Попробуем вспомнить, где она стояла.',moved)],
  [selection('Запомни четыре вещи комнаты.',home.slice(2),4,home),shelf('Восстанови порядок на полке.',['cup','book',null,'plant'],4),
   missing,moved,[rooms('Тайна комнаты Миры. Восстанови полку и угол комнаты.',['book','clock',null,null,'chair','plant']),
    rooms('Восстанови исходное оформление второй комнаты.',['lamp',null,'clock','plant','chair','pillow'])]]],
]);
