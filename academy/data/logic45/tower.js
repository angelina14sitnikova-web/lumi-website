import {r,picture,scene,task,lesson,moduleLessons} from './builders.js';

const event=(label,...objects)=>({...picture('#f6e9ce',...objects),label});
const one=(label,id)=>event(label,[id,0,0,1]);
const pairFrame=(label,a,b)=>event(label,[a,5,34,.5],[b,86,34,.5]);
const stepDefinitions={
 sock:one('Надеть носок','sock'),shoe:one('Надеть обувь','shoe'),
 closed:one('Закрытая коробка','box'),open:one('Открыть коробку','box:cream:big:open'),
 toy:pairFrame('Достать игрушку','box:cream:big:open','bear'),
 filled:pairFrame('Положить игрушку в коробку','box:cream:big:open','bear:cream:small'),
 ground:one('Горшок с землёй','pot'),
 seed:pairFrame('Посадить семечко','pot','seed'),
 sprout:one('Спустя время появился росток','plant'),
 towerBase:one('Поставить нижний кубик','block:gold'),
 towerTwo:event('Добавить второй кубик',['block:gold',36,70,.56],['block:mint',36,24,.56]),
 towerThree:event('Три кубика образуют башню',['block:gold',40,99,.52],['block:mint',40,55,.52],['block:blue',40,12,.52]),
 slack:one('Сдутый шарик','balloon:rose:big:slack'),
 inflate:pairFrame('Надуть шарик','balloon:rose:small','hand'),
 inflated:one('Надутый шарик','balloon:rose'),
 getCan:one('Взять лейку','watering'),waterPlant:pairFrame('Полить сухую почву','watering','pot'),
 getBrush:one('Взять кисточку','paintbrush'),dip:pairFrame('Выбрать краску','paintbrush','paint'),
 painted:one('Раскрасить круг','circle:mint'),blank:one('Нераскрашенный круг','circle:gray'),
 emptyChest:one('Открыть сундук','chest:brown:big:open'),
 shut:one('Закрытый сундук','chest'),gem:pairFrame('Положить кристалл в сундук','chest:brown:big:open','gem'),
 body:one('Поставить корпус машинки','body'),wheel:pairFrame('Присоединить колёса','wheel','body'),car:one('Готовая машинка','car'),
 door:one('Открыть дверцу','door'),gear:one('Вставить шестерню','gear'),turn:pairFrame('Повернуть ручку','handle','gear'),
};
const footwear=['sock','shoe'],boxStory=['closed','open','toy'],plantStory=['ground','seed','sprout'],
 towerStory=['towerBase','towerTwo','towerThree'],balloonStory=['slack','inflate','inflated'],
 paintStory=['getBrush','dip','painted'],carStory=['body','wheel','car'],clockStory=['door','gear','turn'];
const earlier=(steps,step,items,prompt)=>r('event',prompt,{items,steps,step,frames:stepDefinitions});
const sequence=(order,prompt,extra={})=>r('order',prompt,{
 items:[...order.slice(1).reverse(),order[0]],order,slots:order.map(()=>({})),frames:stepDefinitions,
 afterward:true,manual:true,...extra,
});
const stageOrder=(order,prompt)=>sequence(order,prompt,{showOrder:true});
const actions=(initial,order,prompt,decoys)=>r('actions',prompt,{initial,frames:stepDefinitions,steps:order.map((choice,i)=>({
 choice,options:[choice,decoys[i]??decoys[0]].sort(),
}))});
const chest=actions('shut',['emptyChest','gem'],'Открой сундук, потом положи кристалл.',['gear','turn']);
const openBox=actions('closed',['open','filled'],'Открой коробку, потом положи игрушку.',['toy','closed']);
const water=actions('ground',['getCan','waterPlant'],'Возьми лейку и полей сухую землю.',['seed','ground']);
const painting=actions('blank',paintStory,'Возьми кисточку. Выбери краску. Раскрась круг.',['waterPlant','inflated','gem']);
const mechanism=actions('shut',clockStory,'Открой дверцу. Вставь шестерню. Поверни ручку.',['waterPlant','toy','dip']);
const carAssembly=actions('closed',carStory,'Поставь корпус, прикрепи колёса, затем прокати машинку.',['closed','sock','gear']);
const scales=['tiny','small','medium','big','large'];
const scaleRow=(type,sizeNames)=>sizeNames.map(size=>type+':blue:'+size);
function orderSize(type,n=3,reverse=false){
 const order=scaleRow(type,n===3?['small','medium','big']:scales.slice(0,n));
 if(reverse)order.reverse();
 return sequence(order,'Расставь предметы '+(reverse?'от большого к маленькому.':'от маленького к большому.'),{frames:null,afterward:false,sequenceType:'size'});
}
const between=(item)=>r('event','В ряду свободное место посередине. Какой предмет подойдёт по величине?',{
 items:scaleRow(item,['big','small','medium']),steps:scaleRow(item,['small','medium','big']),step:1,contextIndices:[0,2],
});
const insert=(item)=>r('order','Передвинь предметы и вставь средний на свободное место.',{
 ...orderSize(item),preset:[2,null,0],manual:true,
});
const brokenSize=r('orderError','Луми выстроил ряд по величине. Найди, какой мяч перебрался на чужое место.',{
 row:scaleRow('ball',['small','large','medium','big']),correct:[1],
});
const swapStory=sequence(towerStory,'Переставь два перепутанных кадра так, чтобы башня строилась по порядку.',{preset:[0,1,2]});
const missMiddle=earlier(balloonStory,1,['inflated','inflate','slack'],'Что было между сдутым и надутым шариком?');
missMiddle.contextIndices=[0,2];

export { sequence,actions,stepDefinitions,stageOrder,plantStory,towerStory,carAssembly,chest,painting,mechanism,orderSize,boxStory,swapStory };
export const tower=moduleLessons(4,[
 lesson('Различать начало и конец знакомых событий.',[
  scene('Луми собирается на прогулку. Сначала надевают носок, потом обувь.',sequence(footwear,'Что сначала наденет Луми?')),
  scene('Луми хочет достать медвежонка. Для этого сначала открывает коробку.',sequence(boxStory.slice(1),'Расставь два действия.')),
  scene('Луми сажает семечко. Росток появится спустя время при подходящих условиях.',sequence(plantStory.slice(1),'Покажи, что сначала, а что потом.')),
 ],[
  task('Что раньше?',earlier(footwear,0,['shoe','sock'],'Что Луми надевает раньше в этой истории?')),
  task('Что позже?',earlier(plantStory.slice(1),1,['sprout','seed'],'Что бывает позже посадки семечка?')),
  task('Два действия',sequence(boxStory.slice(1),'Поставь открывание коробки и доставание игрушки по порядку.')),
  task('Продолжи историю',earlier(footwear,1,['sock','shoe'],'Сначала носок. Что в этой истории следом?')),
  task('Перепутанные часы',sequence(footwear,'Собери историю про обувь.'),sequence(boxStory.slice(0,2),'Что было с коробкой?'),
   sequence(plantStory.slice(1),'Собери историю про семечко.'),sequence(balloonStory.slice(1),'Что случилось с шариком?'),sequence(towerStory.slice(0,2),'Собери начало истории о башне.')),
 ]),
 lesson('Восстанавливать историю из трёх последовательных кадров.',[
  scene('Вот земля, потом в неё кладут семечко. Через время появляется росток.',stageOrder(plantStory,'Посмотри на три кадра по порядку.')),
  scene('Луми строит башню снизу вверх. К каждому кадру добавляется один кубик.',stageOrder(towerStory,'Посмотри, как появляется башня.')),
  scene('Сначала шарик сдутый. Потом его надувают. В конце он уже круглый.',stageOrder(balloonStory,'Проследи три кадра.')),
 ],[
  task('Три кубика',sequence(towerStory,'Расставь кадры строительства по порядку.')),
  task('История ростка',sequence(plantStory,'Восстанови историю посадки.')),
  task('История шарика',sequence(balloonStory,'Восстанови историю шарика.')),
  task('Средний кадр',missMiddle),
  task('Ожившие картины',...[plantStory,towerStory,balloonStory,boxStory].map(order=>sequence(order,'Собери три кадра. Посмотри, как оживёт история.'))),
 ]),
 lesson('Выполнять два или три действия с визуальной инструкцией.',[
  scene('Луми сначала открывает сундук. Теперь внутрь можно положить кристалл.',chest),
  scene('Для рисунка Луми берёт кисточку, выбирает краску и раскрашивает круг.',painting),
  scene('Луми рассматривает три карточки. Они показывают, что делать сейчас и что потом.',mechanism),
 ],[
  task('Игрушка в коробке',openBox),task('Лейка и растение',water),task('Рисунок на стене',painting),
  task('Карточки действий',sequence(paintStory,'Расставь шаги художника.')),task('Механизм волшебной башни',chest,water,mechanism),
 ]),
 lesson('Упорядочивать однородные предметы по заданному размеру.',[
  scene('Луми видит три одинаковые по форме коробки. Коробки разного размера.',orderSize('box')),
  scene('Сначала маленькая коробка, потом средняя и большая.',orderSize('box')),
  scene('Луми меняет направление ряда. Теперь первой будет самая большая коробка.',orderSize('box',3,true)),
 ],[
  task('Три мяча',orderSize('ball')),task('Большая коробка первой',orderSize('box',3,true)),
  task('Место в ряду',between('ball')),task('Четыре кубика',orderSize('block',4)),
  task('Лестница великанов',orderSize('box',4,true),orderSize('balloon',4),orderSize('ball',4,true)),
 ]),
 lesson('Составлять возрастающий ряд из нескольких величин.',[
  scene('Луми ищет самую маленькую матрёшку и ставит её первой.',orderSize('nesting')),
  scene('Следующая матрёшка чуть больше. Потом идёт ещё больше.',insert('nesting')),
  scene('Четыре шарика образуют ступеньки от меньшего к большему.',orderSize('balloon',4)),
 ],[
  task('Матрёшки',orderSize('nesting')),task('Четыре шарика',orderSize('balloon',4)),
  task('Между маленьким и большим',between('nesting')),task('Свободное место',insert('box')),
  task('Волшебная башенка',orderSize('block',4),orderSize('nesting',5),orderSize('balloon',5)),
 ]),
 lesson('Исправлять ошибки в рядах и знакомых действиях.',[
  scene('В лестнице слишком большой мяч встал посередине. Луми замечает сбой.',brokenSize),
  scene('В истории башня оказалась готовой до начала строительства. Луми переставляет кадры.',swapStory),
  scene('Чтобы у игрушечной машинки появились колёса, сперва нужен корпус.',carAssembly),
 ],[
  task('Откуда сбился размер?',brokenSize),task('Перепутанные кадры',swapStory),task('Сборка машинки',sequence(carStory,'В каком порядке собрать машинку?')),
  task('Исправь четыре места',orderSize('ball',4,true)),
  task('Ремонт башни времени',sequence(plantStory,'Верни порядок истории.'),mechanism,orderSize('box',4),sequence(balloonStory,'Верни порядок истории о шарике.')),
 ]),
]);
