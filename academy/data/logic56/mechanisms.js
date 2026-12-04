import {lesson,round as r} from './builders.js';
import {commands} from '../../logic56/robot-model.js';
const task=(type,...rounds)=>[type,...rounds];
const step=(id,label,art)=>({id,label,art});
const hand=[
 step('wet','Намочить руки','wet-hands'),step('soap','Намылить руки','soap-hands'),
 step('rinse','Смыть мыло','rinse-hands'),step('dry','Вытереть руки','dry-hands'),
];
const build=[
 step('base','Поставить широкий кубик','tower-base'),step('mid','Поставить средний кубик','tower-mid'),
 step('top','Поставить маленькую вершину','tower-top'),
];
const gift=[
 step('open','Открыть коробку','container:gold:big:open'),step('inside','Положить подарок внутрь','gift-open'),
 step('close','Закрыть коробку','gift-closed'),step('bow','Повязать ленту','gift-bow'),
];
const toy=[
 step('frame','Подготовить лист бумаги','paper-frame'),step('cut','Сложить кораблик','paper-fold'),
 step('decorate','Нарисовать флаг','paper-flag'),step('float','Пустить кораблик в воду','sailboat'),
];
function story(text,original,options={}){
 const objects=[...original].reverse(), before=original.slice(1).map((obj,i)=>[original[i].id,obj.id]);
 const template=original.map((_,i)=>objects.length-i-1);
 return r('sequence',text,'Найди то действие, без которого следующий шаг ещё нельзя выполнить.',
   {objects,before,template,...options});
}
const simple=(width,height,start,goal,options={})=>({width,height,start,goal,...options});
const route=(text,map,example,options={})=>r('robot',text,'Посмотри на клетку старта и цель. Пройди маршрут по одной команде за раз.',
  {map,example,mode:'robot',...options});
const R='right',U='up',L='left',D='down',T='take',P='put',A='activate';
const right3=simple(4,3,4,7), right4=simple(5,3,10,14), bend=simple(4,3,8,2,{walls:[5]}),
  gate=simple(4,3,8,3,{walls:[5,9],keys:{4:'gold'},doors:{2:'gold'},needKeys:['gold']}),
  delivery=simple(4,3,8,3,{walls:[5],items:{9:'amber'},deliveries:{3:'amber'}}),
  second=simple(4,3,8,3,{walls:[5],items:{9:'amber',2:'jade'},deliveries:{10:'amber',3:'jade'}}),
  activate=simple(4,3,8,2,{switches:[4],needActivated:[4]});
const connect=(text,sets)=>r('commandMatch',text,'Вспомни, какое действие обозначает значок. Стрелка показывает направление на экране.',
  {objects:sets.map(key=>({id:key,label:commands[key],art:'command-'+key})),options:sets.slice().reverse()});
export const mechanisms=Object.fromEntries([
 lesson(4,1,'Расставлять взаимосвязанные действия в порядке выполнения.',[
   ['Сначала намочим руки, намылим, смоем мыло и вытрем.',story('Порядок мытья рук',hand)],
   ['Чтобы смыть мыло, сначала нужно намылить руки. А вытирать руки пора после ополаскивания.',story('Что раньше?',hand,{pick:'first'})],
   ['Для башни сначала ставлю основание, потом середину, затем вершину.',story('Соберём игрушку',build)],
 ],[
   task('sequenceOrdering',story('Расставь три картинки: собери башню.',build)),
   task('sequenceOrdering',story('Найди первое действие при мытье рук.',hand,{pick:'first'})),
   task('sequenceOrdering',story('Найди последнее действие перед тем, как подарок можно вручить.',gift,{pick:'last'})),
   task('sequenceOrdering',story('Восстанови порядок мытья рук.',hand)),
   task('sequenceOrdering',story('Город правильных действий. Подготовь подарок.',gift),
     story('Собери бумажный кораблик и пусти его в воду.',toy)),
 ]),
 lesson(4,2,'Планировать три действия для достижения цели.',[
   ['Наша цель — собрать игрушечную башню. Выберем детали для основания, середины и вершины.',story('Цель: башня',build)],
   ['Расставлю три карточки по порядку, чтобы помощник понял, что делать.',story('План из трёх действий',build)],
   ['Проверим план: снизу стоит большой кубик, сверху маленькая вершина.',story('Исполним план',build)],
 ],[
   task('sequenceOrdering',story('Составь план сборки башни из трёх блоков.',build)),
   task('algorithmBuilder',route('Поставь три команды, чтобы помощник дошёл до цели.',right3,[R,R,R],{moves:3})),
   task('sequenceOrdering',story('Собери инструкцию, чтобы положить подарок в коробку и закрыть её.',gift.slice(0,3))),
   task('sequenceOrdering',story('Найди пропущенное действие в плане башни.',build,{pick:'gap',gap:1})),
   task('algorithmBuilder',route('Мастерская трёх шагов. Дойди до флажка, сделав три шага.',simple(3,3,6,1),[U,U,R],{moves:3}),
     route('Возьми кристалл и дойди до соседней клетки за три команды.',simple(3,3,3,5,{items:{4:'amber'},needCarrying:'amber'}),[R,T,R],{moves:3})),
 ]),
 lesson(4,3,'Планировать четыре действия.',[
   ['Перед нами четыре шага: от листа бумаги до кораблика на воде.',story('План кораблика',toy)],
   ['Первая карточка — лист бумаги. Дальше сложим кораблик, добавим флаг и спустим его на воду.',story('Карточки плана',toy)],
   ['Проверим путь помощника с четырьмя стрелками: он доходит до цели клетка за клеткой.',route('План в действии',right4,[R,R,R,R],{moves:4})],
 ],[
   task('sequenceOrdering',story('Собери инструкцию из четырёх действий для подарка.',gift)),
   task('sequenceOrdering',story('Расположи четыре действия для кораблика.',toy)),
   task('sequenceOrdering',story('Какой шаг пропущен в плане подготовки подарка?',gift,{pick:'gap',gap:2})),
   task('algorithmBuilder',route('Проложи маршрут из четырёх перемещений.',bend,[U,U,R,R],{moves:4})),
   task('algorithmBuilder',route('Механическая фабрика. Направь помощника вдоль дорожки четырьмя командами.',right4,[R,R,R,R],{moves:4}),
     route('Сделай четыре шага к выходу с другой стороны.',simple(4,4,15,5,{walls:[11]}),[L,L,U,U],{moves:4})),
 ]),
 lesson(4,4,'Читать схему команд слева направо.',[
   ['Стрелка показывает направление на экране. Вверх — к верхнему краю поля.',route('Стрелки шагают',simple(3,3,7,3),[U,L],{locked:true} )],
   ['Взять и положить — разные знаки. Возьмём кристалл здесь и положим в нужном месте.',route('Взять и положить',simple(3,2,3,5,{items:{4:'amber'},deliveries:{5:'amber'}}),[R,T,R,P],{locked:true})],
   ['Читаю команды от первой к последней и проверяю каждый шаг на поле.',route('Читаем слева направо',right3,[R,R,R],{locked:true})],
 ],[
   task('algorithmExecution',connect('Соедини каждый знак с действием.',[U,D,L,R,T,P])),
   task('algorithmExecution',route('Выполни две стрелки и проверь, куда пришёл помощник.',simple(3,3,7,5),[U,R],{locked:true})),
   task('algorithmExecution',route('Выполни три команды. Помощник должен взять кристалл.',simple(3,3,6,4,{items:{7:'jade'},needCarrying:'jade'}),[R,T,U],{locked:true})),
   task('algorithmExecution',r('robotPrediction','Покажи клетку, где помощник окажется после четырёх перемещений.',
     'Веди пальцем по клеткам. Помощник начнёт там, где стоит сейчас.',{map:bend,example:[U,U,R,R]})),
   task('algorithmExecution',route('Пульт управления. Дойди по первой схеме.',simple(4,3,5,10),[L,D,R,R],{locked:true}),
     route('Запусти схему получения и доставки кристалла.',delivery,[R,T,R,U,U,R,P],{locked:true})),
 ]),
 lesson(4,5,'Находить причину ошибки в плане и повторно проверять исправление.',[
   ['Помощник направился в стену. Посмотрим, какая команда привела его к препятствию.',route('Ищем препятствие',bend,[U,U,R,R],{preset:[U,R,U,R],demoRun:[U,R,U,R]})],
   ['Проблема на второй команде. С этой клетки можно идти вверх.',route('Увидим место ошибки',bend,[U,U,R,R],{preset:[U,R,U,R],demoRun:[U,R,U,R]})],
   ['Поменяю вторую стрелку. Запускаю программу ещё раз, и помощник доходит до цели.',route('Исправили и повторили',bend,[U,U,R,R])],
 ],[
   task('sequenceOrdering',story('Исправь порядок действий при упаковке подарка.',gift,{preset:[3,1,2,0]})),
   task('algorithmDebugging',route('Замени неверную стрелку.',bend,[U,U,R,R],{preset:[U,R,R,R],moves:4})),
   task('algorithmDebugging',route('Добавь команду, которой не хватает до флажка.',right3,[R,R,R],{preset:[R,R],moves:3})),
   task('algorithmDebugging',route('Убери лишнюю команду. Помощник должен дойти до флажка.',right3,[R,R,R],{preset:[R,R,R,R],moves:3})),
   task('algorithmDebugging',route('Бюро ремонта. Помощник должен встать на кнопку и нажать её, а потом дойти к выходу.',activate,[U,A,U,R,R],{preset:[U,U,A,R,R]}),
     route('Теперь почини маршрут с препятствием.',bend,[U,U,R,R],{preset:[R,U,U,R]})),
 ]),
 lesson(4,6,'Планировать, исполнять и проверять программу доставки.',[
   ['Нужно принести кристалл. Найдём его на карте и выберем цель.',route('Ищем кристалл',simple(4,3,8,9,{items:{9:'amber'}}),[R])],
   ['Стена мешает идти прямо. Обойдём стену и доберёмся до кристалла.',route('Строим план с препятствием',bend,[U,U,R,R])],
   ['На клетке с кристаллом я беру его, а возле флажка кладу. Теперь доставка выполнена.',route('Доставим кристалл',delivery,[R,T,R,U,U,R,P])],
 ],[
   task('routePlanning',route('Составь маршрут до кристалла.',simple(4,3,8,2,{walls:[5],items:{2:'amber'}}),[U,U,R,R])),
   task('algorithmBuilder',route('Добавь команду, чтобы взять кристалл.',simple(4,3,8,2,{walls:[5],items:{2:'amber'},needCarrying:'amber'}),[U,U,R,R,T],{preset:[U,U,R,R]})),
   task('algorithmBuilder',route('Принеси кристалл на клетку с флажком и положи его.',delivery,[R,T,R,U,U,R,P])),
   task('algorithmDebugging',route('Проверь свой план. Если помощник встретит стену, поправь маршрут.',gate,[U,U,R,R,R])),
   task('algorithmBuilder',route('Большая доставка. Отнеси янтарный кристалл на клетку с первым знаком, а зелёный — к выходу.',second,[R,T,R,P,U,U,T,R,P])),
 ]),
]);
