import {by, count, define, evidence, figure, gaps, invent, item, lesson, map, openSort, order, pattern, pick,
  route, scene, select, tiles, venn, word} from './build.js';
import {castleTools} from './castle.js';
import {keyAssembly,mirrorPractice} from './mirror.js';
import {routeScene,stories} from './workshop.js';

const f=figure;
const {key,chest,house,fox,hedgehog,rabbit,squirrel,book,ball,cube}=castleTools;
const basic=[f('blue','circle'),f('blue','square'),f('yellow','triangle')];
const faces=[f('green','square','big'),f('red','circle','big'),f('green','square','small'),f('blue','circle','small'),
  f('red','triangle','small'),f('green','square','big'),f('blue','circle','small'),f('yellow','triangle','big')];
const glyphs=[word('Звезда','star'),word('Луна','moon'),word('Облако','cloud'),word('Круг','circle')];
const show=(text,items,kind='line',props={})=>scene(text,kind,{items,...props});
const route5=(prompt,terrain,props={})=>route(prompt,map(5,5,[1,1],[5,5],terrain),props);
const crystal=(color)=>item('gem','Кристалл',{color});
const lumi=word('Луми','lumi');
const gems=['red','blue','green'].map(crystal);

export const observatory=define(7,[
  lesson([
    show('Собираем фигуры с одинаковым признаком.',faces.slice(0,4),'group',{accepted:[0,2]}),
    show('В центре обручей нужны оба признака.',[faces[1],faces[4],faces[3]],'venn',
      {targets:[1,2,0],traits:['Круги','Красные']}),
    show('Есть и другое верное правило. Сменим его.',faces.slice(0,4),'regroup',{first:[0,2],second:[1,3]}),
  ],
  by('Рассортируй восемь фигур по цвету.',faces,'color',['green','red','blue','yellow']),
  by('Рассортируй те же фигуры по форме.',faces,'shape',['square','circle','triangle']),
  select('Найди все большие зелёные квадраты.',faces,
    entry=>entry.size==='big'&&entry.color==='green'&&entry.shape==='square','Проверь цвет, форму и размер.'),
  venn('Разложи фигуры по обручам «круглые» и «красные».',faces,['Круглые','Красные'],
    entry=>entry.shape==='circle',entry=>entry.color==='red'),
  openSort(faces)),
  lesson([
    show('В числовых рядах можно прибавлять одинаковое число.',tiles([2,4,6],'stone')),
    show('Луна пропала. Сравни повторяющиеся участки.',[...glyphs.slice(0,3),...glyphs.slice(0,3)],'line',{block:3,missing:4}),
    show('Исправляем плитку по образцу. Узоры снова одинаковые.',[basic[0],basic[1],basic[0],basic[1]],'line',{block:2,focus:3}),
  ],
  pattern('Продолжи ряд групп 2, 4, 6.',tiles([2,4,6,8,10],'stone'),[0,1,2,3],[3]),
  gaps('Вставь пропущенную луну.',glyphs,[0,1,2],3,[4]),
  gaps('Исправь ряд «круг, квадрат».',basic,[0,1],3,[3],{3:0}),
  pattern('Продолжи узор из больших и маленьких разноцветных фигур.',
    [f('red','circle','big'),f('blue','square','small'),f('green','circle','small')],[0,1,0,1,0],[4]),
  invent('Придумай узор из трёх фигур и повтори его трижды.',basic,[3],[9])),
  lesson([
    show('У каждого действия в истории своё место.',stories.planting,'story'),
    routeScene('Стрелки ведут Луми по клеткам.',4,4,[1,1],[3,2],['right','up','right']),
    routeScene('Исправим программу, если на пути препятствие.',4,4,[1,1],[3,2],['up','right','right'],{walls:[[2,1]]}),
  ],
  order('Восстанови стадии посадки.',stories.planting),
  order('Восстанови пять картинок из истории с лейкой.',stories.watering,'Посмотри на показанный порядок.',{sample:stories.watering}),
  route('Составь маршрут к кристаллу на поле 4×4.',map(4,4,[1,1],[4,3],{walls:[[2,1]]})),
  route('Исправь одну стрелку, чтобы попасть к цели.',map(4,4,[1,1],[3,1]),
    {moves:2,initial:['right','up'],edit:'replace'}),
  route('Возьми оба кристалла и вернись на старт.',map(4,4,[1,1],[1,1],{collect:[[2,2],[3,4]],walls:[[2,1]]}),{repeat:true})),
  lesson([
    show('У задачи есть три варианта.',[f('red','square'),f('blue','circle'),f('green','square')]),
    show('Не красный. Откладываем красный квадрат.',faces.slice(0,4),'filter',{accepted:[0,2,3]}),
    show('Проверяем оставшийся вариант по всем условиям.',[f('red','square'),f('blue','circle'),f('green','square')],
      'filter',{accepted:[2],traits:['Не красный','Не круглый']}),
  ],
  pick('Найди фигуру, которая не красная и не круглая.',
    [f('red','square'),f('blue','circle'),f('green','square')],2,'Исключи круг и красную фигуру.'),
  pick('Выбери маленькую коробку со звездой.',
    [item('chest','Большая со звездой',{color:'red',mark:'star'}),item('chest','Малая с луной',{color:'green',mark:'moon',size:'small'}),
     item('chest','Малая со звездой',{color:'blue',mark:'star',size:'small'}),item('chest','Большая с луной',{color:'violet',mark:'moon'})],
    2,'Нужны и маленький размер, и звезда.'),
  order('Зайчик получает книгу. Луми не получает мяч. Раздай подарки.',[book,cube,ball],
    'Книга занята. Из оставшегося Луми подходит кубик.',{slots:[rabbit,lumi,squirrel]}),
  pick('Найди домик. Синяя крыша, одно круглое окно, жёлтая дверь.',
    [house('blue','triangle',1,'square','yellow'),house('blue','triangle',1,'circle','yellow'),
     house('red','triangle',1,'circle','yellow'),house('blue','triangle',2,'circle','red')],
    1,'Проверь крышу, окно и дверь.',{sample:[house('blue','triangle',1,'circle','yellow')]}),
  order('Луми слева от лисёнка. Ёжик справа от лисёнка.',[lumi,fox,hedgehog])),
  lesson([
    show('Карта ведёт нас к трём сундукам.',[chest('red','gold','star'),chest('blue','gold','star'),chest('green','gold','star')]),
    show('Разделим задачу на две простые подсказки.',[gems[0],gems[2]],'features',
      {features:['Не красный','Не зелёный'],matches:[0,1]}),
    show('После двух подсказок остался синий сундук.',
      [chest('red','gold','star'),chest('blue','gold','star'),chest('green','gold','star')],'filter',{accepted:[1]}),
  ],
  pick('Кристалл не в красном и не в зелёном сундуке.',
    [chest('red','gold','star'),chest('blue','gold','star'),chest('green','gold','star')],1,'Убери красный и зелёный.'),
  pick('Выбери большой золотой ключ с круглой головкой.',
    [key('yellow','big','square'),key('blue','big','circle'),key('yellow','big','circle'),key('yellow','small','circle')],
    2,'Проверь цвет, размер и головку ключа.'),
  route5('Пройди через отмеченный мост. Обойди закрытые клетки.',{via:[[3,3]],walls:[[2,1],[2,2],[4,3]]}),
  gaps('Восстанови код замка.',glyphs,[1,0,3],3,[2,7]),
  order('Красный левее синего, зелёный правее синего, синий не с краю.',gems)),
  lesson([
    scene('Луми разворачивает карту всех семи островов.','map'),
    show('Вспомним все открытия, которые помогут нам сейчас.',
      ['basket','star','gear','key','triangle','lamp'].map((art,i)=>word(['Классификация','Узоры','Алгоритмы','Условия','Фигуры','Доказательства'][i],art))),
    show('Перед нами пять ворот. За каждыми своё испытание.',
      Array.from({length:5},(_,i)=>item('door','Ворота '+(i+1),{color:['green','yellow','blue','teal','violet'][i]})),'story'),
  ],
  select('Ворота признаков. Найди все маленькие синие круги.',faces,
    entry=>entry.color==='blue'&&entry.shape==='circle'&&entry.size==='small','Круглые фигуры могут отличаться по цвету и размеру.'),
  gaps('Мост закономерностей. Вставь две фигуры и исправь одну ошибку.',
    [f('yellow','star'),basic[0],basic[2]],[0,1,2],3,[1,5,6],{5:0}),
  route5('Лабиринт алгоритмов. Собери оба кристалла и доберись до обсерватории.',
    {collect:[[3,1],[2,4]],walls:[[2,2],[4,3],[4,4]]},{repeat:true}),
  [mirrorPractice,keyAssembly],
  [order('Башня мудрости. Жёлтый левее голубого, фиолетовый правее голубого.',
    ['yellow','cyan','violet'].map(crystal)),
    evidence('Какие подсказки подтверждают расположение?', [['Жёлтый левее голубого','arrow'],
      ['Фиолетовый правее голубого','arrow'],['Голубой правее обоих','arrow']],[0,1],
      'Посмотри, где жёлтый и фиолетовый относительно голубого.')]),
]);
