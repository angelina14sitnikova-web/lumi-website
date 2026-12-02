import {move,order,question,actions,step,scene as s,task as t,moduleLessons} from './builders.js';
const clap=move(['clap','clap'],true,'Можно спокойно повторить два хлопка с взрослым.');
const arms=move(['up','down'],true,'Подними руки и спокойно опусти их. Можно сидя.');
const side=move(['shoulders','side'],true);
const twoCards=move(['side','clap'],false,'Выложи две карточки движений в показанной очереди.');
const twoPlay=move(['up','clap'],false,'Нажимай на карточки и повторяй движения на экране.');
const repeats=move(['clap','side','clap'],true);
const threePhysical=move(['up','shoulders','down'],true);
const threeCards=move(['shoulders','up','side'],false,'Вспомни порядок трёх карточек.');
const threePlay=move(['side','up','down'],false,'Управляй героем с помощью карточек движений.');
const pairs=[order(['ball','bear']),order(['cup','duck'])];
const row=['car','apple','bird'];
const back=['bird','car','leaf'];
const cardSet=order(row,['bird','car','bear','apple']);
const firstCard=question(back,['bird','car','leaf'],0,'Какая картинка была первой?');
const middleCard=question(row,['bird','car','apple'],1,'Какая картинка была посередине?');
const place=(id,art,result,...decoys)=>({...step(id,art,...decoys),result});
const openAndFill=actions('box',[
 step('open-box','open-box','basket','tray'),place('ball','ball','ball-in-box','bear','car'),
],'Открой коробку и положи в неё мяч.');
const takeAndPaint=actions('square',[
 step('paintbrush','paintbrush','watering','cup'),place('paint','paint','square-green','ball','pot'),
],'Возьми кисточку и раскрась квадрат.');
const selectAndShelf=actions('shelf',[
 step('bear','bear','ball','apple'),place('shelf','shelf','bear-on-shelf','basket','box'),
],'Выбери медвежонка и поставь его на полку.');
const withRequest=(r,id,text)=>({...r,clips:['instruction:'+id],support:text});
const trainBox=actions('shelf',[
 step('box','box','basket','cup'),step('open-box','open-box','basket','tray'),place('doll','doll','doll-in-box','ball','car'),
],'Возьми коробку, открой её и положи внутрь куклу.');
const colored=actions('circle',[
 step('paintbrush','paintbrush','watering','cup'),step('leaf','leaf','cup','ring'),place('paint','paint','circle-green','square','hat'),
],'Возьми кисточку, найди карточку цвета листа и раскрась круг.');
const mechanism=actions('train',[
 step('gear','gear','flower','pear'),step('switch','switch','scarf','ball'),place('key','key','train-started','rope','doll'),
],'Поставь шестерёнку, нажми переключатель, поверни ключ.');
const dispatch=actions('train',[
 step('box','box','ball','paw'),step('bell','bell','dog','rattle'),place('key','key','train-started','carrot','bear'),
],'Поставь коробку в вагон, позвони в колокольчик и поверни ключ.');
const expedition=['event-train-lake','event-train-bell','event-train-flower'];
const story2=['event-bear-desk','event-bear-shelf'];
const story3=['event-bear-basket','event-bear-window','event-bear-desk'];
const finalFrame=question(expedition,expedition,2,'Что Луми увидел последним из окна поезда?');
const opening=question(story3,story3,0,'Где в начале истории спрятался мишка?');
const missing=question(expedition,expedition,1,'Какой кадр должен стоять между первым и последним?');
const openStory=withRequest(openAndFill,'rail-ball','Открой коробку и положи в неё мяч.');
export {clap,twoCards,threePlay,cardSet,firstCard,middleCard,trainBox,mechanism,openAndFill,openStory,story2,story3,expedition,opening,finalFrame,missing};
export const railway=moduleLessons(5,[
 [[s('Луми поднимает лапки и опускает их. Вместе со взрослым можно повторить движение руками.',arms),s('Движения могут идти в разной очереди. Здесь руки в стороны, потом хлопок.',twoCards),s('Луми показывает две карточки, а затем снова выполняет движения.',twoPlay)],t('Два хлопка со взрослым',clap),t('Два разных движения',arms),t('Две карточки',twoCards),t('Движения на экране',twoPlay),t('Танцующая станция',twoCards,side,twoPlay)],
 [[s('Луми начинает с двух знакомых движений.',twoCards),s('В конце добавляется ещё одно движение.',threePhysical),s('Три карточки помогают восстановить всю последовательность.',threeCards)],t('Повтор одного движения',repeats),t('Три движения со взрослым',threePhysical),t('Три карточки',threeCards),t('Управляй движениями',threePlay),t('Волшебная хореография',threeCards,threePlay,repeats)],
 [[s('На двух вагонах картинки. Луми запоминает, какая была первой.',pairs[0]),s('Эти картинки перемешались. Луми восстанавливает места.',pairs[1]),s('Три независимые картинки можно запомнить одну за другой.',cardSet)],t('Порядок двух игрушек',pairs[0]),t('Три картинки',cardSet),t('Картинка, которая была первой',firstCard),t('Средняя картинка',middleCard),t('Вагончики воспоминаний',pairs[1],cardSet,order(back))],
 [[s('Луми слушает просьбу. Коробку нужно открыть до того, как положить игрушку.',openStory),s('Сначала выберем кисточку. Потом на фигуре появляется краска.',takeAndPaint),s('Луми сверяет результат с поручением и ставит игрушку на полку.',selectAndShelf)],t('Коробка и мяч',openAndFill),t('Кисточка и квадрат',takeAndPaint),t('Игрушка для полки',selectAndShelf),t('Два шага по памяти',{...takeAndPaint,hide:true}),t('Станция двух поручений',openStory,takeAndPaint,selectAndShelf)],
 [[s('Три карточки показывают, что сделать с коробкой.',trainBox),s('Луми выделяет текущий шаг механизма, а потом идёт дальше.',mechanism),s('Карточки можно сверить ещё раз перед отправлением.',dispatch)],t('Коробка и игрушка',trainBox),t('Раскрась фигуру по карточкам',colored),t('Детали механизма',mechanism),t('Карточки-подсказки',dispatch),t('Запуск волшебного поезда',trainBox,colored,dispatch)],
 [[s('Луми смотрит историю о мишке в двух кадрах.',order(story2)),s('Из окна поезда видны разные остановки. Луми запоминает порядок.',order(expedition)),s('После истории Луми раскладывает три картинки как в показе.',order(story3))],t('Первый кадр',opening),t('Последняя остановка',finalFrame),t('Три кадра по памяти',order(story3)),t('Пропавший кадр',missing),t('Поезд маленьких историй',order(story2),order(expedition),order(story3))],
]);
