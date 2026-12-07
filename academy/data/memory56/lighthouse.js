import {moduleOf,r,set,arr,object as o,altered,search,shuffled} from './make-module.js';
import {gems} from './build.js';
import {swapColor,swapTrait,swapSense,switchAct,rule} from './station.js';
import {echoes,words,spoken,twinJob,threeJob,quartet} from './wind.js';
import {action as a} from './make-module.js';
export const path=(prompt,route,actor='boat')=>r('routeMemory','route',prompt,{width:4,height:3,route,sequential:true,study:true,actor});
const coast=path('Запомни путь из двух перемещений.',[8,4,5]);
const pier=path('Воспроизведи маршрут из трёх перемещений.',[4,5,9,10]);
const gate=path('Посмотри путь из четырёх перемещений.',[8,9,5,6,2],'lumi');
const sample=['bear','cup','shelf','flower','boat','key','bag','umbrella'];
const remember=(prompt,from,count)=>set(prompt,sample.slice(from,from+count),sample,20+from);
const rooms=(prompt,items)=>arr(prompt,items,3,true,{type:'sceneReconstruction',other:['chair','cup','flower','key','clock']});
const filed=rooms('Восстанови расположение четырёх предметов.',['book',null,'plant',null,'lamp',null,'cup',null,null]);
const original=['plant','cup','star','book','clock'].map((art,position)=>o(art,art,{position}));
const absent=delay=>altered('После паузы найди предмет, который исчез.',original,original.slice(0,4),['missing'],delay);
const newItem=delay=>altered('После паузы найди новый предмет.',original,[...original,o('lamp','lamp',{position:7})],['added'],delay);
const otherPlace=delay=>altered('Какой предмет оказался в другом месте?',original,
 original.map(item=>item.id==='cup'?{...item,position:8}:item),['moved'],delay);
const both=delay=>altered('Отметь исчезнувший предмет и предмет, поменявший место.',original,
 original.slice(1).map(item=>item.id==='star'?{...item,position:6}:item),['missing','moved'],delay);
const sounds=echoes('Восстанови три услышанных звука.',['rattle','bell','drum']);
const letter=words('Послушай сообщение. Вспомни все названные предметы.',['key','book','cup'],
 ['doll','spoon','ball'],false,'Капитан просит принести ключ, книгу и чашку.');
const relay=spoken('Послушай распоряжение Норда и выполни его.','Положи ключ в коробку. Поставь колокольчик на полку. Нажми кнопку.',
 [a('put','key','box'),a('put','bell','shelf'),a('press','switch')],['cup','bear']);
const finalField=search('Ворота наблюдательности. Найди три предмета по карточке и проверь коллекцию.',
 shuffled([...gems(8,3),...['shell','key','leaf'].map(id=>o(id,id,{goal:true}))],34),[{goal:true}],
 {sampleObjects:['shell','key','leaf'].map(id=>o(id,id)),landscape:true});
const stationGate=[...swapTrait,switchAct];
export const lighthouse=moduleOf(7,[
 ['Слушать звуки, сообщения и короткие поручения.',[
  ['Начнём с трёх знакомых инструментов. Повторю порядок звуков в уме.',sounds],
  ['Норд передал сообщение. Я представлю каждый из названных предметов.',letter],
  ['Поручение можно прослушать ещё раз, прежде чем действовать.',twinJob]],
  [sounds,words('Вспомни три слова.',['bear','cup','train'],['boat','apple','doll']),letter,threeJob,
   [words('Голос маяка. Вспомни предметы из сообщения.',['ball','pear','book'],['plum','doll','shelf']),
    relay]]],
 ['Запоминать предметы и их расположение после внимательного наблюдения.',[
  ['Есть время рассмотреть каждый предмет. Посмотри, чем они различаются.',remember('Детали коллекции',0,4)],
  ['Я запоминаю и сами предметы, и места относительно друг друга.',filed],
  ['Готов? Закроем образец и вернём предметы на места.',filed]],
  [remember('Запомни четыре предмета и найди их среди других.',1,4),remember('Запомни пять предметов.',3,5),filed,otherPlace(0),
   [rooms('Зал кристальных образов. Восстанови первый угол комнаты.',[['lamp',null,'book'],[null,'cup','star']].flat()),
    rooms('Восстанови второй угол комнаты.',['flower','cup',null,'chair',null,'clock'])]]],
 ['Применять текущее правило после сигнала о смене.',[
  ['Смотрю на карточку: сначала нужны красные фигуры.',swapColor[0]],
  ['Сигнал сменился. Теперь проверяю только форму.',swapTrait[1]],
  ['Перед действием проверю новый сигнал.',switchAct]],
  [swapColor,swapTrait,swapSense,switchAct,[rule('Переменчивые ворота маяка. Сначала ищи большие фигуры.',{size:'big'}),
   swapSense[0],rule('У последней двери собери фигуры в полоску.',{pattern:'stripes'}),switchAct]]],
 ['Воспроизводить точную последовательность клеток маршрута.',[
  ['Посмотри, как лодка проплывает от старта к последней клетке.',coast],
  ['Вспомню не только последнюю клетку, но и остановки по пути.',pier],
  ['Скроем след. Повторю все клетки по очереди.',gate]],
  [coast,pier,gate,path('Запомни две промежуточные клетки перед финишем.',[0,1,5,6]),
   [path('Карта Хранителей. Сначала запомни морской путь.',[11,7,3,2,1]),path('Теперь воспроизведи путь по острову.',[9,5,6,10,11],'lumi')]]],
 ['Замечать изменения после короткой регулируемой паузы.',[
  ['Внимательно рассмотри композицию. Когда будешь готов, она на короткое время скроется.',absent(2)],
  ['Пока картинка закрыта, можно мысленно назвать запомнившиеся вещи.',newItem(2)],
  ['После паузы попробуй узнать, что изменилось.',otherPlace(3)]],
  [absent(2),newItem(2),otherPlace(3),both(3),[absent(3),newItem(5),both(5)]]],
 ['Сочетать внимательный поиск, запоминание, переключение и проверку результата.',[
  ['На первых воротах я ищу по образцам и проверяю, всё ли нашёл.',finalField],
  ['В зале образов я называю предметы и вспоминаю их по зонам.',filed],
  ['На станции следую новому сигналу, а потом внимательно проверяю ответ.',switchAct]],
  [finalField,stationGate,rooms('Зал образов. Запомни и восстанови места пяти предметов.',[null,'book','lamp','chair',null,'cup','plant']),
   [quartet,relay],[path('Последнее воспоминание. Запомни путь к центральному залу.',[8,9,5,6,2],'lumi'),
    spoken('Кристалл прибыл. Послушай, куда его поставить.','Поставь кристалл на полку.',[a('put','gem','shelf')],['key','lamp'])]]],
]);
