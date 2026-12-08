import {defineModule} from './module.js';
import {words, sounds, positions, scheme, voicingPairs} from './words.js';

const card = (id, label, art = null, audio = null) => ({id, label, art, audio});
const scene = (title, ...frames) => ({title, frames: frames.map(([text, art, audioExamples = [], tokens = []]) => ({text, art, audioExamples, tokens}))});
const round = (type, mechanic, instructionText, hint, cards, acceptedAnswers, extra = {}) => ({
  type, mechanic, instructionText, narrationText: instructionText, hint, cards, acceptedAnswers, ...extra,
});
const pick = (type, prompt, cards, id, extra) => round(type, 'pick', prompt, 'Прослушай образец ещё раз и сравни варианты.', cards,
  Array.isArray(id) ? id : [id], extra);
const clip = sound => '@sound:' + sound;
const soundCard = id => card(id, '', 'voice', clip(id));
const soundChoice = (type, prompt, sample, variants, correct, extra = {}) => pick(type, prompt, variants.map(soundCard), correct, {
  sample, hideCardIndex: true, listenCards: true, ...extra,
});
const wordModel = (word, sound = null) => ({sample: word.audio, vocabularyItems: [word.spelling], phoneticModel: word.preschoolModel,
  syllableModel: word.syllableModel, stressIndex: word.stressIndex, targetSound: sound});
const schemeCards = [['vowel','Гласный · круг'], ['hard','Твёрдый согласный · квадрат'], ['soft','Мягкий согласный · ромб']]
  .map(([id,label]) => card(id, label, 'chip:' + id));
const categoryCards = [['vowel','Гласный · круг'], ['consonant','Согласный · квадрат']]
  .map(([id,label]) => card(id, label, 'chip:' + id));
const firstClass = (word, type, choices, accepted) => pick(type, 'Послушай слово. Каким был первый звук?', choices, accepted,
  wordModel(words[word], words[word].preschoolModel[0]));
const classOf = id => sounds[id].category === 'vowel' ? 'vowel' : 'consonant';
const sequence = (word, prompt, categories = 'full', extra = {}) => {
  const entry = words[word];
  const simple = categories === 'simple';
  const tokens = simple ? entry.preschoolModel.map(classOf) : scheme(entry);
  return round('soundScheme', 'order', prompt, 'Каждому звуку соответствует одна фишка. Иди слева направо.',
    simple ? categoryCards : schemeCards, [tokens], {
      ...wordModel(entry), repeatCards: true, ...extra,
    });
};
function ordinal(word, sound, prompt = 'Послушай слово и отметь место заданного звука.') {
  const entry = words[word];
  const correct = positions(entry, sound).map(i => String(i + 1));
  if (!correct.length) throw Error('A position exercise requires the target sound');
  const variants = entry.preschoolModel.map((_, i) => card(String(i + 1), 'Место ' + (i + 1), 'mark'));
  const config = {...wordModel(entry,sound), targetPosition: positions(entry,sound), samples: [clip(sound)]};
  return correct.length > 1
    ? round('soundPosition', 'multi', prompt, 'Прослушай слово до конца. Звук бывает в нескольких местах.', variants, [correct], config)
    : pick('soundPosition', prompt, variants, correct, config);
}
const light = word => scheme(words[word]);
const labels = {
  voiced: card('voiced', 'Звонкий', 'voice'),
  voiceless: card('voiceless', 'Глухой', 'air'),
  yes: card('yes', 'Слышу'),
  no: card('no', 'Не слышу'),
  same: card('same', 'Одинаково'),
  different: card('different', 'По-разному'),
};
const yesNo = (word, phoneme = 'm') => pick('speechSoundRecognition',
  'Послушай заданный звук, затем слово. Слышишь этот звук в слове?', [labels.yes,labels.no],
  positions(words[word],phoneme).length ? 'yes' : 'no', {...wordModel(words[word],phoneme),samples:[clip(phoneme)]});
const kind = sound => pick('vowelConsonantClassification', 'Послушай звук. Определи его группу.', categoryCards,
  classOf(sound), {sample:clip(sound), targetSound:sound});
const hardSoft = sound => pick('hardSoftDiscrimination', 'Послушай звук. Он твёрдый или мягкий?', schemeCards.slice(1),
  sounds[sound].category, {sample:clip(sound), targetSound:sound});
const voiceType = sound => pick('voicedVoicelessDiscrimination', 'Определи, участвует ли голос в образовании этого согласного.',
  [labels.voiced,labels.voiceless], sounds[sound].voicing, {sample:clip(sound), targetSound:sound});
const firstSound = (word, variants) => soundChoice('soundPosition', 'Какой звук первый? Прослушай слово и варианты.',
  words[word].audio, variants, words[word].preschoolModel[0], {...wordModel(words[word]), targetPosition:[0]});
const orderedSounds = (word, distractors) => {
  const entry = words[word];
  return round('phonemeSequence', 'order', 'Собери слово из отдельных звуков. Слушай каждую карточку.',
    'Сначала найди начало слова. Закончи последним звуком.',
    [...new Set([...entry.preschoolModel, ...distractors])].map(soundCard), [entry.preschoolModel],
    {...wordModel(entry), hideCardIndex:true, listenCards:true});
};
const similar = (one, two, same, type) => pick(type, 'Прослушай две записи. Они одинаковые или разные?',
  [labels.same,labels.different], same ? 'same' : 'different', {sample:one, samples:[two]});
const yesSound = (sound, distractors) => soundChoice('speechSoundRecognition', 'Найди запись с таким же звуком.',
  clip(sound), [sound, ...distractors], sound, {targetSound:sound});
const fromPair = ([one,two]) => soundChoice('voicedVoicelessDiscrimination', 'Послушай звук. Найди такой же в паре.',
  clip(two), [one,two], two, {targetSound:two});
const pictures = (target, pair) => pick('voicedVoicelessDiscrimination','Выбери рисунок к услышанному слову.',
  pair.map(word => card(word, '', words[word].art)), target, wordModel(words[target]));
const count = word => pick('soundScheme', 'Посчитай звуки в услышанном слове.',
  [2,3,4,5].map(n => card(String(n),String(n))), String(words[word].soundCount), wordModel(words[word]));
const chooseModel = word => {
  const answer = light(word).join('-');
  const groups = [...new Set([answer,'hard-vowel-hard','hard-hard-vowel-hard','soft-vowel-hard','hard-vowel-soft'])];
  return pick('soundScheme','Выбери схему слова.',groups.map(id => card(id,'', 'sound-row:'+id)),answer,wordModel(words[word]));
};

const lessons = [
  {
    goal:'Различать звуки речи и звуки окружающего мира, замечать звуковую последовательность.',
    scenes:[
      scene('Какие звуки вокруг?', ['Вот шаги. Это звук вокруг нас.', 'footsteps',['@environment:footsteps']], ['Теперь звук речи: он звучит в словах.', 'voice',[clip('m')]]),
      scene('Из чего состоит «мак»?', ['Сначала послушаем слово целиком.', 'poppy',['мак']], ['Вот его звуки по порядку. На каждый звук загорается фишка.', 'poppy',[clip('m'),clip('a'),clip('k')],light('мак')]),
      scene('Один звук меняет слово', ['Был мак. Заменим первый звук, остальные оставим на местах.', 'poppy',['мак'],light('мак')], ['Получился рак. Послушай, как изменилось начало.', 'crab',['рак'],light('рак')]),
    ],
    practice:[
      [pick('speechSoundRecognition','Какой из двух звуков относится к речи?',[card('step','','voice','@environment:footsteps'),soundCard('m')],'m',{listenCards:true,hideCardIndex:true}),pick('speechSoundRecognition','Слышишь дождь или звук речи?',[card('rain','Дождь','cloud'),card('speech','Звук речи','voice')],'rain',{sample:'@environment:rain'})],
      [yesSound('m',['s','a']),yesSound('s',['m','u'])],
      [yesNo('мак'),yesNo('кот'),yesNo('дом')],
      [similar('мак','рак',false,'speechSoundRecognition'),similar('сок','сок',true,'speechSoundRecognition')],
      [orderedSounds('мак',['r']),orderedSounds('рак',['m'])],
    ],
  },
  {
    goal:'Различать гласные и согласные на слух и в простых моделях.',
    scenes:[
      scene('Гласный звук', ['Когда произносим гласный, воздух свободно проходит через рот. Послушай примеры.', 'voice',[clip('a'),clip('u')],['vowel','vowel']]),
      scene('Согласный звук', ['Для согласных губы или язык создают преграду либо сужение. Некоторые согласные можно тянуть.', 'mouth',[clip('m'),clip('s')],['consonant','consonant']]),
      scene('Обозначения звуков', ['У гласного красный круг. Для согласного пока возьмём квадрат. Послушай слово «мак».', 'poppy',['мак'],['consonant','vowel','consonant']]),
    ],
    practice:[
      [kind('a'),kind('m'),kind('s'),kind('u')],
      [soundChoice('vowelConsonantClassification','Найди гласный звук этого слова.','сок',['s','o','k'],'o',wordModel(words['сок'],'o'))],
      [firstClass('мак','vowelConsonantClassification',categoryCards,'consonant'),firstSound('дом',['d','m','o'])],
      [sequence('сом','Послушай слово. Поставь фишки в том порядке, в каком слышишь гласные и согласные.','simple')],
      [sequence('лук','Два звуковых портала. Построй схему первого слова.','simple'),sequence('кот','Построй схему второго слова.','simple'),sequence('сыр','Построй схему третьего слова.','simple')],
    ],
  },
  {
    goal:'Слышать и моделировать твёрдость и мягкость согласных.',
    scenes:[
      scene('Лук и люк', ['В словах «лук» и «люк» по-разному звучит первый согласный.', 'onion',['лук','люк']], ['Сначала твёрдый, потом мягкий. Послушай отдельно.', 'voice',[clip('l'),clip('l-soft')],['hard','soft']]),
      scene('Две пары', ['Послушай твёрдый и мягкий звук в первой паре.', 'voice',[clip('m'),clip('m-soft')],['hard','soft']], ['А теперь в другой паре.', 'voice',[clip('n'),clip('n-soft')],['hard','soft']]),
      scene('Синий квадрат и зелёный ромб', ['Твёрдый согласный обозначаем синим квадратом. Мягкий — зелёным ромбом.', 'voice',[],['hard','soft']]),
    ],
    practice:[
      [similar(clip('m'),clip('m-soft'),false,'hardSoftDiscrimination'),similar(clip('n-soft'),clip('n-soft'),true,'hardSoftDiscrimination')],
      [firstClass('лук','hardSoftDiscrimination',schemeCards.slice(1),'hard'),firstClass('люк','hardSoftDiscrimination',schemeCards.slice(1),'soft')],
      [hardSoft('m'),hardSoft('m-soft'),hardSoft('n-soft')],
      [firstClass('нос','hardSoftDiscrimination',schemeCards.slice(1),'hard'),firstClass('нить','hardSoftDiscrimination',schemeCards.slice(1),'soft'),firstClass('мяч','hardSoftDiscrimination',schemeCards.slice(1),'soft')],
      ['лук','люк','мак','мяч'].map(word => sequence(word,'Кристаллы твёрдости и мягкости. Построй схему по записи.')),
    ],
  },
  {
    goal:'Различать парные звонкие и глухие согласные в ясных позициях.',
    scenes:[
      scene('Сравниваем пары', ['Послушай первый и второй звук в каждой паре. Первый звучит с голосом.', 'voice',[clip('b'),clip('p'),clip('d'),clip('t'),clip('z'),clip('s')]]),
      scene('Участвует ли голос?', ['Произнеси мягко, без усилия. В звонком согласном участвует голос. Глухой тоже можно произнести громко, но это не сделает его звонким.', 'air',[clip('z'),clip('s')]]),
      scene('Первый звук меняет слово', ['Послушай пары. Они начинаются с разных звуков.', 'book',['дом','том','бочка','почка','жар','шар']]),
    ],
    practice:[
      [similar(clip('d'),clip('d'),true,'voicedVoicelessDiscrimination'),similar(clip('z'),clip('s'),false,'voicedVoicelessDiscrimination')],
      [voiceType('b'),voiceType('p'),voiceType('z')],
      [firstSound('том',['t','d','m']),firstSound('жар',['zh','sh','r'])],
      [pictures('дом',['дом','том']),pictures('бочка',['бочка','почка']),pictures('шар',['жар','шар'])],
      voicingPairs.map(fromPair),
    ],
  },
  {
    goal:'Определять начальную, среднюю, конечную и повторные позиции звука.',
    scenes:[
      scene('В начале', ['В слове «сок» заданный звук слышится первым.', 'juice',[clip('s'),'сок'],['marked','mark','mark']]),
      scene('Внутри', ['В слове «коса» этот звук находится внутри слова. Послушай всё слово.', 'braid',[clip('s'),'коса'],['mark','mark','marked','mark']]),
      scene('В конце', ['В слове «нос» заданный звук звучит последним.', 'nose',[clip('s'),'нос'],['mark','mark','marked']]),
    ],
    practice:[
      [firstSound('сок',['s','k','o'])],
      [soundChoice('soundPosition','Выбери последний звук слова.','нос',['n','o','s'],'s',{...wordModel(words['нос'],'s'),targetPosition:[2]})],
      [ordinal('коса','s')],
      [ordinal('сом','s'),ordinal('коса','s'),ordinal('нос','s')],
      [ordinal('слон','s','Космический радар. Отметь точное место звука.'),ordinal('мост','s'),ordinal('сосна','s','Этот звук звучит два раза. Отметь оба места.')],
    ],
  },
  {
    goal:'Строить звуковые схемы с учётом последовательности и характеристик звуков.',
    scenes:[
      scene('Звуковая схема «мак»', ['Слово звучит целиком. Затем обозначим каждый звук.', 'poppy',['мак']], ['Твёрдый согласный, гласный, твёрдый согласный.', 'poppy',[clip('m'),clip('a'),clip('k')],light('мак')]),
      scene('Две разные схемы', ['Сравни начало схем слов «лук» и «люк».', 'onion',['лук'],light('лук')], ['В новой схеме мягкий согласный обозначен ромбом.', 'hatch',['люк'],light('люк')]),
      scene('Одна фишка для одного звука', ['Произнесём слово и по очереди установим его звуковые фишки.', 'house',['дом']], ['Три звука, три фишки.', 'house',[clip('d'),clip('o'),clip('m')],light('дом')]),
    ],
    practice:[
      [count('мак'),count('мост')],
      [chooseModel('дом')],
      [sequence('кот','В схеме не хватает последней фишки. Добавь её.', 'full', {initial:['hard','vowel']})],
      [sequence('лук','Построй схему слова самостоятельно.'),sequence('мел','Построй другую схему.')],
      ['мак','люк','кит','нос','слон'].map(word=>sequence(word,'Большой звуковой реактор. Собери полную схему по записи.')),
    ],
  },
];

export const secondWorld = defineModule(2, lessons);
