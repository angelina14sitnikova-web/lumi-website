import {defineModule} from './module.js';
import {scheme, words} from './words.js';

export const symbolsWorld = {
  location: 'Планета сияющих символов',
  reward: 'Хранитель сияющих букв',
  crystal: 'Созвездие символов',
  literacyGuardian: 'Кошечка Альфа',
};

const vowelSet = 'АОУИЫЭЕЁЮЯ';
const card = (id, label = id, art = null) => ({id, label, art});
const letter = glyph => card(glyph, glyph, 'letters:' + glyph);
const nameAudio = glyph => '@letter:' + glyph;
const soundAudio = id => '@sound:' + id;
const scene = (title, ...frames) => ({title, frames: frames.map(([text, glyphs, audioExamples = [], tokens]) =>
  ({text, art: glyphs ? 'letters:' + glyphs : 'voice', audioExamples, tokens}))});
const round = (type, mechanic, instructionText, hint, cards, accepted, extra = {}) => ({
  type, mechanic, instructionText, narrationText: instructionText, hint, cards,
  acceptedAnswers: [accepted], ...extra,
});
const pick = (type, prompt, cards, answer, extra = {}, hint = 'Посмотри на карточки ещё раз.') =>
  round(type, 'pick', prompt, hint, cards, answer, extra);
const find = (glyph, choices) => pick('letterRecognition', 'Найди букву, которую назвала Альфа.',
  [...choices].map(letter), glyph, {targetLetter: glyph, sample: nameAudio(glyph)}, 'Сравни форму букв на карточках.');
const matchCase = (glyph, choices) => pick('letterCase', 'Подбери маленькую букву к заглавной.',
  [...choices.toLowerCase()].map(letter), glyph.toLowerCase(), {art: 'letters:' + glyph, targetLetter: glyph});
const matchSound = (glyph, id, choices) => pick('soundToLetter', 'Послушай звук и выбери букву.',
  [...choices].map(letter), glyph, {sample: soundAudio(id), targetSound: id, targetLetter: glyph}, 'Вслушайся в звук.');
const fill = (word, index, choices) => {
  const pattern = [...word];
  const glyph = pattern[index];
  pattern[index] = '□';
  return pick('completeSpelling', 'Восстанови букву. Сверься со словом на образце.',
    [...choices].map(letter), glyph, {art: 'letters:' + word + ' / ' + pattern.join(''), sample: word.toLowerCase(),
      targetLetter: glyph, targetPosition: index, vocabularyItems: [word.toLowerCase()]}, 'Сравни буквы на одном и том же месте.');
};
const starts = (word, choices) => pick('initialLetter', 'Какая буква стоит в начале записи?',
  [...choices].map(letter), word[0], {art: 'letters:' + word, sample: word.toLowerCase(),
    targetLetter: word[0], targetPosition: 0, vocabularyItems: [word.toLowerCase()]}, 'Начни смотреть слева.');
const categorize = (choices, vowel) => round('letterCategory', 'multi',
  vowel ? 'Выбери все гласные буквы.' : 'Выбери все согласные буквы.',
  'Вспомни, в какой группе Альфа показала эти буквы.',
  [...choices].map(letter), [...choices].filter(glyph => vowelSet.includes(glyph) === vowel));
const positions = ['Слева', 'Справа'];
const segments = (glyph, pieces) => {
  const ids = pieces.filter(([,needed]) => needed).map(([id]) => id);
  return round('letterConstruction', 'multi', 'Выбери детали, из которых собрана буква ' + glyph + '.',
    'Сравни направление, форму и место каждой детали с образцом.',
    pieces.map(([id,, label]) => card(id, label, 'letter-part:' + id)), ids,
    {art: 'letter-assembly:' + glyph, targetLetter: glyph});
};
const buildA = () => segments('А', [['a-left', true, 'Левая наклонная'], ['a-right', true, 'Правая наклонная'],
  ['a-cross', true, 'Перекладина'], ['top', false, 'Верхняя перекладина']]);
const buildO = () => segments('О', [['o-left', true, 'Левая дуга'], ['o-right', true, 'Правая дуга'],
  ['a-cross', false, 'Перекладина'], ['a-left', false, 'Наклонная']]);
const buildU = () => segments('У', [['u-left', true, 'Короткая наклонная'], ['u-right', true, 'Длинная наклонная'],
  ['o-right', false, 'Дуга'], ['top', false, 'Верхняя перекладина']]);
const buildI = () => segments('И', [['side-left', true, 'Левая вертикаль'], ['side-right', true, 'Правая вертикаль'],
  ['i-diagonal', true, 'Наклонная вверх'], ['a-cross', false, 'Перекладина']]);
const softPair = (pair, soft) => pick('consonantComparison',
  'В каком слове первый согласный звук мягкий?',
  pair.map((word, i) => card(word, positions[i], 'letters:' + word.toUpperCase())),
  soft, {sample: pair[0], samples: pair.slice(1), vocabularyItems: pair},
  'Произнеси оба слова. Сравни самые первые звуки.');
const captionWord = spelling => spelling.toUpperCase();
const modelWords = {
  ...words,
  конь: {spelling: 'конь', letterCount: 4, soundCount: 3, preschoolModel: ['k', 'o', 'n-soft']},
};
const models = (word) => {
  const entry = modelWords[word];
  const correct = entry.letterCount + '/' + entry.soundCount;
  return pick('compareSpellingAndSounds', 'Сколько здесь букв и сколько звуков?',
    ['3/3', '4/3', '4/4'].map(id => {
      const [letters, sounds] = id.split('/');
      return card(id, letters + ' буквы, ' + sounds + ' звука');
    }), correct, {art: 'letters:' + captionWord(word), sample: word, phoneticModel: entry.preschoolModel,
      vocabularyItems: [word]}, 'Буквы можно пересчитать в записи. Звуки считаем, когда произносим слово.');
};

const lessons = [
  {
    goal: 'Различать слышимый звук и видимую букву.',
    scenes: [
      scene('Что можно услышать', ['Альфа произносит [а]. Этот звук можно услышать и повторить.', null, [soundAudio('a')]]),
      scene('Что можно увидеть', ['Вот буква А. Её можно увидеть, написать или собрать из деталей.', 'А', [nameAudio('А')]]),
      scene('Звучание и запись', ['Послушай слово «мак».', null, ['мак']],
        ['Теперь посмотри на его запись. Буква А стоит между М и К.', 'МАК']),
    ],
    practice: [
      [pick('soundOrLetter', 'Что ты услышишь, когда Альфа произнесёт [а]?', [card('sound', 'Звук'), card('letter', 'Буква')], 'sound', {sample: soundAudio('a')})],
      [matchSound('А', 'a', 'АОУ')],
      [pick('sameLetter', 'Найди точно такую же букву.', [...'АОУ'].map(letter), 'А', {art: 'letters:А'})],
      [matchSound('А', 'a', 'АУО'), matchSound('У', 'u', 'ОУА')],
      [matchSound('О', 'o', 'УАО'), pick('soundOrLetter', 'Музей звуков и букв. Что сейчас на витрине?', [card('sound', 'Звук'), card('letter', 'Буква')], 'letter', {art: 'letters:А'})],
    ],
  },
  {
    goal: 'Узнавать заглавные и строчные А, О, У и соотносить их с гласными звуками в ясной позиции.',
    scenes: [
      scene('А и а', ['У буквы А есть заглавная и строчная формы. В начале слова «аист» слышится [а].', 'А а / АИСТ', [nameAudio('А'), 'аист']]),
      scene('О и о', ['Сравни О и о. В начале слова «осы» слышится [о].', 'О о / ОСЫ', [nameAudio('О'), 'осы']]),
      scene('У и у', ['Сравни У и у. Слово «утка» начинается со звука [у].', 'У у / УТКА', [nameAudio('У'), 'утка']]),
    ],
    practice: [
      [...'АОУ'].map(glyph => find(glyph, 'АОУ')),
      [...'АОУ'].map(glyph => matchCase(glyph, 'АОУ')),
      [buildA(), buildO(), buildU()],
      [['А','a'], ['О','o'], ['У','u']].map(([glyph,id]) => matchSound(glyph, id, 'АОУ')),
      [fill('АИСТ', 0, 'АОУ'), fill('ОСЫ', 0, 'АОУ'), fill('УТКА', 0, 'АОУ')],
    ],
  },
  {
    goal: 'Узнавать И, Ы, Э и различать ударные [и] и [ы].',
    scenes: [
      scene('И и и', ['Альфа нашла букву И. Слово «иглы» начинается со звука [и].', 'И и / ИГЛЫ', [nameAudio('И'), 'иглы']]),
      scene('Ы и ы', ['У буквы Ы две формы. В середине слова «сыр» слышится [ы].', 'Ы ы / СЫР', [nameAudio('Ы'), 'сыр']]),
      scene('Э и э', ['Посмотри на Э и э. В начале слова «эхо» слышится [э].', 'Э э / ЭХО', [nameAudio('Э'), 'эхо']]),
    ],
    practice: [
      [...'ИЫЭ'].map(glyph => find(glyph, 'ИЫЭ')),
      [...'ИЫЭ'].map(glyph => matchCase(glyph, 'ИЫЭ')),
      [matchSound('И', 'i', 'ИЫ'), matchSound('Ы', 'y', 'ИЫ')],
      [fill('ИГЛЫ', 0, 'ИЫЭ'), fill('СЫР', 1, 'ИЫЭ'), fill('ЭХО', 0, 'ИЫЭ')],
      [buildI(), ...[...'АОУИЫЭ'].map(glyph => find(glyph, 'АОУИЫЭ'))],
    ],
  },
  {
    goal: 'Узнавать Е, Ё, Ю, Я и замечать разные звуковые соответствия в данных примерах.',
    scenes: [
      scene('Четыре сияющие буквы', ['Посмотри на Е, Ё, Ю, Я. У Ё две точки.', 'Е е / Ё ё / Ю ю / Я я',
        [...'ЕЁЮЯ'].map(nameAudio)]),
      scene('Два звука в начале слова', ['В начале слов «ель», «ёж», «юла» и «яма» слышится [й’], затем гласный.', 'ЕЛЬ / ЁЖ / ЮЛА / ЯМА',
        ['ель', 'ёж', 'юла', 'яма']]),
      scene('После согласного', ['В слове «люк» слышится мягкий [л’], затем [у]. Сравни со словом «лук».', 'ЛУК / ЛЮК', ['лук', 'люк']],
        ['В слове «мял» слышится мягкий [м’], затем [а]. Сравни со словом «мал».', 'МАЛ / МЯЛ', ['мал', 'мял']]),
    ],
    practice: [
      [...'ЕЁЮЯ'].map(glyph => find(glyph, 'ЕЁЮЯ')),
      [...'ЕЁЮЯ'].map(glyph => matchCase(glyph, 'ЕЁЮЯ')),
      ['ЕЛЬ', 'ЁЖ', 'ЮЛА', 'ЯМА'].map(word => starts(word, 'ЕЁЮЯ')),
      [softPair(['лук', 'люк'], 'люк'), softPair(['мал', 'мял'], 'мял')],
      ['ЕЛЬ', 'ЁЖ', 'ЮЛА', 'ЯМА'].map(word => fill(word, 0, 'ЕЁЮЯ')),
    ],
  },
  {
    goal: 'Узнавать М, С, Т и различать название буквы и обозначаемый ею звук.',
    scenes: [
      scene('М, С, Т', ['Альфа открывает витрину с согласными буквами М, С и Т.', 'М м / С с / Т т', [...'МСТ'].map(nameAudio)]),
      scene('Название и звук', ['Буквы называют «эм», «эс», «тэ». Послушай отдельно звуки [м], [с], [т].', 'М С Т', ['m', 's', 't'].map(soundAudio)]),
      scene('Твёрдо и мягко', ['Одна согласная буква может обозначать твёрдый или мягкий звук. Сравни первые звуки слов «мак» и «мяч».', 'МАК / МЯЧ', ['мак', 'мяч']]),
    ],
    practice: [
      [...'МСТ'].map(glyph => find(glyph, 'МСТ')),
      [categorize('АМСТО', true), categorize('АМСТО', false)],
      [['М','m'], ['С','s'], ['Т','t']].map(([glyph,id]) => matchSound(glyph, id, 'МСТ')),
      ['МАК', 'СЫР', 'ТОМ'].map(word => starts(word, 'МСТ')),
      [categorize('МИСАТУ', false), ...[...'МСТ'].map(glyph => matchCase(glyph, 'МСТ'))],
    ],
  },
  {
    goal: 'Сопоставлять последовательности букв и звуков в знакомых словах.',
    scenes: [
      scene('Как записано слово', ['Вот слово «мак». Слева направо стоят М, А и К.', 'МАК', ['мак']],
        ['Произнеси «мак». По порядку слышны [м], [а], [к].', null, ['m','a','k'].map(soundAudio), scheme(words.мак)]),
      scene('Порядок важен', ['В слове «сом» сначала слышен [с], в конце — [м]. Посмотри, где стоят С и М.', 'СОМ', ['сом'], scheme(words.сом)]),
      scene('Букв может быть больше', ['В слове «конь» четыре буквы и три звука. Ь показывает мягкость звука [н’].', 'КОНЬ', ['конь'], scheme(modelWords.конь)]),
    ],
    practice: [
      [pick('letterInWord', 'Найди букву, которая стоит в середине слова.', [...'МАК'].map(letter), 'А', {art: 'letters:МАК'})],
      [starts('СОМ', 'СОМ'), matchSound('М', 'm', 'МСТ')],
      [fill('МАК', 1, 'ОАУ'), fill('СОМ', 0, 'СМТ')],
      ['мак', 'сом', 'конь'].map(models),
      [find('Ё', 'ЕЁЮЯ'), matchCase('Т', 'МСТ'), matchSound('С', 's', 'МСТ'), models('конь')],
    ],
  },
];

// Attach these lessons to the public catalog after the required recordings and
// world illustrations have been added and verified.
export const symbolsDraft = defineModule(4, lessons);
