export const alphabet = [...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'];
export const vowels = [...'АЕЁИОУЫЭЮЯ'];
export const signs = ['Ъ', 'Ь'];
export const consonants = alphabet.filter(glyph => !vowels.includes(glyph) && !signs.includes(glyph));
export const letterAudio = glyph => '@letter:' + glyph;
export const soundAudio = id => '@sound:' + id;
export const syllableAudio = part => '@syllable:' + part.toLowerCase();
export const blendAudio = part => '@blend:' + part.toLowerCase();
export const card = (id, label = id, art = null) => ({id, label, art});
export const letter = glyph => card(glyph, glyph, 'letters:' + glyph);
export const textArt = text => 'letters:' + text;
export const frame = (text, {art = 'lumi', textOnStage, audioExamples = [], tokens, syllables} = {}) => ({
  text, art: textOnStage ? textArt(textOnStage) : art, audioExamples, tokens, syllables,
});
export const scene = (title, ...frames) => ({title, frames});

const round = (type, mechanic, instructionText, hint, cards, acceptedAnswers, extra = {}) => ({
  type, mechanic, instructionText, narrationText: instructionText, hint, cards, acceptedAnswers, ...extra,
});
export const pick = (type, prompt, cards, answer, extra = {}, hint = 'Посмотри на образец и попробуй ещё раз.') =>
  round(type, 'pick', prompt, hint, cards, [answer], extra);
export const multi = (type, prompt, cards, answer, extra = {}, hint = 'Ещё раз проверь каждую карточку.') =>
  round(type, 'multi', prompt, hint, cards, [answer], extra);
export const order = (type, prompt, cards, answer, extra = {}, hint = 'Посмотри, с чего начинается образец.') =>
  round(type, 'order', prompt, hint, cards, [answer], extra);
export const oral = (type, prompt, adultPrompt, extra = {}) =>
  round(type, 'oral', prompt, 'Можно попросить взрослого помочь.', [], ['finished'], {adultPrompt, ...extra});
export const selectText = (type, prompt, options, answer, extra, hint) =>
  pick(type, prompt, options.map(value => card(value, value)), answer, extra, hint);
export const recognize = (glyph, options) => pick('letterRecognition', 'Найди букву, которую назвал Хранитель.',
  [...options].map(letter), glyph, {targetLetter: glyph, sample: letterAudio(glyph)}, 'Проверь форму буквы.');
export const matchCase = (glyph, options) => pick('letterCase', 'Подбери строчную букву к заглавной.',
  [...options].map(value => letter(value.toLowerCase())), glyph.toLowerCase(), {art: textArt(glyph), targetLetter: glyph});
export const soundLetter = (glyph, id, options) => pick('soundToLetter', 'Послушай звук и выбери букву.',
  [...options].map(letter), glyph, {targetLetter: glyph, targetSound: id, sample: soundAudio(id)}, 'Вслушайся в отдельный звук.');
export function classifyLetters(glyphs, group) {
  const members = {vowel: vowels, consonant: consonants, sign: signs}[group];
  const prompt = {vowel: 'Выбери все гласные буквы.', consonant: 'Выбери все согласные буквы.',
    sign: 'Выбери мягкий и твёрдый знаки.'}[group];
  return multi('letterCategory', prompt, [...glyphs].map(letter),
    [...glyphs].filter(glyph => members.includes(glyph)));
}

export const letterWord = (word, index, options, {showExample = true, art} = {}) => {
  const letters = [...word.toUpperCase()];
  const answer = letters[index];
  letters[index] = '□';
  return pick('completeSpelling', 'Выбери букву для пустого места.', [...options].map(letter), answer, {
    art: art ?? textArt(showExample ? word.toUpperCase() + ' / ' + letters.join('') : letters.join('')),
    sample: word.toLowerCase(), targetLetter: answer, targetPosition: index, vocabularyItems: [word.toLowerCase()],
  });
};
const build = (type, prompt, pieces, extras, extra) =>
  order(type, prompt, [...new Set([...pieces, ...extras])].map(value => card(value)), pieces, {
    repeatCards: new Set(pieces).size < pieces.length, ...extra,
  }, 'Поставь нужные карточки в порядке слева направо.');
export const buildLetters = (word, extras, extra = {}, prompt = 'Собери запись из букв.') =>
  build('letterBuilder', prompt, [...word.toUpperCase()], [...extras], extra);
export const buildSyllables = (parts, extras, extra = {}, prompt = 'Собери слово из слогов.') =>
  build('syllableBuilder', prompt, parts, extras, extra);
export const buildSentence = (words, extras, extra = {}, prompt = 'Собери предложение из карточек.') =>
  build('sentenceBuilder', prompt, words, extras, extra);
export const hearSyllable = (part, options, prompt = 'Послушай слог и выбери его запись.') =>
  selectText('syllableReading', prompt, options, part,
    {sample: syllableAudio(part), adultPrompt: 'Произнесите нужный слог слитно. Затем предложите ребёнку показать запись.'},
    'Сравни первую и последнюю буквы.');
export const readWithAdult = (text, {art = textArt(text), prompt = 'Прочитай вместе со взрослым.'} = {}) =>
  oral('supportedReading', prompt, 'Показывайте карточку, проведите пальцем слева направо, дайте ребёнку время. Прочитайте вместе или прочитайте сами и попросите показать услышанное.', {art});
export const punctuation = (text, sign, sample, prompt = 'Какой знак поставить в конце?') =>
  selectText('punctuation', prompt, ['.', '?', '!'], sign, {art: textArt(text), sample,
    adultPrompt: 'Произнесите фразу с нужной интонацией. В задании на слух произнесите её до того, как покажете знак.'},
  'Вспомни, рассказывает, спрашивает или восклицает герой.');
