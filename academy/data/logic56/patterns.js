import {moduleLessons,scene as s,task as t,crystal as c,ordered,pick} from './builders.js';
import {inferPatterns} from '../../logic56/reasoning.js';
const tiles=[c('r','red'),c('b','blue'),c('y','gold','triangle'),c('q','red','square'),c('u','blue','triangle'),c('v','blue','square'),c('l','gold','circle','small')];
const ids=tiles.map(o=>o.id);
const period=(block,repeats=2)=>Array.from({length:repeats},()=>[...block]).flat();
function edit(type,prompt,block,{extra=1,holes=[],wrong=null}={}){
 const row=period(block,holes.length||wrong?3:2);
 const target=holes.length||wrong?row.slice():row.concat(period(block,extra).slice(0,extra));
 const visible=target.slice();
 if(!holes.length&&!wrong)for(let i=row.length;i<visible.length;i++)visible[i]=null;
 for(const index of holes)visible[index]=null;
 if(wrong)visible[wrong[0]]=wrong[1];
 const known=wrong?visible.map((v,i)=>i===wrong[0]?null:v):visible;
 if(inferPatterns(known,ids,[block.length]).length!==1)throw Error('Неоднозначный узор');
 return ordered(type,prompt,tiles,[target],{row:visible,patternBlock:[...block],validationRule:'pattern-edit',responseMode:'pattern-edit'});
}
const next=(block,extra=1)=>edit('patternContinuation',extra===1?'Добавь следующий элемент.':'Продолжи узор ещё на '+extra+' элемента.',block,{extra});
const missing=(block,...holes)=>edit('patternCompletion','Вставь детали в пустые места.',block,{holes});
const correct=(block,index,value)=>edit('patternCorrection','Найди и замени деталь, которая нарушает повторение.',block,{wrong:[index,value]});
const build=(structure,prompt)=>ordered('patternBuilder',prompt,tiles,[],{structure,validationRule:'pattern-build'});
const block=pick('patternCompletion','Выбери одну группу, которая повторяется целиком.',[{id:'rb',name:'Красный круг, синий круг'},{id:'r',name:'Один красный круг'},{id:'rr',name:'Два красных круга'}],'rb');
export const patterns=moduleLessons(3,[
 ['Выделять короткий повторяющийся блок и продолжать ряд.',[
  s('В долине два кристалла идут друг за другом. Красный круг, синий круг, и снова красный и синий.',next('rb')),
  s('Одна красная и одна синяя деталь вместе составляют повторяющуюся группу.',block),
  s('После синего снова ставим красный. Так дорожка продолжается.',next('rb',2)),
 ],t('Одна деталь',next('rb')),t('Две детали',next('rb',2)),t('Повторяющийся фрагмент',block),
 t('Дорожка фигур',next('qy',2)),t('Мозаичная тропа',next('rv',2),next('yu',2),missing('rb',2))],
 ['Продолжать повторение блоков из трёх элементов.',[
  s('Здесь повторяется тройка. Красный круг, синий круг, жёлтый треугольник.',next('rby')),
  s('Соберём ещё одну такую тройку.',next('rby',3)),
  s('Тройка может начинаться двумя одинаковыми элементами или заканчиваться ими.',next('rrb',3)),
 ],t('После тройки',next('rby')),t('Целая тройка',next('rby',3)),t('Два в начале',next('rrb',3)),t('Два в конце',next('rbb',3)),
 t('Мост трёх мелодий',next('rby',3),next('yyq',3),next('vuu',3))],
 ['Сравнивать меняющиеся форму и цвет в узоре.',[
  s('Цвет одинаковый, а форма меняется. За красным кругом стоит красный квадрат.',next('rq')),
  s('Форма одинаковая, а цвет меняется. Синие треугольники сменяются жёлтыми.',next('uy')),
  s('У этого витража меняются и цвет, и форма.',next('rv',2)),
 ],t('Форма меняется',next('rq')),t('Цвет меняется',next('uy')),t('Цвет и форма',next('rv')),
 t('Четыре детали',next('rbqv',4)),t('Витражная мастерская',next('rbqv',3),missing('ruv',3,5),next('rrvv',4))],
 ['Восстанавливать известный узор по сохранившимся частям.',[
  s('В середине дорожки осталась пустая клетка.',missing('rb',2)),
  s('Прочтём повторяющуюся группу и найдём, что должно стоять в пустом месте.',missing('rby',3)),
  s('Даже два пропуска можно заполнить, если видны другие повторения.',missing('rrb',2,5)),
 ],t('Один пропуск',missing('rb',2)),t('Пропуск в тройке',missing('rby',4)),
 t('Два пропуска',missing('rrb',0,4)),t('Начало дорожки',missing('uy',0)),
 t('Разрушенные витражи',missing('rq',1,3),missing('uyv',0,2),missing('rbqv',2,7))],
 ['Находить отклонение от видимого правила и исправлять его.',[
  s('Посмотри, как повторяются две фигуры.',next('rq')),
  s('В одном месте стоит лишний круг. На этом месте мы ожидали квадрат.',correct('rq',3,'r')),
  s('Поставим правильную деталь и проверим весь ряд слева направо.',correct('rby',4,'q')),
 ],t('Неправильная деталь',correct('rb',3,'r')),t('Исправь тройку',correct('rby',4,'y')),
 t('Перепутана форма',correct('rq',2,'q')),t('Перепутан цвет',correct('uy',5,'u')),
 t('Ремонт мозаичных механизмов',correct('ry',4,'b'),correct('rqv',5,'q'),correct('rrb',7,'b'),correct('rbb',2,'r'),correct('rbqv',8,'v'))],
 ['Придумывать и повторять собственный блок.',[
  s('Выберем два разных элемента и повторим их в том же порядке.',build('AB','Положи две детали, затем повтори блок.')),
  s('Теперь построим блок из трёх разных деталей.',build('ABC','Собери и повтори тройку.')),
  s('Этот блок начинается двумя одинаковыми деталями. Повторим три позиции.',build('AAB','Повтори тройку по правилу.')),
 ],t('Свой узор из двух',build('AB','Собери и повтори блок из двух разных деталей.')),
 t('Свой узор из трёх',build('ABC','Собери и повтори блок из трёх разных деталей.')),
 t('Сдвоенный элемент',build('ABB','Во второй и третьей клетке блока положи одинаковые детали. Повтори блок.')),
 t('Цвет и форма узора',build('ABC','Выбери три разных цвета и формы и повтори блок.')),
 t('Волшебная ткацкая мастерская',build('AABB','Выбери две разные детали. Построй блок из двух одинаковых первых и двух одинаковых вторых, затем повтори его.'))],
]);
