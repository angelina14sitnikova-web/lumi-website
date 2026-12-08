import {defineModule} from './module.js';
import {words} from './words.js';

const authored = [
  ['ма́ма','ма ма',1,'adult'], ['лиса́','ли са',2,'fox'], ['луна́','лу на',2,'moon'],
  ['маши́на','ма ши на',2,'car'], ['раке́та','ра ке та',2,'rocket'], ['черепа́ха','че ре па ха',3,'turtle'],
  ['ра́дуга','ра ду га',1,'rainbow'], ['мали́на','ма ли на',2,'raspberry'],
  ['са́ни','са ни',1,'sled'], ['сова́','со ва',2,'vesta'],
  ['па́па','па па',1,'adult'], ['ка́ша','ка ша',1,'bowl'],
  ['панама́','па на ма',3,'hat'], ['ку́кла','ку кла',1,'doll'],
  ['за́мок','за мок',1,'castle'], ['замо́к','за мок',2,'lock'],
  ['му́ка','му ка',1,'pain'], ['мука́','му ка',2,'flour'],
];
const eraseStress = text => text.replace(/\u0301/g,'');
export const syllableWords = {
  ...Object.fromEntries(['дом','кот','мак','сок','шар','сыр'].map(id => [id,words[id]])),
  ...Object.fromEntries(authored.map(([key,parts,stress,art]) => {
    const syllableModel=parts.split(' ');
    return [key,{spelling:eraseStress(key), syllableModel, syllableCount:syllableModel.length, stressIndex:stress-1, art, audio:key}];
  })),
};

const card = (id, label, art = null, audio = null) => ({id, label, art, audio});
const scene = (title, ...frames) => ({title, frames: frames.map(([text, art, audioExamples=[], syllables=[]]) =>
  ({text, art, audioExamples, syllables}))});
const round = (type, mechanic, instructionText, hint, cards, acceptedAnswers, extra = {}) => ({
  type, mechanic, instructionText, narrationText:instructionText, hint, cards, acceptedAnswers,...extra,
});
const pick = (type,prompt,cards,id,extra={}) => round(type,'pick',prompt,'Послушай ещё раз. Можно хлопнуть по одному разу на каждый слог.',cards,[id],extra);
const model = entry => ({sample:entry.audio, vocabularyItems:[entry.spelling], syllableModel:entry.syllableModel, stressIndex:entry.stressIndex});
const numbers = [1,2,3,4].map(n=>card(String(n),String(n)));
const syllableAudio = part => '@syllable:' + part;
const shapes = n => Array(n).fill('syllable');
const accented = entry => entry.syllableModel.map((_,i)=>i===entry.stressIndex?'stress':'syllable');
const count = (id,prompt='Послушай слово. Сколько в нём слогов?') => {
  const entry=syllableWords[id];
  return pick('syllableCounting',prompt,numbers,String(entry.syllableCount),model(entry));
};
const asWord = id => card(id,'','voice',syllableWords[id].audio);
const group = (ids,n,prompt) => round('syllableCounting','multi',prompt,'Повтори каждое слово по слогам.',ids.map(asWord),
  [ids.filter(id=>syllableWords[id].syllableCount===n)],{listenCards:true,hideCardIndex:true});
const schemeChoice = id => {
  const entry=syllableWords[id];
  return pick('syllableScheme','Выбери схему слова. Один блок означает один слог.',
    [1,2,3,4].map(n=>card(String(n),'','syllable-row:'+n)),String(entry.syllableCount),model(entry));
};
const build = (id,prompt,initial=[]) => {
  const entry=syllableWords[id];
  return round('syllableScheme','order',prompt,'У каждого слога свой прямоугольник.',
    [card('syllable','Слоговой блок','syllable-row:1')],[shapes(entry.syllableCount)],{
      ...model(entry),initial,repeatCards:true,
    });
};
function join(id,distractors,prompt='Слушай карточки и собери из слогов слово.') {
  const entry=syllableWords[id];
  const cards=[...new Set([...entry.syllableModel,...distractors])].map(part=>card(part,'','voice',syllableAudio(part)));
  return round('syllableSegmentation','order',prompt,'Сначала найди первый слог, затем следующий. Одна карточка может понадобиться дважды.',
    cards,[entry.syllableModel],{...model(entry),hideCardIndex:true,listenCards:true,repeatCards:true});
}
const stress = (id,prompt='Послушай слово. На какой слог падает ударение?') => {
  const entry=syllableWords[id];
  return pick('stressRecognition',prompt,entry.syllableModel.map((_,i)=>card(String(i),'Слог '+(i+1),'stress-row:'+entry.syllableCount+'-'+i)),
    String(entry.stressIndex),model(entry));
};
const matchAudio = (id,ids,prompt) => {
  const entry=syllableWords[id];
  return pick('stressComparison',prompt,ids.map(key=>card(key,'',syllableWords[key].art)),id,model(entry));
};

const lessons = [
  {
    goal:'Слышать слоги и замечать ритм простых слов.',
    scenes:[
      scene('Два слога в слове', ['Это слово «мама». Послушай его сначала целиком.', 'adult',['ма́ма']],
        ['Разделим его на слоги: один блок на каждый слог.', 'adult',[syllableAudio('ма'),syllableAudio('ма')],shapes(2)]),
      scene('Одному слогу — один хлопок', ['Хлопнем один раз на каждый слог слова «лиса».', 'fox',[syllableAudio('ли'),syllableAudio('са')],shapes(2)]),
      scene('Гласный в каждом слоге', ['В наших словах каждый слог образуется вокруг гласного звука. В слове «дом» один гласный и один слог.', 'house',['дом'],shapes(1)],
        ['В слове «луна» слышно два слога.', 'moon',[syllableAudio('лу'),syllableAudio('на')],shapes(2)]),
    ],
    practice:[
      [build('ма́ма','Отметь каждый услышанный слог отдельным блоком.')],
      [count('лиса́'),count('дом')],
      [join('луна́',['ма','са'])],
      [group(['дом','ма́ма','кот','лиса́'],2,'Найди обе записи, где два слога.')],
      [join('раке́та',['ма','лу'],'Ритмическая ракета. Поставь слоги по порядку.'),build('раке́та','Построй схему радиосообщения.')],
    ],
  },
  {
    goal:'Сравнивать слова по количеству слогов, от одного до четырёх.',
    scenes:[
      scene('Один, два, три', ['Сравни слова «дом», «лиса» и «машина».', 'car',['дом','лиса́','маши́на']]),
      scene('Каждому слогу своё место', ['Один блок для слова «дом».', 'house',['дом'],shapes(1)],
        ['Два блока для слова «лиса».', 'fox',['лиса́'],shapes(2)], ['Три блока для слова «машина».', 'car',['маши́на'],shapes(3)]),
      scene('Бывает четыре', ['У слова «черепаха» четыре слога. Послушай, как они идут друг за другом.', 'turtle',
        ['че','ре','па','ха'].map(syllableAudio),shapes(4)]),
    ],
    practice:[
      [group(['дом','лиса́','кот','раке́та'],1,'Выбери два односложных слова.')],
      [group(['луна́','ма́ма','сыр','маши́на'],2,'Выбери два двусложных слова.')],
      ['мак','сова́','ра́дуга'].map(id=>count(id,'Сколько слогов слышно на этой станции?')),
      [pick('syllableCounting','В каком из трёх слов больше всего слогов?', ['ма́ма','маши́на','черепа́ха'].map(asWord),'черепа́ха',{hideCardIndex:true,listenCards:true})],
      ['сыр','са́ни','раке́та','черепа́ха'].map(id=>count(id,'Галактический сортировщик. Выбери орбиту по числу слогов.')),
    ],
  },
  {
    goal:'Строить и исправлять схемы слогов, различать схемы слов, слогов и звуков.',
    scenes:[
      scene('Блоки слогов', ['Слоговой блок обозначает целый слог. В слове два слога — будет два блока.', 'moon',[syllableAudio('лу'),syllableAudio('на')],shapes(2)]),
      scene('Схемы разной длины', ['В слове «шар» один блок. В слове «ракета» три.', 'balloon',['шар'],shapes(1)],
        ['Каждый слог ракеты получил отдельный блок.', 'rocket',['раке́та'],shapes(3)]),
      scene('Разные слова, одна схема', ['Послушай «лиса» и «луна». В обоих словах по два слога. Схемы совпадают.', 'fox',['лиса́','луна́'],shapes(2)]),
    ],
    practice:[
      [schemeChoice('лиса́')],
      [build('луна́','Собери схему двусложного слова.')],
      [group(['маши́на','сова́','мали́на','кот'],3,'Выбери обе записи с тремя слогами.')],
      [build('ма́ма','Блоков слишком много. Исправь схему.',shapes(3))],
      ['па́па','ра́дуга','черепа́ха'].map(id=>build(id,'Орбитальная мастерская. Построй схему услышанного слова.')),
    ],
  },
  {
    goal:'Находить ударный слог и обозначать его в слоговой схеме.',
    scenes:[
      scene('Ударный слог', ['В слове «лиса» выделяется последний слог. Послушай слово.', 'fox',['лиса́'],accented(syllableWords['лиса́'])]),
      scene('Где ударение?', ['В слове «мама» выделяется первый слог.', 'adult',['ма́ма'],accented(syllableWords['ма́ма'])],
        ['А в слове «луна» выделяется второй. Ударный слог часто слышится дольше и отчётливее.', 'moon',['луна́'],accented(syllableWords['луна́'])]),
      scene('Звезда над слогом', ['Поставим звёздочку над выделенным слогом. Так он будет виден на схеме.', 'moon',['луна́'],accented(syllableWords['луна́'])]),
    ],
    practice:[
      [stress('лиса́')],
      [stress('ма́ма','Поставь знак над ударным слогом этого слова.')],
      [stress('луна́'),stress('са́ни'),stress('ка́ша')],
      [pick('stressRecognition','Как правильно назвать светило на небе? Прослушай оба варианта.',
        [card('norm','','voice','луна́'),card('altered','','voice','@contrast:лу́на')],'norm',{listenCards:true,hideCardIndex:true,art:'moon'})],
      ['раке́та','ра́дуга','черепа́ха'].map(id=>stress(id,'Звезда ударения. Отметь ударный слог в схеме.')),
    ],
  },
  {
    goal:'Различать слова с одинаковым написанием и разным ударением по звучанию и значению.',
    scenes:[
      scene('Два слова «замок»', ['За́мок — здание с башнями.', 'castle',['за́мок'],accented(syllableWords['за́мок'])],
        ['Замо́к закрывает дверь или сундук.', 'lock',['замо́к'],accented(syllableWords['замо́к'])]),
      scene('Два слова «мука»', ['Му́ка — сильное мучение. Герой огорчился и говорит, что ждать для него му́ка.', 'pain',['му́ка'],accented(syllableWords['му́ка'])],
        ['Мука́ — порошок из зёрен, из которого пекут хлеб.', 'flour',['мука́'],accented(syllableWords['мука́'])]),
      scene('Значение меняется', ['Буквы остались на тех же местах. Ударение поменялось, и слово означает другое.', 'lock',['за́мок','замо́к']]),
    ],
    practice:[
      [matchAudio('за́мок',['за́мок','замо́к'],'Послушай слово и найди подходящий рисунок.'),matchAudio('мука́',['му́ка','мука́'],'Найди рисунок к услышанному слову.')],
      [stress('замо́к'),stress('му́ка')],
      [round('stressComparison','multi','Найди две записи с ударением на первом слоге.','Прослушай каждое слово и услышь выделенный слог.',
        ['за́мок','замо́к','му́ка','мука́'].map(asWord),[['за́мок','му́ка']],{hideCardIndex:true,listenCards:true})],
      [stress('за́мок','Выбери схему первого слова.'),stress('замо́к','Выбери схему слова с другим ударением.')],
      [matchAudio('замо́к',['за́мок','замо́к'],'Планета двойных значений. Доставь услышанное слово к нужной картинке.'),matchAudio('му́ка',['му́ка','мука́'],'Сопоставь второе послание с подходящей картинкой.')],
    ],
  },
  {
    goal:'Повторять слогоделение, схемы и выделение ударения на материале знакомых слов.',
    scenes:[
      scene('Считаем слоги', ['Послушай слово, повтори его по слогам. Можно хлопнуть на каждый слог.', 'rocket',
        ['ра','ке','та'].map(syllableAudio),shapes(3)]),
      scene('Строим схему', ['Четыре слога — четыре блока. Это схема слова «черепаха».', 'turtle',['черепа́ха'],shapes(4)]),
      scene('Проверяем ударение', ['В слове «малина» ударение на втором слоге.', 'raspberry',['мали́на'],accented(syllableWords['мали́на'])],
        ['В слове «черепаха» — на третьем.', 'turtle',['черепа́ха'],accented(syllableWords['черепа́ха'])]),
    ],
    practice:[
      [group(['раке́та','са́ни','кот','мали́на'],3,'Найди два слова с тремя слогами.')],
      [join('мали́на',['са','та'])],
      [schemeChoice('черепа́ха')],
      [stress('сова́')],
      [count('дом','Большой ритмический фестиваль. Посчитай слоги.'),join('луна́',['ли']),schemeChoice('раке́та'),stress('ра́дуга'),build('черепа́ха','Построй схему финального слова.')],
    ],
  },
];

export const thirdWorld = defineModule(3, lessons);
