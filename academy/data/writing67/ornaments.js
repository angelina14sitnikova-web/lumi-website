import {box,oval,poly,row} from '../../writing67/paths.js';
import {cells,creative,free,moduleLessons,motion,pattern,repeat,symmetry,trace} from './build.js';

const duo=['bar','arc'],trio=['circle','bar','arc'],choices=['bar','arc','oval','circle','wave','hook','loop'];
const arch=pattern('Нарисуй дугу.',['arc'],{scale:2.4});
const arches=pattern('Повтори три дуги по образцу.',repeat(['arc'],3),{copy:true});
const frameGuide=[box(78,75,484,280),box(115,119,410,193)];
const frame=(prompt,names)=>{
  const paths=[...row(names,{left:122,right:518,y:91,scale:.31}),...row(names,{left:122,right:518,y:332,scale:.31})];
  return trace(prompt,paths,{given:frameGuide,tolerance:12});
};
const alternate=pattern('Продолжи узор «линия — дуга», нарисовав два повторения.',repeat(duo,3),{prefix:2});
const three=pattern('Продолжи круг, линию, дугу.',repeat(trio,3),{prefix:3});
const halves=[poly([123,110],[286,110]),poly([147,221],[265,163]),poly([112,325],[260,290])];
const symLines=symmetry('Дорисуй зеркальную половину узора из трёх линий.',halves);
const symCells=cells('Восстанови зеркальное расположение четырёх цветных клеток.',
  ['R....R','.G..G.','..BB..','Y....Y'],{sample:false,mirror:true});
const symArches=symmetry('Дополни симметричный орнамент из дуг.',[oval(172,162,94,83,180,360),oval(172,312,77,65,180,360)]);
const symSix=symmetry('Воспроизведи шесть элементов зеркальной половины.',
  [...row(['oval','bar','arc'],{left:32,right:295,y:125,scale:.8}),...row(['loop','short','wave'],{left:32,right:295,y:302,scale:.8})],{tolerance:19});
const carpet=free('Укрась противоположные края ковра. Повтори свой рисунок зеркально.',
  {axis:true,given:frameGuide,areas:[box(77,76,108,279),box(455,76,108,279)]});
const demo=(a,b,c)=>[motion(a[0],a[1]),motion(b[0],b[1]),motion(c[0],c[1])];

export const ornaments=moduleLessons(4,[
 [demo(['Посмотри, как рисуется одна дуга.',arch],['Повторим её несколько раз на одной линии.',arches],
   ['Одинаковые элементы складываются в красивую рамку.',frame('Дуги в рамке',repeat(['arc'],4))]),
  [pattern('Нарисуй четыре одинаковые вертикальные линии.',repeat(['bar'],4)),arches,
   pattern('Воспроизведи ряд из четырёх овалов.',repeat(['oval'],4),{copy:true}),
   pattern('Нарисуй четыре одинаковые волны.',repeat(['wave'],4),{copy:true}),frame('Заполни рамку повторяющимися дугами.',repeat(['arc'],5))]],
 [demo(['Начнём с прямой линии и дуги.',pattern('Линия и дуга',duo)],
   ['Повторим их в том же порядке.',pattern('Две пары',repeat(duo,2))],
   ['После второй дуги снова начинается линия.',alternate]),
  [alternate,pattern('Продолжи «овал — вертикальный штрих».',repeat(['oval','bar'],3),{prefix:2}),
   pattern('Восстанови пропущенную петлю.',repeat(['loop','arc'],4),{omit:[0,1,3,4,5,6,7]}),
   pattern('Трижды повтори короткую и длинную линию.',repeat(['short','long'],3),{lined:true}),
   creative('Выбери два элемента и укрась рамку своим орнаментом.',2,3,{choices,frame:true})]],
 [demo(['В этом фрагменте три элемента: круг, линия, дуга.',pattern('Три разных элемента',trio)],
   ['Повторим целый фрагмент дважды.',pattern('Два повторения',repeat(trio,2))],
   ['Рамки показывают, где начинается каждое повторение.',pattern('Границы фрагмента',repeat(trio,3),{segment:3})]),
  [three,pattern('Дважды нарисуй овал, петлю и короткий штрих.',repeat(['oval','loop','short'],2),{copy:true}),
   pattern('Восстанови пропущенный элемент узора «дуга — круг — линия».',repeat(['arc','circle','bar'],3),{omit:[0,1,2,3,5,6,7,8]}),
   pattern('Продолжи орнамент из низкого, среднего и высокого элементов.',repeat(['short','arc','long'],3),{prefix:3,lined:true}),
   creative('Выбери три разных элемента и повтори свою последовательность трижды.',3,3,{choices})]],
 [demo(['Сначала рассмотрим готовую часть.',pattern('Готовая часть',repeat(['arc'],3))],
   ['Найдём порядок коротких и длинных линий.',pattern('Длина штрихов',repeat(['short','long'],3),{segment:2})],
   ['Продолжим орнамент в том же порядке.',pattern('Орнамент',repeat(['oval','arc','short'],3),{prefix:3})]),
  [pattern('Продолжи узор из повторяющихся дуг.',repeat(['arc'],6),{prefix:3}),
   pattern('Дорисуй чередующиеся короткие и длинные линии.',repeat(['short','long'],4),{prefix:4,lined:true}),
   trace('Продолжи зигзаг по клеткам.',[poly([268,297],[320,245],[372,297],[424,245],[476,297],[528,245],[580,297])],
     {uniformGrid:52,given:[poly([60,297],[112,245],[164,297],[216,245],[268,297])]}),
   pattern('Дорисуй овалы, дуги и штрихи.',repeat(['oval','arc','short'],3),{prefix:3}),
   pattern('Заверши орнамент из четырёх элементов.',repeat(['bar','oval','wave','arc'],3),{prefix:8})]],
 [demo(['Вертикальная линия делит рисунок пополам.',{...symLines,lesson:'axis'}],
   ['Справа появляется такая же половина, как в зеркале.',symArches],
   ['Перенесём отражение на клетки. Расстояния до середины одинаковые.',symCells]),
  [symLines,symCells,symArches,symSix,free('Нарисуй вокруг Луми цветочную рамку. Повтори цветы по обе стороны зеркально.',
   {axis:true,lumi:true,given:frameGuide,areas:[box(79,75,135,280),box(426,75,135,280)]})]],
 [demo(['Выберем два элемента для своего узора.',pattern('Дуга и волна',['arc','wave'])],
   ['Повторим их в одном порядке и чередуем цвета.',pattern('Выбираем порядок',repeat(['arc','wave'],3),{colored:true})],
   ['Повторения украсят края страницы.',frame('Страница мастера',repeat(['arc','oval'],3))]),
  [creative('Выбери два элемента для повторяющегося узора.',2,3,{choices}),
   creative('Создай орнамент из трёх разных элементов.',3,2,{choices}),
   creative('Нарисуй повторяющийся узор внутри полосы.',2,3,{choices,lined:true}),
   carpet,creative('Оформи страницу своим орнаментом. Выбери линии, дуги или овалы и подбери цвета.',3,3,{choices,frame:true,colors:true})]],
]);
