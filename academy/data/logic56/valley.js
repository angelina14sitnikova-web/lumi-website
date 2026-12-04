import {crystal as c} from '../../logic56/model.js';
import {repeated} from '../../logic56/pattern-model.js';
import {lesson,round as r} from './builders.js';

const red=c('red','circle','big'), blue=c('blue','circle','big'), gold=c('gold','triangle','big'),
  redSquare=c('red','square','big'), blueSquare=c('blue','square','big'),
  blueTriangle=c('blue','triangle','big'), green=c('mint','triangle','big'),
  small=c('mint','square','small'), large=c('mint','square','big');
const colors=[red,blue,gold], sameColor=[red,redSquare,c('red','triangle','big')],
  triangles=[blueTriangle,gold,green], vitrail=[red,blue,redSquare,blueSquare], sizes=[small,large,gold];
const bank=[red,blue,redSquare,blueSquare,gold,green];
const AB=[0,1], ABC=[0,1,2], AAB=[0,0,1], ABB=[0,1,1], AABB=[0,0,1,1], ABCD=[0,1,2,3];
const demonstrate='Сначала посмотри на повторяющийся кусочек. Потом проверь места по порядку.';
const task=(type,...rounds)=>[type,...rounds];
function pattern(instruction,objects,block,{copies=2,tail=0,holes=[],error=null,showBlock=false}={}){
  const count=block.length*copies;
  const visible=repeated(block,count+tail);
  const positions=tail?Array.from({length:tail},(_,i)=>count+i):holes;
  for(const index of positions)visible[index]=null;
  if(error){
    const [index,token]=error;
    visible[index]=token;positions.push(index);
  }
  return r('pattern',instruction,demonstrate,{objects,block,visible,positions,showBlock,correction:Boolean(error)});
}
const extend=(text,objects,block,tail=1)=>pattern(text,objects,block,{tail});
const missing=(text,objects,block,holes)=>pattern(text,objects,block,{copies:3,holes,showBlock:true});
const error=(text,objects,block,index,token)=>pattern(text,objects,block,{copies:3,error:[index,token],showBlock:true});
const blockChoice=(instruction,objects,block,choices)=>r('patternBlock',instruction,
  'Посмотри, с чего начинается ряд. Выбери кусочек, который повторяется целиком.',{objects,block,visible:repeated(block,block.length*2),choices});
const build=(instruction,signatures,options={})=>r('patternBuild',instruction,
  'Выложи один кусочек, потом повтори его хотя бы два раза.',{objects:bank,signatures,...options});
export const valley=Object.fromEntries([
  lesson(3,1,'Выделять и продолжать повторяющийся блок из двух элементов.',[
    ['Я чередую красный и синий кристаллы. Красный, синий, красный, синий.',extend('Чередуем два кристалла',colors,AB)],
    ['Один красный и один синий составляют повторяющийся кусочек.',blockChoice('Выделим два элемента',colors,AB,[[1,0],[0,1],[0,2]])],
    ['После двух одинаковых кусочков я добавляю такой же третий.',extend('Делаем третий кусочек',colors,AB,2)],
  ],[
    task('patternContinuation',extend('Добавь следующий кристалл.',colors,AB)),
    task('patternContinuation',extend('Продолжи ряд двумя кристаллами.',triangles,AB,2)),
    task('patternCompletion',blockChoice('Найди повторяющийся кусочек.',colors,AB,[[0,1],[0,2],[1,1]])),
    task('patternCompletion',missing('Вставь пропущенную фигуру.',sameColor,AB,[3])),
    task('patternBuilder',build('Мозаичная тропа. Собери одну дорожку из двух чередующихся деталей.',['01']),
      build('Собери вторую дорожку из двух разных по цвету и форме деталей.',['01'],{twoTraits:true})),
  ]),
  lesson(3,2,'Продолжать повторяющиеся блоки из трёх элементов.',[
    ['Вот три разных кристалла. Повторю их по порядку, и получится узор.',extend('Три разных элемента',colors,ABC,3)],
    ['Выделим кусочек от красного кристалла до жёлтого. Он повторяется целиком.',blockChoice('Найдём тройку',colors,ABC,[[1,2,0],[0,1,2],[0,0,2]])],
    ['В тройке иногда повторяется один элемент. Вот два синих и один жёлтый, а здесь один синий и два жёлтых.',pattern('Посмотрим на тройку с похожими деталями',triangles,ABB,{tail:3,showBlock:true})],
  ],[
    task('patternContinuation',extend('Продолжи узор из трёх разных элементов одной деталью.',colors,ABC)),
    task('patternContinuation',extend('Добавь ещё целый тройной кусочек.',colors,ABC,3)),
    task('patternContinuation',extend('Продолжи узор: два одинаковых, потом другой.',triangles,AAB,2)),
    task('patternContinuation',extend('Продолжи узор: один, потом два одинаковых.',sizes,ABB,2)),
    task('patternCompletion',missing('Мост трёх мелодий. Восстанови первую дорожку.',colors,ABC,[2]),
      missing('Восстанови вторую дорожку.',sizes,AAB,[2,6]),missing('Восстанови третью дорожку.',triangles,ABB,[5,6])),
  ]),
  lesson(3,3,'Замечать повторение цвета, формы и их сочетания.',[
    ['Все фигуры красные. Меняются только формы: круг, квадрат.',extend('Узор из разных форм',sameColor,AB,2)],
    ['Теперь все фигуры треугольные. Меняются только цвета: синий и жёлтый.',extend('Узор из разных цветов',triangles,AB,2)],
    ['Красный круг и синий квадрат отличаются сразу по двум признакам. Вместе они составляют узор.',extend('Меняются форма и цвет',[red,blueSquare,gold],AB,2)],
  ],[
    task('patternContinuation',extend('Продолжи ряд красных кругов и квадратов.',sameColor,AB)),
    task('patternContinuation',extend('Продолжи ряд синих и жёлтых треугольников.',triangles,AB)),
    task('patternContinuation',extend('Какой элемент идёт дальше: красный круг или синий квадрат?',[red,blueSquare,gold],AB)),
    task('patternCompletion',missing('Восстанови узор из четырёх деталей.',vitrail,ABCD,[2,7])),
    task('patternCompletion',missing('Витражная мастерская. Вставь детали, учитывая цвет и форму.',[red,blueSquare,gold],ABC,[0,4]),
      missing('Вставь недостающие детали во второй витраж.',vitrail,ABCD,[0,10])),
  ]),
  lesson(3,4,'Восстанавливать не видимые в ряду элементы.',[
    ['В дорожке пустое место. Посмотрим на повторяющиеся кусочки по краям.',missing('Где пропуск?',colors,AB,[2])],
    ['В каждом кусочке после красного идёт синий. Синим кристаллом заполним промежуток.',missing('Проверим соседние места',colors,AB,[3])],
    ['Теперь два пропуска. Сравним кусочки по одному, чтобы найти обе детали.',missing('Два пропуска',colors,ABC,[0,8])],
  ],[
    task('patternCompletion',missing('Заполни один пропуск в чередующемся ряду.',colors,AB,[2])),
    task('patternCompletion',missing('Заполни пропуск в ряду с тройным кусочком.',colors,ABC,[4])),
    task('patternCompletion',missing('Восстанови два пропуска: два одинаковых, потом другой.',sizes,AAB,[1,5])),
    task('patternCompletion',missing('Восстанови первый кристалл.',triangles,ABB,[0])),
    task('patternCompletion',missing('Разрушенные витражи. Вставь детали в первый витраж.',vitrail,ABCD,[2,11]),
      missing('Почини второй витраж.',triangles,AAB,[1,3]),missing('Почини последний витраж.',colors,AABB,[0,7,10])),
  ]),
  lesson(3,5,'Замечать и исправлять нарушение повторяющегося правила.',[
    ['Сначала посмотрим на правильный ряд: красный, синий и снова красный, синий.',extend('Ровный повтор',colors,AB,2)],
    ['Здесь вместо синего оказался жёлтый. Этот кусочек отличается от соседних.',error('Что нарушило правило?',colors,AB,3,2)],
    ['Заменю жёлтый синим. Остальные места оставлю как есть.',error('Исправим один элемент',colors,AB,3,2)],
  ],[
    task('patternCorrection',error('Найди неправильный кристалл и поставь нужный.',colors,AB,2,2)),
    task('patternCorrection',error('Исправь ошибку в тройном узоре.',colors,ABC,4,0)),
    task('patternCorrection',error('Кристалл какой формы мешает узору? Замени его.',sameColor,AB,3,2)),
    task('patternCorrection',error('У одного треугольника неверный цвет. Исправь.',triangles,AB,1,2)),
    task('patternCorrection',
      error('Ремонт мозаики. Почини первый механизм.',colors,AAB,2,0),
      error('Почини второй механизм.',triangles,ABB,4,0),
      error('Почини третий механизм.',sizes,AABB,7,0),
      error('Почини четвёртый механизм.',colors,ABC,6,2),
      error('Почини последний механизм.',vitrail,ABCD,11,0)),
  ]),
  lesson(3,6,'Задавать собственный блок и повторять его.',[
    ['Из красного круга и синего квадрата получится мой первый блок. Теперь повторю его дважды.',extend('Составим узор из двух элементов',[red,blueSquare,gold],AB,2)],
    ['Для другого узора я выбираю три разных кристалла и сохраняю их порядок.',extend('Составим тройной блок',colors,ABC,3)],
    ['Один кусочек можно повторить сколько угодно раз. Цвет и форму я выбрала в самом начале.',extend('Сделаем длинный орнамент',vitrail,AABB,4)],
  ],[
    task('patternBuilder',build('Создай свой узор из двух разных элементов.',['01'])),
    task('patternBuilder',build('Создай узор из трёх разных элементов.',['012'])),
    task('patternBuilder',build('Выбери: два первых одинаковы или два последних одинаковы.',['001','011'])),
    task('patternBuilder',build('Создай узор, где меняются и цвет, и форма.',['01','012','001','011'],{twoTraits:true})),
    task('patternBuilder',build('Волшебная ткацкая мастерская. Повтори свой кусочек и сохрани узор.',['01','012','001','011','0011','0123'],{named:true})),
  ]),
]);
