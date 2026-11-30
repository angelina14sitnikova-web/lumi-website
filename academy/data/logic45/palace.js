import {r,shape,red,blue,square,fields,pick,group,feature,odd,scene,task,lesson,moduleLessons} from './builders.js';
import {model,goal,underAny} from './lab.js';
import {sequence,plantStory,chest,painting,mechanism,carAssembly,swapStory} from './tower.js';
import {puzzle,geometry,houseShapes,car,boat} from './mosaic.js';

const success={success:true};
const keyGoal=goal('Проверь ключ, который подходит к этому замку.',{},success,{key:'round'});
const bridgeGoal=goal('Поставь мостик, который достаёт до обоих берегов.',{},success,{span:'arch'});
const boxGoal=goal('Подбери коробку, в которую целиком помещается медвежонок.',{},success,{size:'big'});
const fitGoal=goal('Проверь деталь в отмеченном отверстии.',{},success,{part:'triangle'});
const toolGoal=goal('Выбери лейку и увлажни сухую почву.',{tool:'can'},{soil:'moist'},{tool:'can',water:'enough'});
const chooseKey=model('lock','Подбери ключ и проверь замок.',[keyGoal]);
const bridge=model('bridge','Проверь, пропустит ли мостик машинку.',[bridgeGoal]);
const box=model('box','Попробуй убрать игрушку в коробку.',[boxGoal]);
const keyGuess=model('lock','Подойдёт ли ключ к замку?', [keyGoal],{guess:'success'});
const bridgeGuess=model('bridge','Выбери мостик, предположи результат и проверь.',[bridgeGoal],{guess:'success'});
const boxGuess=model('box','Выбери коробку. Как думаешь, поместится ли туда игрушка?', [boxGoal],{guess:'success'});
const fitGuess=model('fit','Как думаешь, деталь поместится в форму?', [fitGoal],{guess:'success'});
const pathGuess=model('route','Выбери тропинку. Сможет ли машинка добраться до домика?',[
 goal('Проверь любой открытый маршрут.',{},success,{path:'wood'}),
],{guess:'success',initial:{path:'closed'},showInitialAttempt:true});
const watering=model('plant','Подбери инструмент для ухода за ростком.',[toolGoal],{initial:{tool:'brush'}});
const routes=model('route','Попробуй два пути к домику. На карте появятся оба результата.',[
 goal('Найди первый маршрут к домику.',{},success,{path:'river'}),
 goal('Найди другой маршрут к домику.',{},success,{path:'wood'}),
],{compare:true,distinct:['method']});
const twoBridges=model('bridge','Проверь два разных мостика: арку и широкую доску.',[
 bridgeGoal,{...bridgeGoal,label:'Найди другой мостик.',example:{span:'plank'}},
],{compare:true,distinct:['method']});
const twiceDry=model('rain','Найди два разных укрытия от падающих сверху капель.',[
 underAny,{...underAny,label:'Защити игрушку другим способом.',example:{weather:'rain',shelter:'canopy'}},
],{compare:true,distinct:['method']});
const completeRect=geometry(['rectangle:gold','circle:gray'],[
 {accepts:['rectangle:gold'],area:[11,24,78,51]},
],'Собери прямоугольную мозаичную панель.');
const splitRect=geometry(['square:gold','square:gold','circle:gray'],[
 {accepts:['square:gold'],area:[11,24,39,51]},{accepts:['square:gold'],area:[50,24,39,51]},
],'Собери такую же панель из двух квадратов.');
const twoPanels=r('multiBuild','Собери широкую панель двумя способами. Выбери детали набора.',{
 builds:[{title:'Цельная деталь',icon:'rectangle:gold',round:completeRect},{title:'Две половины',icon:'square:gold',round:splitRect}],
});

const small=shape('circle','red','small');
const clue=pick(small,fields,[red,shape('circle','blue','small'),shape('square','red','small'),small],'Найди предмет по цвету, форме и величине.');
const common=feature([red,blue,'circle:mint:small'],[['color','blue'],['shape','circle'],['size','big']],'Выбери общее свойство.');
const items=[red,blue,square,shape('square','blue'),small];
const collection=group(items,'color',[red,blue],'Разложи фигуры по цвету.');
const change=group(items,'shape',[red,square],'Смени правило и разложи те же фигуры по форме.');
const mistake=odd([red,square,small,blue],'color','Найди карточку, которая оказалась на чужой полке.',{
 reason:true,options:['red','blue','gold'],
});
const checkedCircle=feature([red,blue,small],[['shape','circle'],['color','blue'],['size','big']],'Какое свойство помогло найти правильную полку?');
const rhythm=r('pattern','Выбери новую бусину на место ошибочной.',{
 seed:[red,blue],items:[blue,red,'circle:mint'],rule:'image',row:[red,blue,red,blue,red,'circle:mint'],locate:true,slots:[{position:5,bad:'circle:mint'}],
});
const instructions=sequence(plantStory,'Разложи историю о семечке по порядку.');
const repairBridge=model('bridge','Слишком короткий мостик уже лежит на дорожке. Замени его и проверь.',[bridgeGoal],{showInitialAttempt:true});
const trialRun=model('rain','Предположи результат и проверь. Потом найди ещё один подходящий способ.',[
 underAny,{...underAny,label:'Проверь другое укрытие.',example:{weather:'rain',position:'under'}},
],{guess:'wet',compare:true,distinct:['method']});

export { chooseKey,bridgeGuess,boxGuess,fitGuess,pathGuess,watering,routes,twoBridges,twiceDry,twoPanels };
export const palace=moduleLessons(7,[
 lesson('Подбирать действие по тому, помогает ли оно достичь цели.',[
  scene('У замка есть форма. Луми пробует ключ и видит, что получается.',chooseKey),
  scene('Мост должен достать до обоих берегов, чтобы машинка проехала.',bridge),
  scene('Игрушку можно убрать в коробку, если там достаточно места.',box),
 ],[
  task('Ключ к замку',chooseKey),task('Мостик между берегами',bridge),task('Коробка для игрушки',box),
  task('Подходящий инструмент',watering),task('Зал решений',chooseKey,bridge,box,watering,fitGuess),
 ]),
 lesson('Предполагать, выполнять действие и сравнивать с результатом.',[
  scene('Луми высказывает догадку о детали, затем пробует её вставить.',fitGuess),
  scene('У мостика можно проверить длину в действии. Луми наблюдает, поехала ли машинка.',bridgeGuess),
  scene('Иногда догадку приходится изменить. Луми пробует другой путь и смотрит, доберётся ли машинка.',pathGuess),
 ],[
  task('Деталь для отверстия',fitGuess),task('Подойдёт ли коробка?',boxGuess),task('Соединятся ли берега?',bridgeGuess),
  task('Проверка маршрута',pathGuess),task('Академия догадок',fitGuess,boxGuess,bridgeGuess,pathGuess,keyGuess),
 ]),
 lesson('Находить несколько разных решений одной задачи.',[
  scene('К домику ведут тропа у реки и тропа через лес. Луми проверяет обе.',routes),
  scene('Такой же прямоугольник можно получить из цельной детали и из двух квадратов.',twoPanels),
  scene('Игрушка под зонтиком сухая. Под навесом она тоже защищена от капель сверху.',twiceDry),
 ],[
  task('Две тропы',routes),task('Два мостика',twoBridges),task('Две сборки панели',twoPanels),
  task('Два укрытия',twiceDry),task('Дворец разных решений',routes,twoBridges,twoPanels,trialRun),
 ]),
 lesson('Выполнять два или три последовательных действия с карточками.',[
  scene('Луми сначала открывает сундук, потом кладёт внутрь кристалл.',chest),
  scene('Карточки показывают три действия художника.',painting),
  scene('Луми сверяет выполненные действия с карточками механизма.',mechanism),
 ],[
  task('Кристалл в сундуке',chest),task('Краски и кисть',painting),task('Детали машинки',carAssembly),
  task('Три карточки механизма',mechanism),task('Механизм Древа мудрости',chest,painting,mechanism),
 ]),
 lesson('Замечать, объяснять и исправлять ошибку в игре.',[
  scene('В красную коллекцию затесался синий круг. Луми замечает, что здесь важно смотреть на цвет.',mistake),
  scene('На станке сбился узор. Луми сравнивает его с первой парой и меняет карточку.',rhythm),
  scene('Дощечка слишком короткая. Луми наблюдает, что машинка остановилась, и меняет мостик.',repairBridge),
 ],[
  task('Карточка в другой группе',mistake,collection),task('Восстанови узор',rhythm),task('Кадры поменялись местами',swapStory),
  task('Деталь конструкции',repairBridge),task('Помощник Луми',mistake,rhythm,swapStory,repairBridge,car,checkedCircle),
 ]),
 lesson('Использовать знакомые способы сравнения, сборки и проверки в одном путешествии.',[
  scene('В обсерватории Луми подбирает фигуру по трём свойствам и выбирает нужную коллекцию.',clue),
  scene('Луми вспоминает, как расположить кадры по порядку и собрать изображение из частей.',puzzle('house',4)),
  scene('Можно проверить догадку, а потом найти другой способ. Луми пробует два укрытия.',trialRun),
 ],[
  task('Обсерватория',clue,common),task('Дворец коллекций',collection,change),
  task('Фабрика узоров и башня порядка',rhythm,instructions),task('Мозаичная мастерская',puzzle('fountain',6),car,houseShapes),
  task('Большое исследование',bridgeGuess,trialRun,twoPanels,boat),
 ]),
]);
