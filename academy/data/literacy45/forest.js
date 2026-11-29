import {moduleLessons,word as w,custom as s,scene,step,choice,wordChoice,order,multi,sort,match} from './builders.js';
import {sameRhyme} from './words.js';

const phoneme=s('m');
const phrase=s('hello');
const words=values=>values.map(w);
const hearing=(source,options)=>choice(source,options,source,{reveal:source});
const yesno=(sample,same)=>choice(sample,['same','different'],same?'same':'different');
const rhyme=(base,alternatives)=>{
  const options=words(alternatives);
  const answers=options.filter(id=>sameRhyme(w(base),id));
  return choice(w(base),options,answers[0],{accepts:answers,listenChoices:true,pictureChoices:true,choices:Object.fromEntries(options.map(id=>[id,id]))});
};
const matchWords=values=>match(words(values),words([...values].reverse()),words(values),{reveal:words(values)});
const rhythm=(signals)=>order(signals,['bell','drum','rattle'],signals,{
  choices:{bell:'bell',drum:'drum',rattle:'rattle'},reveal:signals,
});
const categories=['other','single-sound','whole-word'];
const mediaSort=entries=>sort(entries.map(([id])=>id),categories,entries.map(([,group])=>group));
const languageSort=entries=>sort(entries.map(([id])=>id),['human','other'],entries.map(([,group])=>group));
const rhymeRounds=[
 rhyme('кот',['рот','том','мак']),rhyme('дом',['сом','кит','суп']),
 rhyme('мишка',['шишка','сок','мяч']),rhyme('ложка',['кошка','мак','дом']),
 rhyme('мак',['сом','кот','бак']),
];
const station=(name,instruction,round)=>step(name,instruction,round);
export const forestLessons=moduleLessons(1,[
 ['Различать звуки окружающего мира, отдельные звуки речи и слова.',[
   scene('Прислушаемся к лесу. Здесь слышны колокольчик, дождь и тихий шелест листьев.',['bell','rain','leaves'],['bell','rain','leaves']),
   scene('А теперь послушаем слова. Каждое слово называет что-то своё.',words(['дом','кот','мяч']),words(['дом','кот','мяч'])),
   scene('Сначала прозвучит один звук речи. Потом ты услышишь целое слово, в котором есть этот звук.',[phoneme,w('мама')],['single-sound',w('мама')]),
 ],
 station('Лесной звон','Послушай и покажи, что звенело.',hearing('bell',['drum','bell','stream'])),
 station('Какой предмет назвали?','Послушай слово и найди картинку.',wordChoice('дом',['кот','дом','мяч'])),
 station('Слово и шум','Послушай два звука. На какой дорожке человек произнёс слово?',choice(['rain',w('кот')],['first','second'],'second')),
 station('Целое слово','Послушай две записи. Выбери ту, в которой услышишь целое слово.',choice([phoneme,w('мама')],['first','second'],'second')),
 station('Лесная коллекция','Слушай карточки по очереди. Разложи звуки природы и предметов, отдельные звуки речи и целые слова.',
  mediaSort([['bell','other'],[w('дом'),'whole-word'],[phoneme,'single-sound'],['leaves','other'],
   [s('a'),'single-sound'],[w('мяч'),'whole-word'],['rain','other'],[w('кот'),'whole-word']]))],
 ['Различать звуки природы, предметов и человеческую речь.',[
   scene('У ручья шумит вода, слышно птиц и чьи-то шаги. Послушаем по очереди.',['stream','bird',s('footsteps')],['stream','bird','footsteps']),
   scene('Речь тоже можно услышать в лесу. Вот знакомое слово, а потом целая фраза.',[w('мяч'),phrase],[w('мяч'),'human']),
   scene('Сначала открывается настоящая дверь. Потом человек произносит слово, которым её называют.',[s('door-open'),w('дверь')],['door',w('дверь')]),
 ],
 station('Что это звучит?','Послушай, откуда идёт звук.',hearing('stream',['bird','stream','rain'])),
 station('Человеческая речь','Послушай обе записи и выбери ту, в которой есть речь.',choice([phrase,'bird'],['first','second'],'first')),
 station('Три звука леса','Прослушай каждый звук и найди его источник.',
  match(['bird','stream',s('footsteps')],['footsteps','stream','bird'],['bird','stream','footsteps'],{reveal:['bird','stream','footsteps']})),
 station('Названный предмет','Найди картинку к услышанному слову.',wordChoice('дверь',['дом','мяч','дверь'])),
 station('Лесная радиостанция','Послушай все сигналы. Направь речь и другие звуки в два разных приёмника.',
  languageSort([[s('door-open'),'other'],[w('дверь'),'human'],['bird','other'],[phrase,'human'],[s('footsteps'),'other'],[w('мяч'),'human']]))],
 ['Различать одинаковые и отличающиеся по звучанию слова.',[
   scene('Послушай два разных слова. Они звучат по-разному и называют разные вещи.',words(['дом','кот']),words(['дом','кот'])),
   scene('У этих слов начало похоже, а дальше у каждого своё звучание.',words(['мак','машина']),words(['мак','машина'])),
   scene('Лес повторяет близкие слова. Прислушайся, чем они отличаются.',words(['сок','суп','кот','кит']),words(['сок','суп','кот','кит'])),
 ],
 station('Два разных слова','Послушай два слова. Покажи картинки в том же порядке.',
  order(words(['дом','кот']),words(['мяч','кот','дом']),undefined,{reveal:words(['дом','кот'])})),
 step('Одинаково или по-разному','Послушай. Слова одинаковые или разные?',
  yesno([w('кот'),s('cat-other')],true),yesno(words(['дом','кот']),false)),
 step('Очень похожие слова','Послушай слово и выбери его картинку.',
  wordChoice('суп',['сок','суп']),wordChoice('кит',['кот','кит'])),
 station('Найди пару к звуку','Послушай слова по очереди и найди к каждому картинку.',matchWords(['мак','машина','сок'])),
 station('Перепутанное эхо','Верни шести предметам их звучание. Слушай по одному слову.',matchWords(['дом','кот','мак','сок','суп','кит']))],
 ['Слышать похожие окончания и составлять простые пары.',[
   scene('У этих двух слов начало разное. Прислушайся к похожему окончанию.',words(['кот','рот']),words(['кот','рот'])),
   scene('Ещё два слова оканчиваются похоже.',words(['дом','сом']),words(['дом','сом'])),
   scene('Послушай, как перекликаются две пары лесных слов.',words(['мишка','шишка','ложка','кошка']),words(['мишка','шишка','ложка','кошка'])),
 ],
 station('Друг слова «кот»','Послушай первое слово. Послушай карточки и найди слово с похожим окончанием.',rhymeRounds[0]),
 station('Друг слова «дом»','Найди слово, у которого окончание звучит как у первого.',rhymeRounds[1]),
 station('Два из трёх','Послушай три слова. Выбери два, у которых похожие окончания.',
  multi(words(['мак','кот','рот']),['first','second','third'],['second','third'])),
 step('Лесные пары','Послушай слова на карточках. Найди пару к услышанному слову.',rhymeRounds[2],rhymeRounds[3]),
 step('Поющие деревья','Найди пять пар с похожими окончаниями. Можно слушать несколько раз.',...rhymeRounds)],
 ['Запоминать порядок двух и трёх звуковых событий.',[
   scene('Сначала звенит колокольчик, а потом отвечает барабан.',['bell','drum'],['bell','drum']),
   scene('Теперь порядок поменялся. Сначала слышим барабан, потом колокольчик.',['drum','bell'],['drum','bell']),
   scene('Послушаем три разных инструмента и по очереди покажем их карточки.',['bell','rattle','drum'],['bell','rattle','drum']),
 ],
 station('Что прозвучало первым?','Послушай оба звука и покажи инструмент, который звучал первым.',
  choice(['bell','drum'],['bell','drum'],'bell',{reveal:'bell'})),
 station('Что прозвучало последним?','Послушай до конца. Какой инструмент прозвучал последним?',
  choice(['drum','rattle'],['drum','rattle'],'rattle',{reveal:'rattle'})),
 station('Собери два звука','Сыграй на инструментах в услышанном порядке.',rhythm(['drum','bell'])),
 station('Собери три звука','Послушай все три звука. Коснись инструментов в том же порядке.',rhythm(['rattle','bell','drum'])),
 step('Музыкальная тропинка','Послушай и повтори порядок звуков. Запись можно повторить. Если трудно, попроси взрослого разобрать звуки по одному.',
  rhythm(['bell','drum']),rhythm(['bell','rattle','bell']),rhythm(['drum','rattle','bell']))],
 ['Объединять знакомые слуховые действия в играх лесного эха.',[
   scene('Один звук пришёл из природы, а другой — человеческая речь. Послушаем оба.', ['stream',phrase],['stream','human']),
   scene('Два раза звучит одно слово, затем — другое. Слушай, как оно меняется.',[w('кот'),s('cat-other'),w('кит')],words(['кот','кот','кит'])),
   scene('Лесной портал запоминает звуки и их порядок.', ['drum','bell','rattle'],['drum','bell','rattle']),
 ],
 station('Источник звука','Узнай источник по записи.',hearing('leaves',['rain','leaves','bell'])),
 station('Слово и картинка','Найди картинку к услышанному слову.',wordChoice('мяч',['дом','мяч','мак'])),
 station('Лесная рифма','Послушай слова. Найди к первому слову пару с похожим окончанием.',rhymeRounds[4]),
 station('Лесная последовательность','Восстанови порядок трёх сигналов.',rhythm(['bell','drum','rattle'])),
 step('Большая игра лесного эха','По очереди посети четыре станции. Послушай и отвечай только после звука.',
  {...hearing('bird',['stream','bird','leaves']),instruction:'Станция природы. Что за звук?'},
  {...wordChoice('ложка',['ложка','кошка','мяч']),instruction:'Станция слов. Что назвали?'},
  {...rhymeRounds[1],instruction:'Станция рифм. Найди пару с похожим окончанием.'},
  {...rhythm(['rattle','drum','bell']),instruction:'Музыкальная станция. Повтори мелодию леса.'})],
]);
