import {define,figure,gridMemory,lesson,pictureDiff,remember,scene,select,thing,things,variant} from './build.js';
import {house} from './garden.js';

const memo=(prompt,ids,extras,extra={})=>remember(prompt,things(ids),things(extras),extra);
const guide=(text,ids,kind='line',extra={})=>scene(text,kind,things(ids),extra);
const five='apple ball book cup key';
const six='apple banana pear ball block car';
const toys='ball doll car block pyramid';
const room=things('lamp chair table ball picture book');
const cellLayout=(prompt,ids,layout,cols,extra={})=>gridMemory(prompt,things(ids),layout,cols,extra);
const rememberedDiff=(prompt,before,after,extra={})=>pictureDiff(prompt,before,after,{study:{items:before.map(item=>typeof item==='string'?thing(item):item)},...extra});
const colorSquares=['red','blue','yellow','green','violet','cyan'].map(color=>figure(color,'square'));
const shapeCards=[figure('yellow','circle'),figure('blue','star'),figure('green','square'),figure('violet','triangle'),figure('red','circle')];
const houseParts=[
 variant('roof','red-roof',{color:'red'},'Красная крыша'),variant('roof','blue-roof',{color:'blue'},'Синяя крыша'),
 variant('window','round-window',{shape:'circle',color:'cyan'},'Круглое окно'),variant('window','square-window',{shape:'square',color:'cyan'},'Квадратное окно'),
 variant('door','blue-door',{color:'blue'},'Синяя дверь'),variant('door','green-door',{color:'green'},'Зелёная дверь'),
];
const flowerParts=[
 variant('flower','yellow-five',{color:'yellow',petals:5,center:'orange'},'Пять жёлтых лепестков'),
 variant('flower','blue-four',{color:'blue',petals:4,center:'yellow'},'Четыре синих лепестка'),
 variant('center','orange-center',{color:'orange',shape:'circle'},'Оранжевая серединка'),
 variant('center','yellow-center',{color:'yellow',shape:'circle'},'Жёлтая серединка'),
 variant('leaf','green-leaf',{color:'green'},'Зелёный лист'),variant('leaf','gold-leaf',{color:'yellow'},'Жёлтый лист'),
];
const carParts=[
 variant('car','green-body',{color:'green'},'Зелёный кузов'),variant('car','red-body',{color:'red'},'Красный кузов'),
 figure('black','circle'),figure('yellow','circle'),figure('white','circle','small'),figure('cyan','square','small'),
 figure('red','square','small'),
];
const lampV=variant('lamp','purple-lamp',{color:'violet'},'Лампа поменяла цвет');
const redBlue=['red','blue'].flatMap(color=>['circle','square','triangle'].map(shape=>figure(color,shape)));
const crystals=['red','blue','green','violet'].map(color=>variant('gem',color+'-gem',{color},'Кристалл '+color));

export const disappearingGallery=define(3,[
 lesson([
  guide('Посмотри на пять предметов.',five),guide('Рассмотрим каждый предмет по очереди, затем спрячем картинки.',five,'hide'),
  guide('Вспомним, какие предметы были перед нами.',five,'reveal'),
 ],
 memo('Вспомни пять фруктов.','apple pear banana plum orange','lemon peach cherry'),
 memo('Найди пять игрушек, которые были на картинке.',toys,'robot kite train'),
 memo('Восстанови пять предметов.','key cup book spoon clock','plate lamp bowl box'),
 memo('Выбери знакомых животных.','cat dog rabbit fox hedgehog','bear squirrel duck bird mouse'),
 memo('Какие пять разных предметов ты запомнил?','umbrella paintbrush boot bell apple','pear key cup brush book'.replace('brush','pencil'))),
 lesson([
  guide('Здесь шесть перемешанных предметов.',six),guide('Разделим их на фрукты и игрушки.',six,'group',{groups:things('apple ball')}),
  guide('Остались только подсказки двух групп.','apple ball','reveal'),
 ],
 memo('Вспомни три фрукта и три игрушки.',six,'plum robot',{cues:things('apple ball')}),
 memo('Какая посуда и одежда были на карточках?','cup plate spoon hat scarf mitten','bowl boot book',{cues:things('plate hat')}),
 memo('Вспомни зверей и птиц.','cat dog rabbit sparrow duck pigeon','mouse fox bird',{cues:things('dog bird')}),
 remember('Вспомни шесть фигур по цветовым подсказкам.',redBlue,
  [figure('red','star'),figure('blue','star'),figure('green','circle')],{cues:[figure('red','circle'),figure('blue','circle')]}),
 memo('Восстанови набор из трёх групп.','apple pear paintbrush pencil ball block','plum spoon doll',
  {cues:things('apple pencil ball')})),
 lesson([
  guide('У каждого предмета своё место на полке.','ball apple book key','grid',{cols:2}),
  guide('Закроем полки ширмой.','ball apple book key','hide'),
  guide('Луми вспомнил, где лежал каждый предмет.','ball apple book key','grid',{cols:2}),
 ],
 cellLayout('Восстанови расположение на поле 2×2.','ball apple book key', ['ball','apple','book','key'],2),
 cellLayout('Вспомни пять предметов и пустую клетку.','ball apple book key cup',
  ['ball','key',null,'cup','book','apple'],3),
 gridMemory('Верни кристаллы в нужные углы.',crystals,
  ['red-gem',null,'blue-gem',null,null,null,'violet-gem',null,'green-gem'],3),
 cellLayout('Верни игрушки на две полки.','ball doll car block pyramid robot',
  ['ball','robot','block','car','pyramid','doll'],3,{backdrop:'shelves'}),
 gridMemory('Восстанови комнату по пяти заранее показанным местам.',room,
  [null,'picture',null,'lamp','chair','table',null,'book','ball'],3,{fixed:[4],backdrop:'room'})),
 lesson([
  scene('Рассмотри четыре цветные клетки.','grid',colorSquares.slice(0,4),{cols:2}),
  scene('Проверим цвета и места по очереди.','scan',colorSquares.slice(0,4)),
  scene('Спрячем образец и соберём его по памяти.','hide',colorSquares.slice(0,4)),
 ],
 gridMemory('Восстанови мозаику 2×2.',colorSquares,colorSquares.slice(0,4).map(x=>x.id),2),
 gridMemory('Восстанови шесть цветных клеток.',colorSquares,[0,1,2,1,2,0].map(i=>colorSquares[i].id),3),
 gridMemory('Верни фигуры по порядку.',shapeCards,shapeCards.slice(0,4).map(x=>x.id),4),
 gridMemory('Закрась углы и середину, как на образце.',colorSquares,
  [0,null,0,null,0,null,0,null,0].map(i=>i===null?null:colorSquares[i].id),3),
 gridMemory('Восстанови восемь элементов в двух рядах.',shapeCards,[0,1,2,3,3,2,1,0].map(i=>shapeCards[i].id),4)),
 lesson([
  guide('Внимательно запомни, что есть на картине.',five),guide('Картина закрывается ширмой.',five,'hide'),
  guide('Вспомни, какой предмет изменился.', 'apple ball book cup lantern','scan',{focus:[4]}),
 ],
 select('Какой игрушки теперь не хватает?',things(toys),'pyramid',
  {study:{items:things(toys)},after:things('ball doll car block')}),
 select('Какой предмет появился вместо прежнего?',things('cup key lantern book'),
  'lantern',{study:{items:things('cup key apple book')},after:things('cup key lantern book')}),
 rememberedDiff('Отметь оба места, где карточки поменялись.',things('ball key cup book'),things('key ball cup book')),
 rememberedDiff('Отметь изменение лампы и место пропавшей книги.',
  things('lamp book chair rug'),[lampV,null,thing('chair'),thing('rug')],{backdrop:'room'}),
 rememberedDiff('Где появился гриб, пропала бабочка и переместилась лейка?',
  ['tree','watering','butterfly','leaf','pot','stone','flower',null],
  ['tree','mushroom',null,'leaf','pot','stone','flower','watering'],{backdrop:'garden'})),
 lesson([
  scene('Посмотри на сказочный домик.','line',[house(31,'circle','blue','red')]),
  scene('Обрати внимание на крышу, окно и дверь.','scan',houseParts.filter((_,i)=>i%2===0)),
  scene('Образец скрывается. Луми собирает домик по частям.','hide',houseParts.filter((_,i)=>i%2===0)),
 ],
 gridMemory('Собери крышу, окно и дверь того же домика.',houseParts,['red-roof','round-window','blue-door'],1,{backdrop:'house'}),
 gridMemory('Воссоздай цветок с серединкой и двумя листьями.',flowerParts,
  ['yellow-five','orange-center','green-leaf','green-leaf'],2,{backdrop:'garden'}),
 gridMemory('Вспомни кузов, окно, фару и два колеса.',carParts,
  [carParts[0],carParts[5],carParts[4],carParts[2],carParts[2]].map(x=>x.id),3,{backdrop:'garage'}),
 cellLayout('Размести облако, дерево, дом и лодку как на острове.','tree house cloud boat',
  [null,'cloud',null,'tree',null,'house',null,'boat',null],3,{backdrop:'island'}),
 cellLayout('Собери композицию из семи предметов.','moon star book key gem flower lantern pot',
  ['moon','star','book','key','gem','flower',null,'lantern'],4)),
]);
