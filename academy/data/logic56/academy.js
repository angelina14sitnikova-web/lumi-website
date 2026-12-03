import {moduleLessons,scene as s,task as t,cond,select,compare,flags,pairs,objectBuilder,pref,sort,pick,crystal as c,features} from './builders.js';
import {item,labels} from '../../logic56/attributes.js';
const f3=features.slice(0,3),f4=features.slice(0,4);
const red=c('red'),small=c('small','red','circle','small'),blue=c('blue','blue');
const tri=c('tri','blue','triangle','small'),striped=c('striped','gold','circle','big','stripes');
const dots=c('dots','gold','circle','big','dots'),box=c('box','mint','square','medium','dots',2);
const copy=(id,change)=>({...box,id,...change});
const lineup=[red,small,blue,tri,striped,dots,box];
const card=(obj,fields=features)=>fields.map(field=>cond(field,obj[field]));
const exact=(prompt,target,others=lineup,fields=f3)=>select('attributeMatching',prompt,[...new Map([...others,target].map(o=>[o.id,o])).values()],card(target,fields));
const gear=(id,art,name,purpose,fields={})=>item(id,art,name,{purpose,...fields});
const cup=gear('cup','cup','Чашка','drink'),glass=gear('glass','glass','Стакан','drink');
const bus=gear('bus','bus','Автобус','travel'),bike=gear('bike','bicycle','Велосипед','travel');
const pen=gear('pen','pencil','Карандаш','draw'),brush=gear('brush','paintbrush','Кисть','draw');
const jug=gear('jug','pitcher','Кувшин','store'),bottle=gear('bottle','bottle','Бутылка','store');
const car=gear('car','car','Настоящий автомобиль','travel'),toy=gear('toy','car:rose:small','Игрушечный автомобиль','play');
const spoon=gear('spoon','spoon','Ложка','scoop'),fork=gear('fork','fork','Вилка','eat');
const fan=gear('fan','leaf','Веер','cool'),umbrella=gear('umbrella','umbrella','Зонт','shelter');
const bag=gear('bag','basket','Большая сумка','carry',{size:'big'}),pouch=gear('pouch','basket:brown:small','Маленькая сумка','carry',{size:'small'});
const tools=[cup,glass,bus,bike,pen,brush,jug,bottle];
const use=(prompt,objects,purpose,mode='single',extra={})=>({...pref(prompt,objects,[cond('purpose',purpose)],mode),...extra});
const byColor=pairs('Выбери два предмета одинакового цвета.',lineup,['color']);
const byShape=pairs('Выбери два предмета одинаковой формы.',lineup,['shape']);
const rules=names=>names.map(id=>({id,name:labels[id]}));
const chooseRule={type:'attributeComparison',prompt:'Выбери правило и два подходящих предмета.',objects:lineup,
 rules:[byColor,byShape,pairs('Два предмета одинакового размера.',lineup,['size'])],responseMode:'rule-pair',validationRule:'rule-pair'};
const fourBox=[box,copy('plain',{pattern:'plain'}),copy('gold',{color:'gold'}),copy('one',{ornaments:1}),copy('triangle',{shape:'triangle'})];
export const academy=moduleLessons(1,[
 ['Сравнивать цвет, форму и размер.',[
  s('В Академии перепутали кристаллы. Посмотри на цвет, затем на форму и на размер.',exact('Найди кристалл по карточке.',tri)),
  s('Два кристалла красные и круглые. Первый большой, а второй маленький.',flags('Отметим общие признаки.',red,small,f3)),
  s('Читаем карточку исследователя по порядку. Маленький, синий и треугольный. Вот подходящий кристалл.',exact('Найди маленький синий треугольник.',tri)),
 ],t('Два кристалла',pairs('Найди два предмета одного цвета и формы, но разного размера.',lineup,f3,2,'size')),
 t('Три подсказки',exact('Найди маленький синий треугольник.',tri)),
 t('Общие признаки',flags('Отметь совпадающие признаки двух кристаллов.',red,small,f3)),
 t('Меняется цвет',compare('Найди кристалл, отличающийся от образца только цветом.',red,lineup,{fields:f3,except:'color'})),
 t('Коллекция исследователя',...lineup.slice(0,6).map(o=>exact('Найди предмет для витрины по трём подсказкам.',o)))],
 ['Учитывать узор вместе с цветом, формой и размером.',[
  s('Теперь смотрим на четвёртый признак — узор. Здесь на круге видны полоски.',exact('Найдём полосатый круг.',striped,lineup,f4)),
  s('Эти круги одинакового цвета и размера. На одном полоски, на другом точки.',flags('Отмечаем одинаковые признаки.',striped,dots,f4)),
  s('Проверим каждую подсказку отдельно. Начинаем с цвета и заканчиваем узором.',exact('Проверим четыре признака.',dots,lineup,f4)),
 ],t('Полосатая находка',exact('Найди большой жёлтый круг с полосками.',striped,lineup,f4)),
 t('Похожие круги',flags('Отметь все совпадающие признаки двух предметов.',striped,dots,f4)),
 t('Другой узор',compare('Найди предмет, отличающийся только узором.',striped,lineup,{fields:f4,except:'pattern'})),
 t('Три из четырёх',compare('Выбери предмет, совпадающий по трём признакам из четырёх.',red,lineup,{fields:f4,number:3})),
 t('Исследовательский паспорт',...lineup.slice(0,4).map(o=>objectBuilder('Выбери цвет, форму, размер и узор для своего предмета.',null,o,{fields:f4,free:true})))],
 ['Сопоставлять пять признаков и менять их в конструкторе.',[
  s('У коробочек есть пятый признак. Посчитай маленькие украшения внизу коробочки.',exact('Сверь пять признаков.',box,fourBox,features)),
  s('Проверим цвет, форму, размер, узор и украшения. После каждой проверки карточка остаётся перед нами.',flags('Найдём совпадения.',box,copy('one',{ornaments:1}),features)),
  s('Найдём коробочку, которая совпадает с карточкой целиком.',exact('Проверим все подсказки.',box,fourBox,features)),
 ],t('Пять примет',exact('Найди коробочку по пяти подсказкам.',box,fourBox,features)),
 t('Недостающий признак',flags('Отметь, какой признак не совпадает с образцом.',box,copy('one',{ornaments:1}),features,true)),
 t('Четыре совпадения',pairs('Найди пару с четырьмя одинаковыми признаками из пяти.',fourBox,features,4)),
 t('Одна замена',objectBuilder('Измени один признак, чтобы коробочка подошла.',box,copy('start',{ornaments:0}))),
 t('Лаборатория точных копий',...fourBox.slice(0,3).map(o=>objectBuilder('Собери коробочку по пяти подсказкам.',o)))],
 ['Учитывать сходство по назначению в конкретной ситуации.',[
  s('Чашка с ручкой и стакан выглядят по-разному. Из каждого можно пить.',use('Выбери предметы, из которых пьют.',tools,'drink','multi')),
  s('Автобус и велосипед устроены по-разному. Оба помогают людям передвигаться.',use('Выбери средства передвижения.',tools,'travel','multi')),
  s('Чтобы сделать рисунок, сравним предметы по назначению. Подойдут и карандаш, и кисть.',use('Найди инструменты для рисования.',tools,'draw','multi')),
 ],t('Как чашка',use('Чем можно заменить чашку для питья?',tools.filter(o=>o!==cup),'drink')),
 t('Чем рисовать',use('Выбери два предмета, которыми можно рисовать.',tools,'draw','multi')),
 t('Средства передвижения',use('Выбери всё, на чём люди передвигаются.',tools,'travel','multi')),
 t('Хранилище для воды',use('Выбери предметы для хранения воды.',tools,'store','multi')),
 t('Музей полезных вещей',sort('functionalComparison','Распредели предметы по четырём витринам с разными назначениями.',tools,['purpose']))],
 ['Выбирать свойства, важные для поставленной задачи.',[
  s('На настоящей машине люди ездят. С маленькой игрушечной машинкой играют.',use('Выбери настоящую машину.',[car,toy],'travel')),
  s('У ложки есть углубление. Им можно зачерпнуть жидкость. Между зубцами вилки жидкость проходит.',use('Выбери, чем зачерпнуть.',[spoon,fork],'scoop')),
  s('Большая сумка подходит для крупной коробки. Проверим размеры, прежде чем выбрать.',select('functionalComparison','Выбери большую сумку.',[bag,pouch],[cond('size','big')])),
 ],t('Ложка или вилка',use('Чем зачерпнуть бульон?', [fork,spoon],'scoop')),
 t('Дождь',use('Что раскроется над головой и укроет от дождя?', [fan,umbrella],'shelter')),
 t('Рисунок',use('Каким предметом нарисовать линию?', [pen,spoon],'draw')),
 t('Большая коробка',select('functionalComparison','Выбери сумку, в которую поместится большая коробка.',[pouch,bag],[cond('size','big')])),
 t('Мастерская полезных решений',
 use('Чем укрыться под дождём?',[fan,umbrella,bag],'shelter'),
 use('Что взять, чтобы сохранить воду?',[jug,fork,pen],'store'),
 use('Чем нарисовать фон?',[brush,fan,spoon],'draw'),
 use('На чём можно доехать до парка?',[toy,bike,glass],'travel'),
 use('Что поможет перенести коробку?',[fan,pouch,bag],'carry','single',{conditions:[cond('size','big')],acceptedAnswers:[bag.id]}))],
 ['Осознанно менять правило сравнения.',[
  s('Сначала сравним предметы по цвету. Эти две фигуры обе красные.',byColor),
  s('Затем найдём одинаковую форму. Цвет может отличаться.',byShape),
  s('Те же предметы образуют разные пары, если изменить правило.',chooseRule),
 ],t('Пара по цвету',byColor),t('Пара по форме',byShape),
 t('Прочитай правило',pick('attributeComparison','Какой признак одинаков у этой пары?',rules(['color','shape','size']),'size',[c('one'),c('two','blue','triangle')])),
 t('Выбери свой признак',chooseRule),
 t('Большая выставка исследователей',byColor,byShape,{...chooseRule,requiresAdult:true})],
]);
