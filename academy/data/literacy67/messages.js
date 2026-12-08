const card = (id, label, art = null, audio = null) => ({id, label, art, audio});
const scene = (title, ...frames) => ({title, frames: frames.map(([text, art, blocks]) => ({text, art, blocks}))});
const round = (type, mechanic, instructionText, hint, cards, acceptedAnswers, extra = {}) => ({
  type, mechanic, instructionText, narrationText: instructionText, cards, acceptedAnswers, hint, ...extra,
});
const pick = (type, prompt, hint, cards, correct, extra) => round(type, 'pick', prompt, hint, cards, correct, extra);
const order = (type, prompt, hint, cards, answers, extra) => round(type, 'order', prompt, hint, cards, answers, extra);
const listen = (sample, art) => ({sample, art});
const number = n => card(String(n), String(n));
const count = (type, prompt, sentence, ...options) => pick(type, prompt, 'Мысленно положи по одной полоске на каждое слово.', options.map(number), [String(sentence.words.length)], {sentence, sample: sentence.text});
const strip = card('strip', 'Полоска слова');
const model = (prompt, sentence, extra = {}) => order('sentenceScheme', prompt, 'Даже очень короткое слово получает свою полоску.', [strip], [sentence.words.map(() => strip.id)], {
  sentence, sample: sentence.text, repeatCards: true, ...extra,
});
const oral = (type, prompt, hint, art, adultPrompt) => round(type, 'oral', prompt, hint, [], ['finished'], {art, adultPrompt});
const message = (text, words, art) => ({text, words, art});

export const sentences = {
  flight: message('Луми летит.', ['Луми', 'летит'], 'lumi-flight'),
  high: message('Луми летит высоко.', ['Луми', 'летит', 'высоко'], 'lumi-flight'),
  space: message('Луми летит в космос.', ['Луми', 'летит', 'в', 'космос'], 'lumi-flight'),
  rocket: message('Ракета летит.', ['Ракета', 'летит'], 'rocket'),
  crest: message('Ракета летит к Весте.', ['Ракета', 'летит', 'к', 'Весте'], 'rocket'),
  dock: message('Ракета садится на площадку.', ['Ракета', 'садится', 'на', 'площадку'], 'landing'),
  sing: message('Луми и Веста поют.', ['Луми', 'и', 'Веста', 'поют'], 'conversation'),
  flying: message('Летит!', ['Летит'], 'rocket'),
  write: message('Веста пишет письмо.', ['Веста', 'пишет', 'письмо'], 'writing'),
  send: message('Веста отправляет письмо.', ['Веста', 'отправляет', 'письмо'], 'sending'),
  receive: message('Луми получает письмо.', ['Луми', 'получает', 'письмо'], 'receiving'),
  tale: message('Луми рассказывает историю.', ['Луми', 'рассказывает', 'историю'], 'tale'),
};

const {flight, high, space, rocket, crest, dock, sing, flying, write, send, receive, tale} = sentences;
const oralSpeech = card('voice', 'Устная речь', 'voice');
const writtenSpeech = card('letter', 'Письменная речь', 'letter');
const pictures = [
  card('phone', 'Луми говорит по телефону', 'phone'),
  card('book', 'Луми молча читает', 'book'),
  card('tale', 'Веста слушает рассказ', 'tale'),
  card('writing', 'Веста пишет письмо', 'writing'),
];
const chooseChannel = (instruction, art, accepted) => pick('speechTypeClassification', instruction,
  'Подумай, может ли получатель услышать голос или ему удобнее прочитать.', [oralSpeech, writtenSpeech], accepted, {art});
const wordCards = sentence => sentence.words.map((word, i) => card('word-' + i, 'Слово ' + (i + 1), 'voice', word));
const wordOrder = (sentence, prompt, variants = null) => {
  const cards = wordCards(sentence);
  return order('wordSegmentation', prompt, 'Вспомни, какое слово ты услышал первым.', cards,
    variants ?? [cards.map(item => item.id)], {sentence, sample: sentence.text, hideCardIndex: true});
};
const story = [write, send, receive];
const storyCards = [...story, tale].map((item, i) => card('event-' + i, '', item.art, item.text));
const storyOrder = order('sentenceSequence', 'Собери историю. Сначала письмо написали, затем отправили, а потом получили.',
  'Чтобы получить письмо, его сначала надо отправить.', storyCards, [['event-0', 'event-1', 'event-2']]);

const lessons = [
  {
    goal: 'Различать устную и письменную речь в знакомых ситуациях.',
    scenes: [
      scene('Разговор с Вестой', ['Созвездие речи погасло. Поможем Весте снова доставлять послания.', 'conversation'], ['Привет, Веста! Я Луми. Ты меня слышишь?', 'conversation'], ['Луми говорит, а Веста слышит его голос. Это устная речь.', 'voice']),
      scene('Письмо из космоса', ['Сообщение можно написать. Тогда мысль передают буквы и слова.', 'writing'], ['Когда Луми молча читает письмо, он знакомится с письменной речью.', 'receiving']),
      scene('Услышать или прочитать', ['Разговор по телефону и рассказ, который мы слушаем, относятся к устной речи.', 'phone'], ['В книге и письме мы видим записанные слова. Это письменная речь.', 'book']),
    ],
    practice: [
      [chooseChannel('Луми разговаривает по телефону. Какую речь он использует?', 'phone', ['voice']), chooseChannel('Веста пишет письмо. Какую речь она использует?', 'writing', ['letter']), chooseChannel('Луми молча читает книгу. С какой речью он знакомится?', 'book', ['letter']), chooseChannel('Веста слушает рассказ Луми. Какую речь она слышит?', 'tale', ['voice'])],
      [pick('speechTypeClassification', 'В какой ситуации персонаж слушает чужой рассказ?', 'Вспомни, кто рассказывает, а кто слушает.', pictures.filter(item => item.id !== 'phone'), ['tale'])],
      [round('speechTypeClassification', 'multi', 'Отметь обе картинки, где слова написаны.', 'Ищи письмо или книгу.', pictures, [['book', 'writing']])],
      [chooseChannel('Веста находится рядом и просит ответить ей вслух. Как передать ответ?', 'conversation', ['voice']), chooseChannel('Веста сможет прочитать послание позже, но не может слушать запись. Как передать сообщение?', 'letter', ['letter']), chooseChannel('Веста может и прочитать записку, и послушать сообщение. Выбери удобный способ.', 'receiving', ['voice', 'letter'])],
      [chooseChannel('Звёздная почта. Доставь готовое послание Луми. Сейчас он может только слушать.', 'phone', ['voice']), chooseChannel('Доставь послание Весте. Она просит оставить ей готовую записку.', 'writing', ['letter']), chooseChannel('Веста рада получить сообщение любым способом. Отправь его.', 'receiving', ['voice', 'letter'])],
    ],
  },
  {
    goal: 'Отличать законченное высказывание от отдельного названия или незавершённой фразы.',
    scenes: [
      scene('Слово и мысль', ['Ракета.', 'rocket'], ['Ракета летит.', 'rocket', ['Ракета', 'летит']], ['Теперь понятно, что делает ракета. Мы высказали законченную мысль.', 'rocket']),
      scene('Доскажем мысль', ['Ракета летит к… Веста ждёт, когда Луми договорит.', 'conversation'], ['Ракета летит к Весте.', 'rocket', crest.words], ['Иногда и одного слова достаточно. Если Веста спрашивает, что происходит с ракетой, Луми может ответить: летит!', 'rocket']),
      scene('Сообщение, вопрос, просьба', ['Ракета летит. Так Луми сообщает, что происходит.', 'rocket'], ['Ракета летит? Так Веста спрашивает.', 'conversation'], ['Покажи ракету, пожалуйста. Это просьба.', 'rocket']),
    ],
    practice: [
      [pick('sentenceRecognition', 'Послушай. Это название предмета или сообщение о нём?', 'Назвать предмет и сообщить, что с ним происходит, можно по-разному.', [card('name', 'Название', 'rocket'), card('sentence', 'Сообщение', 'voice')], ['name'], listen('Ракета.', 'voice')), pick('sentenceRecognition', 'Послушай. Это название предмета или сообщение о нём?', 'Послушай, говорится ли здесь, что делает ракета.', [card('name', 'Название', 'rocket'), card('sentence', 'Сообщение', 'voice')], ['sentence'], listen(rocket.text, 'voice'))],
      [pick('sentenceRecognition', 'Послушай две записи. В какой из них мысль закончена?', 'Дослушай обе записи.', [card('unfinished', 'Первая запись', 'voice', 'Ракета летит к…'), card('whole', 'Вторая запись', 'voice', crest.text)], ['whole'], {listenCards: true})],
      [pick('sentenceRecognition', 'Доскажи: ракета летит к… Кого она навестит по сюжету?', 'Ракету ждёт совёнок Веста.', [card('vesta', 'Весте', 'vesta', 'Весте'), card('run', 'Бежит', 'flight', 'Бежит')], ['vesta'], {art: 'vesta', sample: 'Ракета летит к…'})],
      [pick('sentenceRecognition', 'Подбери законченное предложение к рисунку.', 'Веста держит лист и пишет.', [storyCards[0], storyCards[2], storyCards[3]], ['event-0'], {art: 'writing', listenCards: true})],
      [oral('sentenceRecognition', 'Башня мыслей. Скажи два предложения о Луми и Весте.', 'Можно рассказать, кто прилетел и кого он встретил.', 'conversation', 'Попросите ребёнка сказать две законченные мысли. Например: «Луми прилетел. Веста встретила его».')],
    ],
  },
  {
    goal: 'Слышать границы слов и выделять отдельные слова в устном предложении.',
    scenes: [
      scene('Два слова на двух карточках', [flight.text, 'lumi-flight'], ['Луми.', 'lumi-flight', ['Луми']], ['Летит.', 'lumi-flight', flight.words]),
      scene('Появилось третье слово', [high.text, 'lumi-flight'], ['Мы услышали три слова. Третье слово уточняет, как летит Луми.', 'lumi-flight', high.words]),
      scene('Короткому слову тоже нужна карточка', [sing.text, 'conversation'], ['И — отдельное слово. Оно соединяет имена Луми и Весты.', 'conversation', sing.words], [space.text, 'lumi-flight'], ['Слово «в» короткое. У него есть своя карточка.', 'lumi-flight', space.words]),
    ],
    practice: [
      [count('wordSegmentation', 'Послушай и отметь, сколько отдельных слов ты услышал.', flight, 1, 2, 3)],
      [model('Положи по одной полоске на каждое слово.', high)],
      [pick('wordSegmentation', 'Послушай предложение. Выбери запись с его первым словом.', 'Начало предложения звучит первым.', wordCards(crest), ['word-0'], {sample: crest.text, listenCards: true, hideCardIndex: true}), pick('wordSegmentation', 'Послушай предложение. Выбери запись с его последним словом.', 'Вслушайся в конец.', wordCards(crest), ['word-3'], {sample: crest.text, listenCards: true, hideCardIndex: true})],
      [wordOrder(sing, 'Послушай и собери предложение из аудиокарточек в услышанном порядке.')],
      [wordOrder(space, 'Космический поезд слов. Прицепи по вагону к каждому услышанному слову.'), model('Теперь у каждого вагона должна быть своя полоска. Построй схему второго сообщения.', dock, {train: true})],
    ],
  },
  {
    goal: 'Соотносить условную схему со словами предложения.',
    scenes: [
      scene('Схема из двух полосок', [rocket.text, 'rocket'], ['Положим по полоске под каждое слово. Начало выделено уголком.', 'rocket', rocket.words]),
      scene('Три полоски для трёх слов', ['В схеме три места. Послушаем предложение, которым их можно заполнить.', 'writing', ['', '', '']], [write.text, 'writing', write.words]),
      scene('Место для нового слова', [flight.text, 'lumi-flight', flight.words], [high.text, 'lumi-flight', high.words], ['Мы добавили слово «высоко». На схеме появилась ещё одна полоска.', 'lumi-flight', high.words]),
    ],
    practice: [
      [pick('sentenceScheme', 'Послушай и подбери готовую схему.', 'Одна полоска обозначает одно слово.', [1, 2, 3].map(n => card(String(n), 'Полосок: ' + n, 'scheme-' + n)), ['2'], {sample: rocket.text})],
      [wordOrder(rocket, 'Собери услышанное предложение из двух слов.'), model('Построй схему собранного предложения.', rocket)],
      [order('sentenceScheme', 'Посмотри на рисунок. Составь сообщение из трёх слов о том, что делает Веста.', 'Можно начать с того, кто пишет, или с того, что пишут.', wordCards(write), [['word-0','word-1','word-2'], ['word-0','word-2','word-1'], ['word-2','word-1','word-0'], ['word-2','word-0','word-1'], ['word-1','word-0','word-2'], ['word-1','word-2','word-0']], {art: 'writing', hideCardIndex: true})],
      [pick('sentenceScheme', 'Луми летит… Какое слово расскажет, насколько высоко он поднялся?', 'Вспомни, какое слово уточняет, как летит Луми.', [card('high', 'Высоко', null, 'Высоко'), card('letter', 'Письмо', 'letter', 'Письмо')], ['high'], {sample: flight.text}), model('Измени схему после добавления слова.', high, {initial: ['strip', 'strip']})],
      [oral('sentenceScheme', 'Конструктор звёздных предложений. Выбери схему из двух или трёх полосок и придумай своё предложение.', 'Скажи, кто что делает. Добавь одно уточнение, если выбрана длинная схема.', 'rocket', 'Выберите вместе две или три полоски. После ответа проверьте, хватает ли полосок для всех слов.',)],
    ],
  },
  {
    goal: 'Определять число слов в коротких устных предложениях, включая предлоги и союзы.',
    scenes: [
      scene('По одной полоске на слово', [flight.text, 'lumi-flight'], ['Луми.', 'lumi-flight', ['Луми']], ['Летит. Всего две полоски.', 'lumi-flight', flight.words]),
      scene('Две, три, четыре', [flight.text, 'lumi-flight', flight.words], [high.text, 'lumi-flight', high.words], [space.text, 'lumi-flight', space.words]),
      scene('Место для предлога', [space.text, 'lumi-flight'], ['«В» — отдельное слово. Для него нужна отдельная полоска.', 'lumi-flight', space.words]),
    ],
    practice: [
      [count('wordCounting', 'Посчитай слова в коротком сообщении.', rocket, 1, 2, 3)],
      [count('wordCounting', 'Выбери количество полосок для послания.', write, 2, 3, 4), count('wordCounting', 'Сколько слов в ответе? Веста спрашивает, что делает ракета. Луми отвечает одним восклицанием.', flying, 1, 2, 3)],
      [model('Посчитай слова в сообщении с предлогом.', space)],
      [pick('wordCounting', 'В каком сообщении больше слов?', 'Отметь по полоске для каждого слова в обеих записях.', [card('first', 'Первая запись', 'voice', receive.text), card('second', 'Вторая запись', 'voice', crest.text)], ['second'], {listenCards: true})],
      [flying, flight, send, sing, dock].map(sentence => model('Станция подсчёта слов. Построй схему сообщения.', sentence)),
    ],
  },
  {
    goal: 'Связывать предложения в небольшой последовательный рассказ.',
    scenes: [
      scene('Три события', ['Веста ещё только пишет письмо.', 'writing'], ['Теперь письмо летит сквозь звёзды.', 'sending'], ['Луми получает письмо.', 'receiving']),
      scene('Предложение к каждому кадру', [write.text, 'writing', write.words], [send.text, 'sending', send.words], [receive.text, 'receiving', receive.words]),
      scene('Один связный рассказ', ['Сперва Веста написала письмо. Затем она его отправила. Наконец Луми получил письмо.', 'story']),
    ],
    practice: [
      [ ...story.map((sentence, i) => pick('sentenceSequence', 'Подбери запись к рисунку.', 'Вспомни, что в эту минуту происходит с письмом.', storyCards, ['event-' + i], {art: sentence.art, listenCards: true}))],
      [storyOrder],
      [pick('sentenceSequence', 'Какое предложение не рассказывает о путешествии письма?', 'Послушай, говорится ли в записи о письме.', storyCards, ['event-3'], {art: 'story', listenCards: true})],
      [pick('sentenceSequence', 'Письмо уже отправили. Выбери последнее событие рассказа.', 'Что происходит после доставки?', storyCards, ['event-2'], {art: 'sending', listenCards: true})],
      [oral('sentenceSequence', 'Первое звёздное послание. Расскажи, как письмо добралось до Луми.', 'Начни со слова «сначала». Потом скажи, что произошло дальше и чем всё закончилось.', 'story', 'Предложите ребёнку связать три события своими словами. Допустимы разные формулировки и дополнительные подробности, если порядок событий сохраняется.')],
    ],
  },
];

export const firstWorld = Object.fromEntries(lessons.map(({goal, scenes, practice}, lessonIndex) => {
  const id = 'literacy-67-lesson-1-' + (lessonIndex + 1);
  const audioSrc = 'literacy67/media/voice-1-' + (lessonIndex + 1) + '.mp3';
  return [id, {
    format: 'literacy67', world: 1, goal, scenes, audioSrc,
    practice: practice.map((rounds, index) => {
      const exerciseId = id + '-exercise-' + (index + 1);
      const enriched = rounds.map((item, roundIndex) => {
        const {art, cards, sentence, sample, type, mechanic, acceptedAnswers, adultPrompt} = item;
        return {...item, id: exerciseId + '-round-' + (roundIndex + 1), educationalGoal: goal,
          audioSrc, transcript: [item.narrationText, sample, ...cards.map(option => option.audio)].filter(Boolean),
          visualAssets: [...new Set([art, ...cards.map(option => option.art)].filter(Boolean))],
          vocabularyItems: sentence?.words ?? [], targetSound: null, targetLetter: null, targetPosition: null,
          phoneticModel: null, syllableModel: null, stressIndex: null,
          acceptedVariants: acceptedAnswers.slice(1), validationRule: mechanic, difficulty: Math.min(3, index + 1),
          responseMode: mechanic === 'oral' ? 'oral' : 'digital', requiresAdult: false, readingSupportMode: 'listen',
          adultPrompt: adultPrompt ?? 'При необходимости прочитайте инструкцию. Дайте ребёнку время подумать.',
        };
      });
      return {...enriched[0], id: exerciseId, kind: 'literacy67', rounds: enriched};
    }),
  }];
}));
