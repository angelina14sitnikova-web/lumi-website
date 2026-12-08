import {card, picture, frame, scene, game, select, match, multiple, oral, define} from './kit.js';
import {families, diminutives, professions, adjectives} from './formation-lexicon.js';

const label = (text, art='voice', action) => card(text,text,art,action);
const termCard = ({label:text,art}) => label(text,art);
const labels = (entries) => entries.map(([text,art])=>label(text,art));
const speech = (name,type,prompt,model,art,extra) => game(name,oral(type,prompt,model,art,extra));
const choices = (type,prompt,model,options,winners,context) =>
  select(type,prompt,model,labels(options),winners,{context});
const related = (key,distractors) => {
  const family=families[key];
  const cards=[...family.words.map(termCard),...labels(distractors)];
  return multiple('wordFamily','Собери три родственных слова к слову «'+family.base.label+'».',
    family.relation,[cards[3],cards[1],cards[4],cards[0],cards[2]],family.words.map(x=>x.label),3,
    {context:family.base.art,semanticRelations:[key]});
};
const material = (key, wrong1, wrong2, prompt) => {
  const item=adjectives[key];
  return choices('adjectiveFormation',prompt,'Подходит выражение «'+item.example+'».',
    [[wrong1], [item.example],[wrong2]],item.example,picture(item.base.art,item.art));
};
const small = (key, other, prompt) => {
  const entry=diminutives[key];
  const options=[termCard(other),...entry.forms.map(termCard),termCard(entry.base)];
  return select('diminutiveFormation',prompt,'Можно сказать: '+entry.forms.map(x=>x.label).join(' или ')+'.',
    options,entry.forms.map(x=>x.label),{context:entry.base.art});
};
const job = (key,wrong1,wrong2) => {
  const entry=professions[key];
  return select('professionFormation','Кто '+entry.action+'?','Так можно назвать специалиста: '+entry.names.map(x=>x.label).join(' или ')+'.',
    [termCard(professions[wrong1].names[0]),...entry.names.map(termCard),termCard(professions[wrong2].names[0])],
    entry.names.map(x=>x.label),{context:entry.art});
};
const routePositions = {
  away: {x:18,label:'У начала тропинки',art:'road'},
  near: {x:50,label:'Перед дверью',art:'opendoor67'},
  inside: {x:82,label:'В мастерской',art:'workshopDoor67'},
};
const movement = (start,end,command,model,actor='lumi') => select('prefixVerb',command,model,
  Object.entries(routePositions).map(([id,position])=>card(id,position.label,position.art)),
  end,{motion:{start,positions:routePositions,actor},context:'workshopDoor67',semanticRelations:[start,end]});
const goto = (from,to,actor='lumi') => picture(
  ['workshopDoor67',78,5,.54,'show'],['road',1,73,.66,'show'],
  [actor,from,44,.39,'prefix-'+to],
);
const fly = (from,to) => picture(['river67',0,50,.96,'show'],['tree',92,38,.44,'show'],['plane67',from,16,.47,'prefix-'+to]);
const explanation = 'prefixVerb';

export const factory = define(2,[
 ['Находить родственные слова по общей части и общему смыслу.',[
  scene('Лес и его словесная семья',frame('Это лес.','tree'),frame('Лесник следит за лесом.','adult','tree'),
    frame('Лесная тропа ведёт через лесок. Лес, лесник, лесной, лесок — родственные слова.','tree','road','sapling67')),
  scene('Смысл соединяет слова',frame('У Морфа есть сад.','garden'),
    frame('В саду работает садовник. Он пришёл с садовой лейкой.','garden','adult','watering')),
  scene('Вода и водитель',frame('Вода, водный, водичка говорят о воде.','water','boat','cup'),
    frame('А водитель водит машину. В слове «водитель» похожее звучание, но здесь речь о вождении.','driver67','car')),
 ],
 game('Семья слова «лес»',related('forest',[['пруд','pond'],['садовник','watering']])),
 game('Садовое дерево слов',related('garden',[['лесок','sapling67'],['клумба','flower']])),
 game('Кто оказался не в своей семье?',choices('wordFamily','Какое слово не относится к семье «вода»?',
  'Слово «водитель» связано с вождением автомобиля.',[['водичка','cup'],['водитель','driver67'],['водный','boat'],['подводный','fish']],'водитель','water')),
 game('Две полки слов',related('water',[['снежинка','snowball67'],['садовый','flower']]),
  related('snow',[['подводный','fish'],['лесной','tree']])),
 speech('Дерево родственных слов','wordFamily','Выбери одно слово: лес, сад, вода или снег. Назови два родственных слова и придумай с ними предложения.',
  'Садовник поливает цветы. Рядом стоят садовые стулья.',['tree','garden','water','winter'],{adultPrompt:'Попросите объяснить общую часть значения. Поддержите другие уместные слова.'})],
 ['Образовывать уменьшительно-ласкательные слова и выбирать уместную форму.',[
  scene('Дом и домик',frame('Большой дом и маленький домик.','high67','low67'),
   frame('Это кот. Ласково к нему можно обратиться: котик.','cat')),
  scene('Небольшая посуда',frame('Есть ложка, а маленькую ложку можно назвать ложечкой.','spoon'),
   frame('Чашечкой ласково называют чашку.','cup','cuphandle67')),
  scene('Когда звучит ласково?',frame('В магазине можно попросить чашку для чая.','cup'),
   frame('А на чаепитии можно предложить гостю: «Хочешь чашечку чая?»','cup','table')),
 ],
 game('Маленькие пары',match('diminutiveFormation','Найди ласковое название для каждого предмета.',
  'Дом — домик, ложка — ложечка, чашка — чашечка.',
  ['spoon','house','cup'].map(key=>termCard(diminutives[key].forms[0])),
  ['house','cup','spoon'].map(key=>{const x=diminutives[key];return [x.base.art,x.forms[0].label,x.base.label];}))),
 game('Назови по-доброму',small('ball',diminutives.cat.forms[0],'Как назвать маленький мяч?'),
   small('book',diminutives.cup.forms[0],'Каким словом можно ласково назвать книгу?')),
 game('Реплика для кота',small('cat',diminutives.ball.forms[0],'Позови кота ласково. Какое слово подходит к обращению «Ко мне, …»?')),
 game('Гости Морфа',small('cup',diminutives.spoon.forms[0],'Морф предлагает гостю маленькую чашку. Что он назовёт «чашечкой»? Как звучит ласковое слово?'),
   small('bell',diminutives.book.forms[0],'На двери висит маленький колокол. Как можно продолжить: «У двери звенит …»?')),
 speech('Мастерская добрых слов','diminutiveFormation','Придумай историю о маленьком домике, посуде или домашнем животном. Используй ласковые слова там, где они подходят.',
   'В домике у печки устроился котик. На столе у Морфа стояла чашечка чая.',['low67','cat','cup','spoon'])],
 ['Связывать названия профессий с действиями, местами и предметами работы.',[
   scene('Строить и учить',frame('Строитель строит дома. Строительницей тоже называют специалиста, который строит дома.','helmet67','low67'),
    frame('Учитель или учительница учат детей в школе.','board67','book')),
   scene('Сад и лес',frame('Садовник ухаживает за садом. Садовница тоже работает в саду.','watering','garden'),
    frame('Лесник следит за тем, что происходит в лесу.','tree','adult')),
   scene('Работу можно объяснить',frame('Чтобы посадить растение, специалисту нужна лопата. Задача садовника — ухаживать за растениями.','garden','shovel67'),
    frame('Для строительства пригодятся инструменты и каска. Название профессии помогает понять, чем занят человек.','helmet67','hammer67','low67')),
 ],
 game('Профессия и дело',match('professionFormation','Соедини работу и название профессии.',
  'Учитель учит, садовник ухаживает за садом, строитель строит дома.',
  ['gardener','builder','teacher'].map(k=>termCard(professions[k].names[0])),
  ['teacher','gardener','builder'].map(k=>{const job=professions[k];return [job.art,job.names[0].label,job.action];}))),
 game('Кого описал Морф?',job('gardener','builder','teacher'),job('forester','gardener','builder')),
 game('Рабочие предложения',choices('professionFormation','Закончи: «В школу к ученикам пришла …». Кто будет вести урок?',
  'Урок ведёт учительница. Здесь подходит слово «учительница».',[['учительница','board67'],['садовница','watering'],['строительница','helmet67']],'учительница','book'),
  choices('professionFormation','Закончи: «Строитель взял инструменты, чтобы …». Что он будет делать по своей работе?',
   'Строитель будет строить дом.',[['читать урок','book'],['строить дом','low67'],['поливать цветы','watering']],'строить дом','helmet67')),
 game('Места работы',match('professionFormation','Разложи карточки профессий там, где герои работают в этой истории.',
  'Садовница работает в саду, строительница — на стройке, учитель — в школе.',
  [label('учитель','board67'),label('садовница','watering'),label('строительница','helmet67')],
  [['garden','садовница','сад'],['low67','строительница','стройка'],['board67','учитель','школа']])),
 speech('Город мастеров','professionFormation','Выбери профессию. Расскажи, что делает специалист, что ему нужно и чем его работа помогает другим.',
   'Садовница ухаживает за цветами. Лопаткой она рыхлит землю, а лейкой поливает. Благодаря ей сад цветёт.',['helmet67','board67','watering','tree'])],
 ['Выбирать глагол по направлению и изменению положения героя.',[
   scene('Идти, войти, выйти',frame('Луми идёт по тропинке к мастерской.',goto(17,'near')),
    frame('Луми вошёл: был снаружи, теперь внутри.',goto(68,'inside')),
    frame('Луми вышел: был внутри, теперь снаружи.',goto(119,'outside'))),
   scene('Лететь, прилететь, улететь, перелететь',frame('Самолёт летит к дереву и пролетает над ним.',fly(9,'over')),
    frame('Самолёт прилетел на аэродром.',fly(51,'near')),
    frame('В другой раз он улетел со стоянки и перелетел через реку.',fly(97,'away'))),
   scene('Что поменяла часть слова?',frame('Подойти — стать ближе.',goto(17,'near')),
    frame('Отойти — стать дальше. Действие всё ещё ходьба, меняется направление.',goto(64,'away'))),
 ],
 game('Какой кадр?',choices(explanation,'На каком кадре Луми вошёл в мастерскую?',
   'Вошёл значит переместился снаружи внутрь.',[['вышел',goto(119,'outside')],['вошёл',goto(68,'inside')],['отошёл',goto(64,'away')]],'вошёл')),
 game('Четыре маршрута',
   movement('away','near','Подведи Луми к двери: он должен подойти.','Луми подошёл: расстояние до двери стало меньше.'),
   movement('near','away','Отведи Луми от двери: он должен отойти.','Луми отошёл от двери, дальше по тропинке.'),
   movement('near','inside','Проведи Луми через дверь внутрь мастерской.','Луми вошёл в мастерскую.'),
   movement('inside','near','Передвинь Луми так, чтобы он вышел из мастерской.','Луми вышел из мастерской и стоит перед дверью.')),
 game('Глагол к движению',choices(explanation,'Луми был в комнате и оказался перед дверью. Что он сделал?',
  'Он вышел из мастерской.',[['подошёл','road'],['вошёл','workshopDoor67'],['вышел','opendoor67']],'вышел',goto(119,'outside')),
  choices(explanation,'Самолёт прошёл по воздуху с одного берега на другой. Что он сделал?',
   'Он перелетел через реку.',[['перелетел','plane67'],['подошёл','road'],['отплыл','boat']],'перелетел',fly(9,'over'))),
 game('Дорога к воротам',choices(explanation,'Луми был далеко от ворот. Он сделал несколько шагов и оказался рядом. Луми …',
  'Луми подошёл к воротам.',[['отошёл'],['подошёл'],['перелетел']],'подошёл','opendoor67'),
  choices(explanation,'Дверь открылась, Луми из двора направился в помещение. Луми …',
  'Луми вошёл в помещение.',[['улетел'],['вышел'],['вошёл']],'вошёл','workshopDoor67')),
 game('Путешествие волшебного поезда',
   movement('away','near','Подведи поезд к депо.','Поезд подъехал к депо.','engine67'),
   movement('near','inside','Заведи поезд внутрь депо.','Поезд въехал в депо.','engine67'),
   movement('inside','near','Выведи поезд из депо.','Поезд выехал из депо.','engine67'),
   oral(explanation,'Расскажи, как поезд двигался сначала, потом и в конце.','Поезд подъехал, затем въехал внутрь, а потом выехал.', ['engine67','road','workshopDoor67']))],
 ['Образовывать названия признаков и употреблять их вместе с существительными.',[
   scene('Дерево и стекло',frame('Ложка сделана из дерева. Она деревянная.','wood','spoon'),
    frame('Ваза сделана из стекла. Она стеклянная.','glassy67')),
   scene('Лес и зима',frame('Тропа в лесу — лесная тропа.','tree','road'),
    frame('Утром зимой можно сказать: зимнее утро.','winter','sun')),
   scene('Из какого фрукта сок?',frame('Сок сделали из яблок.','apple','squeezed67'),
    frame('Можно сказать короче: яблочный сок.','squeezed67')),
 ],
 game('Из какого материала?',material('wood','деревянный ложка','стеклянная ложка','Подбери название для ложки из дерева.')),
 game('Фруктовые соки',material('apple','грушевый сок','сливовый сок','Как называется сок из яблок?'),
  material('pear','яблочный сок','сливовый сок','Как называется сок из груш?'),
  material('plum','яблочный сок','грушевый сок','Как называется сок из слив?')),
 game('Скажи короче',material('brick','деревянный дом','кирпичная дом','Как можно назвать дом из кирпича?'),
  material('wood','стеклянная ложка','деревянный ложка','Скажи короче: ложка из дерева.'),
  material('glass','стеклянное ваза','деревянная ваза','Скажи короче: ваза из стекла.')),
 speech('Два предложения','adjectiveFormation','Выбери два предмета. Скажи, что произошло с каждым, и назови материал.',
  'Стеклянная ваза стояла на полке. Деревянная ложка лежала на столе.',['glassy67','spoon','table']),
 speech('Лаборатория признаков','adjectiveFormation','Выбери предметы для коллекции. Для каждого скажи, какой он и откуда взялся этот признак.',
  'Кирпичный дом построили из кирпича. Яблочный сок сделали из яблок.',['brick67','low67','squeezed67','apple','glassy67','spoon'])],
 ['Применять разные способы словообразования в знакомых ситуациях.',[
   scene('Семья слова',frame('Сад и садовый говорят о саде.','garden','flower'),
    frame('Садик — так можно назвать маленький сад.','sapling67','garden')),
   scene('Признак и профессия',frame('Грушевый сок сделали из груш.','pear','squeezed67'),
    frame('Садовники помогают растениям в саду хорошо расти.','garden','watering')),
   scene('Глаголы дают направление',frame('Луми отошёл от двери. Теперь он дальше от неё.','opendoor67',goto(64,'away')),
    frame('Луми вернулся и вошёл в мастерскую.','workshopDoor67',goto(68,'inside'))),
 ],
 game('Две семьи',related('forest',[['садовый','flower'],['водный','water']]),
   related('garden',[['лесной','tree'],['снежный','winter']])),
 game('Ласковые превращения',small('spoon',diminutives.book.forms[0],'Как ласково назвать маленькую ложку?'),
   small('ball',diminutives.cat.forms[0],'Как ласково назвать маленький мяч?')),
 game('Профессии на фабрике',job('builder','gardener','teacher'),job('teacher','forester','builder')),
 game('Речевой ремонт',choices(explanation,'Морф был внутри цеха. Потом оказался перед дверью. Морф …',
    'Морф вышел из цеха.',[['вошёл'],['вышел'],['прилетел']],'вышел','opendoor67'),
   material('winter','зимняя утро','летнее утро','Как называется утро зимой?')),
 game('Запуск фабрики слов',
   related('snow',[['водный','boat'],['садовый','flower']]),
   small('house',diminutives.spoon.forms[0],'Как назвать маленький дом?'),
   job('gardener','teacher','builder'),
   material('glass','деревянная ваза','стеклянное ваза','Как называется ваза из стекла?'),
   movement('inside','near','Луми уже внутри. Сделай так, чтобы он вышел.','Луми вышел и оказался перед дверью.'))],
]);
