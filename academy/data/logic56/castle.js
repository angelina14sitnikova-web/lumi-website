import {moduleLessons,scene as s,task as t,pick} from './builders.js';
const base=(type,prompt,validationRule)=>({type,prompt,validationRule,objects:[],conditions:[],responseMode:validationRule});
const puzzle=(source,columns,rows,showSample=true,prompt='Размести фрагменты на своих местах.')=>({
 ...base('jigsawPuzzle',prompt,'puzzle'),source,columns,rows,showSample,
 acceptedAnswers:Array.from({length:columns*rows},(_,i)=>i),
});
const missing=(source,columns,rows,holes)=>({...puzzle(source,columns,rows,false,'Восстанови недостающие фрагменты.'),
 type:'missingFragment',fixed:Array.from({length:columns*rows},(_,i)=>i).filter(i=>!holes.includes(i)),
 tray:[...holes,...(holes.length===1?[holes[0]===0?1:0]:[])]});
const p=(kind,x,y,angle=0)=>({kind,x,y,angle});
const composition=(type,prompt,parts,target,extra={})=>({...base(type,prompt,'composition'),width:4,height:3,parts,target,acceptedAnswers:[target],...extra});
const square=composition('shapeComposition','Сложи квадрат из двух треугольников. Один треугольник нужно повернуть.', ['triangle','triangle'],[p('triangle',1,1),p('triangle',1,1,2)]);
const rectangle=composition('shapeComposition','Сложи прямоугольник из двух квадратов.', ['square','square'],[p('square',1,1),p('square',2,1)]);
const house=composition('shapeComposition','Собери домик. Поставь треугольную крышу над квадратом.', ['square','roof'],[p('square',1,1),p('roof',1,0)]);
const boat=composition('shapeComposition','Собери лодку из основания и двух парусов.', ['triangle','rect','triangle'],[p('triangle',1,0),p('rect',1,1),p('triangle',2,0,3)]);
const four=composition('equalPartition','Соедини четыре одинаковых квадрата в большой квадрат.', ['square','square','square','square'],
 [p('square',1,0),p('square',2,0),p('square',1,1),p('square',2,1)]);
const rotation=(prompt,initialAngle,quarters,figure='corner')=>({...base('mentalRotation',prompt,'rotation'),figure,initialAngle,quarters,
 variants:[{angle:(initialAngle+quarters)%4,mirror:true},{angle:initialAngle,mirror:false},{angle:(initialAngle+quarters)%4,mirror:false}]});
const line=(shape,name,vertical,offset=.5,quarter=false)=>({id:name,name,shape,color:'gold',symbol:quarter?'⊞':vertical?'│':'─',offset,quarter});
const cuts=(shape,quarters=false)=>pick('equalPartition',quarters?'Выбери деление на четыре равные части.':'Выбери линию, делящую фигуру на равные половины.',[
 line(shape,'Линия у края',true,.24),line(shape,'Линия через середину',true),line(shape,'Крест через середину',false,.5,true)],
 quarters?'Крест через середину':'Линия через середину');
const free=composition('shapeBuilder','Создай композицию из фигур. Покажи, что получилось.', ['square','rect','roof','triangle'],
 [p('square',0,1),p('rect',1,1),p('roof',0,0),p('triangle',2,0)],{free:true});
const painted=puzzle('world-5',2,2);
export const castle=moduleLessons(5,[
 ['Собирать целое изображение из четырёх, шести и восьми реальных фрагментов.',[
  s('Посмотри на картину в витражном зале. Заметь края и крупные детали.',painted),
  s('Картина разделилась на четыре фрагмента.',puzzle('world-3',2,2)),
  s('Совместим края и соединим рисунок.',painted),
 ],t('Четыре части',painted),t('Шесть частей',puzzle('world-4',3,2)),
 t('Внешний контур',puzzle('world-2',2,2,false)),t('Восемь частей',puzzle('world-6',4,2)),
 t('Мозаичная галерея',puzzle('world-1',2,2),puzzle('world-7',3,2),puzzle('world-8',4,2))],
 ['Искать фрагмент по рисунку и положению в картине.',[
  s('В витраже осталось пустое место.',missing('world-5',2,2,[1])),
  s('Сравниваем, как линии и цвет продолжаются за краем отверстия.',missing('world-3',3,2,[2])),
  s('Подходящий фрагмент делает картину цельной.',missing('world-4',3,2,[3])),
 ],t('Простой фрагмент',missing('world-5',2,2,[1])),t('По рисунку',missing('world-3',3,2,[2])),
 t('Края фрагмента',missing('world-4',3,2,[3])),t('Два пропуска',missing('world-7',4,2,[1,5])),
 t('Тайны старинных витражей',missing('world-6',4,2,[3,6]),missing('world-8',4,2,[2,7]))],
 ['Заполнять силуэт геометрическими деталями.',[
  s('Два треугольника складываются в квадрат, если совместить косые стороны.',square),
  s('Два одинаковых квадрата вместе образуют прямоугольник.',rectangle),
  s('К треугольной крыше добавим квадратное основание. Получился домик.',house),
 ],t('Квадрат из треугольников',square),t('Два квадрата',rectangle),t('Домик',house),
 t('Кораблик',boat),t('Геометрическая мастерская',boat,four)],
 ['Выделять две или четыре одинаковые части целого на наглядных фигурах.',[
  s('Линия через середину круглого пирога даёт две одинаковые половины.',cuts('circle')),
  s('Две равные части совпадают при наложении. Соберём из половин квадрат.',square),
  s('У квадрата можно сделать четыре одинаковые части. Смотри, как они складываются вместе.',four),
 ],t('Две одинаковые части',cuts('circle')),t('Соедини половины',square),
 t('Деление прямоугольника',cuts('rectangle')),t('Четыре квадрата',four),
 t('Сказочная кондитерская',cuts('circle',true),cuts('square',true),cuts('rectangle'))],
 ['Предсказывать вид фигуры после поворота.',[
  s('У уголка есть длинная сторона и выемка. Запомним, где они сейчас.',rotation('Посмотри на уголок.',0,1)),
  s('Повернём фигуру на четверть оборота и посмотрим, куда сдвинется выемка.',rotation('Выбери положение.',1,1)),
  s('Поворот меняет положение, а размер и форма сохраняются.',rotation('Повернём на половину оборота.',2,2)),
 ],t('Повёрнутая копия',rotation('Выбери копию после четверти оборота.',0,1)),
 t('Подходящая деталь',rotation('Укажи поворот, который подойдёт к соседнему краю.',1,2)),
 t('Предскажи поворот',rotation('Куда переместится выемка после четверти оборота?',2,1)),
 t('Поворот и сборка',square),t('Зал вращающихся мозаик',rotation('Выбери положение, затем нажми «Повернуть и сравнить».',3,1),rotation('Проверь, как выглядит квадрат после поворота.',0,1,'square'))],
 ['Создавать и преобразовывать геометрические композиции.',[
  s('Выберем несколько деталей для общего силуэта.',boat),
  s('Поворачиваем детали, чтобы их стороны совпали с контуром.',square),
  s('Две равные детали можно поменять местами, если они по-прежнему покрывают силуэт.',rectangle),
 ],t('Цветной образец',house),t('Одноцветный силуэт',boat),t('Поверни деталь',square),
 t('Другой способ',rectangle),t('Мастерская реставратора',free)],
]);
