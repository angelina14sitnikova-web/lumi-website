import {defineModule} from './module.js';
import {scheme, sounds, words} from './words.js';
import {syllableWords} from './rhythm.js';
import {alphabet, buildLetters, buildSentence, buildSyllables, card, classifyLetters, consonants, frame,
  letter, letterWord, matchCase, multi, order, oral, pick, punctuation, readWithAdult, recognize, scene,
  selectText, signs, soundAudio, textArt, vowels} from './activities.js';

const show = (title,text,textOnStage,extra={}) => scene(title,frame(text,{textOnStage,...extra}));
const alphabetGroup = (group, options, title) =>
  multi('alphabetCollection', title, options.map(letter), group, {}, 'Проверь, какие буквы входят в эту группу.');
const position = (word, end, options) => {
  const pattern = words[word].preschoolModel;
  const targetSound = end ? pattern.at(-1) : pattern[0];
  return pick('soundPosition', end ? 'Какой звук в конце слова?' : 'Какой звук в начале слова?',
    options.map(id=>card(id,'[' + sounds[id].label + ']')),targetSound,{sample:word,vocabularyItems:[word],targetSound,
      targetPosition:end ? pattern.length-1 : 0},'Произнеси слово медленно и прислушайся к нужному месту.');
};
const commonSound = (ids, target, last = false) => multi('soundPosition',
  last ? 'Выбери все слова с этим звуком в конце.' : 'Выбери все слова, которые начинаются с этого звука.',
  ids.map(id=>({...card(id,'', 'voice'),audio:id})),ids.filter(id=>last ?
    words[id].preschoolModel.at(-1) === target : words[id].preschoolModel[0] === target),
  {sample:soundAudio(target),listenCards:true,hideCardIndex:true,targetSound:target},
  'Послушай каждую запись и сравни звуки.');
const soundCard = (id, model) => card(id,'Модель ' + id,'sound-row:' + model.join('-'));
const count = (word, unit) => {
  const entry = words[word] ?? syllableWords[word];
  const syllables = unit === 'syllable';
  return selectText('counting',syllables ? 'Сколько слогов в слове?' : 'Сколько звуков в слове?',
    ['1','2','3','4'],String(syllables ? entry.syllableCount : entry.soundCount),{sample:entry.audio,vocabularyItems:[entry.spelling]});
};
const soundScheme = (word, distractors) => {
  const model = scheme(words[word]);
  return pick('soundScheme','Выбери модель слова.',[soundCard('А',model),...distractors.map((d,i)=>soundCard(i ? 'В' : 'Б',d))],
    'А',{sample:word,phoneticModel:words[word].preschoolModel});
};
const syllableScheme = word => {
  const entry = syllableWords[word];
  return pick('syllableScheme','Выбери слоговую схему.',[1,2,3,4].map(n=>card(String(n),'','syllable-row:'+n)),
    String(entry.syllableCount),{sample:entry.audio,syllableModel:entry.syllableModel});
};
const stressed = word => {
  const entry = syllableWords[word];
  return pick('stressPosition','Какой слог ударный?',entry.syllableModel.map((_,i)=>card(String(i),'Слог ' + (i+1),'stress-row:'+entry.syllableCount+'-'+i)),
    String(entry.stressIndex),{sample:entry.audio,syllableModel:entry.syllableModel,stressIndex:entry.stressIndex});
};
const chipKinds = ['vowel','hard','soft'];
const chips = chipKinds.map((id,i)=>card(id,['Гласный','Твёрдый согласный','Мягкий согласный'][i],'chip:'+id));
const rebuildScheme = (word, initial = []) => order('soundSchemeBuilder','Разложи фишки по порядку звуков.',
  chips,scheme(words[word]),{sample:word,initial,repeatCards:true,phoneticModel:words[word].preschoolModel},
  'Красный круг — гласный, синий квадрат — твёрдый согласный, зелёный ромб — мягкий согласный.');
const missingChip = word => {
  const model = scheme(words[word]);
  return pick('soundSchemeBuilder','Какая фишка пропущена?',chips,model[1],
    {sample:word,art:'sound-row:' + [model[0],'mark',model[2]].join('-')});
};
const compose = (word, distractors) => buildLetters(word,distractors,{sample:word,art:words[word]?.art});
const chooseSyllable = (word, prefix, correct, options, art) =>
  selectText('missingSyllable','Дополни слово ' + prefix + '…',options,correct,{sample:word,art});
const letterGroups = [
  alphabetGroup(vowels,[...vowels,...consonants.slice(0,4)],'Добавь на карту все десять гласных букв.'),
  ...[consonants.slice(0,7),consonants.slice(7,14),consonants.slice(14)].map(group =>
    alphabetGroup(group,[...group,'А','Ы','Ь'],'Добавь на карту согласные буквы с этой панели.')),
  alphabetGroup(signs,['Ъ','Ь','Б','Ы','Й'],'Добавь на карту два знака.'),
];

export const finaleWorld = defineModule(9, [
  {
    goal:'Вспомнить все 33 буквы и различать гласные буквы, согласные буквы и два знака.',
    scenes:[
      show('Десять гласных букв','Эти десять букв помогают обозначать гласные звуки.',vowels.join(' ')),
      show('Двадцать одна согласная','Астрал собирает буквы, которые обозначают согласные звуки.',consonants.join(' ')),
      show('Два знака','Ь и Ъ занимают свои места в алфавите. Отдельных звуков они не обозначают.','Ь  Ъ'),
    ],
    practice:[
      [recognize('Ж','ЖШЗ'),recognize('Ё','ЁЕЯ'),recognize('Ъ','ЬЪЫ')],
      [matchCase('Д','ДЛБ'),matchCase('Р','РПБ')],
      [classifyLetters('АМЁШЪ','vowel'),classifyLetters('ЮЖУТЬ','consonant'),classifyLetters('МЪЫЬЙ','sign')],
      [letterWord('мак',0,'МНЛ'),letterWord('шар',0,'ШЖЩ'),letterWord('конь',3,'ЬЪЙ')],
      letterGroups,
    ],
  },
  {
    goal:'Находить первый и последний звуки и объединять слова по общему звуку.',
    scenes:[
      show('Первый звук','В слове «мак» первым слышится [м].','МАК',{audioExamples:['мак',soundAudio('m')]}),
      show('Последний звук','В слове «дом» последним слышится [м].','ДОМ',{audioExamples:['дом',soundAudio('m')]}),
      show('Цепочка','«Дом» заканчивается на [м]. Слово «мак» начинается с [м]. Получилась звуковая цепочка.','ДОМ → МАК'),
    ],
    practice:[
      [position('мак',false,['m','a','k']),position('сок',false,['s','k','o'])],
      [position('дом',true,['d','m','o']),position('кот',true,['k','o','t'])],
      [commonSound(['мак','мост','кот','сок'],'m')],
      [commonSound(['рак','мак','дом','кот'],'k',true)],
      [selectText('soundChain','Продолжи цепочку. Какое слово начинается с последнего звука слова «дом»?',
        ['мак','кот','рак'],'мак',{sample:'дом'})],
    ],
  },
  {
    goal:'Делить слова на слоги, составлять схемы и находить ударный слог.',
    scenes:[
      show('По слогам','В слове «луна» слышны два слога: лу и на.','ЛУ / НА',{audioExamples:['луна́']}),
      show('Схема','У слова «ракета» три слога. Каждому слогу соответствует один блок.','РА / КЕ / ТА',
        {syllables:['syllable','syllable','syllable'],audioExamples:['раке́та']}),
      show('Ударный слог','В слове «ракета» сильнее звучит второй слог. Над ним появляется звезда.','РА / КЕ / ТА',
        {syllables:['syllable','stress','syllable'],audioExamples:['раке́та']}),
    ],
    practice:[
      [count('луна́','syllable'),count('раке́та','syllable')],
      [syllableScheme('лиса́'),syllableScheme('черепа́ха')],
      [buildSyllables(['ЛИ','СА'],['МА','НА'],{sample:'лиса́',art:'fox'})],
      [stressed('луна́'),stressed('раке́та')],
      [syllableScheme('ра́дуга'),stressed('ра́дуга')],
    ],
  },
  {
    goal:'Сопоставлять звуки с условными обозначениями и строить звуковую схему.',
    scenes:[
      show('Три вида фишек','Круг отмечает гласный, квадрат — твёрдый согласный, ромб — мягкий согласный.',null,{tokens:chipKinds}),
      show('Схема слова «мак»','Произнеси слово по порядку. [м] и [к] твёрдые, [а] гласный.','МАК',{tokens:scheme(words.мак),audioExamples:['мак']}),
      show('Мягкий согласный','В слове «люк» первый звук мягкий. Поэтому на первом месте ромб.','ЛЮК',{tokens:scheme(words.люк),audioExamples:['люк']}),
    ],
    practice:[
      [count('мак','sound'),count('мост','sound')],
      [soundScheme('люк',[scheme(words.лук),['soft','hard','vowel']])],
      [missingChip('дом')],
      [rebuildScheme('лук',['soft','vowel','hard'])],
      [rebuildScheme('мак'),rebuildScheme('кит')],
    ],
  },
  {
    goal:'Составлять слова и короткие предложения и выбирать знак по смыслу.',
    scenes:[
      show('Слово из букв','Из К, О и Т складывается целое слово.','К + О + Т → КОТ'),
      show('Из слогов','Из двух слогов можно собрать название знакомого предмета.','ЛУ + НА → ЛУНА'),
      show('Послание','Поставь слова по порядку. В конце спокойного сообщения нужна точка.','Луми читает книгу.'),
    ],
    practice:[
      [compose('кот','ДМ')],
      [chooseSyllable('луна́','ЛУ','НА',['ЛА','НА','МА'],'moon')],
      [buildSentence(['Луми','читает','книгу'],['поёт'],{art:textArt('Луми читает книгу.')})],
      [punctuation('Луми читает книгу □','.','Луми читает книгу.')],
      [buildSentence(['Кот','спит.'],['летит.'],{art:'sleeping-cat'}),readWithAdult('Кот спит. Луми читает книгу.')],
    ],
  },
  {
    goal:'Применить звуковой анализ, слоговое деление, знание букв и работу с предложением в едином приключении.',
    scenes:[
      show('У входа в Цитадель','Астрал открывает порталы. В первом понадобятся звуки, во втором — слоги.','ЗВУКИ / СЛОГИ'),
      show('Ключи для порталов','Следующим порталам нужны буквы и предложение с подходящим знаком.','БУКВЫ / ПРЕДЛОЖЕНИЯ'),
      show('Последнее послание','Собери последнее звёздное послание для Великой звёздной азбуки.','Луми нашёл звезду.'),
    ],
    practice:[
      [position('мак',false,['m','a','k']),rebuildScheme('дом')],
      [count('луна́','syllable'),stressed('раке́та')],
      [matchCase('Л','ЛМН'),letterWord('кот',1,'ОИА',{showExample:false})],
      [buildSentence(['Где','звезда?'],['книга.'],{art:textArt('Где звезда?')}),punctuation('Где звезда □','?','Где звезда?')],
      [buildSentence(['Луми','нашёл','звезду.'],['луну.'],{art:textArt('Луми нашёл звезду.')}),
        oral('finalMessage','Передай последнее звёздное послание.',
          'Прочитайте вместе «Луми нашёл звезду». Попросите ребёнка рассказать, какое задание ему запомнилось.',{art:'lumi'})],
    ],
  },
], {audioMode:'adult'});
