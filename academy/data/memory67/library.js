import {action,define,lesson,remember,scene,select,sort,story,thing,things} from './build.js';

const frame=(id,label,visual,extras=[])=>action(id,label,visual,extras);
export const stories={
 plant:[frame('seed-found','Зайчик нашёл семечко','rabbit',['seed']),
  frame('seed-planted','Зайчик посадил семечко','seed',['pot']),frame('flower-grown','Появился цветок','flower',['pot'])],
 kitten:[frame('yarn-found','Котёнок нашёл клубок','cat',['ball']),
  frame('yarn-rolled','Котёнок покатил клубок','ball',['cat']),frame('yarn-unwound','Нитка распуталась','yarn',['ball']),
  frame('kitten-slept','Котёнок уснул у клубка','sleeping-cat',['ball'])],
 walk:[frame('scarf-on','Луми надел шарф','lumi',['scarf']),frame('walk-out','Луми вышел из дома','house',['lumi']),
  frame('friend-met','В парке встретил друга','tree',['lumi','rabbit']),frame('walk-home','Луми вернулся домой','lumi',['house','door'])],
 flower:[frame('dry-soil','Луми увидел сухую землю','pot',['lumi']),frame('watering-held','Взял лейку','watering',['lumi']),
  frame('watering-filled','Наполнил лейку водой','watering',['water']),frame('flower-watered','Полил цветок','flower',['watering']),
  frame('flower-open','Цветок расправил листья','flower',['leaf','leaf'])],
 party:[frame('room-decorated','Украсили комнату','flag',['balloon']),frame('cake-table','Поставили торт на стол','cake',['table']),
  frame('guests-came','Пришли гости','door',['fox','rabbit']),frame('party-lit','Зажгли огоньки','lantern',['star']),
  frame('gifts-given','Подарили подарки','gift',['lumi','rabbit'])],
 rabbit:[frame('ball-lost','Зайчик потерял мяч','rabbit',['ball']),
  frame('checked-flower','Посмотрел у цветов','flower',['rabbit']),frame('ball-tree','Зайчик нашёл мяч под деревом','tree',['ball','rabbit']),
  frame('rabbit-home','Зайчик унёс мяч домой','house',['rabbit','ball'])],
 pie:[frame('dough-ready','Подготовили тесто','bowl',['spoon']),frame('pie-baked','Пирог выпекли','oven',['cake']),
  frame('pie-ready','Получили готовый пирог','cake',['plate'])],
 rain:[frame('rain-start','Начался дождь','rain',['lumi']),frame('umbrella-open','Луми раскрыл зонт','umbrella',['lumi']),
  frame('puddle-pass','Луми обошёл лужу','water',['lumi'])],
 bird:[frame('feeder-empty','Луми увидел пустую кормушку','feeder',['lumi']),
  frame('feeder-full','Луми насыпал корм','seed',['feeder']),frame('birds-came','Птицы прилетели','bird',['feeder'])],
 tower:[frame('blocks-found','Приготовили кубики','block'),frame('base-made','Поставили основание','tower-base'),
  frame('middle-made','Сложили середину','tower-mid'),frame('tower-finished','Готовая башня','tower-top')],
 juice:[frame('orange-whole','Целый апельсин','orange'),frame('orange-open','Апельсин разрезали','orange-half'),
  frame('juice-pressed','Отжали сок','juicer',['orange']),frame('glass-full','Сок налили в стакан','glass',['orange'])],
 snow:[frame('snow-found','Снег','winter'),frame('snow-rolled','Скатали снежные комья','snowballs'),
  frame('snow-bottom','Поставили большой и средний комья','snowman-base'),
  frame('head-added','Добавили голову','snowman',['snowballs']),frame('snowman-finished','Украсили снеговика','snowman',['scarf','carrot'])],
 house:[frame('bricks-ready','Подготовили детали','block'),frame('floor-made','Собрали основание','tower-base'),
  frame('walls-made','Поставили стены','wall'),frame('roof-added','Прикрепили крышу','roof'),frame('house-done','Домик готов','house')],
 balloon:[frame('balloon-walk','Прогулка с шариком','balloon',['lumi']),frame('balloon-flew','Шарик улетел','balloon',['cloud']),
  frame('balloon-seen','Луми заметил шарик на ветке','tree',['balloon']),
  frame('balloon-rescued','Взрослый помог достать шарик','adult',['tree','balloon']),
  frame('balloon-returned','Шарик вернулся к хозяину','lumi',['balloon'])],
 trip:[frame('pack-prepared','Луми собрал рюкзак','backpack',['lumi']),frame('house-left','Луми вышел из дома','house',['lumi']),
  frame('forest-crossed','Дорога через лес','forest',['lumi']),frame('bridge-crossed','Переход через мост','bridge',['lumi']),
  frame('gem-found','Луми нашёл кристалл','gem',['lumi']),frame('trip-home','Луми вернулся домой','door',['lumi'])],
 toy:[frame('toy-found','Луми нашёл игрушку','lumi',['doll']),frame('cat-seen','Заметил грустного котёнка','cat',['sad']),
  frame('cat-approached','Подошёл к нему','lumi',['cat']),frame('toy-returned','Вернул игрушку котёнку','doll',['cat']),
  frame('friends-play','Они пошли играть вместе','cat',['lumi','doll'])],
 finale:[frame('light-out','Луми заметил погасший фонарь','lantern',['lumi']),
  frame('map-discovered','Нашёл карту королевства','map',['lumi']),frame('journey-started','Отправился в путешествие','bridge',['lumi']),
  frame('lights-collected','Собрал волшебные огоньки','gem',['lantern','star']),
  frame('observatory-return','Вернулся в обсерваторию','observatory',['lumi'])],
};
const extras=things('cloud leaf butterfly stone');
const memo=(prompt,ids,decoys,extra={})=>remember(prompt,things(ids),things(decoys),extra);
const retell='Расскажи историю взрослому своими словами. Вместе проверьте начало, важное событие и конец.';
const restore=(storyName,extra={})=>story('Восстанови события по порядку.',stories[storyName],[],extra);
const showStory=(a,lines)=>[
 scene(lines[0],'story',a),scene(lines[1],'hide',a),scene(lines[2],'assemble',a),
];
const support=(prompt,items,correct,extra={})=>select(prompt,items,correct,{...extra});
export const supportPlan=(items,groups,decoys=[],study)=>{
 const candidates=[...items,...decoys];
 return {mode:'plan',prompt:'Собери смысловой план. Можно выбрать три или четыре подходящие картинки.',
  items:candidates,correct:items.map(item=>item.id),cover:groups,lengths:[3,4],study,adult:retell};
};
const kitchen=things('cup plate spoon paintbrush pencil crayon');
const groupedStory=(items,groups,assigned)=>sort('Сначала разложи по смысловым группам.',items,groups,(_,i)=>assigned[i]);

export const storyLibrary=define(5,[
 lesson([
  scene('Восемь вещей перемешались.','line',things('chair hat bus apple table scarf train pear')),
  scene('Предметы можно объединить по назначению.','group',things('chair table bus train apple pear'),{groups:things('chair bus apple')}),
  scene('Теперь вспоминаем каждую группу по очереди.','hide',things('chair table bus train apple pear')),
 ],
 memo('Вспомни по два предмета в каждой группе.','apple pear ball block hat scarf','plum book boot',{cues:things('apple ball hat')}),
 [groupedStory(kitchen,things('cup pencil'),[0,0,0,1,1,1]),
  remember('Вспомни посуду и предметы для рисования.',kitchen,things('bowl spoon').slice(0,1),{cues:things('cup pencil')})],
 memo('Найди восемь предметов из четырёх групп.','chair table hat scarf bus train apple pear','shelf bus'.replace(/bus$/,'car')+' cup plum',
  {cues:things('chair hat bus apple')}),
 memo('Вспомни животных, растения и предметы для дома.','rabbit cat flower tree cup lamp','dog leaf pillow',
  {cues:things('rabbit tree cup')}),
 memo('Выбери свою группировку и восстанови восемь предметов.','car bus doll block apple pear cup bowl','train ball lamp flower',
  {study:{items:things('car bus doll block apple pear cup bowl'),organize:true}})),
 lesson(showStory(stories.plant,['Зайчик нашёл семечко и вырастил цветок.','Картинки исчезают.','Смысл подсказывает, что было сначала.']),
 restore('plant'),restore('kitten'),restore('walk'),restore('flower'),restore('party')),
 lesson([
  scene('Зайчик потерял мяч и нашёл его под деревом.','story',stories.rabbit),
  scene('Облака и цветы украшают картинки.','scan',extras),
  scene('Выберем важное: мяч потерялся, потом нашёлся.','lift',stories.rabbit,{focus:[0,2]}),
 ],
 support('Отметь два главных события истории.',[...stories.rabbit,...extras],['ball-lost','ball-tree'],
  {study:{items:stories.rabbit,story:true}}),
 support('Выбери три события истории о пироге.',[...stories.pie,...extras.slice(0,2)],stories.pie.map(x=>x.id),
  {study:{items:stories.pie,story:true}}),
 support('Что важно в истории о прогулке под дождём?',[...stories.rain,...extras.slice(2)],
  ['rain-start','umbrella-open'],{study:{items:stories.rain,story:true}}),
 support('Выбери главную картинку истории о белочке и её запасах.',
  [frame('nuts-saved','Белочка запасает орехи','squirrel',['nut']),frame('squirrel-leaf','Белочка у листа','squirrel',['leaf']),
   frame('clouds','Облака над поляной','cloud',['leaf'])],'nuts-saved',
  {study:{items:[frame('nuts-saved','Белочка запасает орехи','squirrel',['nut']),thing('leaf'),thing('cloud')],story:true}}),
 restore('bird')),
 lesson([
  scene('Длинная история начинается дома и продолжается в лесу.','story',stories.trip.slice(0,5)),
  scene('Подсказки помогают удержать главное.','scan',things('house forest gift')),
  scene('Луми вспоминает историю, двигаясь по подсказкам.','link',things('house forest gift')),
 ],
 support('Выбери три опоры для посадки цветка.',things('seed watering flower ball cloud'),
  ['seed','watering','flower'],{study:{items:[...stories.plant.slice(0,2),thing('watering'),stories.plant[2]],story:true}}),
 story('Собери короткий план прогулки.',[stories.walk[1],stories.walk[2],stories.walk[3]],extras.slice(0,2),
  {study:{items:stories.walk,story:true}}),
 support('Выбери опоры для строительства башни.',[...stories.tower,...extras.slice(0,2)],stories.tower.map(x=>x.id),
  {study:{items:stories.tower,story:true}}),
 restore('party',{cues:things('flag cake bird gift')}),
 [supportPlan(stories.balloon,[['balloon-walk','balloon-flew'],['balloon-seen','balloon-rescued'],['balloon-returned']],extras.slice(0,2),
   {items:stories.balloon,story:true}),restore('balloon')]),
 lesson(showStory(stories.juice,['Рассмотри четыре последовательных события.','Карточки прячутся и перемешиваются.',
  'Восстановим, что было сначала и что потом.']),
 restore('juice'),restore('snow'),restore('house'),restore('balloon'),restore('trip')),
 lesson(showStory(stories.rabbit,['У истории есть начало, событие и конец.','Вспомним главное, даже когда картинки закрыты.',
  'Расскажи историю своими словами.']),
 restore('rabbit',{adult:retell}),
 [
  support('Кто главный герой?',things('rabbit fox lumi'),'rabbit',{study:{items:stories.rabbit,story:true}}),
  support('Где нашёлся мяч?',things('tree house shelf'),'tree'),
  support('Что случилось в конце поиска?',stories.rabbit.slice(0,3),'ball-tree'),
 ],
 [restore('kitten'),support('Выбери завершение истории.',stories.kitten.slice(1),'kitten-slept',{adult:retell})],
 [story('Составь план из трёх картинок.',stories.walk.slice(1),extras.slice(0,2),{study:{items:stories.walk,story:true},adult:retell})],
 restore('toy',{adult:retell})),
]);
