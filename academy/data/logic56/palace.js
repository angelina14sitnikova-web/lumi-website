import {clues,crystal as c} from '../../logic56/model.js';
import {generateRiddle,randomMaze,spatialClueText} from '../../logic56/riddles-model.js';
import {pathToGoal,runProgram} from '../../logic56/robot-model.js';
import {lesson,round as r} from './builders.js';
import {research} from './research.js';
import {archive} from './archive.js';
import {valley} from './valley.js';
import {mechanisms} from './mechanisms.js';
import {mosaics} from './mosaics.js';
import {inventions} from './inventions.js';

const task=(type,...rounds)=>[type,...rounds];
const red=c('red','circle','small'),blue=c('blue','circle','small'),blueBig=c('blue','square','big'),
  amber=c('gold','triangle','big','stripes'),green=c('mint','triangle','small','stripes'),
  redBig=c('red','square','big','stripes'),ruby=c('red','circle','big','stripes');
const gems=[red,blue,blueBig,amber,green,redBig,ruby];
const find=(instruction,objects,conditions)=>r('choose',instruction,
  'Держи карточки перед глазами. Проверь каждое условие отдельно.',{objects,conditions});
const clue=(key,value,label)=>({key,value,label});
const character=(id,label,art,extra={})=>({id,label,art,...extra});
const lumi=character('lumi','Луми','lumi56'),rabbit=character('rabbit','Зайчик','bunny',{of:'зайчика',with:'зайчиком'}),
  fox=character('fox','Лисёнок','fox',{of:'лисёнка',with:'лисёнком'}),owl=character('owl','Совёнок','owl56',{of:'совёнка',with:'совёнком'});
const places=(instruction,objects,relations,rows=1)=>{
  const columns=objects.length/rows;
  const cells=objects.map((_,i)=>[i%columns,Math.floor(i/columns)]);
  return r('spatial',instruction,'Смотри на экран: слева и справа считаем с твоей стороны.',{objects,relations,columns,cells,
    conditions:relations.map(relation=>({key:'position',label:spatialClueText(relation,objects)}))});
};
const room=(label,art,kind,color,position)=>({label,art,kind,color,position});
const rooms=[room('Синий зал с фонарём','lamp:blue','lamp','blue','left'),
  room('Синий зал с витражом','glass:blue','glass','blue','center'),
  room('Жёлтый зал с фонарём','lamp:gold','lamp','gold','right')];
const chest=[{...red,label:'Ларец с круглой печатью',art:'container:rose',kind:'chest',position:'left'},
  {...blueBig,label:'Большой синий ларец',art:'container:blue',kind:'chest',position:'center'},
  {...redBig,label:'Красный ларец с полосками',art:'container:rose',kind:'chest',position:'right'}];
const useful=[{label:'Зелёный карандаш слева',art:'pencil',purpose:'draw',position:'left',color:'mint'},
  {label:'Синяя чашка посередине',art:'cup:blue',purpose:'drink',position:'center',color:'blue'},
  {label:'Кисточка справа',art:'paintbrush',purpose:'draw',position:'right',color:'mint'}];
const easy={width:3,height:3,start:6,goal:2};
const around={width:4,height:3,start:8,goal:3,walls:[5,9]};
const keyMap={...around,keys:{4:'gold'},doors:{2:'gold'},needKeys:['gold']};
const midway={width:4,height:4,start:12,goal:3,walls:[5,6,9],via:[8,2]};
const finalMap={width:5,height:4,start:15,goal:4,walls:[6,8,12,13],keys:{10:'gold'},
  doors:{4:'gold'},via:[10,2],needKeys:['gold']};
const route=(instruction,map,example=pathToGoal(map))=>r('mapRoute',instruction,
  'Коснись соседних клеток, чтобы провести линию. Проверь обязательные точки и ключи.',{map,example});
const finalPath=pathToGoal(finalMap);
const gearStep=runProgram(finalMap,finalPath).visited.indexOf(2);
const finalDelivery={...finalMap,items:{2:'gear'},needCarrying:'gear'};
const carryGear=[...finalPath.slice(0,gearStep),'take',...finalPath.slice(gearStep)];
const reuse=(content,m,l,t,k=0)=>content['logic-56-lesson-'+m+'-'+l].practice[t-1].rounds[k];
export const palace=Object.fromEntries([
 lesson(7,1,'Одновременно применять два наглядных условия.',[
  ['Ищу кристалл, который и красный, и круглый. Карточки останутся рядом.',find('Два условия',gems,clues(red,['color','shape']))],
  ['Сначала отложу те, что не красные. Уже стало проще искать.',find('Выделяем красные',gems,clues(red,['color']))],
  ['Теперь проверю форму. Остались только красные и круглые.',find('Проверяем круг',gems,clues(red,['color','shape']))],
 ],[
  task('constraintPuzzle',find('Найди маленький синий кристалл.',gems,clues(blue,['size','color']))),
  task('constraintPuzzle',find('Выбери круглую фигурку с полосками.',gems,clues(ruby,['shape','pattern']))),
  task('constraintPuzzle',find('Найди большой кристалл, который не красный.',gems,[clue('size','big'),{key:'color',op:'not',value:'red'}])),
  task('constraintPuzzle',find('Выбери комнату с двумя признаками.',rooms,[clue('color','blue'),clue('kind','glass','Есть витраж')])),
  task('constraintPuzzle',generateRiddle(71,1),generateRiddle(710,1),generateRiddle(711,1)),
 ]),
 lesson(7,2,'Проверять три условия, сохраняя подсказки на экране.',[
  ['Мне дали три карточки. Нужен маленький красный круглый кристалл.',find('Три карточки',gems,clues(red,['color','size','shape']))],
  ['Проверю цвет, потом размер. После этого проверю форму.',find('Убираем лишние варианты',gems,clues(red,['color','size','shape']))],
  ['У выбранного кристалла совпали все три признака. Можно открыть замок.',find('Проверим все признаки',gems,clues(red,['color','size','shape']))],
 ],[
  task('constraintPuzzle',find('Найди маленький красный круглый кристалл.',gems,clues(red,['size','color','shape']))),
  task('constraintPuzzle',find('Найди большой синий предмет без полосок.',gems,clues(blueBig,['size','color','pattern']))),
  task('constraintPuzzle',find('Найди нужного персонажа.',[{...lumi,ears:'long',scarf:'blue',tail:'short'},
    {...rabbit,ears:'long',scarf:'no',tail:'short'},{...fox,ears:'short',scarf:'no',tail:'long'}],
    [clue('ears','long','Длинные ушки'),clue('scarf','blue','Голубой шарф'),clue('tail','short','Короткий хвост')])),
  task('constraintPuzzle',find('Определи подходящий ларец.',chest,[clue('size','big'),clue('color','blue'),clue('position','center','Посередине')])),
  task('constraintPuzzle',generateRiddle(721,2),generateRiddle(722,2),generateRiddle(723,3)),
 ]),
 lesson(7,3,'Размещать персонажей по условиям положения.',[
  ['Поставим троих в ряд. Луми будет посередине.',places('Три друга',[lumi,rabbit,fox],[['lumi','between','rabbit','fox']])],
  ['Слева и справа определяем с твоей стороны экрана. Зайчик слева от Луми.',places('Смотрим с твоей стороны',[lumi,rabbit,fox],[['rabbit','left','lumi'],['fox','right','lumi']])],
  ['Две подсказки вместе помогают узнать порядок друзей.',places('Проверим обе подсказки',[lumi,rabbit,fox],[['rabbit','left','lumi'],['fox','right','lumi']])],
 ],[
  task('spatialArrangement',places('Поставь Луми между зайчиком и лисёнком.',[lumi,rabbit,fox],[['lumi','between','rabbit','fox']])),
  task('spatialArrangement',places('Поставь совёнка справа от Луми.',[owl,lumi],[['owl','right','lumi']])),
  task('spatialArrangement',places('Зайчик слева от Луми, лисёнок справа.',[lumi,rabbit,fox],[['rabbit','left','lumi'],['fox','right','lumi']])),
  task('spatialArrangement',places('Расставь четырёх друзей по трём подсказкам.',[lumi,rabbit,owl,fox],
    [['rabbit','left','lumi'],['lumi','left','fox'],['owl','right','fox']])),
  task('spatialArrangement',places('Тайные комнаты. Размести друзей в два ряда.',[owl,rabbit,fox,lumi],
    [['rabbit','above','lumi'],['fox','below','owl'],['rabbit','left','owl']],2),
    places('Поменяй комнаты по новым подсказкам.',[owl,rabbit,fox,lumi],
      [['lumi','above','owl'],['rabbit','below','fox'],['owl','left','rabbit']],2)),
 ]),
 lesson(7,4,'Выделять ключевые признаки словесного описания.',[
  ['Я услышал описание: маленький, синий, круглый. На экране три подсказки к этим словам.',find('Слушаем описание',gems,clues(blue,['size','color','shape']))],
  ['Иногда условие говорит, для чего предмет нужен. Например, кисточка нужна для рисования.',find('Подсказка о назначении',useful,[clue('purpose','draw','Можно рисовать')] )],
  ['Проверю и назначение, и расположение. Кисточка лежит справа.',find('Выделим нужный предмет',useful,[clue('purpose','draw','Можно рисовать'),clue('position','right','Справа')] )],
 ],[
  task('objectDeduction',find('Найди предмет по двум признакам.',gems,clues(amber,['color','shape']))),
  task('objectDeduction',find('Найди предмет по трём признакам.',gems,clues(red,['color','size','shape']))),
  task('objectDeduction',find('Найди предмет, из которого пьют.',useful,[clue('purpose','drink','Можно пить')])),
  task('objectDeduction',find('Найди зелёный предмет для рисования в левой части поля.',useful,
    [clue('color','mint'),clue('purpose','draw','Можно рисовать'),clue('position','left','Слева')])),
  task('objectDeduction',generateRiddle(741,2),generateRiddle(742,3),generateRiddle(743,3)),
 ]),
 lesson(7,5,'Планировать путь с препятствиями и условиями посещения.',[
  ['На карте место старта под помощником. У выхода стоит флажок.',route('Находим старт и выход',easy)],
  ['Стена мешает идти прямо. Обойду её по свободным клеткам.',route('Обходим стену',around)],
  ['Здесь нужно сначала посетить клетку номер один, потом номер два, а затем пойти к выходу.',route('Две точки по порядку',midway)],
 ],[
  task('routePlanning',route('Проведи героя к выходу.',easy)),
  task('routePlanning',route('Обойди препятствия на карте.',around)),
  task('routePlanning',route('Возьми ключ и пройди через дверь.',keyMap)),
  task('routePlanning',route('Зайди в точку один, затем в точку два. Дойди до выхода.',midway)),
  task('routePlanning',route('Лабиринт Великого механизма. Собери ключ, пройди через отмеченные точки и доберись до зала.',finalMap)),
 ]),
 lesson(7,6,'Применять сравнение, классификацию, узоры, геометрию и планирование.',[
  ['Узоры повторяются по правилу. Посмотрю на кусочек и найду место для пропущенной детали.',reuse(valley,3,4,3)],
  ['Сначала запланирую команды для помощника. Затем соберу силуэт из частей.',reuse(mechanisms,4,3,4)],
  ['Сравниваем предположение с результатом модели. Если они различны, проверим ещё раз.',reuse(inventions,6,6,2)],
 ],[
  task('constraintPuzzle',reuse(research,1,3,1),reuse(archive,2,2,3)),
  task('patternCorrection',reuse(valley,3,4,3),reuse(valley,3,5,4)),
  task('algorithmBuilder',reuse(mechanisms,4,5,5)),
  task('shapeComposition',reuse(mosaics,5,6,3)),
  task('constraintPuzzle',generateRiddle(760,3),reuse(inventions,6,6,1),route('Доставь последнюю шестерёнку в центральный зал.',finalDelivery,carryGear)),
 ]),
]);
export const mazeRiddle=(seed,level)=>r('mapRoute','Проложи путь по карте.',
  'Обойди преграды и посети отмеченные клетки в указанном порядке.',randomMaze(seed,level));
