import {define, figure, item, lesson, order, pick, scene, select, word} from './build.js';

const f=figure;
const key=(color,size='medium',head='circle')=>item('key','Ключ',{color,size,head});
const chest=(color,lock,mark,striped=false)=>item('chest','Сундук',{color,lock,mark,striped});
const house=(color,roof,windows,windowShape='square',door='red')=>item('house','Домик',{color,roof,windows,windowShape,door});
const robot=(color,shape,eyes)=>item('robot','Робот',{color,shape,eyes});
const keys=[key('blue','small'),key('blue','big'),key('red','big'),key('green','small')];
const manor=[house('green','triangle',2),house('blue','triangle',2),house('green','circle',1),house('red','circle',2)];
const shapes=[f('blue','circle','small'),f('blue','square','big'),f('red','circle','big'),
  f('yellow','triangle','small'),f('green','square','small'),f('yellow','star','small'),f('blue','star','small'),f('red','square','big')];
const colorShape=(color,shape,size)=>[f(color,shape,size),f('green',shape,size),f(color,'square',size),
  f(color,shape,size==='big'?'small':'big'),f('violet','triangle','medium')];
const goodKey=pick('Найди большой синий ключ.',keys,entry=>entry.color==='blue'&&entry.size==='big',
  'Отложи не синие ключи. Подходит только большой ключ.',{eliminate:true});
const show=(text,items,kind='line',props={})=>scene(text,kind,{items,...props});
const glow=(text,items,accepted,traits)=>show(text,items,'filter',{accepted,traits});
const choose=(prompt,items,rules,all=false)=> (all?select:pick)(prompt,items,
  entry=>rules.every(([prop,value,invert])=>invert?entry[prop]!==value:entry[prop]===value),
  'Сверяй с условием по одному признаку. Убери то, что ему не подходит.');
const fox=word('Лисёнок','fox'), rabbit=word('Зайчик','rabbit'), bear=word('Медвежонок','bear');
const cat=word('Котёнок','cat'), mouse=word('Мышонок','mouse'), squirrel=word('Белочка','squirrel'), hedgehog=word('Ёжик','hedgehog');
const ball=word('Мяч','ball'), cube=word('Кубик','block'), book=word('Книга','book');
export const castleTools={key,chest,house,robot,fox,rabbit,bear,cat,mouse,squirrel,hedgehog,ball,cube,book};

export const castle=define(4,[
  lesson([
    glow('Нам нужен синий ключ.',keys,[0,1],['Синий']),
    glow('Добавим условие. Ключ должен быть большим.',keys,[1,2],['Большой']),
    glow('Оба условия выполняет большой синий ключ.',keys,[1],['Синий и большой']),
  ],
  goodKey,choose('Найди маленький круглый камень.',shapes,[['shape','circle'],['size','small']]),
  choose('Найди сундук со звездой и без полосок.',
    [chest('red','gold','star',true),chest('green','gold','moon'),chest('blue','gold','star')],[['mark','star'],['striped',true,true]]),
  choose('Где домик с зелёной крышей и двумя окнами?',manor,[['color','green'],['windows',2]]),
  choose('Собери все жёлтые треугольники.',[...shapes,f('yellow','triangle','big')],[['color','yellow'],['shape','triangle']],true)),
  lesson([
    glow('Первый признак — красный.',colorShape('red','circle','small'),[0,2,3],['Красный']),
    glow('Второй признак — круглый.',colorShape('red','circle','small'),[0,1,3],['Круглый']),
    glow('Проверим все три: красный, круглый, маленький.',colorShape('red','circle','small'),[0],['Красный','Круглый','Маленький']),
  ],
  choose('Найди маленький красный круг.',colorShape('red','circle','small'),[['color','red'],['shape','circle'],['size','small']]),
  choose('Найди большую синюю звезду.',colorShape('blue','star','big'),[['color','blue'],['shape','star'],['size','big']]),
  choose('Найди зелёный домик с круглым окном и красной дверью.',
    [house('green','triangle',1,'circle'),house('green','triangle',1,'square'),house('green','triangle',1,'circle','blue'),
      house('blue','triangle',1,'circle'),house('violet','triangle',2)], [['color','green'],['windowShape','circle'],['door','red']]),
  choose('Выбери жёлтого робота с двумя глазами и квадратным корпусом.',
    [robot('yellow','square',2),robot('yellow','rect',2),robot('blue','square',2),robot('yellow','square',1),robot('red','circle',1)],
    [['color','yellow'],['shape','square'],['eyes',2]]),
  choose('Найди сундук с синей крышкой, золотым замком и луной.',
    [chest('blue','gold','moon'),chest('blue','gold','star'),chest('blue','silver','moon'),chest('red','gold','moon'),chest('yellow','silver','star')],
    [['color','blue'],['lock','gold'],['mark','moon']])),
  lesson([
    glow('Синяя И круглая подходит только одна фигура.',shapes,[0],['Синий И круг']),
    glow('Синяя ИЛИ круглая: хватает хотя бы одного признака.',shapes,[0,1,2,6],['Синий ИЛИ круг']),
    show('Синий круг подходит к обоим правилам.',[shapes[0],shapes[1],shapes[2]],'group',{accepted:[0],traits:['Оба условия','Одно условие']}),
  ],
  choose('Выбери красные круги.',[...shapes,f('red','circle','small')],[['color','red'],['shape','circle']],true),
  select('Выбери красные фигуры или круги.',shapes,entry=>entry.color==='red'||entry.shape==='circle','Хватит хотя бы одного признака.'),
  select('Собери большие или синие предметы.',shapes,entry=>entry.size==='big'||entry.color==='blue','Предмет с двумя признаками тоже подходит.'),
  choose('Выбери маленькие жёлтые предметы.',shapes,[['color','yellow'],['size','small']],true),
  [choose('Собери синие звёзды.',shapes,[['color','blue'],['shape','star']],true),
    select('А теперь выбери всё синее или в форме звезды.',shapes,entry=>entry.color==='blue'||entry.shape==='star','Проверь, выполняется ли хотя бы одно условие.')]),
  lesson([
    show('Найдём фигуры, которые не красные.',[f('red','circle'),f('blue','circle'),f('green','circle')]),
    glow('Красная фигура уходит. Синяя и зелёная остаются.',[f('red','circle'),f('blue','circle'),f('green','circle')],[1,2],['Не красный']),
    glow('Не круглый. Останутся фигуры другой формы.',shapes,[1,3,4,5,6,7],['Не круг']),
  ],
  choose('Выбери не красные фигуры.',shapes,[['color','red',true]],true),
  choose('Выбери все предметы, которые не круглые.',shapes,[['shape','circle',true]],true),
  choose('Выбери маленькие фигуры, которые не жёлтые.',shapes,[['size','small'],['color','yellow',true]],true),
  choose('Найди домик без круглого окна.',[house('blue','circle',1,'circle'),house('green','triangle',1),house('red','triangle',1,'circle')],
    [['windowShape','circle',true]]),
  choose('Выбери фигуры, которые не синие и не квадратные.',shapes,[['color','blue',true],['shape','square',true]],true)),
  lesson([
    show('Сначала рассмотрим все четыре ключа.',keys),
    glow('Нужен синий. Другие цвета пока убираем.',keys,[0,1],['Синий']),
    glow('Ключ не маленький. Остался один.',keys,[1],['Не маленький']),
  ],
  goodKey,
  choose('Найди не красный домик без треугольной крыши.',
    [house('red','circle',1),house('blue','triangle',1),house('green','circle',1)],[['color','red',true],['roof','triangle',true]]),
  pick('Убери птицу и кота. Кто остался?', [cat,word('Птица','bird'),word('Собака','dog')],2,'Прочитай обе подсказки.',{eliminate:true}),
  choose('Подарок не маленький и не синий.',[item('gift-bow','Коробка',{color:'red',size:'small'}),
    item('gift-bow','Коробка',{color:'blue',size:'big'}),item('gift-bow','Коробка',{color:'red',size:'big'})],
    [['size','small',true],['color','blue',true]]),
  [
    choose('Убери жёлтые. Какие остались?', [shapes[3],f('blue','circle','big'),f('red','triangle','big'),shapes[4],shapes[5]],[['color','yellow',true]],true),
    choose('Убери треугольник.',[f('blue','circle','big'),f('red','triangle','big'),shapes[4]],[['shape','triangle',true]],true),
    choose('Убери маленькую фигуру.',[f('blue','circle','big'),shapes[4]],[['size','small',true]]),
  ]),
  lesson([
    show('Каждому зверёнку достанется один подарок.',[fox,rabbit,bear,book,cube,ball],'story'),
    glow('Книга уже выбрана лисёнком. Мяч зайчику не подходит.',[book,cube,ball],[0,1],['Книга — лисёнку','Мяч — не зайчику']),
    show('Лисёнку книга, зайчику кубик, медвежонку мяч.',[book,cube,ball],'group',{accepted:[0,1,2],traits:['Подарки']}),
  ],
  order('Лисёнок выбрал книгу, зайчик не выбрал мяч. Распредели подарки.',[book,cube,ball],
    'После книги у зайчика остаётся кубик.',{slots:[fox,rabbit,bear]}),
  order('Красный дом левее синего. Зелёный правее синего.',[house('red','triangle',1),house('blue','triangle',1),house('green','triangle',1)]),
  order('Зайчик выше котёнка. Котёнок выше мышонка. Расставь сверху вниз.',[rabbit,cat,mouse],
    'Начни с самого верхнего зверёнка.',{vertical:true}),
  choose('Синий и красный сундуки пусты. Найди кристалл.',
    ['red','blue','green'].map(color=>chest(color,'gold','star')),[['color','red',true],['color','blue',true]]),
  order('Белочке — треугольник. Луми не взял круг. Раздай три подарка.',
    [f('yellow','square'),f('violet','triangle'),f('blue','circle')],
    'После треугольника остаются квадрат и круг. Луми берёт квадрат.',{slots:[word('Луми','lumi'),squirrel,hedgehog]})),
]);
