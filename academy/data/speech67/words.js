import {card, picture, frame, scene, game, select, multiple, match, oral, define} from './kit.js';
import {words, categories, polysemy} from './lexicon.js';

const vocab = (id) => card(id, words[id].lemma, words[id].art);
const category = (id) => card(id, categories[id].label, categories[id].art);
const phrase = (text, art = 'voice') => card(text, text, art);
const options = (...entries) => entries.map(([text, art]) => phrase(text, art));
const oralTask = (title, type, prompt, model, art, extra) => game(title, oral(type, prompt, model, art, extra));
const pick = (title, type, prompt, model, right, ...wrong) => game(title, select(
  type, prompt, model, [wrong[0], right, ...wrong.slice(1)], right.id
));
const gather = (type, group, pool, count) => multiple(type,
  'Выбери ' + count + ' карточки из группы «' + categories[group].label + '».',
  'Подходят предметы, которые относятся к группе «' + categories[group].label + '».',
  pool.map(vocab), pool.filter(id => words[id].categories.includes(group)), count, {semanticRelations:[group]});
const nameGroup = (pool, right, ...wrong) => select('generalizingWord',
  'Каким общим словом можно назвать эти предметы?', 'Подходит название «' + categories[right].label + '».',
  [category(wrong[0]), category(right), ...wrong.slice(1).map(category)], right,
  {context:picture(...pool.map(id => words[id].art)), semanticRelations:[right]});
const meaningCards = (word) => Object.entries(polysemy[word].meanings).map(([id, value]) => card(id, value.label, value.art));
const contextMeaning = (word, id) => {
  const meaning = polysemy[word].meanings[id];
  return select('polysemyMatching', 'Послушай и выбери картинку. ' + meaning.example,
    meaning.explanation, meaningCards(word), id, {semanticRelations:[word, id]});
};
const move = (id, label, action, actor = 'girl') => card(id,label,picture([actor,0,9,.9,action]));
const actions = [
  move('walk','идёт','walk'), move('stride','шагает','stride'), move('sneak','крадётся','sneak'),
  move('run','бежит','run'), move('jump','прыгает','jump'), move('crawl','ползёт','crawl','cat'),
  move('fly','летит','fly','bird'),
];
const actionChoice = (id, pool, prompt, model) => {
  const get = id => actions.find(action => action.id === id);
  return select('preciseVocabulary', prompt, model, pool.map(id => phrase(get(id).label)), get(id).label,
    {context:get(id).art, contextLabel:'Посмотри, как движется герой.'});
};
const kind = 'contextualWordChoice';
const complete = (prompt, good, a, b, art) => select(kind, prompt, 'Подходит: ' + good + '.',
  options([a], [b], [good]), good, {context:art});
const fruit = ['plum','apple','banana','pear'];
const utensils = ['cup','plate','pot','bowl'];
const furnishings = ['chair','table','cupboard','sofa'];
const twelve = fruit.flatMap((id, i) => [utensils[i], id, furnishings[i]]);

export const kingdom = define(1, [
 ['Объединять предметы по назначению и другим существенным признакам.',[
  scene('Одно название для трёх предметов',
    frame('Это яблоко.', 'apple'), frame('Это груша и слива.', 'pear','plum'),
    frame('Яблоко, груша и слива — фрукты.', 'apple','pear','plum')),
  scene('Полки совёнка Лекса',
    frame('Автобус и автомобиль — транспорт, а стол и стул — мебель.', 'bus67','car','table','chair'),
    frame('Куртку и платье носят: это одежда.', 'jacket','dress'),
    frame('Чашка и тарелка — посуда. Пила и молоток — инструменты.', 'cup','plate','saw67','hammer67')),
  scene('От узкой группы к широкой',
    frame('Автобус и автомобиль ездят по земле. Это наземный транспорт.', 'bus67','car','road'),
    frame('Самолёт летит, корабль плывёт. Они тоже транспорт.', 'plane67','ship67'),
    frame('Наземный, воздушный и водный транспорт — части одной большой группы.', 'bus67','plane67','ship67')),
 ],
 game('Двенадцать вещей на трёх полках', ...['fruit','dishes','furniture'].map(group =>
   gather('categoryClassification',group,twelve,4))),
 game('Названия для полок', nameGroup(['jacket','dress','pants'],'clothes','dishes','tools'),
   nameGroup(['chair','table','sofa'],'furniture','fruit','clothes'), nameGroup(['hammer','saw'],'tools','transport','dishes')),
 game('Что лишнее?', select('categoryClassification','По назначению здесь три предмета — посуда. Покажи лишний и скажи, для чего он нужен.',
   'Слива — фрукт, а чашка, тарелка и миска — посуда.', ['cup','plum','plate','bowl'].map(vocab),'plum')),
 game('Новые карточки', gather('categoryClassification','transport',['ship','chair','plane','bus','cup'],2),
   gather('categoryClassification','ground',['bus','plane','ship','car','hammer'],2)),
 oralTask('Большой словарный архив','categoryClassification',
   'Выбери своё правило для двух или трёх групп. Покажи, что в них входит, и вслух назови каждую группу.',
   'Яблоко и груша — фрукты. Чашка и миска — посуда. Стул и стол — мебель.',
   ['apple','pear','cup','bowl','chair','table'],{adultPrompt:'Попросите объяснить своё правило, если ребёнок выбрал другое разумное основание.'})],
 ['Понимать связь между значениями слова и определять нужное значение по контексту.',[
  scene('Три ручки',...Object.values(polysemy.handle.meanings).map(value => frame(value.explanation,value.art))),
  scene('Два крыла',...Object.values(polysemy.wing.meanings).map(value => frame(value.explanation,value.art))),
  scene('Соседние слова подсказывают значение',
   frame(polysemy.nose.meanings.person.example,'nose'),
   frame(polysemy.nose.meanings.ship.example,'bow67'),
   frame('«Наморщила» подсказывает, что речь о лице, а «рассекал волну» — о передней части корабля.','nose','bow67')),
 ],
 game('Найди три ручки', multiple('polysemyMatching','Выбери три картинки, где можно сказать слово «ручка».',
   'Ручкой называют часть двери, часть чашки и предмет для письма.',[...meaningCards('handle'),phrase('нос корабля','bow67')],['door','cup','pen'],3)),
 game('Крыло самолёта', select('polysemyMatching','Какая картинка показывает крыло самолёта?',
   'Крыло самолёта сделано для полёта, как и крыло птицы.',meaningCards('wing'),'plane')),
 game('Чей нос?', contextMeaning('nose','person'),contextMeaning('nose','ship')),
 game('Слушай всё предложение',contextMeaning('handle','pen'),contextMeaning('wing','bird'),contextMeaning('handle','door')),
 oralTask('Волшебные превращения слов','polysemyMatching','Выбери слово «ручка», «нос» или «крыло». Придумай два предложения, чтобы значение менялось.',
   'Я держал чашку за ручку. Потом записал историю ручкой.',['cuphandle67','pen67','nose','bow67','birdwing67','planewing67'])],
 ['Подбирать синонимы с учётом смысла конкретной фразы.',[
  scene('Смелый и храбрый',frame('Смелый Луми вступил на качающийся мост.','lumi','bridge'),frame('Храбрый Луми продолжил путь, хотя ему было страшно.','lumi','bridge')),
  scene('Красивый, прекрасный, нарядный',frame('Красивый сад можно назвать прекрасным, если он очень нравится.','garden'),
    frame('Нарядное платье выглядит празднично. Слово «нарядный» подсказывает, как вещь украшена.','dress')),
  scene('Рассказ без повтора',frame('Лекс увидел красивый сад и красивый фонтан.','owl67','garden','fountain67'),
    frame('Можно рассказать иначе: Лекс увидел прекрасный сад и красивый фонтан.','owl67','garden','fountain67')),
 ],
 game('Близкие слова', match('synonymMatching','Соедини слова, близкие по смыслу.',
  'Смелый — храбрый, добрый — отзывчивый, грустный — печальный.',
  options(['печальный','sad'],['храбрый','bridge'],['отзывчивый','help']),
  [['bridge','храбрый','смелый'],['help','отзывчивый','добрый, готовый помочь'],['sad','печальный','грустный']])),
 pick('Как сказать иначе?','synonymMatching','Котёнок был весёлый и прыгал от радости. Как ещё его назвать?',
  'Радостный котёнок прыгал от радости.', phrase('радостный','happy'),phrase('печальный','sad'),phrase('сонный','bed')),
 pick('Убираем повтор','synonymMatching','В саду тихо. За воротами тоже тихо. Чем заменить второе «тихо», если вокруг нет шума?',
  'За воротами тоже спокойно.',phrase('спокойно','garden'),phrase('громко','normal'),phrase('быстро','road')),
 game('Слово о герое', complete('Герой выслушал друга и помог ему. Как назвать того, кто откликается на просьбу о помощи?',
   'отзывчивый','нарядный','торопливый','help')),
 oralTask('Словарная сокровищница','synonymMatching','Посмотри на фонарь. Опиши его двумя близкими словами и расскажи, какое из них точнее.',
  'Фонарь красивый, даже прекрасный: у него узор из золотых звёзд.',['lantern67'])],
 ['Употреблять противоположные признаки, действия и состояния.',[
  scene('Противоположные признаки',frame('Вот высокий и низкий дома.','high67','low67'),
    frame('А вот широкая и узкая дороги.','wide67','narrow67')),
  scene('Движения наоборот',frame('Открываю дверь. Закрываю дверь.','opendoor67','doorhandle67'),
    frame('Поднимаюсь вверх. Спускаюсь вниз.','stairs67','down67')),
  scene('Как поменялось состояние?',frame('Вечером комната тёмная.','night'),
    frame('Луми зажёг фонарь, и комната стала светлой.','lantern67')),
 ],
 game('Противоположности',match('antonymMatching','Соедини противоположные признаки.',
   'Высокий — низкий, широкий — узкий, светлый — тёмный.',
   options(['узкий','narrow67'],['тёмный','night'],['низкий','low67']),
   [['high67','низкий','высокий'],['wide67','узкий','широкий'],['sun','тёмный','светлый']])),
 game('Движение наоборот',complete('Подниматься — наоборот как?','спускаться','шагать','повернуться','down67'),
   complete('Открывать дверь — наоборот как?','закрывать','стучать','входить','doorhandle67')),
 game('Закончи фразу',complete('Утром чай горячий. Он остыл и стал каким?','холодным','тяжёлым','широким','cup')),
 game('Переворачиваем описание',complete('Замени слово «широкая»: к дому ведёт широкая дорожка.','узкая','светлая','длинная','narrow67'),
   complete('Замени слово «высокое»: около дома высокое дерево.','низкое','близкое','широкое','tree')),
 oralTask('Королевство наоборот','antonymMatching','Придумай два сказочных города. Опиши в них дома, дороги и время суток так, чтобы признаки были противоположными.',
   'В одном городе дома высокие и дороги широкие. В другом дома низкие, дороги узкие.',['high67','low67','wide67','narrow67','sun','night'])],
 ['Выбирать конкретные названия действий и наблюдаемых признаков.',[
  scene('Не просто красивый цветок',frame('Можно сказать: красивый цветок.','whiteflower67'),
    frame('Назовём цвет: белый. Лепестки нежные, а сам цветок пахнет. Он ароматный.','whiteflower67')),
  scene('Как движется герой?',...actions.slice(0,4).map(action => frame('Герой ' + action.label + '.',action.art))),
  scene('Слово рисует движение',frame('Прыгает — отталкивается и на миг оказывается в воздухе.',actions[4].art),
    frame('Ползёт — движется совсем низко, у самой земли.',actions[5].art),
    frame('Летит — движется по воздуху.',actions[6].art)),
 ],
 game('Ожившие глаголы',
   actionChoice('run',['walk','run','crawl'],'Как движется девочка?','Она бежит: ноги движутся быстро.'),
   actionChoice('jump',['fly','walk','jump'],'Как движется девочка?','Она прыгает: отталкивается и снова опускается.'),
   actionChoice('fly',['crawl','fly','run'],'Как движется птица?','Она летит по воздуху.'),
   actionChoice('crawl',['crawl','walk','jump'],'Как движется кошка?','Она ползёт низко над землёй.')),
 game('Что видно на картинке?',multiple('preciseVocabulary','Выбери два признака фонаря, которые можно увидеть.',
   'У фонаря золотистый корпус и звёздчатый узор.',
   options(['золотистый','lantern67'],['пушистый','cat'],['со звёздами','star'],['с полосками','road']),
   ['золотистый','со звёздами'],2,{context:'lantern67'})),
 game('Точнее, чем «идёт»',actionChoice('sneak',['walk','run','sneak'],
   'Девочка движется тихо, стараясь остаться незаметной. Как она идёт?','Девочка крадётся.'),
   actionChoice('stride',['stride','crawl','jump'],'Девочка делает широкие уверенные шаги. Как она идёт?','Девочка шагает.')),
 game('Пейзаж в словах',complete('Какой цветок на картинке?','белый цветок','синий цветок','фиолетовый цветок','whiteflower67'),
   complete('Как описать дорожку, на которой рядом помещается только один человек?','узкая дорожка','широкая дорожка','две дорожки','narrow67')),
 oralTask('Мастер точных слов','preciseVocabulary','Не показывай собеседнику картинку. Опиши назначение, цвет и узор предмета, чтобы его можно было представить.',
  'Предмет освещает дорогу. Он золотистый, со звёздочками и круглой ручкой.',['lantern67'])],
 ['Выбирать слова и исправлять смысловые несоответствия в предложении и рассказе.',[
  scene('Подставим слово',frame('Лекс открыл фонарь? Нет: он открыл дверь.','opendoor67'),
    frame('У фонаря он зажёг свет.','lantern67')),
  scene('Близкие слова в разных местах',frame('На праздник Лекс надел нарядный жилет.','owl67','jacket'),
    frame('С балкона он увидел прекрасный сад.','garden')),
  scene('Вернём смысл истории',frame('Если лодка плывёт по реке, выберем «плывёт», а на дороге автобус едет.','boat','bus67')),
 ],
 game('Пять предложений',complete('Чтобы написать письмо, Лекс взял что?','ручку','пенал без ручки','тарелку','pen67'),
   complete('Чтобы увидеть дно реки, нужна какая вода?','прозрачная','мутная','непрозрачная','water'),
   complete('Автобус остановился, и пассажиры из него что сделали?','вышли','расцвели','улетели','bus67'),
   complete('В начале тропы Луми сделал первый что?','шаг','шорох','рисунок','road'),
   complete('Лекс поставил цветы куда?','в вазу','в закрытую тетрадь','на облако','whiteflower67')),
 game('Лишнее слово в предложении',select(kind,'В предложении «Деревянный стул лает в комнате» выбери слово, которое не подходит.',
   'Стул может стоять в комнате, а лает собака.',options(['деревянный','wood'],['лает','dog'],['в комнате','chair']),'лает')),
 game('Мастер поправок',complete('Исправь фразу «Пила забивает гвоздь». Что забивает гвоздь?','молоток','чашка','куртка','hammer67'),
   complete('Исправь фразу «Птица машет ручкой». Чем машет птица?','крылом','хвостом корабля','карандашом','birdwing67')),
 game('История про Лекса',complete('Когда стемнело, Лекс взял что, чтобы осветить тропу?','фонарь','стул','блюдце','lantern67'),
   complete('На узком участке Лекс пошёл за Луми. Дальше места хватило, чтобы идти рядом. Тропа стала шире или уже?','шире','уже','такой же узкой','wide67')),
 oralTask('Большой словарный совет',kind,
   'Расскажи, как Лекс вернул слова жителям. Назови общим словом яблоко и грушу, выбери два близких слова о Лексе, сравни дороги и подробно опиши фонарь.',
   'Яблоко и груша — фрукты. Смелый, храбрый Лекс прошёл сначала по узкой, затем по широкой дороге. Путь ему освещал золотистый фонарь со звёздами.',
   ['apple','pear','owl67','narrow67','wide67','lantern67'])],
]);
