import {action,define,figure,lesson,order,scene,select,sort,thing,things,token,variant} from './build.js';
import {house,lantern} from './garden.js';

const f=figure;
const figures=[f('red','circle','big'),f('blue','square','small'),f('red','square','small'),
 f('blue','circle','big'),f('red','circle','small'),f('blue','square','big')];
const mixed=[...figures,f('blue','circle','small'),f('red','square','big')];
const range=[...mixed,f('yellow','star','big'),f('green','circle','big'),f('green','square','small'),f('yellow','star','small')];
const colorBins=[f('red','circle'),f('blue','circle')], shapeBins=[f('green','circle'),f('green','square')];
const sizeBins=[f('violet','circle','big'),f('violet','circle','small')];
const sortColor=items=>sort('Правило: по цвету. Красные в одну корзину, синие в другую.',items,colorBins,item=>item.color==='red'?0:1);
const sortShape=items=>sort('Правило: по форме. Круглое и квадратное — отдельно.',items,shapeBins,item=>item.shape==='circle'?0:1);
const sortSize=items=>sort('Правило: по размеру. Большое отдельно от маленького.',items,sizeBins,item=>item.size==='big'?0:1);
const signalRounds=(signals,answers,n,items,first='Выбери по сигналу.')=>Array.from({length:n},(_,i)=>
 select(first,items,answers[i%2],{signal:signals[i%2],legend:signals.map((signal,k)=>[signal,items.find(x=>x.id===answers[k])])}));
const greenBasket=variant('basket','green-basket',{color:'green'},'Зелёная корзина');
const yellowLight=lantern(41,'circle','oval','flat','star','yellow');
const blueStar=f('blue','star','small');
const redCircle=f('red','circle'), redSquare=f('red','square');
const actions={
 apple:action('apple-in-basket','Положить яблоко в корзину','apple',[greenBasket]),
 shelf:action('basket-on-shelf','Поставить корзину на полку','basket',['shelf']),
 small:action('take-square','Взять маленький квадрат','block'),
 large:action('circle-in-chest','Положить большой круг в сундук','ball',['chest']),
 light:action('light-lantern','Включить жёлтый фонарь','lantern'),
 door:action('open-door','Открыть зелёную дверь','door'),
 flower:action('flower-at-house','Поставить цветок слева от дома','flower',['house']),
 butterfly:action('butterfly-on-flower','Посадить бабочку на цветок','butterfly',['flower']),
};
const runActions=(prompt,list,extras,visible=false)=>order(prompt,[...list,...extras],list.map(x=>x.id),{
 study:visible?{items:list,story:true}:{speech:list.map(x=>x.label).join(', затем ')},actions:true,
});
const switches=(prompt,items,conditions)=>conditions.map(([label,predicate])=>select(prompt+' '+label,items,predicate,
 {ruleLabel:label}));
const sound=(id,items,correct)=>select('Послушай сигнал. Выбери подходящий предмет.',items,correct,{study:{audio:[id]}});
const phrase=(speech,items,correct)=>select('Попроси включить фразу, запомни и выбери.',items,correct,{study:{speech}});
const season=[thing('sun'),thing('moon')];
const colors=[thing('water'),thing('flower')];
const sizes=[thing('tree'),thing('sprout')];
const weather=[thing('tree'),thing('umbrella'),thing('leaf'),thing('house')];
const musical=[yellowLight,blueStar,thing('robot'),thing('bell')];
const boxes=figures.map((item,i)=>variant('box','box-'+i,{color:item.color,size:item.size},'Коробка '+(i+1)));
const homes=[house(21,'circle','blue','red'),house(22,'square','blue','violet'),house(23,'circle','green','blue'),
 house(24,'square','red','red'),house(25,'circle','blue','orange'),house(26,'square','green','red')];
const factory=Array.from({length:12},(_,i)=>variant('box','factory-'+i,
 {color:i%2?'red':'blue',shape:i%3===0?'circle':'square',count:Math.floor(i/4)+1},'Груз '+(i+1)));
const actSample=[actions.apple,actions.shelf];

export const changingCity=define(2,[
 lesson([
  scene('Сначала разложим фигуры по цвету.','group',figures,{groups:colorBins}),
  scene('Значки поменялись. Теперь важна форма.','clues',shapeBins,{clues:['Круги','Квадраты']}),
  scene('Луми проверил новое правило и продолжил.','group',figures,{groups:shapeBins}),
 ],sortColor(figures),sortShape(figures),sortSize(mixed),[sortColor(figures),sortShape(figures)],
 [sortShape(mixed),sortSize(mixed),sortColor(mixed)]),
 lesson([
  scene('Солнце и луна — это сигналы.','line',season),
  scene('Солнце означает круг. Луна означает квадрат.','link',[season[0],shapeBins[0],season[1],shapeBins[1]]),
  scene('После нового сигнала меняем действие.','clues',[...season,...shapeBins],{clues:['Сигнал','Новое действие']}),
 ],
 signalRounds(season,shapeBins.map(x=>x.id),4,shapeBins),
 signalRounds(colors,colorBins.slice().reverse().map(x=>x.id),6,colorBins,'Капля — синий, цветок — красный.'),
 signalRounds(sizes,sizeBins.map(x=>x.id),4,sizeBins,'Дерево — большая фигура, росток — маленькая.'),
 Array.from({length:6},(_,i)=>select(i%2?'Ищи квадрат.':'Ищи синюю фигуру.',
  i%2?[shapeBins[0],shapeBins[1],f('red','star')]:[colorBins[0],colorBins[1],f('green','triangle')],
  i%2?shapeBins[1].id:colorBins[1].id,{signal:i%2?shapeBins[1]:colorBins[1]})),
 Array.from({length:8},(_,i)=>{
  const cargo=variant('box','cargo-'+i,{color:i%4<2?'blue':'red',shape:i%4<2?'square':'circle'},'Груз '+(i+1));
  return sort(i%2?'Новое правило. Отправь груз по форме.':'Новое правило. Отправь груз по цвету.',
   [cargo],i%2?shapeBins:colorBins,()=>i%2?(cargo.shape==='circle'?0:1):(cargo.color==='red'?0:1));
 })),
 lesson([
  scene('Луми смотрит на робота, фонарь и колокольчик.','sound',things('robot lantern bell'),{audio:['bell']}),
  scene('Звонок подсказывает выбрать фонарь. Барабан — робота.','sound',things('bell lantern drum robot'),{audio:['bell','drum']}),
  scene('Сначала послушай сигнал, потом посмотри на предметы.','scan',musical),
 ],
 [sound('bell',musical,yellowLight.id),sound('drum',musical,blueStar.id)],
 phrase('Найди красный круг.',[redCircle,redSquare,f('blue','circle')],redCircle.id),
 [sound('bird',weather,'tree'),sound('rain',weather,'umbrella')],
 phrase('Маленькая синяя звезда.',[blueStar,f('blue','star','big'),f('red','star','small'),f('blue','circle','small'),
  f('green','star','small'),f('violet','star','big')],blueStar.id),
 ['bell','drum','bird','rain'].map((id,i)=>sound(id,i<2?musical:weather,[yellowLight.id,blueStar.id,'tree','umbrella'][i]))),
 lesson([
  scene('Положим яблоко в зелёную корзину.','assemble',actSample),
  scene('На карточках два действия. Сначала первое, потом второе.','line',actSample),
  scene('Выполняем оба действия по порядку.','story',actSample),
 ],
 runActions('Выбери красный круг, потом синюю звезду.',[redCircle,blueStar],[redSquare,f('yellow','star')],true),
 runActions('Собери план действий с корзиной.',actSample,[actions.large,actions.door],true),
 runActions('Запомни два действия с фигурами.',[actions.small,actions.large],[actions.apple]),
 runActions('Вспомни, что включить и что открыть.',[actions.light,actions.door],[actions.shelf]),
 runActions('Восстанови действия с цветком и бабочкой.',[actions.flower,actions.butterfly],[actions.large])),
 lesson([
  scene('Пока правило — найти красные фигуры.','scan',mixed,{focus:[0,2,4,7]}),
  scene('Теперь ищем маленькие фигуры.','scan',mixed,{focus:[1,2,4,6]}),
  scene('Одна фигура может подходить к двум правилам.','lift',mixed,{focus:[2,4]}),
 ],
 switches('Найди все подходящие фигуры.',mixed,[['Синие',x=>x.color==='blue'],['Круги',x=>x.shape==='circle']]),
 switches('Найди все подходящие домики.',homes,[['С красной крышей',x=>x.roof==='red'],['С круглым окном',x=>x.windowShape==='circle']]),
 switches('Найди нужные предметы.',range,[['Большие',x=>x.size==='big'],['Зелёные',x=>x.color==='green']]),
 switches('Проверь оба правила по очереди.',range,[['Жёлтые звёзды',x=>x.color==='yellow'&&x.shape==='star'],
  ['Маленькие квадраты',x=>x.size==='small'&&x.shape==='square']]),
 switches('В новом раунде используй новое правило.',range,[['Красные',x=>x.color==='red'],['Круглые',x=>x.shape==='circle'],
  ['Большие синие',x=>x.size==='big'&&x.color==='blue']])),
 lesson([
  scene('На фабрике разные грузы.', 'line',boxes),
  scene('Робот выбирает правило для следующего груза.','clues',[...colorBins,...sizeBins]),
  scene('Остановись, посмотри на сигнал и продолжи.','group',boxes,{groups:colorBins}),
 ],
 [sortColor(boxes),sortSize(boxes)],
 switches('Следи за условием.',mixed,[['Красные',x=>x.color==='red'],['Маленькие',x=>x.size==='small']]),
 signalRounds(season,shapeBins.map(x=>x.id),5,shapeBins),
 [runActions('Выполни первую двойную инструкцию.',actSample,[actions.door]),
  runActions('Выполни вторую двойную инструкцию.',[actions.flower,actions.butterfly],[actions.apple])],
 [sortColor(factory),sortShape(factory),sort('Отправь грузы по числу знаков. Один, два или три.',
  factory,[1,2,3].map(n=>token('marks-'+n,String(n),'star',{count:n})),item=>item.count-1)]),
]);
