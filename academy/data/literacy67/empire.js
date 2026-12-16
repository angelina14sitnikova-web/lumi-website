import {defineModule} from './module.js';
import {buildLetters, card, frame, letter, letterAudio, letterWord, matchCase, multi, pick,
  recognize, scene, selectText, soundAudio, soundLetter, textArt} from './activities.js';

const forms = glyphs => scene('Заглавные и строчные', ...[...glyphs].map(glyph =>
  frame('Сравни заглавную и строчную буквы.', {textOnStage: glyph + ' ' + glyph.toLowerCase(), audioExamples: [letterAudio(glyph)]})));
const initialWords = entries => scene('Звуки в начале слов', ...entries.map(([glyph,id,word,art]) =>
  frame('Послушай, с какого звука начинается слово «' + word + '».', {
    art, ...(art ? {} : {textOnStage: word.toUpperCase()}), audioExamples: [word, soundAudio(id)],
  })));
const finds = glyphs => [...glyphs].map(glyph => recognize(glyph,glyphs));
const pairs = glyphs => [...glyphs].map(glyph => matchCase(glyph,glyphs));
const matchInitial = (entries, glyphs) => entries.map(([glyph,id,word,art]) =>
  pick('initialLetter', 'Послушай слово и найди его начальную букву.', [...glyphs].map(letter), glyph,
    {art, sample: word, targetLetter: glyph, targetSound: id, targetPosition: 0, vocabularyItems: [word]},
    'Произнеси слово медленно и обрати внимание на первый звук.'));
const fill = (entries, glyphs) => entries.map(([, ,word]) => letterWord(word,0,glyphs));
const lettersOnly = (entries, glyphs) => entries.map(([glyph,id]) => soundLetter(glyph,id,glyphs));
const build = (word, extras) => buildLetters(word, extras, {art:textArt(word.toUpperCase()), sample:word});
const construction = (glyph, correct, extra) => {
  const names = {'side-left':'Левая вертикаль','side-right':'Правая вертикаль','n-bar':'Средняя перекладина',
    'r-stem':'Стойка','r-loop':'Петля','g-stem':'Вертикаль','g-bar':'Верхняя перекладина',
    'k-upper':'Верхняя наклонная','k-lower':'Нижняя наклонная','a-cross':'Короткая перекладина'};
  return multi('letterConstruction','Собери букву ' + glyph + ' из деталей.',
    [...correct,...extra].map(id=>card(id,names[id],'letter-part:'+id)),correct,
    {art:'letter-assembly:'+glyph,targetLetter:glyph},'Сравни форму деталей с образцом.');
};

const sonorants = [['М','m','мак','poppy'],['Н','n','нос','nose'],['Л','l','лук','onion'],['Р','r','рак','crab']];
const sibilants = [['С','s','сок','juice'],['З','z','зонт','umbrella'],['Ц','ts','цапля']];
const stops = [['Т','t','том','book'],['Д','d','дом','house'],['П','p','почка','bud'],['Б','b','бочка','barrel']];
const velars = [['К','k','кот','cat'],['Г','g','гора'],['Х','kh','хлеб']];
const fricatives = [['Ф','f','флаг'],['В','v','ваза'],['Ш','sh','шар','balloon'],['Ж','zh','жук','beetle']];
const end = [['Ч','ch','чай'],['Щ','shch','щука'],['Й','j','йогурт']];

export const consonantWorld = defineModule(5, [
  {
    goal:'Различать М, Н, Л, Р и узнавать их в начале знакомого слова.',
    scenes:[
      forms('МНЛР'), initialWords(sonorants),
      scene('Созвездие букв',frame('Посмотри, как отличаются буквы. Альфа помогла Буксу собрать первую часть коллекции.',{textOnStage:'М Н Л Р'})),
    ],
    practice:[
      finds('МНЛР'), pairs('МНЛР'), matchInitial(sonorants,'МНЛР'),
      [construction('Н',['side-left','side-right','n-bar'],['r-loop']), construction('Р',['r-stem','r-loop'],['g-bar'])],
      fill(sonorants,'МНЛР'),
    ],
  },
  {
    goal:'Различать С, З, Ц по форме и сопоставлять их с начальными звуками.',
    scenes:[forms('СЗЦ'),
      scene('Слышишь разницу?',frame('Послушай «коса» и «коза». В середине слов звучат [с] и [з].',{textOnStage:'КОСА / КОЗА',audioExamples:['коса','коза']})),
      initialWords(sibilants)],
    practice:[
      finds('СЗЦ'), pairs('СЗЦ'), lettersOnly(sibilants,'СЗЦ'), matchInitial(sibilants,'СЗЦ'),
      [letterWord('коса',2,'СЗЦ'),letterWord('коза',2,'СЗЦ'),...fill(sibilants,'СЗЦ')],
    ],
  },
  {
    goal:'Узнавать Т, Д, П, Б и различать начальные звуки в парах слов.',
    scenes:[forms('ТДПБ'),
      scene('Том и дом',frame('В слове «том» первый звук [т], а в слове «дом» — [д].',
        {textOnStage:'ТОМ / ДОМ',audioExamples:['том','дом']})),
      scene('Почка и бочка',frame('Сравни первые звуки: [п] и [б].',
        {textOnStage:'ПОЧКА / БОЧКА',audioExamples:['почка','бочка']}))],
    practice:[
      finds('ТДПБ'), pairs('ТДПБ'), matchInitial(stops,'ТДПБ'), lettersOnly(stops,'ТДПБ'),
      [build('том','ДП'),build('дом','ТБ'),letterWord('бочка',0,'ТПБД')],
    ],
  },
  {
    goal:'Узнавать К, Г, Х и различать начальные звуки в знакомых словах.',
    scenes:[forms('КГХ'),initialWords(velars),
      scene('Буквы в названиях',frame('К открывает слово «кот», Г — слово «гора», Х — слово «хлеб».',{
        textOnStage:'КОТ / ГОРА / ХЛЕБ',audioExamples:['кот','гора','хлеб']}))],
    practice:[
      finds('КГХ'), [construction('Г',['g-stem','g-bar'],['r-loop']),construction('К',['r-stem','k-upper','k-lower'],['a-cross'])],
      matchInitial(velars,'КГХ'), lettersOnly(velars,'КГХ'), fill(velars,'КГХ'),
    ],
  },
  {
    goal:'Различать Ф, В, Ш, Ж и соотносить их с начальными звуками.',
    scenes:[forms('ФВШЖ'),initialWords(fricatives),
      scene('Сравни пары',frame('Послушай пары [ф] — [в] и [ш] — [ж].',{audioExamples:['f','v','sh','zh'].map(soundAudio)}))],
    practice:[
      finds('ФВШЖ'), pairs('ФВШЖ'), [...lettersOnly(fricatives.slice(0,2),'ФВ'),...lettersOnly(fricatives.slice(2),'ШЖ')],
      matchInitial(fricatives,'ФВШЖ'), [letterWord('флаг',0,'ФВШЖ'),letterWord('жук',0,'ФВШЖ'),build('шар','ФВЖ')],
    ],
  },
  {
    goal:'Узнавать Ч, Щ, Й, Ь и Ъ и различать роль двух знаков.',
    scenes:[
      initialWords(end),
      scene('Мягкий знак',frame('В слове «конь» Ь показывает мягкость последнего согласного. У самого Ь отдельного звука нет.',
        {textOnStage:'КОН / КОНЬ',audioExamples:['кон','конь']})),
      scene('Твёрдый знак',frame('В слове «подъезд» Ъ разделяет Д и Е. После Ъ буква Е обозначает два звука: [й’] и гласный.',
        {textOnStage:'ПОДЪЕЗД',audioExamples:['подъезд']})),
    ],
    practice:[
      finds('ЧЩЙЬЪ'), pairs('ЧЩЙЬЪ'), matchInitial(end,'ЧЩЙ'),
      [letterWord('конь',3,'ЬЪЙ'),letterWord('подъезд',3,'ЬЪЙ'),
        selectText('signs','Какой знак показывает мягкость в слове «конь»?',['Ь','Ъ'], 'Ь',{art:textArt('КОНЬ')})],
      [pick('signs','Какой знак разделяет Д и Е в слове «подъезд»?', [card('Ь'),card('Ъ'),card('Й')],'Ъ',{art:textArt('ПОДЪЕЗД')}),
        ...finds('ЧЩЙЬЪ')],
    ],
  },
], {audioMode:'adult'});
