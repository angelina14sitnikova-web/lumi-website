import {moduleLessons,scene as s,task as t,ordered,pick,program} from './builders.js';
import {grid,execute} from '../../logic56/grid.js';
const act=(id,name,art)=>({id,name,art});
const hand=[act('wet','Намочить','water'),act('soap','Намылить','soap'),act('rinse','Смыть пену','hand'),act('dry','Вытереть','towel')];
const tower=[act('first','Широкий блок','block:gold:big'),act('second','Средний блок','block:blue:medium'),act('third','Маленький блок','block:rose:small')];
const parcel=[act('box','Открыть коробку','box'),act('gift','Положить подарок','bear'),act('lid','Закрыть крышку','lid'),act('bow','Повязать ленту','bow')];
const toy=[act('base','Взять основу','body'),act('wheel','Закрепить колёса','wheel'),act('window','Прикрепить кабину','window'),act('roll','Покатить машинку','car')];
const order=(prompt,items,alternates=[])=>ordered('sequenceOrdering',prompt,[...items.slice(1).reverse(),items[0]],
 [items.map(o=>o.id),...alternates]);
const choose=(prompt,items,id)=>pick('sequenceOrdering',prompt,items,id);
const route=(width,height,start,goal,extra={})=>grid(width,height,start,goal,extra);
const editor=(type,prompt,map,solution,extra={})=>{
 if(!execute(map,solution).success)throw Error('Неверный пример программы: '+prompt);
 return program(type,prompt,map,{solution,...extra});
};
const road3=route(4,3,'0,1','2,2',{walls:['1,2']});
const road4=route(5,3,'0,0','2,2',{walls:['1,1','1,0']});
const move2=route(4,3,'1,1','2,0');
const load=route(4,3,'0,1','1,1',{items:{'1,1':'ruby'},holding:'ruby'});
const delivery=route(4,3,'0,1','3,1',{items:{'1,1':'ruby'},delivery:'ruby',walls:['2,0']});
const machine=route(4,4,'0,0','2,2',{walls:['1,0','1,1'],needsActivation:true});
const three=editor('algorithmBuilder','Составь программу из трёх команд движения.',road3,['right','right','down'],{steps:3});
const four=editor('algorithmBuilder','Составь четыре команды до цели.',road4,['down','down','right','right'],{steps:4});
const help=editor('algorithmExecution','Посмотри на схему и запусти её.',move2,['up','right'],{initialProgram:['up','right']});
const carry=editor('algorithmBuilder','Возьми кристалл и доставь его к выходу.',delivery,['right','take','right','right','put']);
const debug=(prompt,initialProgram)=>editor('algorithmDebugging',prompt,road3,['right','right','down'],{initialProgram,steps:3,hint:'Проверь, в какой клетке помощник останавливается.'});
const endGuess=(prompt,map,sequence)=>{
 const result=execute(map,sequence);
 const options=['0,0','1,1',result.state.cell].map((id,i)=>({id:'location-'+i,name:'Клетка '+id,symbol:id}));
 return pick('algorithmExecution',prompt,options,'location-2');
};
export const city=moduleLessons(4,[
 ['Восстанавливать порядок действий по их смыслу.',[
  s('Чтобы вымыть руки, сначала намочим их, потом намылим, смоем пену и вытрем.',order('Проверим порядок.',hand)),
  s('Вытираем руки после того, как смыли пену. Если поменять эти шаги, мыло останется.',choose('Что сначала: смыть или вытереть?',hand,'rinse')),
  s('Сначала нужна основа игрушки. Затем закрепим детали и попробуем прокатить машинку.',order('Соберём игрушку.',toy,[['base','window','wheel','roll']])),
 ],t('Три картинки',order('Расположи картинки: намылить, смыть, вытереть.',hand.slice(1))),
 t('Что сначала',choose('Какое действие первое при мытье рук?',hand,'wet')),
 t('Что в конце',choose('Чем заканчивается мытьё рук?',hand,'dry')),
 t('Четыре этапа',order('Восстанови все четыре действия.',hand)),
 t('Город правильных действий',order('Собери инструкцию для подарка.',parcel),order('Собери инструкцию для игрушки.',toy,[['base','window','wheel','roll']]))],
 ['Составлять три последовательные команды для достижения цели.',[
  s('Строим башню. Снизу нужен самый широкий блок.',order('Построим башню.',tower)),
  s('Три стрелки рассказывают помощнику, как пройти к выходу.',three),
  s('Запустим план и увидим, достиг ли помощник цели.',three),
 ],t('Башня',order('Уложи три блока от широкого к узкому.',tower)),
 t('Три стрелки',three),t('Подарочная коробка',order('Открой коробку, положи подарок и закрой крышку.',parcel.slice(0,3))),
 t('Недостающий шаг',choose('Коробку открыли. Что нужно сделать перед закрытием?',parcel,'gift')),
 t('Мастерская трёх шагов',three,editor('algorithmBuilder','Веди помощника три шага к выходу.',route(4,4,'1,3','3,2'),['right','up','right'],{steps:3}))],
 ['Планировать четыре шага с учётом цели.',[
  s('Для подарка осталось четыре действия, от пустой коробки до ленты.',order('Посмотрим на план.',parcel)),
  s('На карте тоже можно построить план из четырёх шагов.',four),
  s('Помощник исполняет все команды по порядку. Он не проходит сквозь препятствия.',four),
 ],t('Четыре действия',order('Составь инструкцию подготовки подарка.',parcel)),
 t('Сборка по командам',order('Поставь сборку машинки в нужный порядок.',toy,[['base','window','wheel','roll']])),
 t('Пропущенный шаг',choose('Башня стоит на широком блоке. Что поставить на него перед маленьким блоком?',tower,'second')),
 t('Четыре перемещения',four),
 t('Механическая фабрика',four,editor('algorithmBuilder','Проложи четыре шага вокруг угла.',route(4,4,'0,0','2,2',{walls:['0,1']}),['right','right','down','down'],{steps:4}))],
 ['Читать направления по экрану и команды получения предметов.',[
  s('Стрелка вверх двигает помощника к верхнему краю экрана. Стрелка вправо — к правому.',help),
  s('У предмета можно нажать «Взять». В месте доставки — «Положить».',[carry][0]),
  s('Помощник выполняет дорожку слева направо.',editor('algorithmExecution','Запусти готовую дорожку.',load,['right','take'],{initialProgram:['right','take']})),
 ],t('Знак команды',pick('algorithmExecution','Какой знак означает «вправо»?',[{id:'left',symbol:'←'},{id:'right',symbol:'→'},{id:'up',symbol:'↑'}],'right')),
 t('Две стрелки',help),t('Три команды',{...three,type:'algorithmExecution',initialProgram:three.solution}),
 t('Последняя клетка',{...four,type:'algorithmExecution',initialProgram:four.solution}),
 t('Пульт управления',help,{...carry,type:'algorithmExecution',initialProgram:carry.solution})],
 ['Находить сбой и изменять программу.',[
  s('В программе есть неверный шаг. Помощник упирается в препятствие.',debug('Исправим стрелку.',['right','down','right'])),
  s('Отмечаем команду в месте остановки и меняем её, сохраняя остальные шаги.',debug('Найдём лишний шаг.',['right','right','up','down'])),
  s('Запускаем исправленный план и проверяем фактический результат.',three),
 ],t('Не на своём месте',order('Поставь действия мытья рук в нужный порядок.',hand)),
 t('Неверная стрелка',debug('Исправь стрелку, ведущую в препятствие.',['right','down','down'])),
 t('Пропущена команда',debug('Добавь недостающую команду.',['right','right'])),
 t('Лишняя команда',debug('Убери лишнюю команду.',['right','right','up','down'])),
 t('Бюро ремонта алгоритмов',debug('Исправь ошибку у края карты.',['up','right','down']),debug('Исправь путь вокруг препятствия.',['right','down','right']))],
 ['Планировать доставку, проверять шаги и запускать механизм.',[
  s('Помощнику нужно доставить кристалл. Найдём его на карте.',carry),
  s('Составим план движения, взятия и доставки.',carry),
  s('Если путь оказался закрыт, вернём сцену и изменим план.',editor('algorithmBuilder','Включи механизм в целевой клетке.',machine,['down','down','right','right','activate'])),
 ],t('К заданному предмету',editor('routePlanning','Подойди к кристаллу.',{...load,holding:null},['right'],{direct:true})),
 t('Получить кристалл',editor('algorithmBuilder','Подойди и возьми кристалл.',load,['right','take'])),
 t('Доставка',carry),t('Исправь план',{...carry,type:'algorithmDebugging',initialProgram:['right','take','up','right','right','put']}),
 t('Большая доставка',carry,editor('algorithmBuilder','Доставь второй кристалл и включи механизм.',
  {...machine,items:{'0,1':'jade'},delivery:'jade'},['down','take','down','right','right','put','activate']))],
]);
