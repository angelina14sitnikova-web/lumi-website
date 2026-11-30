import {r,scene,task,lesson,moduleLessons} from './builders.js';

const goal=(label,inputs,outcome,example)=>({label,inputs,outcome,example});
const model=(world,prompt,goals,extra={})=>r('experiment',prompt,{world,goals,...extra,
 hintText:'Проверь условия опыта. Измени одну карточку и посмотри на результат.',
 feedbackText:'Теперь мы знаем, что происходит в этом опыте.',
});
const wet=goal('Запусти дождь над открытой дорожкой.',{weather:'rain'},{wet:true},{weather:'rain'});
const under=goal('Помести игрушку под навес. Запусти дождь.',{position:'under',weather:'rain'},{wet:false},{position:'under',weather:'rain'});
const underAny=goal('Запусти дождь и сохрани игрушку сухой.',{weather:'rain'},{wet:false},{shelter:'umbrella',weather:'rain'});
const nearCanopy=goal('Поставь навес над игрушкой. Проверь под дождём.',{weather:'rain'},{wet:false,method:'canopy'},{shelter:'canopy',weather:'rain'});
const umbrella=goal('Поставь зонтик. Проверь под дождём.',{weather:'rain'},{wet:false,method:'umbrella'},{shelter:'umbrella',weather:'rain'});
const twoToys=model('rain','Сравни открытую игрушку и игрушку под защитой.',[wet,underAny],{guess:'wet',compare:true});
const dryRoad=model('rain','Что будет с сухой дорожкой и игрушкой на ней, когда пойдёт дождь?', [wet],{guess:'wet'});
const rainLab=model('rain','Меняй укрытие, запускай дождь и наблюдай.',[wet,under,umbrella,nearCanopy],{guess:'wet'});

const wetSoil=goal('Полей сухую почву лейкой до одного деления.',{}, {soil:'moist'},{water:'enough',tool:'can'});
const drySoil=goal('Посмотри, что будет с растением, если долго не поливать.',{water:'none'},{soil:'dry',growth:false},{water:'none'});
const litPlant=goal('Поставь растение у окна, чтобы было светло, и полей его.',{light:'light'},{growth:true},{water:'enough',light:'light'});
const tooMuch=goal('Посмотри, что случается в этой модели при чрезмерном поливе.',{}, {soil:'soggy'},{water:'extra'});
const shadowPlant=goal('Оставь такой же полив, но перемести растение вдаль от окна.',{water:'enough',light:'dim'},{growth:false},{water:'enough',light:'dim'});
const waterTool=model('plant','Выбери лейку и проверь, увлажнит ли она землю.',[wetSoil],{initial:{tool:'brush'}});
const plantWater=model('plant','Подбери подходящий полив для сухой почвы.',[wetSoil]);
const plantCheck=model('plant','Оставь почву без полива. Сравни свою догадку с результатом спустя несколько условных дней.',[drySoil],{guess:'growth'});
const shadeCheck=model('plant','В обоих горшках одинаковая почва. Измени только освещение.',[litPlant,shadowPlant],{guess:'growth',compare:true});
const greenhouse=model('plant','Сравни состояние растений одного вида при разном уходе. Игра показывает несколько условных дней.',[drySoil,litPlant,tooMuch,shadowPlant],{guess:'growth',compare:true});

const dark=goal('Выключи лампу и фонарик.',{lamp:'off',beam:'none'},{visibility:false},{lamp:'off',beam:'none'});
const lit=goal('Включи лампу, чтобы увидеть обе игрушки.',{lamp:'on'},{left:true,right:true},{lamp:'on'});
const leftBeam=goal('Освети левую игрушку фонариком. Лампу оставь выключенной.',{lamp:'off'},{left:true,right:false},{beam:'left'});
const rightBeam=goal('Освети правую игрушку фонариком. Лампу оставь выключенной.',{lamp:'off'},{left:false,right:true},{beam:'right'});
const dimRoom=model('light','Как будет видно игрушки, если выключить свет?', [dark],{initial:{lamp:'on'},guess:'visibility'});
const lampRoom=model('light','Освети всю комнату.',[lit]);
const focusLight=model('light','Медвежонок справа. Освети его фонариком.',[rightBeam]);
const lightRoom=model('light','Переключай свет. Найди игрушки по очереди.',[lit,rightBeam,leftBeam],{guess:'visibility'});

const stable=goal('Поставь кубик на опору.',{}, {stable:true},{support:'base'});
const unstable=goal('Убери опору из-под кубика.',{support:'none'}, {stable:false},{support:'none'});
const ramp=goal('Сделай дорожку наклонной.',{}, {rolled:true},{ramp:'slope'});
const flat=goal('Выбери ровную дорожку.',{}, {rolled:false},{ramp:'flat'});
const pillars=goal('Восстанови опору кубиками.',{support:'block'},{stable:true},{support:'block'});
const support=model('motion','Подбери устойчивую опору.',[stable],{initial:{support:'none'}});
const fall=model('motion','Что будет с кубиком, если убрать опору?', [unstable],{guess:'stable'});
const incline=model('motion','Выбери дорожку, по которой мяч покатится.',[ramp]);
const moveLab=model('motion','Сравни две дорожки и две опоры.',[flat,ramp,unstable,stable],{compare:true});

const clue=(start,key,options,prompt)=>r('match',prompt,{items:options,rule:'image',slots:[{object:key,hidden:true}],preview:start,
 feedbackText:'Посмотри на начало и конец этой истории.'});
const becauseOfRain=clue('water','cloud',['cloud','sun','block'],'Дорожка в этой истории мокрая. По какой причине? Запусти дождь в следующем опыте.');
const becauseOfSwitch=clue('lamp:gray','switch',['gear','switch','sun'],'Лампа погасла. Чем Луми её выключил в этой истории?');
const becauseOfSupport=clue('block','platform',['platform','paint','cup'],'Кубик лежит внизу. Какую опору Луми передвинул перед падением?');
const endings=r('match','Соедини каждое действие с подходящим опытом.',{
 rule:'image',items:['cloud','switch','platform'],slots:[{object:'cloud',display:'water'},{object:'switch',display:'lamp:gray'},{object:'platform',display:'block'}],
});

export { model,goal,wet,under,underAny,umbrella,nearCanopy,rainLab,greenhouse,lightRoom,moveLab,stable,rightBeam };
export const lab=moduleLessons(6,[
 lesson('Предполагать, что произойдёт с предметами под дождём.',[
  scene('Дождь падает на открытую дорожку. На ней остаются мокрые следы.',model('rain','Проверь открытую дорожку.',[wet])),
  scene('Луми передвигает игрушку под крышу. Капли падают сверху и остаются снаружи.',model('rain','Передвинь игрушку.',[under])),
  scene('Проверим зонтик: когда он прямо над игрушкой, капли попадают на зонтик.',model('rain','Проверь зонтик.',[umbrella])),
 ],[
  task('Сухая дорожка под дождём',dryRoad),task('Выбери укрытие',model('rain','Проверь, под каким предметом игрушка останется сухой.',[underAny])),
  task('Игрушка под навесом',model('rain','Помести игрушку под крышу и запусти дождь.',[under])),
  task('Две игрушки',twoToys),task('Дождевая лаборатория',rainLab),
 ]),
 lesson('Наблюдать, зачем растению вода, и различать условия ухода.',[
  scene('Перед нами два растения одного вида с одинаковым светом и температурой. Сравним полив.',model('plant','Сравни два опыта.',[drySoil,litPlant],{compare:true})),
  scene('Сухую землю можно умеренно полить. Луми выбирает лейку.',waterTool),
  scene('Луми перелистывает несколько условных дней, чтобы увидеть результат. При избытке воды тоже нужны изменения.',greenhouse),
 ],[
  task('Чем полить?',waterTool),task('Полей сухую землю',plantWater),task('Что будет без воды?',plantCheck),
  task('Условия для роста',shadeCheck),task('Оранжерея Луми',greenhouse),
 ]),
 lesson('Связывать освещение и видимость предметов.',[
  scene('Лампа освещает всю комнату. Луми видит две игрушки.',lampRoom),
  scene('Луми выключает лампу. В комнате остаётся мягкий полумрак, игрушки трудно различить.',dimRoom),
  scene('Фонарик помогает увидеть часть комнаты. Направим его на игрушку справа.',focusLight),
 ],[
  task('Если выключить лампу',dimRoom),task('Две игрушки на свету',lampRoom),task('Луч фонарика',focusLight),
  task('Свет справа, свет слева',model('light','Сравни, что получается, если направить луч в разные стороны.',[leftBeam,rightBeam],{compare:true})),
  task('Комната потерянных игрушек',lightRoom),
 ]),
 lesson('Наблюдать результат удаления опоры и наклона дорожки.',[
  scene('На горизонтальной опоре кубик остаётся на месте.',support),
  scene('Луми убирает опору. Кубик опускается на нижнюю площадку.',fall),
  scene('Если дорожка наклонена, мяч скатывается вниз.',incline),
 ],[
  task('Устойчивая площадка',support),task('Догадка об опоре',fall),
  task('Убери опору',model('motion','Убери опору и посмотри на кубик.',[unstable])),
  task('Дорожка для мяча',incline),task('Лаборатория движения',moveLab),
 ]),
 lesson('Находить возможную причину результата в конкретной истории.',[
  scene('Луми видит мокрую дорожку. В этой истории её намочил дождь.',dryRoad),
  scene('Лампа погасла после того, как Луми выключил свет на игровой доске.',dimRoom),
  scene('Кубик внизу. Перед падением Луми убрал опору.',fall),
 ],[
  task('Откуда лужа?',becauseOfRain,dryRoad),task('Почему погасла лампа?',becauseOfSwitch,dimRoom),
  task('Почему кубик внизу?',becauseOfSupport,fall),task('Три причины',endings),
  task('Детектив маленьких чудес',dryRoad,dimRoom,fall,incline,plantCheck),
 ]),
 lesson('Подбирать действие по его наблюдаемому результату.',[
  scene('Луми меняет место игрушки: под навесом она остаётся сухой.',model('rain','Дождь идёт сверху.',[under])),
  scene('Луми направляет фонарик туда, где спрятался медвежонок.',focusLight),
  scene('Кубику нужна опора. Луми из кубиков собирает подставку.',model('motion','Собери опору заново.',[pillars],{initial:{support:'none'}})),
 ],[
  task('Сухая игрушка',model('rain','Защити игрушку любым подходящим способом.',[underAny])),
  task('Игрушка в луче',focusLight),task('Полив для сухой почвы',plantWater),
  task('Устойчивая конструкция',support),task('Спасаем лабораторию',model('rain','Сохрани игрушку сухой.',[underAny]),focusLight,plantWater,support),
 ]),
]);
