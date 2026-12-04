import {clues,crystal as c,properties,textFor} from '../../logic56/model.js';
import {lesson,round as r} from './builders.js';

const red=c('red','circle','big'), blue=c('blue','circle','small'),
  blueSquare=c('blue','square','big'), redTriangle=c('red','triangle','small'),
  gold=c('gold','triangle','medium'), mint=c('mint','square','small');
const blocks=[red,blue,blueSquare,redTriangle,gold,mint];
const furniture='Мебель', clothes='Одежда', dishes='Посуда', fruit='Фрукты', transport='Транспорт';
const animals='Животные', surface='Наземный', water='Водный', air='Воздушный';
const item=(label,art,category,branch)=>({label,art,category,branch});
const objects=[
  item('Тёплая шапка','winter-hat',clothes,'Зимняя'),item('Майка','summer-shirt',clothes,'Летняя'),
  item('Чашка','cup',dishes,'Для питья'),item('Тарелка','plate',dishes,'Для еды'),
  item('Стул','chair',furniture,'Для сидения'),item('Кресло','armchair',furniture,'Для сидения'),
  item('Автобус','bus',transport,surface),item('Велосипед','bicycle',transport,surface),
  item('Парусная лодка','sailboat',transport,water),item('Самолёт','airplane',transport,air),
  item('Яблоко','apple',fruit,'Садовые'),item('Груша','pear',fruit,'Садовые'),item('Слива','plum',fruit,'Садовые'),
  item('Домашняя кошка','cat',animals,'Домашние'),item('Медведь в лесу','bear',animals,'Дикие'),
  item('Домашняя собака','dog',animals,'Домашние'),item('Лиса из леса','fox',animals,'Дикие'),
  item('Зимнее пальто','winter-coat',clothes,'Зимняя'),item('Летние шорты','summer-shorts',clothes,'Летняя'),
  item('Миска','bowl',dishes,'Для еды'),item('Корабль','ship',transport,water),
];
const [hat,shirt,cup,plate,chair,armchair,bus,bicycle,boat,plane,apple,pear,plum,cat,bear,dog,fox,coat,shorts,bowl,ship]=objects;
const hardware=blocks.map((object,i)=>({...object,material:['wood','metal','cloth'][i%3]}));
const task=(type,...rounds)=>[type,...rounds];
const filter=(instruction,objects,conditions,all=true)=>r('choose',instruction,
  'Посмотри на карточки условий. Каждый выбранный предмет должен подходить по всем условиям.',{objects,conditions,all});
const catFilter=(instruction,objects,category,extra={})=>filter(instruction,objects,
  [{key:'category',value:category,label:category},...Object.entries(extra).map(([key,value])=>({key,value,label:value}))]);
const group=(key,value)=>({name:textFor(key,value),conditions:[{key,value}]});
const sort=(instruction,objects,key,options={})=>r('group',instruction,
  'Коснись предмета, затем подходящей группы. Можно переместить его из одной группы в другую.',
  {objects,groups:[...new Set(objects.map(object=>object[key]))].map(value=>group(key,value)),...options});
const rules=(instruction,objects,options)=>r('rule',instruction,'Посмотри, что общее внутри каждой группы.',
  {objects,options,optionLabels:Object.fromEntries(options.map(key=>[key,properties[key]?.[0]??key]))});
const category=(instruction,objects,options)=>r('rule',instruction,'Вспомни, как одним словом назвать всю коллекцию.',
  {objects,options,rule:{answers:[objects[0].category]},categoryNames:true});
const tree=(instruction,objects,branches)=>r('group',instruction,
  'Сначала найди общую ветку. Потом выбери подходящую подгруппу.',{
  objects,tree:branches,groups:branches.flatMap(([label,leaves])=>leaves.map(branch=>({
    name:branch,parent:label,conditions:[{key:'category',value:label,label},{key:'branch',value:branch,label:branch}]}))),
});
const gridItems=(rows,columns,extra=0)=>{
  const cells=rows.flatMap(color=>columns.map(shape=>c(color,shape,'big')));
  return [...cells,...cells.slice(0,extra).map(item=>({...item,size:'small',pattern:'dots'}))].reverse();
};
const table=(instruction,rows,columns,objects=gridItems(rows,columns),preset)=>r('group',instruction,
  'Сначала найди строку цвета. Потом найди столбец формы. Нужна их общая клетка.',{
  objects,preset,table:{rows,columns,rowKey:'color',columnKey:'shape'},
  groups:rows.flatMap(color=>columns.map(shape=>({
    name:textFor('color',color)+' · '+textFor('shape',shape),conditions:clues({color,shape},['color','shape']),
  }))),
});
const wrong=(instruction,objects,conditions)=>filter(instruction,objects,conditions,false);
const open=(instruction,objects,rules,confirm=false,distinct=false)=>r('openGroup',instruction,
  'Выбери правило и разложи все карточки. Каждая группа должна подчиняться одному правилу.',
  {objects,rules,confirm,distinct});
const twoColors=['red','blue'], threeColors=['red','blue','gold'], twoShapes=['circle','square'], threeShapes=['circle','square','triangle'];
const enough=gridItems(threeColors,threeShapes,3);
const assembly=[blue,red,...blocks];
const categoryList=[shirt,bicycle,plate,pear,chair,bowl,hat,apple,boat,armchair];
const transportBranches=[[transport,[surface,water,air]]];
const toyTree=[[clothes,['Летняя','Зимняя']],[animals,['Домашние','Дикие']]];
const lines=[c('red','circle','big'),c('blue','circle','small'),c('red','square','small'),c('blue','square','big')];
const [a,b,d,e]=lines;
const detection=[{...a,label:'Круг с полосками',pattern:'stripes'},{...d,label:'Квадрат'},{...b,label:'Синий круг'}];
export const archive=Object.fromEntries([
  lesson(2,1,'Сортировать по одному наглядному признаку.',[
    ['В архиве всё перемешалось. Сначала разложим кристаллы по цвету.',sort('Сортировка по цвету',blocks,'color')],
    ['Теперь каждый ящик обозначает форму. Цвет может быть любым.',sort('Сортировка по форме',blocks,'shape')],
    ['В одной группе есть большие и маленькие предметы. Оба круглые, поэтому помещаются вместе.',sort('Размеры разные, форма одна',[red,blue,mint],'shape')],
  ],[
    task('singleAttributeSorting',sort('Рассортируй кристаллы по цвету.',lines,'color')),
    task('singleAttributeSorting',sort('Распредели кристаллы по форме.',blocks,'shape')),
    task('singleAttributeSorting',sort('Размести кристаллы по размеру.',blocks,'size')),
    task('singleAttributeSorting',wrong('В ящике для кругов есть лишний предмет. Найди его.',[a,b,d],[{key:'shape',value:'circle',op:'not',label:'Найди лишний в группе кругов'}])),
    task('singleAttributeSorting',sort('Сортировочная машина. Размести двенадцать предметов по цвету.',enough,'color')),
  ]),
  lesson(2,2,'Классифицировать по сочетанию двух свойств.',[
    ['Сначала отберём красные кристаллы. Формы в этой группе разные.',filter('Отберём красные',blocks,[{key:'color',value:'red'}])],
    ['Среди красных кристаллов я оставлю только круглые.',filter('Нужны красные круги',blocks,clues(red,['color','shape']))],
    ['В таблице цвет подсказывает строку, а форма — столбец. Их пересечение показывает место.',table('Два признака',twoColors,twoShapes)],
  ],[
    task('doubleAttributeSorting',filter('Найди все маленькие синие кристаллы.',[...assembly,{...blueSquare,size:'small'}],clues(blue,['color','size']))),
    task('doubleAttributeSorting',filter('Собери все большие круглые кристаллы.',[...blocks,{...blue,size:'big'}],clues(red,['size','shape']))),
    task('doubleAttributeSorting',table('Разложи фигуры по четырём ячейкам.',twoColors,twoShapes)),
    task('doubleAttributeSorting',table('Заполни недостающие ячейки.',twoColors,threeShapes,gridItems(twoColors,threeShapes),[5,null,3,null,1,null])),
    task('doubleAttributeSorting',table('Архив двойных ключей. Размести двенадцать кристаллов.',threeColors,threeShapes,enough)),
  ]),
  lesson(2,3,'Менять правило, сохраняя исходные признаки предметов.',[
    ['Эти кристаллы сначала стояли в ящиках красных и синих предметов.',sort('Первое правило: цвет',lines,'color')],
    ['Пришло новое правило. Круги положим вместе, квадраты — отдельно.',sort('Второе правило: форма',lines,'shape',{previous:'Цвет'})],
    ['Кристаллы остались такими же. Мы переставили их, потому что поменяли правило.',sort('Перестроим группы',lines,'shape',{previous:'Цвет'})],
  ],[
    task('singleAttributeSorting',sort('Распредели этот набор по цвету.',lines,'color')),
    task('classificationSwitch',sort('Распредели тот же набор по форме.',lines,'shape',{previous:'Цвет'})),
    task('classificationSwitch',sort('Распредели фигурки по размеру.',hardware,'size'),sort('Теперь смотри на материал, указанный на каждой карточке.',hardware,'material',{previous:'Размер'})),
    task('classificationSwitch',filter('На верхней полке были красные. Теперь там должны быть круги. Какие карточки сменят полку?',[a,b,d,e].map(o=>({...o,move:(o.color==='red')!==(o.shape==='circle')})),[{key:'move',value:true,label:'Верхняя полка · Круги'}])),
    task('classificationSwitch',sort('Перестройка архива. Правило — цвет.',hardware,'color'),
      sort('Перестройка архива. Теперь правило — размер.',hardware,'size',{previous:'Цвет'}),
      sort('Перестройка архива. Новое правило — форма.',hardware,'shape',{previous:'Размер'})),
  ]),
  lesson(2,4,'Находить общее название группы.',[
    ['Яблоко, груша и слива — фрукты, хотя разного цвета и формы.',category('Назовём коллекцию фруктов',[apple,pear,plum],[fruit,dishes,clothes])],
    ['Чашка, тарелка и миска — посуда.',category('Назовём коллекцию посуды',[cup,plate,bowl],[furniture,dishes,clothes])],
    ['Слово «посуда» объединяет разные вещи. У фруктов своё общее название.',sort('Соберём две категории',[cup,apple,plate,pear],'category')],
  ],[
    task('categoryMatching',catFilter('Найди всю одежду.',[hat,shirt,plate,coat,cup,pear],clothes)),
    task('categoryMatching',catFilter('Собери мебель.',[shirt,chair,bicycle,armchair,cup],furniture)),
    task('categoryMatching',category('Выбери название коллекции.',[apple,pear,plum],[clothes,fruit,furniture])),
    task('categoryMatching',wrong('Найди предмет, который не относится к посуде.',[cup,plate,bowl,hat],
      [{key:'category',op:'not',value:dishes,label:'Не относится к посуде'}])),
    task('categoryMatching',sort('Тематические залы. Разложи вещи по пяти категориям.',categoryList,'category')),
  ]),
  lesson(2,5,'Относить предметы к категории и её подгруппе.',[
    ['Велосипед, автобус, лодка и самолёт — транспорт.',catFilter('Соберём транспорт',[bicycle,bus,boat,plane,chair],transport)],
    ['У транспорта есть подгруппы. По земле едет автобус, по воде плывёт лодка, по воздуху летит самолёт.',tree('Три ветки транспорта',[bus,boat,plane],transportBranches)],
    ['Парусная лодка относится к водному транспорту. Её подгруппа входит в общий раздел «Транспорт».',tree('Подгруппа и общий раздел',[bus,boat,plane],transportBranches)],
  ],[
    task('categoryTree',catFilter('Выбери все транспортные средства.',[bus,apple,plane,bicycle,boat,shirt],transport)),
    task('categoryTree',catFilter('Выбери только водный транспорт.',[plane,ship,bus,boat,bicycle],transport,{branch:water})),
    task('categoryTree',tree('Раздели эту одежду на летнюю и зимнюю.',[hat,shirt,coat,shorts],[toyTree[0]])),
    task('categoryTree',tree('Раздели животных по тому, где они живут в этих примерах.',[cat,bear,dog,fox],[toyTree[1]])),
    task('categoryTree',tree('Дерево категорий. Разложи три коллекции по веткам.',[bus,cat,plane,coat,fox,boat,shorts],[...transportBranches,...toyTree])),
  ]),
  lesson(2,6,'Выбирать основание классификации и объяснять его.',[
    ['Моё правило — цвет. В каждый ящик я кладу кристаллы одного цвета.',sort('Луми сортирует по цвету',lines,'color')],
    ['Помощник выбрал форму. В каждом ящике могут быть кристаллы разных цветов.',sort('Помощник сортирует по форме',lines,'shape')],
    ['Оба способа подходят. Сначала назови правило, потом проверь, что оно соблюдается.',sort('Проверим общее правило',lines,'size')],
  ],[
    task('classificationSwitch',rules('Какое правило подходит обеим группам?',[a,d],['color','shape','size'])),
    task('singleAttributeSorting',wrong('В группу красных попал один лишний кристалл. Найди его.',detection,[{key:'color',op:'not',value:'red',label:'Кристалл не красный'}])),
    task('openClassification',open('Выбери одно правило и рассортируй кристаллы.',lines,['color','shape','size'])),
    task('openClassification',open('Создай две группы и объясни общее правило.',lines,['color','shape','size'],true)),
    task('openClassification',open('Хранитель архива. Первый способ для этой коллекции.',lines,['color','shape','size']),
      open('Теперь выбери другое правило и объясни, что изменилось.',lines,['color','shape','size'],true,true)),
  ]),
]);
