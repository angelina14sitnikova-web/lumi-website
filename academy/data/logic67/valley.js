import {count, define, figure, gaps, invent, lesson, pattern, repeat, scene, tiles, word} from './build.js';

const f=figure;
const figures=[f('teal','circle'),f('teal','square'),f('teal','triangle')];
const symbols=[word('Круг','circle'),word('Звезда','star'),word('Квадрат','block')];
const fruits=[word('Яблоко','apple'),word('Груша','pear'),word('Слива','plum')];
const weather=[word('Солнце','sun'),word('Облако','cloud'),word('Звезда','star')];
const garden=[word('Лист','leaf'),word('Цветок','flower'),word('Камень','stone')];
const sky=[word('Луна','moon'),word('Солнце','sun'),word('Облако','cloud')];
const lanterns=['blue','yellow','red'].map(color=>({art:'lamp',label:{blue:'Синий',yellow:'Жёлтый',red:'Красный'}[color],color}));
const sizes=['small','medium','big'].map(size=>f('violet','triangle',size));
const countRow=(text,counts,art)=>scene(text,'line',{items:tiles(counts,art)});
const line=(text,items,row,kind='line',props={})=>scene(text,kind,{items:row.map(i=>items[i]),...props});
const numberGap=(prompt,values,slots,art,initial=[])=>{
  const items=tiles([...new Set([...values,1,2,3,4,5,6,8,10])],art);
  return pattern(prompt,items,values.map(n=>items.findIndex(x=>x.count===n)),slots,
    initial.map(n=>items.findIndex(x=>x.count===n)),'Сравни две соседние группы. Каждый раз число меняется одинаково.');
};
const next=(prompt,items,block,times)=>pattern(prompt,items,[...repeat(block,times),block[0]],[block.length*times]);
const builds=(prompt,items,block,times)=>({
  ...gaps(prompt,items,block,times,Array.from({length:block.length*times},(_,i)=>i),{},
    'Сначала собери показанный блок, затем повторяй его целиком.'),
  sample:block.map(i=>items[i]),
});
const sizePair=[f('violet','circle','big'),f('violet','square','small'),f('violet','circle','small'),f('violet','square','big')];

export const valley=define(2,[
  lesson([
    countRow('Цветов каждый раз на один больше.',[1,2,3],'flower'),
    countRow('А звёзд каждый раз на одну меньше.',[5,4,3],'star'),
    countRow('Здесь в каждой следующей группе на два камня больше.',[2,4,6,8],'stone'),
  ],
  numberGap('Продолжи ряд яблок.',[1,2,3,4],[3],'apple'),
  numberGap('Поставь следующую группу цветов.',[5,4,3,2],[3],'flower'),
  numberGap('Продолжи ряд камешков.',[2,4,6,8],[3],'stone'),
  numberGap('Найди пропущенную группу.',[1,2,3,4,5],[2],'leaf'),
  numberGap('Собери ряд. Начни с восьми и убирай по две звезды.',[8,6,4,2],[0,1,2,3],'star')),
  lesson([
    line('Круг, квадрат и треугольник повторяются по порядку.',figures,repeat([0,1,2],2)),
    line('Найди маленькую часть ряда, которая повторяется.',weather,repeat([0,1,2],2),'line',{block:3}),
    line('После двух блоков снова идёт первый элемент.',weather,[0,1,2,0,1,2,0],'line',{block:3}),
  ],
  next('Продолжи ряд фигур.',figures,[0,1,2],2),
  next('Какой фрукт будет дальше?',fruits,[0,1,2],2),
  gaps('Верни на место квадрат.',[symbols[0],symbols[2],symbols[1]],[0,1,2],3,[4]),
  builds('Повтори дважды: синий, жёлтый, красный фонарики.',lanterns,[0,1,2],2),
  gaps('Заполни три пропуска: лист, цветок, камень.',garden,[0,1,2],3,[1,5,6])),
  lesson([
    line('Меняются форма и размер.',sizePair,[0,1,0,1]),
    line('Размеры треугольников снова идут от маленького к большому.',sizes,[0,1,2,0,1,2]),
    showTraits(),
  ],
  next('Продолжи «большой круг, маленький квадрат».',sizePair,[0,1],2),
  next('Какой треугольник будет следующим?',sizes,[0,1,2],2),
  pattern('Вставь недостающую фигуру.',sizePair,[3,2,3,2,3],[3]),
  builds('Три раза повтори: большая звезда, маленький круг, маленький квадрат.',
    [f('yellow','star','big'),sizePair[2],sizePair[1]],[0,1,2],3),
  next('Продолжи длинный блок из четырёх фигур.',sizePair,[2,0,1,3],2)),
  lesson([
    line('На мосту пропала плитка.',lanterns,[2,0,2,0,2,0],'line',{missing:3}),
    line('Сравним одинаковые части моста.',lanterns,[2,0,2,0,2,0],'line',{block:2,missing:3}),
    line('Синяя плитка возвращается на место.',lanterns,[2,0,2,0,2,0],'line',{block:2}),
  ],
  gaps('Восстанови красно-синий мост.',lanterns,[2,0],3,[3]),
  gaps('Что пропало между кругом и квадратом?',symbols,[0,1,2],3,[4]),
  numberGap('Вставь группу камешков.',[2,4,6,8,10],[3],'stone'),
  gaps('Восстанови средний блок.',sizes.map(entry=>({...entry,shape:'circle'})),[2,0,1],3,[4]),
  gaps('Вставь два предмета небесного узора.',sky,[0,1,2],3,[3,7])),
  lesson([
    line('Посмотри, где узор сломался.',symbols,[0,1,2,0,0,2],'line',{focus:4}),
    line('На месте второго круга должна быть звезда.',symbols,[0,1,2,0,0,2],'line',{block:3,focus:4}),
    line('После замены повторения снова одинаковы.',symbols,[0,1,2,0,1,2],'line',{block:3,focus:4}),
  ],
  gaps('Исправь ряд «круг, квадрат».',figures,[0,1],3,[1],{1:0}),
  gaps('Замени жёлтую плитку на подходящую.',lanterns,[2,0],3,[3],{3:1}),
  numberGap('Исправь первую группу из четырёх.',[1,2,3,4,5],[2],'leaf',[1,2,4]),
  gaps('Исправь размер в среднем блоке.',sizes,[2,1,0],3,[4],{4:0}),
  gaps('Исправь две небесные плитки.',[...sky,word('Звезда','star')],[0,3,1],4,[4,8],{4:2,8:0})),
  lesson([
    line('Луми придумал блок из двух фонариков.',lanterns,[0,1,0,1,0,1],'line',{block:2}),
    line('Новый блок состоит из трёх разных фигур.',figures,[0,2,1,0,2,1],'line',{block:3}),
    scene('Теперь выбери свои предметы и придумай узор.','line',{items:[figures[0],figures[1],figures[2]],missing:2}),
  ],
  invent('Выбери два цвета и повтори свой блок три раза.',lanterns,[2],[6]),
  invent('Повтори блок из трёх разных фигур два раза.',figures,[3],[6]),
  pattern('Разложи размеры от маленького к большому.',sizes,[0,1,2],[0,1,2]),
  invent('Создай возрастающий ряд. Прибавляй каждый раз один или два камешка.',tiles([1,2,3,4,5,6,7,8],'stone'),[],[4],[1,2]),
  invent('Создай свой блок и повтори его целиком три раза.',[...figures,f('yellow','star')],[2,3],[6,9])),
]);
function showTraits(){
  return scene('Большой круг и маленький квадрат отличаются по двум признакам.','features',
    {items:sizePair.slice(0,2),features:['Форма','Размер'],matches:[0,1]});
}
