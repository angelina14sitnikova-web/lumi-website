import {base,clues,crystal as c,traits} from '../../logic56/model.js';
import {lesson,round as r} from './builders.js';

const [color,shape,size,pattern,jewels]=traits;
const three=traits.slice(0,3), four=traits.slice(0,4);
const red=base, little={...red,size:'small'}, blue={...red,color:'blue'},
  square={...red,shape:'square'}, striped={...red,pattern:'stripes'},
  goldRound=c('gold','circle','big','stripes'), triangle=c('blue','triangle','small'),
  spotted={...goldRound,pattern:'dots'}, ornate=c('mint','square','medium','dots','2'),
  ornateWrong={...ornate,jewels:'1'}, sun=c('gold','triangle','big','stripes','3'),
  moon=c('blue','circle','small','plain','1'), leaf=c('mint','triangle','medium'),
  ruby=c('red','square','small','dots','1');
const compare = (instruction,objects,reference,keys,count,all=false) =>
  r('compare',instruction,'Пройди по карточкам признаков по очереди и посчитай совпадения.',{objects,reference,keys,count,all});
const choose = (instruction,objects,conditions,hint,all=false,effect=null) =>
  r('choose',instruction,hint,{objects,conditions,all,effect});
const find = (instruction,objects,target,keys) =>
  choose(instruction,objects,clues(target,keys),'Начни с первого признака и проверь каждый следующий.');
const features = (instruction,objects,keys,differences=false) =>
  r('features',instruction,'Сравни две картинки по одному признаку за раз.',{objects,keys,differences});
const pairs = (instruction,objects,keys,count,same=[],different=[]) =>
  r('pairs',instruction,'Выбери две карточки и сравни их по признакам из подсказки.',{objects,keys,count,same,different});
const build = (instruction,target=null,keys=traits,start=base) =>
  r('builder',instruction,'Меняй признаки по очереди. Смотри, как меняется предмет.',{target,keys,start});
const group = (instruction,objects,groups) =>
  r('group',instruction,'Возьми один предмет и спроси себя, для чего его используют.',{objects,groups});
const slots = (instruction,objects,targets,keys) =>
  r('slots',instruction,'Выбери карточку, затем подходящее место в витрине.',{objects,slots:targets.map(target=>clues(target,keys))});
const rule = (instruction,objects,options) =>
  r('rule',instruction,'Покажи пальцем признак, который общий у всех.',{objects,options});
const own = (instruction,objects,options,confirm=false) =>
  r('ownRule',instruction,'Сначала выбери правило, затем найди пару с этим общим признаком.',{objects,options,confirm});
const item = (label,art,purposes=[],extra={}) => ({label,art,purposes,...extra});
const task = (type,...rounds) => [type,...rounds];
const forUse=(value,label)=>({key:'purposes',op:'has',value,label});
const cup=item('Чашка','cup',['drink']), glass=item('Стакан','glass',['drink','water']),
  brush=item('Кисточка','paintbrush',['draw']), pencil=item('Карандаш','pencil',['draw']),
  umbrella=item('Зонт','umbrella',['rain']), fan=item('Веер','fan',['cool']),
  bicycle=item('Велосипед','bicycle',['travel']), bus=item('Автобус','bus',['travel']),
  toy=item('Игрушечная машина','car:rose',['play']), car=item('Настоящая машина','car:blue',['travel']),
  spoon=item('Ложка','spoon',['scoop']), fork=item('Вилка','fork',['pierce']),
  bottle=item('Бутылка с крышкой','bottle',['water','store']), jar=item('Банка с крышкой','jar',['water','store']),
  basket=item('Решётчатая корзинка','basket',['carry']), smallBag=item('Маленькая сумка','bag-small',['carry'],{capacity:1}),
  bigBag=item('Большая сумка','bag-big',['carry'],{capacity:3}), apple=item('Яблоко','apple',['eat']);
const usage = (instruction,objects,value,label,all=false,effect=null) =>
  choose(instruction,objects,[forUse(value,label)],'Сначала вспомни цель. Что с этим предметом можно сделать?',all,effect);
const displayObjects=[red,little,triangle,leaf,ruby,spotted,blue,sun,ornate];
const ruleObjects=[red,triangle,c('red','triangle','medium','stripes'),square,little,leaf,moon];
const exact=(instruction,expected)=>r('choose',instruction,'Сравни строение предметов и представь их в этой ситуации.',{
  objects:[{label:'Есть сплошной купол',art:'umbrella',id:'cover'},{label:'Можно обмахиваться',art:'fan',id:'air'}],
  conditions:[{key:'id',value:expected,label:'Укрывает от капель'}],
});

export const research = Object.fromEntries([
  lesson(1,1,'Сравнивать по цвету, форме и размеру.',[
    ['Я нашёл кристаллы! Посмотрим на цвет, форму и размер каждого.',features('Смотрим на три признака',[red,triangle],three)],
    ['Оба кристалла красные и круглые. Один большой, другой маленький.',features('Что совпало?',[red,little],three)],
    ['В паспорте есть подсказки для цвета, формы и размера. Проверим все три.',find('Кого описывает карточка?',[leaf,triangle,ruby],triangle,three)],
  ],[
    task('attributeComparison',pairs('Найди два предмета одного цвета и формы, но разного размера.',[red,blue,little,triangle],three,2,[color,shape],[size])),
    task('attributeMatching',find('Выбери маленький синий треугольник.',[little,leaf,triangle,moon],triangle,three)),
    task('attributeComparison',features('Отметь признаки, которые совпадают.',[red,little],three)),
    task('attributeComparison',r('compare','Найди предмет, который отличается от образца только цветом.','Форма и размер должны совпасть.',{objects:[red,blue,square,little],reference:red,keys:[shape,size],count:2,different:[color]})),
    task('attributeMatching',slots('Коллекция исследователя. Заполни шесть мест по карточкам.',displayObjects,[triangle,red,leaf,spotted,ruby,blue],three)),
  ]),
  lesson(1,2,'Учитывать четвёртый признак — узор.',[
    ['У кристалла могут быть полоски, крапинки или совсем гладкая поверхность.',features('Сравни узоры',[goldRound,spotted],four,true)],
    ['Эти кристаллы одинаковы по цвету, форме и размеру. Отличается узор.',features('Три сходства',[goldRound,spotted],four)],
    ['Проверим цвет, форму, размер и в конце узор. Вот нужный кристалл.',find('Проверим четыре признака',[spotted,striped,goldRound],goldRound,four)],
  ],[
    task('attributeMatching',find('Найди большой жёлтый круг с полосками.',[spotted,striped,goldRound,sun],goldRound,four)),
    task('attributeComparison',features('Отметь все совпадающие признаки двух кристаллов.',[goldRound,sun],four)),
    task('attributeComparison',r('compare','Найди отличие только по узору.','Цвет, форма и размер должны остаться такими же.',{objects:[striped,spotted,sun,red],reference:goldRound,keys:three,count:3,conditions:[{key:pattern,op:'not',value:'stripes'}]})),
    task('attributeComparison',compare('Найди предмет, у которого совпали ровно три признака из четырёх.',[blue,goldRound,sun,spotted],goldRound,four,3)),
    task('objectBuilder',...[red,triangle,spotted,sun].map((first,i)=>build('Исследовательский паспорт '+(i+1)+'. Выбери цвет, форму, размер и узор.',null,four,first))),
  ]),
  lesson(1,3,'Проверять пять условий по открытой карточке.',[
    ['В карточке пять признаков. Последняя подсказка показывает, сколько украшений у коробочки.',features('Смотрим на украшения',[ornate,ornateWrong],traits,true)],
    ['Цвет, форма, размер, узор, украшения. Я проверяю каждый пункт по очереди.',find('Сравниваем с карточкой',[ornateWrong,ornate],ornate,traits)],
    ['Нашлась зелёная квадратная коробочка в крапинку с двумя украшениями.',find('Подходящая коробочка',[moon,ornate,ornateWrong,sun],ornate,traits)],
  ],[
    task('attributeMatching',find('Найди предмет по пяти признакам на карточке.',[moon,ornateWrong,ornate,sun],ornate,traits)),
    task('attributeComparison',features('Отметь признак, который отличается от образца.',[ornate,ornateWrong],traits,true)),
    task('attributeComparison',pairs('Найди пару с четырьмя совпадениями из пяти.',[moon,sun,ornateWrong,ornate,red],traits,4)),
    task('objectBuilder',build('Измени один признак, чтобы получить предмет по карточке.',ornate,traits,ornateWrong)),
    task('objectBuilder',...[ornate,moon,sun].map((target,i)=>build('Лаборатория точных копий. Собери предмет '+(i+1)+' по пяти подсказкам.',target))),
  ]),
  lesson(1,4,'Выделять сходство по назначению.',[
    ['Чашка и стакан выглядят по-разному. Из обоих можно пить.',usage('Что подходит для питья?', [cup,pencil,glass],'drink','Можно пить',true)],
    ['На автобусе ездит много людей. На велосипеде едет один. Оба помогают добраться до места.',usage('Что помогает передвигаться?',[bus,brush,bicycle],'travel','Передвижение',true)],
    ['Общие цвет и форма для этой игры не нужны. Важно, для чего предмет пригодится.',usage('Чем можно рисовать?',[pencil,cup,brush],'draw','Рисование',true)],
  ],[
    task('functionalComparison',usage('Выбери предмет для той же цели, что и чашка.',[pencil,glass,bicycle],'drink','Как у чашки')),
    task('functionalComparison',usage('Выбери два предмета, которыми можно рисовать.',[basket,pencil,brush,fork],'draw','Рисование',true)),
    task('functionalComparison',usage('Собери всё, на чём можно передвигаться.',[car,toy,bicycle,bus,cup],'travel','Передвижение',true)),
    task('functionalComparison',usage('Что удержит воду в дороге? Выбери закрывающиеся ёмкости.',[bottle,jar,basket,apple],'store','Хранение воды в дороге',true)),
    task('functionalComparison',group('Музей полезных вещей. Заполни четыре витрины по назначению.',
      [cup,bus,brush,bottle,pencil,jar,bicycle,glass],[
        {name:'Для питья',conditions:[forUse('drink','Для питья')]},
        {name:'Для езды',conditions:[forUse('travel','Для езды')]},
        {name:'Для рисования',conditions:[forUse('draw','Для рисования')]},
        {name:'Для хранения воды в дороге',conditions:[forUse('store','Для хранения воды в дороге')]},
      ])),
  ]),
  lesson(1,5,'Замечать различия, важные для конкретной задачи.',[
    ['Настоящая машина перевозит людей. Игрушечная похожа на неё, но нужна для игры.',usage('Что может довезти пассажира?',[toy,car],'travel','Перевезти пассажира',false,'travel')],
    ['У ложки есть углубление. Оно удерживает воду. Между зубцами вилки вода пройдёт.',usage('Чем зачерпнуть воду?',[fork,spoon],'scoop','Зачерпнуть воду',false,'scoop')],
    ['У зонта сплошной купол, который закрывает от дождя. Веер нужен, чтобы обмахиваться.',usage('Что укроет от капель?',[fan,umbrella],'rain','Защита от дождя',false,'rain')],
  ],[
    task('functionalComparison',usage('Чем можно зачерпнуть жидкость?', [fork,spoon],'scoop','Зачерпнуть жидкость',false,'scoop')),
    task('functionalComparison',exact('Какое отличие зонта важно для защиты от дождя?','cover')),
    task('functionalComparison',usage('Что предназначено для рисования?',[brush,umbrella],'draw','Рисование',false,'draw')),
    task('functionalComparison',choose('Большой свёрток шириной в три деления. В какую сумку он войдёт?', [smallBag,bigBag],
      [{key:'capacity',op:'atLeast',value:3,label:'Ширина сумки: не меньше трёх делений'}],'Сравни деления на сумках с шириной свёртка.',false,'carry')),
    task('functionalComparison',
      usage('Мастерская. Помоги жителю доехать до башни.',[toy,bus,fan],'travel','Поездка',false,'travel'),
      usage('Помоги исследователю нарисовать карту.',[cup,pencil,fork],'draw','Рисование',false,'draw'),
      usage('Собери воду в закрывающуюся ёмкость.',[jar,basket,spoon],'store','Хранение воды',false,'store'),
      usage('Укройся по дороге от дождя.',[fan,umbrella,brush],'rain','Защита от дождя',false,'rain'),
      usage('Набери немного воды из стакана.',[spoon,fork,fan],'scoop','Зачерпнуть воду',false,'scoop')),
  ]),
  lesson(1,6,'Выбирать и объяснять основание сравнения.',[
    ['Начнём с цвета. Вот красный круг и красный треугольник. Их форма разная.',pairs('Пара одного цвета',ruleObjects,[color],1)],
    ['Возьмём те же предметы. Красный и синий круг теперь образуют пару по форме.',pairs('Пара одной формы',[red,moon,...ruleObjects.slice(1,-1)],[shape,color],1,[shape],[color])],
    ['Когда правило меняется, можно найти другую подходящую пару.',rule('Что совпало у участников пары?',[red,triangle].map((o,i)=>i?{...o,color:'red'}:o),three)],
  ],[
    task('attributeComparison',pairs('Найди два предмета одинакового цвета.',ruleObjects,[color],1)),
    task('attributeComparison',pairs('Найди пару одинаковой формы, но разных цветов.',ruleObjects,[shape,color],1,[shape],[color])),
    task('attributeComparison',rule('Выбери правило для этой коллекции.',[red,little,moon],three)),
    task('attributeComparison',own('Выбери правило и собери подходящую пару.',ruleObjects,three)),
    task('attributeComparison',own('Большая выставка. Собери пару по цвету и расскажи, как выбирал.',ruleObjects,[color],true),
      own('Теперь собери пару по форме и объясни свой выбор.',ruleObjects,[shape],true),
      own('Собери пару по своему правилу и расскажи о нём.',ruleObjects,three,true)),
  ]),
]);
