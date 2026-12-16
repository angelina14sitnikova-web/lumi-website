import {defineModule} from './module.js';
import {buildLetters, buildSyllables, card, frame, letterWord, multi, pick, readWithAdult,
  scene, selectText, textArt} from './activities.js';

const images = {
  кот:['cat','Кот'], кит:['whale','Кит'], мак:['poppy','Мак'], дом:['house','Дом'], мама:['adult','Мама'],
  лиса:['fox','Лиса'], луна:['moon','Луна'], сыр:['cheese','Сыр'], шар:['balloon','Шар'],
  рыба:['fish','Рыба'], суп:['soup','Суп'], сок:['juice','Сок'],
};
const image = word => card(word,'',images[word][0]);
const wordForPicture = (word, options) => selectText('pictureWord','Прочитай с помощью взрослого. Какое слово подходит к картинке?',
  options,word,{art:images[word][0]},'Сравни все буквы слева направо.');
const pictureForWord = (word, options) => pick('wordPicture','Прочитай слово вместе со взрослым и выбери картинку.',
  options.map(image),word,{art:textArt(word.toUpperCase()),sample:word});
const read = text => readWithAdult(text);
const build = (word, extras, {picture = true} = {}) => buildLetters(word, extras,
  {art:picture ? images[word][0] : textArt(word.toUpperCase()),sample:word,vocabularyItems:[word]});
const bind = (parts, extras, word) => buildSyllables(parts,extras,{art:images[word][0],sample:word,vocabularyItems:[word]});
const model = (title, text, word, textOnStage = word.toUpperCase()) =>
  scene(title,frame(text,{textOnStage,audioExamples:[word]}));
const lesson = (goal, scenes, practice) => ({goal,scenes,practice});
const group = (ids, accepted) => multi('wordMeaning','Какие слова обозначают еду или напиток?',
  ids.map(id=>card(id)), accepted, {}, 'Назови каждый предмет. Подумай, можно ли его съесть или выпить.');

export const wordWorld = defineModule(7, [
  lesson('Прочитать знакомые короткие слова с поддержкой взрослого и соотнести их с изображением.',[
    model('Две буквы','В словах «он» и «ум» по две буквы. Прочитай их вместе со взрослым.','он','ОН / УМ'),
    model('Три буквы','Соедини звуки в словах «мак», «кот», «дом».','мак','МАК / КОТ / ДОМ'),
    scene('Оживающее слово',frame('Луми читает «кот». Ворд показывает, кто спрятался за этой записью.',{art:'cat',audioExamples:['кот']})),
  ],[
    [read('ОН / УМ')],[read('МАК / КОТ / ДОМ')],[pictureForWord('кот',['кот','кит','дом']),pictureForWord('мак',['мак','шар','дом'])],
    [wordForPicture('дом',['дом','кот','мак'])],[build('дом','ТК'),build('кот','ДМ')],
  ]),
  lesson('Соединять два открытых слога в знакомом слове.',[
    model('Два одинаковых слога','Прочитай первый слог «ма» и повтори его: «мама».','мама','МА / МА → МАМА'),
    model('Два разных слога','Прочитай «ли», потом «са». Вместе получится «лиса».','лиса','ЛИ / СА → ЛИСА'),
    model('Лу и на','Прочитай два слога подряд. Какое слово получилось?','луна','ЛУ / НА → ЛУНА'),
  ],[
    [read('МА / МА'),read('ЛИ / СА')],[bind(['МА','МА'],['СА','НА'],'мама')],[bind(['ЛИ','СА'],['МА','СО'],'лиса')],
    [selectText('missingSyllable','Подбери конец слова ЛУ…',['НА','МА','СА'],'НА',{art:'moon',sample:'луна'})],
    [bind(['ЛУ','НА'],['ЛА','МА'],'луна'),wordForPicture('луна',['лиса','луна','мама'])],
  ]),
  lesson('Ставить буквы на нужные места и восстанавливать запись слова.',[
    model('Порядок в слове','К, О, Т по порядку образуют слово «кот».','кот','К + О + Т → КОТ'),
    model('Повторяющиеся буквы','В слове «мама» буквы М и А встречаются дважды.','мама','М А М А'),
    scene('Пустое место',frame('Если в записи «кот» пропустить О, останется К_Т. Вставь О между К и Т.',{textOnStage:'К□Т → КОТ'})),
  ],[
    [build('кот','ДМ')],[build('мама','НТ')],[letterWord('кот',1,'ОИА',{showExample:false})],
    [letterWord('мама',2,'МНЛ',{showExample:false})],[build('мак','ТД'),build('дом','КТ')],
  ]),
  lesson('Соотносить слово с изображением и замечать, чем различаются похожие слова.',[
    model('Слово и картинка','На карточке написано «кот». Найди изображение кота.','кот'),
    model('Кот и кит','Одна буква меняет слово и его значение. Сравни О и И.','кит','КОТ / КИТ'),
    scene('Музей слов',frame('Ворд проверяет, совпадает ли подпись с изображением.',{art:'cat'}),frame('Слово «кит» относится к другой картинке.',{art:'whale',audioExamples:['кит']})),
  ],[
    [pictureForWord('кот',['кот','кит','дом'])],[wordForPicture('кит',['кот','кит','мак'])],
    [pictureForWord('мак',['дом','мак','шар']),pictureForWord('дом',['кит','шар','дом'])],
    [wordForPicture('кот',['кот','кит']),wordForPicture('кит',['кит','кот'])],
    [wordForPicture('луна',['луна','лиса','мама']),pictureForWord('лиса',['лиса','луна','мама'])],
  ]),
  lesson('Читать короткий список с поддержкой и пользоваться смыслом слов.',[
    model('На витрине','На витрине появились подписи: «дом», «сыр», «шар».','дом','ДОМ / СЫР / ШАР'),
    model('Длиннее на слог','Прочитай слова «мама», «луна» и «рыба» вместе со взрослым.','рыба','МАМА / ЛУНА / РЫБА'),
    scene('Список Ворда',frame('Разложи карточки. Что можно съесть, а что можно увидеть в небе?',{textOnStage:'СЫР / ЛУНА / ДОМ'})),
  ],[
    [pictureForWord('сыр',['дом','сыр','шар'])],
    [selectText('sameWord','Найди такую же запись.',['рыба','лиса','луна'],'луна',{art:textArt('луна')})],
    [letterWord('шар',1,'АОУ',{showExample:false}),letterWord('рыба',1,'ЫИУ',{showExample:false})],
    [group(['сыр','шар','дом','сок'],['сыр','сок'])],
    [read('ДОМ / СЫР / ШАР / МАМА / ЛУНА / РЫБА'),wordForPicture('рыба',['рыба','лиса','луна'])],
  ]),
  lesson('Соединять буквы и слоги и проверять, подходит ли полученное слово по смыслу.',[
    model('Складываем буквы','Начни с первого звука, найди его букву, затем продолжи по порядку.','кот'),
    model('Складываем слоги','Из ЛИ и СА получается «лиса».','лиса','ЛИ / СА → ЛИСА'),
    scene('Фестиваль',frame('Когда слово восстановлено, проверь, к какой картинке оно подходит.',{art:'fox',audioExamples:['лиса']})),
  ],[
    [build('кот','ДМ')],[bind(['ЛИ','СА'],['МУ','ЛА'],'лиса')],
    [buildLetters('мак','РО',{art:textArt('КМА'),initial:['К','М','А']},'Поставь буквы по порядку. Должно получиться слово «мак».')],
    [wordForPicture('луна',['луна','лиса','мама'])],
    [wordForPicture('дом',['дом','мак','кит']),wordForPicture('мак',['кот','мак','дом']),
      wordForPicture('шар',['шар','сыр','кот']),wordForPicture('сыр',['сыр','шар','суп']),wordForPicture('кит',['кот','кит','дом'])],
  ]),
], {audioMode:'adult'});
