import {moduleLessons,scene as s,task as t,cond,select,sort,pick,crystal as c} from './builders.js';
import {item,labels} from '../../logic56/attributes.js';
const shapes=['circle','square','triangle'],colors=['red','blue','gold'];
const cards=colors.flatMap((color,i)=>shapes.flatMap((shape,j)=>[c('a'+i+j,color,shape,'small'),
 c('b'+i+j,color,shape,'big','dots')]));
const six=cards.slice(0,6),twelve=cards.slice(0,12),four=twelve.filter(o=>o.shape!=='triangle');
const group=(prompt,objects,fields)=>sort(fields.length===2?'doubleAttributeSorting':'singleAttributeSorting',prompt,objects,fields);
const switchTo=(prompt,objects,rules)=>sort('classificationSwitch',prompt,objects,rules);
const choose=(prompt,field,value,objects,mode='multi')=>select('categoryMatching',prompt,objects,[cond(field,value)],mode);
const entry=(art,name,category,branch)=>item(art,art,name,{category,branch});
const collection=[
 entry('apple','Яблоко','fruit'),entry('pear','Груша','fruit'),entry('plum','Слива','fruit'),
 entry('cup','Чашка','dish'),entry('plate','Тарелка','dish'),entry('bowl','Миска','dish'),
 entry('chair','Стул','furniture'),entry('bed','Кровать','furniture'),entry('table','Стол','furniture'),
 entry('shirt','Футболка','clothes','summer'),entry('shorts','Шорты','clothes','summer'),
 entry('mitten','Варежка','clothes','winter'),entry('coat','Зимняя куртка','clothes','winter'),
 entry('bus','Автобус','transport','land'),entry('train','Поезд','transport','land'),
 entry('boat','Лодка','transport','water'),entry('ship','Корабль','transport','water'),
 entry('plane','Самолёт','transport','air'),entry('helicopter','Вертолёт','transport','air'),
 entry('cat','Кошка','animal','domestic'),entry('dog','Собака','animal','domestic'),
 entry('fox','Лиса','animal','wild'),entry('wolf','Волк','animal','wild'),
];
const inCategory=category=>collection.filter(o=>o.category===category);
const kind=(id,name)=>({id,name,art:inCategory(id)[0]?.art});
const categoryOptions=[kind('fruit','Фрукты'),kind('dish','Посуда'),kind('furniture','Мебель'),kind('clothes','Одежда'),kind('transport','Транспорт')];
const tree=(prompt,category,label)=>sort('categoryTree',prompt,inCategory(category),['branch'],{categoryRoot:label});
const ruleNames=['color','shape','size'].map(id=>({id,name:labels[id]}));
const toys=[c('train','red','rectangle','big','plain',0,{art:'train',name:'Деревянный вагон',material:'wood'}),c('car','blue','rectangle','small','plain',0,{art:'car',name:'Металлическая машинка',material:'metal'}),c('block','gold','square','small','plain',0,{art:'block',name:'Деревянный кубик',material:'wood'}),c('gear','red','circle','big','plain',0,{art:'gear',name:'Металлическая шестерня',material:'metal'})];
const colorSort=group('Разложи предметы по цвету.',twelve,['color']),shapeSort=group('Разложи те же предметы по форме.',twelve,['shape']);
const categorySort=group('Разложи находки по пяти тематическим залам.',collection.filter(o=>o.category!=='animal'),['category']);
const choiceRule=pick('categoryMatching','Какое правило подходит к этой готовой группе?',ruleNames,'color',[c('one'),c('two','red','triangle','small')]);
const oral={type:'openClassification',prompt:'Объясни взрослому, почему предметы лежат вместе.',objects:[],
 responseMode:'oral',validationRule:'confirm',requiresAdult:true,acceptedAnswers:[true],conditions:[]};
export const archive=moduleLessons(2,[
 ['Классифицировать по одному признаку.',[
  s('Разложим кристаллы по цвету. Для синих и красных нужны разные места.',colorSort),
  s('Теперь тот же набор распределим по форме.',shapeSort),
  s('В одной группе по форме могут лежать предметы разных цветов.',group('Соберём круги вместе.',twelve,['shape'])),
 ],t('Разные цвета',colorSort),t('Разные формы',shapeSort),t('Разные размеры',group('Распредели по размеру.',six,['size'])),
 t('Лишняя находка',select('categoryMatching','Найди синий предмет среди красных.',[twelve[0],twelve[2],twelve[6]],[cond('color','blue')])),
 t('Сортировочная машина',colorSort,group('Разложи двенадцать предметов по размеру.',twelve,['size']))],
 ['Сортировать по сочетанию двух признаков.',[
  s('Сначала среди всех предметов соберём красные.',choose('Найдём красные.', 'color','red',twelve)),
  s('Из красных теперь выберем только круглые.',select('doubleAttributeSorting','Выбери красные круги.',twelve,[cond('color','red'),cond('shape','circle')],'multi')),
  s('В таблице цвет выбирает строку, а форма выбирает столбец.',group('Разложи по двум признакам.',four,['color','shape'])),
 ],t('Маленькие синие',select('doubleAttributeSorting','Найди все маленькие синие предметы.',twelve,[cond('size','small'),cond('color','blue')],'multi')),
 t('Большие круги',select('doubleAttributeSorting','Собери большие круглые предметы.',twelve,[cond('size','big'),cond('shape','circle')],'multi')),
 t('Четыре ячейки',group('Разложи четыре фигуры по цвету и форме.',four.filter(o=>o.size==='small'),['color','shape'])),
 t('Дополни таблицу',group('Выбери клетку для каждого предмета.',twelve.filter(o=>o.size==='small'),['color','shape'])),
 t('Архив двойных ключей',group('Разложи двенадцать предметов по цвету и форме.',twelve,['color','shape']),group('В этой таблице три строки и три столбца.',cards.filter(o=>o.size==='small'),['color','shape']))],
 ['Перестраивать классификацию одного набора.',[
  s('Начнём с раскладки по цвету.',colorSort),
  s('Фигуры остались прежними, но новое правило — форма.',shapeSort),
  s('При новом правиле сравни, какие карточки окажутся рядом.',switchTo('Переключи цвет и форму.',twelve,[['color'],['shape']])),
 ],t('Сначала цвет',colorSort),t('Теперь форма',shapeSort),
 t('Размер и материал',group('Разложи игрушки по размеру.',toys,['size']),group('Разложи те же игрушки по указанному материалу.',toys,['material'])),
 t('Кто переедет',choose('Отметь треугольники для новой отдельной группы.', 'shape','triangle',twelve)),
 t('Перестройка архива',colorSort,shapeSort,group('Новый критерий — размер.',twelve,['size']))],
 ['Определять общее название группы.',[
  s('Яблоко, груша и слива — фрукты.',pick('categoryMatching','К какой группе относятся картинки?',categoryOptions,'fruit',inCategory('fruit'))),
  s('Чашка, тарелка и миска — посуда.',pick('categoryMatching','Выбери название группы.',categoryOptions,'dish',inCategory('dish'))),
  s('Предметы одной категории могут выглядеть совсем по-разному.',categorySort),
 ],t('Одежда',choose('Отметь одежду.','category','clothes',collection.slice(3,14))),
 t('Мебель',choose('Отметь мебель.','category','furniture',collection.slice(3,13))),
 t('Название коллекции',pick('categoryMatching','Назови группу этих картинок.',categoryOptions,'fruit',inCategory('fruit'))),
 t('Чужая картинка',select('categoryMatching','Какая картинка не относится к посуде?',[...inCategory('dish'),collection[0]],[cond('category','dish',true)])),
 t('Тематические залы архива',categorySort)],
 ['Выделять подгруппы внутри общей категории.',[
  s('Лодка, автобус и самолёт — части общей коллекции транспорта.',choose('Выбери транспорт.','category','transport',collection.slice(10,21))),
  s('Разделим транспорт по месту движения: по земле, по воде и по воздуху.',tree('Разложим по подгруппам.','transport','Транспорт')),
  s('Каждая подгруппа всё ещё относится к транспорту.',tree('Проверим все ветви.', 'transport','Транспорт')),
 ],t('Весь транспорт',choose('Выбери все транспортные средства.','category','transport',collection.slice(10,21))),
 t('По воде',choose('Выбери водный транспорт.','branch','water',inCategory('transport'))),
 t('По времени года',tree('Раздели одежду для лета и зимы.','clothes','Одежда')),
 t('Среда животных',tree('Раздели домашних и диких животных.','animal','Животные')),
 t('Дерево категорий',tree('Построй ветви транспорта.','transport','Транспорт'),tree('Построй ветви одежды.','clothes','Одежда'),tree('Построй ветви животных.','animal','Животные'))],
 ['Выбирать основание классификации и объяснять его.',[
  s('Луми собрал красную группу по цвету.',choiceRule),
  s('Помощник разбирает тот же набор по форме.',shapeSort),
  s('Обе раскладки подходят, когда каждая коробка соответствует выбранному правилу.',switchTo('Сравни две раскладки.',twelve,[['color'],['shape']])),
 ],t('Какое правило?',choiceRule),
 t('Ошибка в группе',select('categoryMatching','Найди фигуру другой формы.',[twelve[0],twelve[1],twelve[2]],[cond('shape','circle',true)])),
 t('Выбери правило',sort('openClassification','Выбери цвет, форму или размер и рассортируй набор.',twelve,[['color'],['shape'],['size']])),
 t('Две свои группы',sort('openClassification','Раздели предметы на две группы по цвету или размеру.',twelve,[['color'],['size']]),oral),
 t('Хранитель архива',colorSort,shapeSort,oral)],
]);
