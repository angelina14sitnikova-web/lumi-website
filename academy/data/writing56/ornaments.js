import {define,draw,mirror,free,p,line,ring,arch,rect} from './kit.js';
import {copy} from './maps.js';
const glyphs={
 V:(x,y)=>line(x,y-42,x,y+42), H:(x,y)=>line(x-29,y,x+29,y),
 D:(x,y)=>line(x-25,y+40,x+25,y-40), E:(x,y)=>line(x-25,y-40,x+25,y+40),
 S:(x,y)=>line(x,y-25,x,y+25), L:(x,y)=>line(x,y-52,x,y+52),
 A:(x,y)=>arch(x,y+21,34,52), U:(x,y)=>ring(x,y-21,34,50,Math.PI,-Math.PI),
 O:(x,y)=>ring(x,y,28), o:(x,y)=>ring(x,y,20), Q:(x,y)=>rect(x-25,y-25,50,50),
};
const enumerate=(pattern,length)=>Array.from({length},(_,i)=>pattern[i%pattern.length]);
export function ornament(prompt,pattern,{hidden=2,y=217,vertical=false,gap=false,type='patternContinuation',paper='grid'}={}){
 if(gap)hidden=Math.min(hidden,pattern.length-1);
 const values=enumerate(pattern,(gap?3:2)*pattern.length+(gap?0:hidden));
 const d=vertical?Math.min(68,310/values.length):Math.min(96,513/values.length);
 const points=values.map((key,i)=>{
  const center=vertical?y:71+d*i,scale=Math.min(1,d/80);
  const pts=vertical?glyphs[key](center,57+d*i):glyphs[key](center,y);
  return pts.map(point=>p(center+(point.x-center)*scale,point.y));
 });
 const start=gap?pattern.length:points.length-hidden;
 const indices=Array.from({length:hidden},(_,i)=>start+i);
 return draw(type,prompt,points.filter((_,i)=>indices.includes(i)),{guide:'points',paper,
  samples:points.filter((_,i)=>!indices.includes(i)),tolerance:d<68?19:24,
  pattern:values,patternRule:pattern,missingIndices:indices,
 });
}
const border=(prompt,pattern,options={})=>ornament(prompt,pattern,{type:'borderDrawing',...options});
const copied=(prompt,seed,paper='plain')=>copy(prompt,seed.map((key,i)=>glyphs[key](101+i*(436/Math.max(1,seed.length-1)),213)),{paper,guide:'points',tolerance:23});
const frame=rect(38,42,564,345);
const rug=rect(47,45,546,344);
const corners=[glyphs.A(112,111),glyphs.A(518,111),glyphs.U(112,319),glyphs.U(518,319)];
export const ornaments=define(6,[
 ['Чередовать короткие графические штрихи.',[
  ['Короткий штрих можно повторить несколько раз.',ornament('Вертикальные штрихи',['V'])],
  ['Теперь чередую вертикаль и наклон.',ornament('Вертикаль и наклон',['V','D'])],
  ['После двух коротких штрихов идёт один длинный.',ornament('Два коротких и длинный',['S','S','L'])]],
  [ornament('Нарисуй ряд коротких вертикальных штрихов.',['V'],{hidden:3}),ornament('Продолжи чередование вертикальных и горизонтальных линий.',['V','H']),
   ornament('Продолжи чередование двух наклонов.',['D','E']),ornament('Продолжи узор из двух коротких и одного длинного штриха.',['S','S','L'],{hidden:3}),
   [border('Ткань маленьких штрихов. Закончи первую полосу.',['V','D']),border('Закончи вторую полосу.',['H','V','V'])]]],
 ['Переключаться между прямолинейными и дугообразными движениями.',[
  ['Линия идёт прямо, а дуга изгибается.',ornament('Прямая и дуга',['H','A'])],
  ['После дуги могут повторяться две прямые.',ornament('Три элемента',['A','H','H'])],
  ['В конце продолжу такой же порядок.',ornament('Продолжение',['A','V','U'])]],
  [ornament('Продолжи узор «линия, дуга».',['H','A']),ornament('Продолжи узор «дуга, линия, линия».',['A','H','H'],{hidden:3}),
   ornament('Повтори чередование верхней дуги, линии и нижней дуги.',['A','V','U'],{hidden:3}),
   ornament('Дорисуй пропуски в середине орнамента.',['V','A'],{gap:true,hidden:1}),
   [border('Лента Руны. Продолжи верхнюю ленту.',['A','V','V']),border('Продолжи второй узор из линий и дуг.',['H','U','A'])]]],
 ['Размещать повторяющиеся элементы внутри бордюра.',[
  ['У бордюра есть две заметные границы.',border('Полоса',['V'])],
  ['Между ними помещаются одинаковые дуги.',border('Одинаковые дуги',['A'])],
  ['В полосе можно чередовать разные элементы.',border('Повторяющийся бордюр',['O','V'])]],
  [border('Заполни бордюр короткими линиями.',['V'],{hidden:4}),border('Продолжи бордюр из дуг.',['A'],{hidden:3}),
   border('Продолжи бордюр из кругов и штрихов.',['O','V']),border('Заверши узор внутри полосы.',['H','U','U'],{hidden:3}),
   [border('Рамка волшебной картины. Дополни верхний край.',['V','H'],{y:115}),border('Дополни нижний край.',['H','A'],{y:320}),
    draw('borderDrawing','Добавь повторяющиеся дуги в боковые полосы.',corners,{outlines:[frame],guide:'points'})]]],
 ['Находить повтор и рисовать недостающий элемент.',[
  ['Узор начинается двумя одинаковыми блоками.',ornament('Два блока',['V','O'])],
  ['Следующий элемент можно найти, сравнив соседние блоки.',ornament('Три элемента',['H','O','V'])],
  ['Пропуск в середине тоже можно восстановить по образцу.',ornament('Пропуск',['V','O','A'],{hidden:1,gap:true})]],
  [ornament('Продолжи узор из двух элементов.',['D','A']),ornament('Продолжи последовательность из трёх элементов.',['H','O','U'],{hidden:3}),
   ornament('Восстанови пропуск внутри ряда.',['A','H','V'],{gap:true,hidden:1}),
   ornament('Чередуй маленький и большой круг.',['o','O']),[ornament('Орнамент волшебного станка. Продолжи первый ряд.',['U','A']),
    ornament('Продолжи ряд из квадрата, дуги и штриха.',['Q','A','V'])]]],
 ['Копировать видимые графические образцы.',[
  ['Сначала рассмотрю короткую последовательность.',copied('Три элемента',['V','A','H'])],
  ['Сверяю виды элементов и порядок.',copied('Линия и дуга',['H','U','H','U'])],
  ['Рисую узор на соседнем листе.',copied('Соседняя полоса',['V','O','V','O'],'grid')]],
  [copied('Скопируй узор из трёх элементов.',['V','A','H']),copied('Повтори чередование линий и дуг.',['V','A','V','A']),
   copied('Воспроизведи узор на крупной клетке.',['V','A','O','H'],'grid'),copied('Скопируй полосу из трёх повторений.',['S','D','S','D','S','D']),
   [copied('Альбом орнаментов. Скопируй первый рисунок.',['A','O','U','H']),copied('Скопируй второй рисунок.',['V','D','O','V','D','O'],'grid')]]],
 ['Украшать края и центр композиции.',[
  ['У ковра есть края и центральное поле.',border('Верхний край',['A','V'],{y:117,paper:'rug'})],
  ['У краёв можно повторить узор в одинаковом порядке.',border('Бордюр ковра',['O','H'],{y:310,paper:'rug'})],
  ['В центре разместятся симметричные элементы.',mirror('Середина ковра',[glyphs.A(202,214),glyphs.O(223,303)],{outlines:[rug]})]],
  [border('Дополни верхний бордюр ковра.',['V','O'],{y:118,paper:'rug'}),border('Восстанови нижний бордюр.',['H','U'],{y:318,paper:'rug'}),
   draw('borderDrawing','Укрась левую и правую полосы.',corners,{outlines:[rug],guide:'points'}),
   mirror('Дорисуй симметричные элементы в середине ковра.',[glyphs.O(211,178),glyphs.A(213,264)],{outlines:[rug]}),
   free('Ковёр сказочного королевства. Создай свой узор.',{paper:'rug',demoPaths:corners})]],
]);
