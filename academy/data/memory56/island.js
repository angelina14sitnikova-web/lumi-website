import {entry as o,shuffled,lesson,scene,task,search,compared,gems} from './build.js';
const colors=['blue','red','gold','mint'];
function look(art,count,seed,targetCopies=1){
 const rows=Array.from({length:count},(_,i)=>o(art+i,art,{detail:i<targetCopies?0:i-targetCopies+1}));
 return shuffled(rows,seed);
}
function matching(prompt,art,count,seed,copies=1,extra={}){
 const objects=look(art,count,seed,copies);
 return search(prompt,objects,[{detail:0}],{sampleObjects:[objects.find(item=>item.detail===0)],...extra});
}
function odd(prompt,art,count,seed){
 const objects=look(art,count,seed).map((item,i)=>({...item,detail:item.detail===0?2:0}));
 return search(prompt,objects,[{detail:2}],{sampleObjects:[o('sample',art,{detail:0})],type:'detailMatching'});
}
function traits(prompt,rule,n,seed,art='shape'){
 const generated=gems(n-1,seed).map(item=>({...item,art,...(art==='shape'?{}:{category:art})}));
 const included=o('target',art,{color:'gold',shape:'circle',size:'small',pattern:'plain',category:art,...rule});
 return search(prompt,shuffled([...generated,included],seed+22),[rule],{type:'attributeSearch'});
}
function shelf(art,targets,seed,moving=false){
 const collected=targets.map((art,i)=>o('hit'+i,art,{detail:i,group:'search',color:'gold'}));
 const fillers=art.map((type,i)=>o('noise'+i,type,{detail:i+1,color:'mint',size:'small',decorative:moving&&i%4===0}));
 const objects=shuffled([...collected,...fillers],seed);
 return {objects,sampleObjects:collected,rules:[{group:'search'}],landscape:true};
}
export function picture(subject,count,seed=1){
 const art={table:['key','shell','leaf','cup','gem','butterfly','book','paintbrush','bowl'],
  garden:['flower','leaf','plant','bird','butterfly','shell','fountain','pot','bunny'],
  station:['train','lamp','gear','case','key','clock','cup','flag','crate'],
  harbor:['boat','shell','flag','star','crate','lantern','bird','fish','leaf']}[subject];
 const base=Array.from({length:9},(_,i)=>o('p'+i,art[i],{position:i,detail:0,color:colors[i%4],size:'big',pattern:'plain'}));
 const chosen=shuffled(base,seed).slice(0,count).map(item=>item.id);
 const after=base.map((item,i)=>chosen.includes(item.id)?{...item,color:colors[(i+1)%4],detail:i%3+1,
   ...(i%3===0?{size:'small'}:{}),...(i%3===1?{art:art[(i+1)%9]}:{})}:item);
 return {before:base,after,count,subject};
}
const comparison=(prompt,subject,count,seed)=>{const d=picture(subject,count,seed);return compared(prompt,d.before,d.after,count,{subject});};
const sample=(prompt,art,seed)=>matching(prompt,art,6,seed);
const smallBlue={color:'blue',shape:'triangle',size:'small'};
function marked(prompt,pool,goals,seed,moving){const field=shelf(pool,goals,seed,moving);return search(prompt,field.objects,field.rules,field);}
const many=['shell','leaf','gem','key','flower','butterfly','book','cup','boat'];
export const island=Object.fromEntries([
 lesson(1,1,'Выделять нужный объект среди похожих.',[
  scene('Посмотри на края крыльев и на узор бабочки. Вот две приметы.',sample('Бабочка Ори','butterfly',11)),
  scene('Буду сверять каждую бабочку с образцом. У двух похожих бабочек могут быть разные крылья.',sample('Сравниваем с образцом','butterfly',32)),
  scene('Начну с верхнего ряда слева и двинусь вправо. Потом посмотрю следующий ряд.',matching('Поиск по рядам','butterfly',8,52)),
 ],[
  task(matching('Найди бабочку, которая совпадает с образцом.','butterfly',6,7)),
  task(matching('Найди нужную ракушку среди восьми ракушек.','shell',8,61)),
  task(matching('Отметь три таких листочка среди двенадцати.','leaf',12,29,3)),
  task(matching('Найди ключ с такими же зубцами.','key',8,17)),
  task(marked('Коллекция Ори. Найди пять предметов с карточки.',many,['key','leaf','shell','book','gem'],91)),
 ]),
 lesson(1,2,'Проверять два признака одновременно.',[
  scene('Сначала я выделю синие кристаллы. Форма пока любая.',traits('Ищем синий цвет',{color:'blue'},8,21)),
  scene('Добавим треугольную форму. Теперь нужны только синие треугольники.',traits('Два условия',{color:'blue',shape:'triangle'},8,29)),
  scene('Проверю цвет, потом форму. Подходят предметы, у которых совпали обе приметы.',traits('Проверяем две приметы',{color:'red',shape:'circle'},9,41)),
 ],[
  task(traits('Найди все красные круглые предметы.',{color:'red',shape:'circle'},6,10)),
  task(traits('Выбери маленькие жёлтые цветы.',{color:'gold',size:'small'},8,31,'flower')),
  task(traits('Найди большие полосатые ракушки.',{size:'big',pattern:'stripes'},9,98,'shell')),
  task(traits('Среди двенадцати фигур отметь все синие квадраты.',{color:'blue',shape:'square'},12,25)),
  task(traits('Сад двойных подсказок. Собери зелёные треугольники.',{color:'mint',shape:'triangle'},10,32),
   traits('Теперь собери маленькие полосатые листья.',{size:'small',pattern:'stripes'},12,99,'leaf')),
 ]),
 lesson(1,3,'Проверять три наглядных условия.',[
  scene('Карточки подсказывают три приметы: цвет, форму и размер.',traits('Читаем три карточки',smallBlue,8,66)),
  scene('Отложим кристаллы другого цвета и формы. Потом проверим размер.',traits('Выделяем только нужное',smallBlue,10,39)),
  scene('Вот маленький синий треугольник. Все три приметы совпали.',traits('Проверка всех примет',smallBlue,10,58)),
 ],[
  task(traits('Найди маленький синий треугольный кристалл.',smallBlue,8,32)),
  task(traits('Найди большой жёлтый круглый предмет.',{color:'gold',shape:'circle',size:'big'},9,4)),
  task(traits('Выбери все маленькие красные полосатые коробочки.',{color:'red',size:'small',pattern:'stripes'},10,28,'chest')),
  task(traits('Среди двенадцати фигур найди большую зелёную фигуру в крапинку.',{color:'mint',size:'big',pattern:'dots'},12,43)),
  task(...[smallBlue,{color:'red',shape:'square',size:'big'},{shape:'circle',pattern:'dots',size:'small'},
   {color:'gold',shape:'triangle',size:'big'},{color:'mint',size:'small',pattern:'stripes'}].map((rule,i)=>
    traits('Тайник исследователя. Найди сокровище по трём карточкам.',rule,11,45+i*13))),
 ]),
 lesson(1,4,'Сопоставлять небольшие, различимые детали.',[
  scene('У одного листика край гладкий, а у другого заметны зубчики. Увеличим картинки.',odd('Смотрим на края','leaf',4,40)),
  scene('В увеличении полоски и точки легче сопоставить.',matching('Сравниваем рисунок ракушек','shell',6,44)),
  scene('Проверяю узор, форму и количество отметок внутри картинки.',odd('Замечаем отличие','butterfly',6,33)),
 ],[
  task(odd('Найди бабочку с другим узором.','butterfly',6,28)),
  task(odd('Найди лист с другим рисунком прожилок.','leaf',7,19)),
  task(odd('Найди ключ с другими зубцами.','key',8,19)),
  task(comparison('Найди четыре различия на исследовательском столе.','table',4,26)),
  task(matching('Лаборатория увеличительных стёкол. Найди ракушку с таким рисунком.','shell',6,94),
   matching('Найди лист с рисунком из образца.','leaf',7,87)),
 ]),
 lesson(1,5,'Следовать цели при наличии отвлекающих объектов.',[
  scene('В карточке синий цветок. Собираю только такие.',traits('Цветы одного цвета',{color:'blue'},8,16,'flower')),
  scene('На поляне есть красивые блестящие предметы. Но в моём списке нужны только ракушки.',marked('Главное в образце',many,['shell','shell'],21,true)),
  scene('Снова сверюсь с карточкой. Я отмечу только предметы из списка.',marked('Сверяем список',many,['shell','leaf'],13,true)),
 ],[
  task(traits('Собери только синие цветы.',{color:'blue'},9,7,'flower')),
  task(marked('Найди ракушки из образца среди листьев и других предметов.',many,['shell','shell'],56)),
  task(matching('Отметь нужные символы среди похожих.','seal',10,21,3)),
  task(marked('Найди все предметы из карточки. Другие предметы на поляне могут плавно двигаться.',many,['butterfly','key','gem'],27,true)),
  task(marked('Остров сокровищ. Отметь все предметы, которые есть на карточке.',many,['flower','shell','key','cup','leaf'],255,true)),
 ]),
 lesson(1,6,'Проверять полноту зрительного поиска.',[
  scene('Сначала смотрю верхний ряд. Потом проверяю каждый следующий ряд.',matching('Слева направо','leaf',12,12,3)),
  scene('Если у карточки несколько примет, проверю каждую.',traits('Не забываем третью примету',smallBlue,10,32)),
  scene('В списке пять предметов. Я сверю каждую находку и проверю, ничего ли не пропустил.',marked('Проверяем коллекцию',many,['shell','flower','cup','boat','key'],33)),
 ],[
  task(marked('Найди пять предметов, совпадающих с образцами.',many,['butterfly','cup','gem','flower','book'],87)),
  task(traits('Собери большие синие ракушки.',{size:'big',color:'blue'},12,55,'shell')),
  task(traits('Найди маленькие жёлтые полосатые цветы.',{size:'small',color:'gold',pattern:'stripes'},12,40,'flower')),
  task(comparison('Найди пять небольших различий между иллюстрациями.','garden',5,29)),
  task(marked('Большая экспедиция Ори. Собери находки в саду.',many,['flower','leaf','butterfly'],17),
   marked('Собери находки на берегу.',many,['shell','boat','gem'],78),
   marked('Закончи поиск у исследовательского стола.',many,['key','book','cup'],25)),
 ]),
]);
