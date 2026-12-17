import {bezier,linked,move,oval,poly} from '../../writing67/paths.js';
import {creative,moduleLessons,motion,pattern,repeat,trace} from './build.js';

const line=(prompt,names,options={})=>pattern(prompt,names,{lined:true,...options});
const copy=(prompt,names)=>line(prompt,names,{copy:true});
const choices=['bar','slant','arc','oval','left','hook','loop'];
const short=line('Обведи четыре короткие вертикальные палочки.',repeat(['short'],4));
const slants=line('Нарисуй четыре наклонные палочки.',repeat(['slant'],4));
const hooks=line('Обведи четыре палочки с нижним закруглением.',repeat(['hook'],4));
const tails=trace('Добавь нижние закругления к трём палочкам.',[167,320,473].map(x=>
  move(bezier([0,31],[-2,55,15,79,31,34]),x,213)),{given:[167,320,473].map(x=>poly([x,155],[x,244])),lined:true});
const ovalFinish=trace('Дополни незамкнутый овал до замкнутого.',[oval(320,215,95,65,-40,95)],{
  given:[oval(320,215,95,65,95,320)],lined:true});
const pair=trace('Повтори два соединённых петлеобразных элемента.',[linked(['upLoop','downLoop'],75,220,490)],{lined:true,tolerance:22});
const demo=(a,b,c)=>[motion(a[0],a[1]),motion(b[0],b[1]),motion(c[0],c[1])];

export const signs=moduleLessons(6,[
 [demo(['Вертикальная палочка помещается между границами строки.',line('Палочка',['bar'])],
   ['Внизу палочка может плавно закруглиться.',tails],
   ['Палочка и закругление образуют один непрерывный элемент.',line('Крючок',['hook'])]),
  [short,slants,tails,line('Нарисуй ряд «палочка — крючок».',repeat(['bar','hook'],3)),hooks]],
 [demo(['Овал умещается в широкой строке.',line('Овал',['oval'])],
   ['У полуовала с одной стороны остаётся промежуток.',line('Открытая форма',['left'])],
   ['Следи за верхней и нижней границами строки.',line('Овал и полуовал',['oval','right'])]),
  [line('Обведи три овала внутри широкой строки.',repeat(['oval'],3)),ovalFinish,
   copy('Нарисуй три полуовала, открытых вправо.',repeat(['left'],3)),
   copy('Нарисуй три полуовала, открытых влево.',repeat(['right'],3)),
   line('Продолжи строку, чередуя овал и полуовал.',repeat(['oval','left'],4),{prefix:4})]],
 [demo(['Восходящая петля заворачивается в верхней части.',line('Восходящая петля',['upLoop'],{scale:1.55,directed:true})],
   ['Нисходящая петля заворачивается в нижней части.',line('Нисходящая петля',['downLoop'],{scale:1.55,directed:true})],
   ['Соединим две петли спокойным плавным движением.',pair]),
  [line('Обведи широкую восходящую петлю.',['upLoop'],{scale:2.1,directed:true}),
   line('Обведи широкую нисходящую петлю.',['downLoop'],{scale:2.1,directed:true}),pair,
   copy('Скопируй три петли по образцу.',repeat(['loop'],3)),
   trace('Создай плавный узор из петель и соединительных линий.',[linked(['loop','upLoop','loop','downLoop'])],{lined:true,tolerance:19})]],
 [demo(['Сначала внимательно рассмотрим образец.',line('Образец',['slant','hook','oval'])],
   ['Заметим, где верх, где низ и куда наклоняется линия.',line('Высота и наклон',['slant','hook','oval'],{directed:true})],
   ['Теперь повторим рисунок рядом с образцом.',copy('Повторяем',['slant','hook','oval'])]),
  [copy('Скопируй три одинаковые наклонные палочки.',repeat(['slant'],3)),
   copy('Повтори три элемента с нижним закруглением.',repeat(['hook'],3)),
   copy('Скопируй последовательность из трёх овалов.',repeat(['oval'],3)),
   copy('Скопируй ряд полуовалов и коротких палочек.',repeat(['right','short'],3)),
   copy('Скопируй узор из трёх разных элементов, сохранив их порядок.',['hook','oval','slant'])]],
 [demo(['Цветная точка отмечает начало движения.',{...line('Старт',['bar'],{directed:true}),lesson:'start'}],
   ['Стрелка показывает направление, в котором пойдёт карандаш.',line('Стрелка',['oval'],{directed:true,scale:1.5})],
   ['Повторим движение медленно, от точки по стрелкам.',line('Четыре движения',['bar','oval','loop','hook'],{directed:true})]),
  [line('Проведи вертикальную линию сверху вниз.',['bar'],{scale:2.2,directed:true}),
   trace('Проведи горизонтальную линию слева направо.',[poly([88,215],[552,215])],{directed:true,lined:true}),
   line('Обведи овал от отмеченной точки, следуя стрелкам.',['oval'],{scale:2.3,directed:true}),
   line('Проведи петлеобразный элемент в направлении стрелок.',['loop'],{scale:2.2,directed:true}),
   line('Выполни четыре движения по очереди, от первой цветной точки до последней.',['bar','oval','loop','hook'],{directed:true,ordered:true})]],
 [demo(['Вспомним палочку, крючок, овал и петлю.',line('Знакомые движения',['bar','hook','oval','loop'])],
   ['Из этих движений получаются графические комбинации.',line('Декоративная строка',repeat(['bar','bar','hook'],2))],
   ['Похожие движения пригодятся, когда будешь осваивать письмо.',line('Узор мастера',['loop','bar','arc','oval'])]),
  [line('Создай узор из двух палочек и одного крючка.',repeat(['bar','bar','hook'],2)),
   copy('Воспроизведи чередование овала и полуовала.',repeat(['oval','right'],3)),
   copy('Повтори петлю, палочку и дугу.',['loop','bar','arc']),
   copy('Скопируй орнамент из четырёх подготовительных элементов.',['bar','hook','oval','loop']),
   creative('Выбери три разных знакомых элемента для своей декоративной строки.',3,2,{choices,colors:true})]],
]);
