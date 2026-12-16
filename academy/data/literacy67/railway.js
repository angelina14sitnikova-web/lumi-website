import {defineModule} from './module.js';
import {blendAudio, buildLetters, buildSyllables, card, frame, hearSyllable, oral, pick,
  readWithAdult, scene, selectText, soundAudio, syllableAudio, textArt} from './activities.js';

const syllable = (part, decoys = '', audio = syllableAudio(part)) =>
  buildLetters(part, decoys, {sample:audio, train:true}, 'Послушай и соедини буквы в нужном порядке.');
const model = (part, decoys = '') => buildLetters(part,decoys,{art:textArt(part),train:true});
const fill = (part, index, options) => {
  const pattern = [...part];
  const answer = pattern[index];
  pattern[index] = '□';
  return selectText('missingSyllableLetter','Какая буква пропущена?', [...options],answer,
    {art:textArt(pattern.join('')),sample:syllableAudio(part),targetLetter:answer,targetPosition:index});
};
const reading = text => readWithAdult(text);
const listen = (part, choices) => hearSyllable(part,choices);
const match = (part, choices) => selectText('sameSyllable','Выбери такой же слог.',choices,part,{art:textArt(part)});
const section = (title, text, sample, lines) => scene(title,frame(text,{textOnStage:sample,audioExamples:lines}));
const train = (parts, extras, prompt = 'Собери вагоны в указанном порядке.') =>
  buildSyllables(parts,extras,{art:textArt(parts.join(' / ')),train:true},prompt);

export const railwayWorld = defineModule(6, [
  {
    goal:'Плавно соединять согласный и гласный и узнавать запись слога.',
    scenes:[
      section('Два звука','Хранитель Слог ставит М и А рядом. В отдельности слышны [м] и [а].','М   А',['m','a'].map(soundAudio)),
      section('Плавное слияние','Потяни [м] и сразу переходи к [а]. Получится «ма».','М → А → МА',[blendAudio('ма'),syllableAudio('ма')]),
      section('Новый вагон','Подставь другую гласную. Послушай, как меняется слог.','МА / МО / МУ',['ма','мо','му'].map(syllableAudio)),
    ],
    practice:[
      [oral('blending','Послушай, как два звука соединяются.', 'Протяните [м] и сразу перейдите к [а] без паузы. Попросите ребёнка повторить вместе с вами.', {art:textArt('М → А'),sample:blendAudio('ма')})],
      [model('МА','ОУ')], [listen('МА',['МА','МО','МУ']),listen('МО',['МА','МО','МУ'])],
      [reading('МА / МО / МУ')],
      [syllable('МУ','АО',blendAudio('му')),syllable('МО','АУ',blendAudio('мо')), train(['МА','МО','МУ'],['НА'])],
    ],
  },
  {
    goal:'Читать открытые слоги и замечать мягкость согласного в данных парах.',
    scenes:[
      section('Гласная в конце','У открытого слога в конце гласный звук. Сравни «ма», «на», «ла».','МА / НА / ЛА',['ма','на','ла'].map(syllableAudio)),
      section('Ма и мя','В «ма» слышится твёрдый [м], а в «мя» — мягкий [м’].','МА / МЯ',['ма','мя'].map(syllableAudio)),
      section('Лу и лю','Сравни [л] в «лу» и [л’] в «лю».','ЛУ / ЛЮ',['лу','лю'].map(syllableAudio)),
    ],
    practice:[
      [listen('НА',['МА','НА','ЛА'])],
      [syllable('ЛА','ОУ'),syllable('МЯ','АУ')], [reading('МА / НА / ЛА')],
      [selectText('softSyllable','Где слышен мягкий первый согласный?',['МА','МЯ'],'МЯ',{sample:syllableAudio('ма'),samples:[syllableAudio('мя')]}),
       selectText('softSyllable','Где слышен мягкий первый согласный?',['ЛУ','ЛЮ'],'ЛЮ',{sample:syllableAudio('лу'),samples:[syllableAudio('лю')]})],
      [train(['НА','ЛА','МЯ'],['АМ','ЛУ']),reading('НА / ЛА / МЯ')],
    ],
  },
  {
    goal:'Узнавать закрытый слог, сравнивать направления сочетаний и читать односложные слова.',
    scenes:[
      section('Согласный в конце','Если слог заканчивается согласным звуком, он закрытый. Послушай «ам», «ом», «ум».','АМ / ОМ / УМ',['ам','ом','ум'].map(syllableAudio)),
      section('Переставляем буквы','В «ма» первым слышен [м]. В «ам» первым слышен [а]. В «но» и «он» тоже меняется порядок.','МА / АМ · НО / ОН',['ма','ам','но','он'].map(syllableAudio)),
      section('Слова из одного слога','В каждом из слов «мак», «дом» и «кот» один закрытый слог.','МАК / ДОМ / КОТ',['мак','дом','кот']),
    ],
    practice:[
      [selectText('closedSyllable','Какое сочетание заканчивается согласным?',['МА','АМ','НА'],'АМ')],
      [syllable('ОМ','УА'),syllable('УМ','ОА')],
      [listen('АМ',['МА','АМ']),listen('ОН',['НО','ОН'])],
      [reading('АМ / ОМ / УМ'),reading('МАК / ДОМ / КОТ')],
      [train(['АМ','ОМ','УМ'],['МА','МО']),reading('АМ / ОМ / УМ')],
    ],
  },
  {
    goal:'Замечать изменение первого звука и первой буквы в похожих слогах.',
    scenes:[
      section('Ма и на','Оба слога заканчиваются одинаково. Начало различается.','МА / НА',['ма','на'].map(syllableAudio)),
      section('Па и ба','Послушай первые звуки: [п] и [б].','ПА / БА',['па','ба'].map(syllableAudio)),
      section('Та и да','Поезд меняет первый вагон, и звучит новый слог.','ТА / ДА',['та','да'].map(syllableAudio)),
    ],
    practice:[
      [match('МА',['НА','МА','АМ']),match('ДА',['ТА','АД','ДА'])],
      [listen('БА',['ПА','БА','АП']), listen('ТА',['ДА','АТ','ТА'])],
      [selectText('syllableContrast','Какую букву поставили вместо П?',['П','Б','А'],'Б',{art:textArt('ПА → БА')})],
      [reading('МА / НА · ПА / БА · ТА / ДА')],
      [train(['МА','НА','БА','ДА'],['ТА','ПА']),listen('НА',['МА','ДА','НА'])],
    ],
  },
  {
    goal:'Собирать слог по образцу и на слух, сохранять порядок и заменять одну букву.',
    scenes:[
      section('Порядок букв','Поставь М перед А, и получится «ма».','М + А → МА',[syllableAudio('ма')]),
      section('Смена мест','Теперь А стоит первой. Получилось «ам».','МА → АМ',[syllableAudio('ма'),syllableAudio('ам')]),
      section('Одна замена','Поменяй А на О. Получилось «мо».','МА → МО',[syllableAudio('ма'),syllableAudio('мо')]),
    ],
    practice:[
      [model('МА','НО')], [syllable('АМ','НО')],
      [fill('МО',1,'АОУ'), fill('НА',0,'НМЛ')],
      [buildLetters('МУ','АО',{art:textArt('МА → М□'),train:true}, 'В записи МА замени А на У.')],
      [train(['МА','АМ','МО'],['ОМ','ЛА']),reading('МА / АМ / МО')],
    ],
  },
  {
    goal:'Применять чтение и сборку открытых и закрытых слогов.',
    scenes:[
      section('Вокзал слогов','Медвежонку Слогу осталось отправить последний звёздный поезд.','МА / АМ',[syllableAudio('ма'),syllableAudio('ам')]),
      section('Проверяем вагоны','Сверь карточки с тем, что услышал. Проверь первую и последнюю буквы.','ЛУ / ЛЮ',[syllableAudio('лу'),syllableAudio('лю')]),
      section('Поезд готов','Когда вагоны на местах, прочитай состав слева направо вместе со взрослым.','НА / ЛУ / ОМ',[]),
    ],
    practice:[
      [listen('ЛЮ',['ЛУ','ЛЮ','ЮЛ']),listen('ОМ',['МО','ОМ','УМ'])],
      [syllable('НА','МЛ'),syllable('АМ','ОУ')],
      [pick('closedSyllable','Какой слог заканчивается гласной буквой?',['ОМ','ЛУ','АМ'].map(value => card(value)),'ЛУ')],
      [train(['НА','ЛУ','ОМ'],['АМ','ЛЮ']),reading('НА / ЛУ / ОМ')],
      [train(['МА','НА','ЛЮ','АМ'],['УМ','БА']),reading('МА / НА / ЛЮ / АМ')],
    ],
  },
], {audioMode:'adult'});
