import {define,figure,lesson,pictureDiff,place,scene,select,thing,things,variant} from './build.js';

const butterfly=(n,wing='left',color='pink',spots=1,size='medium',mark='star')=>
 variant('butterfly','fly-'+n,{wing,color,spots,size,mark},'Бабочка '+n);
const key=(n,head,teeth)=>variant('key','key-'+n,{head,teeth},'Ключ '+n);
export const house=(n,windowShape,door,roof='violet',color='yellow',chimney=false)=>
 variant('house','house-'+n,{windowShape,door,roof,color,chimney},'Домик '+n);
const leaf=(n,veins,turn=0,size='medium')=>variant('leaf','leaf-'+n,{veins,turn,size,color:'green'},'Лист '+n);
export const lantern=(n,handle,glass,base,mark='circle',color='yellow')=>
 variant('lantern','lantern-'+n,{handle,glass,base,mark,color},'Фонарь '+n);
const flower=(n,petals,color,center)=>variant('flower','flower-'+n,{petals,color,center},'Цветок '+n);
const altered=(art,detail,features={})=>variant(art,art+'-'+detail,features,thing(art).label);
const pictures=(a,b,...stages)=>[
 scene('Сначала рассмотри образец по частям.','line',a),
 scene('Сравни предметы на тех же местах.','compare',b,{before:a}),
 scene('Подсветим только то, что изменилось.','difference',b,{before:a,focus:stages}),
];
const keys=Array.from({length:10},(_,i)=>key(i+1,['circle','square','oval'][i%3],Math.floor(i/3)+1));
const butterflies=[butterfly(1,'right'),butterfly(2,'left','violet',1,'medium','circle'),butterfly(3),
 butterfly(4,'right','pink',2),butterfly(5,'left','blue',1,'small','circle'),butterfly(6,'right','blue',3)];
const homes=[house(1,'square','blue'),house(2,'circle','red'),house(3,'circle','blue'),
 house(4,'triangle','blue'),house(5,'square','green'),house(6,'circle','yellow')];
const leaves=Array.from({length:8},(_,i)=>leaf(i+1,i+1));
const lanterns=Array.from({length:10},(_,i)=>lantern(i+1,['circle','square'][i%2],['circle','square','oval'][i%3],
 ['flat','foot'][Math.floor(i/6)],'circle',['yellow','blue'][Math.floor(i/5)]));
const targetLantern=lanterns[7];
const flowers=[flower(1,5,'red','yellow'),flower(2,4,'red','yellow'),flower(3,5,'red','blue'),
 flower(4,5,'blue','yellow'),flower(5,6,'red','yellow'),flower(6,5,'yellow','blue')];
const colored=[figure('red','circle'),figure('blue','square'),figure('yellow','triangle'),figure('green','star'),
 figure('violet','circle','small'),figure('yellow','circle'),figure('green','triangle'),figure('blue','star')];
const vaseA=[altered('pot','blue',{color:'blue'}),flower(1,5,'red','yellow'),flower(2,4,'yellow','orange'),null,
 altered('scarf','blue',{color:'blue'}),thing('table')];
const vaseB=[altered('pot','violet',{color:'violet'}),vaseA[1],vaseA[2],flower(3,3,'violet','yellow'),
 altered('scarf','yellow',{color:'yellow'}),vaseA[5]];
const clearing=things('tree mushroom leaf butterfly stone flower');
const clearingB=[clearing[0],altered('mushroom','blue',{color:'blue'}),leaf(9,4,90),butterfly(9,'right'),
 altered('stone','two',{count:2}),clearing[5]];
const room=things('chair pillow book lamp rug ball');
const roomB=[room[0],altered('pillow','new',{color:'cyan'}),altered('book','new',{color:'green'}),altered('lamp','new',{color:'yellow'}),
 altered('rug','new',{color:'violet'}),thing('doll')];
const garden=things('shovel watering butterfly button flower lantern leaf pot');
const gardenB=[garden[0],altered('watering','new',{color:'orange'}),butterfly(8,'left','pink',3),null,
 flower(10,5,'blue','yellow'),lantern(11,'square','oval','foot'),leaf(10,4,90),garden[7]];
const objects=things('watering shovel flower stone butterfly pot leaf lantern');
const composition=(prompt,items,n,cols,wrong={})=>{
 const correct=items.slice(0,n).map(x=>x.id);
 return place(prompt,items,correct,{cols,sampleGrid:correct,
  initial:Object.keys(wrong).length?correct.map((id,i)=>wrong[i]??id):undefined});
};
const shuffleLook=[thing('pot'),thing('watering'),thing('butterfly'),thing('shovel')];
const visualSearch=(prompt,items,id,sample)=>select(prompt,items,id,{sample:sample?[sample]:undefined});

export const attentionGarden=define(1,[
 lesson([
  scene('Эти бабочки похожи. Найдём пятнышко в форме звезды.','scan',butterflies.slice(0,4)),
  scene('Сверим образец с каждой бабочкой.','compare',butterflies.slice(0,4),{sample:[butterflies[2]]}),
  scene('Луми заметил звёздочку слева!','lift',butterflies.slice(0,4),{focus:[2]}),
 ],
 visualSearch('Найди бабочку со звёздочкой на левом крылышке.',butterflies,'fly-3',butterflies[2]),
 visualSearch('Найди ключ с круглой головкой и двумя зубчиками.',keys.slice(0,8),'key-4',keys[3]),
 visualSearch('Найди домик с круглым окном и синей дверью.',homes,'house-3'),
 visualSearch('Найди лист с тремя прожилками.',leaves,'leaf-3',leaves[2]),
 visualSearch('Найди точную копию фонарика.',lanterns,targetLantern.id,targetLantern)),
 lesson([
  scene('Сначала заметим красные цветы.','scan',flowers,{focus:[0,1,2,4]}),
  scene('Пять лепестков и жёлтая круглая серединка — ещё два условия.','clues',[flowers[0]],{clues:['Красный','Пять лепестков','Жёлтая серединка']}),
  scene('Проверяем признаки по очереди.','lift',flowers,{focus:[0]}),
 ],
 visualSearch('Найди красный цветок с пятью лепестками и жёлтой серединкой.',flowers,flowers[0].id),
 visualSearch('Найди маленькую синюю бабочку с белыми пятнышками.',
  [...butterflies,butterfly(7,'left','blue',2,'big','circle')],butterflies[4].id),
 visualSearch('Выбери большой зелёный лист с тремя прожилками.',
  [...leaves,leaf(20,3,0,'big'),leaf(21,4,0,'big')],'leaf-20'),
 visualSearch('Найди жёлтый домик с круглым окном и красной крышей.',
  [...homes,house(7,'circle','green','red'),house(8,'square','green','red')],'house-7'),
 select('Собери все маленькие синие звёзды с серебряным краем.',
  [...colored,figure('blue','star','small','silver'),figure('blue','star','small'),figure('blue','star','big','silver'),
   {...figure('blue','star','small','silver'),id:'second-blue-star'}],
  [figure('blue','star','small','silver').id,'second-blue-star'])),
 lesson(pictures([homes[0],thing('tree'),thing('flower')],[house(11,'circle','blue','red', 'yellow',true),thing('tree'),thing('flower')],0),
 pictureDiff('Найди три отличия у ваз с цветами.',vaseA,vaseB,{backdrop:'vases'}),
 pictureDiff('Отметь три отличия домика.',
  [variant('window','wa',{shape:'square'},'Окно'),variant('roof','ra',{color:'violet'},'Крыша'),null,thing('door')],
  [variant('window','wb',{shape:'circle'},'Окно'),variant('roof','rb',{color:'red'},'Крыша'),variant('chimney','ca',{color:'red'},'Труба'),thing('door')],
  {backdrop:'house'}),
 pictureDiff('Найди четыре отличия на полянке.',clearing,clearingB,{backdrop:'clearing'}),
 pictureDiff('Найди пять отличий в комнате Луми.',room,roomB,{backdrop:'room'}),
 pictureDiff('Найди ровно шесть отличий в саду.',garden,gardenB,{backdrop:'garden'})),
 lesson(pictures(shuffleLook,[altered('pot','star',{mark:'star'}),...shuffleLook.slice(1)],0),
 pictureDiff('На каком горшке изменился рисунок?',things('pot watering shovel'),
  [altered('pot','star',{mark:'star'}),thing('watering'),thing('shovel')]),
 pictureDiff('Какой лист повернулся?',[leaf(1,2),leaf(2,3),leaf(3,4)],[leaf(1,2),leaf(12,3,90),leaf(3,4)]),
 pictureDiff('У какой бабочки стало три пятнышка?',[butterfly(12,'left','blue',2),butterfly(13),butterfly(14)],
  [butterfly(22,'left','blue',3),butterfly(13),butterfly(14)]),
 pictureDiff('Что изменилось у лейки и указателя?',things('watering arrow flower leaf pot stone'),
  [altered('watering','orange',{color:'orange'}),altered('arrow','turn',{turn:180}),...things('flower leaf pot stone')]),
 pictureDiff('Отметь пятнышко, повёрнутый лист и пропавшую пуговицу.',
  [butterfly(31),leaf(23,4),thing('button'),...things('flower pot')],[butterfly(32,'left','green',2),leaf(24,4,90),null,...things('flower pot')])),
 lesson([
  scene('Соберём шесть фигур по образцу.','assemble',colored.slice(0,6)),
  scene('Одна фигура стала другого цвета.','compare',[...colored.slice(0,5),colored[7]],{sample:colored.slice(0,6)}),
  scene('При самопроверке сравниваем места по очереди.','scan',colored.slice(0,6)),
 ],
 composition('Собери ряд. Сверь его с образцом.',colored,4,4),
 composition('Исправь цвет клетки в мозаике.',colored,6,3,{4:colored[6].id}),
 pictureDiff('Какие два предмета поменялись местами?',room,[room[0],room[2],room[1],...room.slice(3)],{backdrop:'room'}),
 composition('Собери шесть предметов и нажми «Проверить».',objects,6,3),
 composition('Исправь три ошибки в готовой картинке.',objects,8,4,{1:'stone',3:'lantern',7:'shovel'})),
 lesson([
  scene('Луми рассматривает карту через лупу.','scan',things('map flower butterfly leaf')),
  scene('Сравни образец, проверь признаки и посмотри по частям.','clues',things('key leaf lantern'),
   {clues:['Сверить','Проверить признаки','Рассмотреть по частям']}),
  scene('Сад открыл пять участков исследования.','assemble',things('key star leaf house lantern')),
 ],
 visualSearch('Найди ключ с овальной головкой и тремя зубчиками.',keys,'key-9',keys[8]),
 select('Найди пять звёзд среди предметов на полянке.',
  Array.from({length:12},(_,i)=>variant([1,3,5,8,11].includes(i)?'star':['leaf','flower','stone'][i%3],'glade-'+i,
  {color:['yellow','violet','blue'][i%3]},[1,3,5,8,11].includes(i)?'Звезда':'Предмет сада')),
  [1,3,5,8,11].map(i=>'glade-'+i),{backdrop:'clearing',spatial:true}),
 visualSearch('Найди маленький фиолетовый предмет с круглым рисунком.',
  [variant('pot','little-purple-round',{color:'violet',size:'small',mark:'circle'},'Горшок с кругом'),
   variant('pot','big-purple-round',{color:'violet',size:'big',mark:'circle'},'Большой горшок'),
   variant('pot','little-blue-round',{color:'blue',size:'small',mark:'circle'},'Синий горшок'),
   variant('pot','little-purple-star',{color:'violet',size:'small',mark:'star'},'Горшок со звездой')],'little-purple-round'),
 pictureDiff('Найди четыре отличия у беседки.',
  [homes[0],leaf(1,3),thing('lamp'),thing('flower'),thing('stone'),thing('tree')],
  [homes[1],leaf(2,5),thing('lantern'),thing('flower'),thing('mushroom'),thing('tree')],{backdrop:'gazebo'}),
 composition('Исправь три ошибки в композиции из семи предметов.',objects,7,4,{0:'shovel',4:'flower',6:'lantern'})),
]);
