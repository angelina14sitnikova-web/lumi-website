import {moduleOf,audio,r,perform,action as a,shuffled} from './make-module.js';
const instruments=['bell','drum','rattle','sticks','xylophone','tambourine'];
const wordNames={apple:'яблоко',pear:'груша',plum:'слива',orange:'апельсин',ball:'мяч',doll:'кукла',train:'поезд',
 bear:'медвежонок',bunny:'заяц',fox:'лиса',hat:'шапка',scarf:'шарф',chair:'стул',shelf:'полка',
 cup:'чашка',spoon:'ложка',boat:'лодка',bus:'автобус',book:'книга',key:'ключ'};
export const echoes=(prompt,sequence,options=instruments)=>audio(prompt,sequence,shuffled(options,sequence.join('').length),sequence);
export function words(prompt,ids,options,ordered=false,message){
 const clips=message?[message]:ids.map(id=>wordNames[id]);
 return audio(prompt,clips,shuffled([...new Set(options.concat(ids))],ids.join('').length),ids,
   ordered?'wordOrderMemory':'wordSetMemory',{voiceContent:clips});
}
export const spoken=(prompt,speech,steps,extra)=>perform(prompt,steps,{
 type:'auditoryInstruction',study:true,clips:[speech],voiceContent:[speech],extra,placementVerb:'put',
});
const put=(object,where)=>a('put',object,where);
const tap=(prompt,intervals)=>r('rhythmReproduction','rhythm',prompt,{intervals,study:true,
 alternative:[intervals,[380,380],[1000,400],[440,1080]].filter((value,i,all)=>all.findIndex(other=>String(other)===String(value))===i)});
const hear=(prompt,intervals,options)=>r('rhythmRecognition','rhythm',prompt,{intervals,options,study:true});
export const appleJob=spoken('Прослушай короткое поручение Мелоди.','Положи яблоко в корзину.',[put('apple','basket')],['pear','cup']);
export const twinJob=spoken('Выполни два поручения в услышанном порядке.','Поставь чашку на полку. Теперь положи грушу в корзину.',
 [put('cup','shelf'),put('pear','basket')],['apple','book']);
export const threeJob=spoken('Выполни три действия в услышанном порядке.','Положи ключ в коробку. Поставь чашку на полку. Нажми кнопку.',
 [put('key','box'),put('cup','shelf'),a('press','switch')],['book','bell']);
export const chime=echoes('Прослушай три звука и воспроизведи их по порядку.',['bell','drum','rattle'],instruments.slice(0,3));
export const quartet=echoes('Восстанови четыре звука.',['rattle','bell','drum','bell']);
const equal=tap('Повтори три равномерных удара.',[540,540]);
const pause=tap('Повтори три удара с заметной паузой.',[410,1000]);
export const wind=moduleOf(5,[
 ['Запоминать порядок трёх различимых звуков.',[
  ['На острове звучат колокольчик, барабан и погремушка. Послушаем их по очереди.',chime],
  ['Прислушайся к порядку звуков. Один и тот же звук может вернуться.',echoes('Колокольчик звучит снова',['bell','rattle','bell'])],
  ['Нажимаю кнопки инструментов в том порядке, в котором слышал звуки.',chime]],
  [chime,echoes('Повтори три инструмента в услышанном порядке.',['drum','rattle','bell']),
   echoes('Услышь, какой инструмент звучит дважды.',['drum','bell','drum']),
   echoes('Слушай бытовые звуки: бумагу, дверь и звонок. Вспомни их порядок.',['paper','doorSound','bell'],['bell','paper','doorSound','rain']),
   [echoes('Музыкальные ворота. Восстанови первый код.',['sticks','bell','rattle']),echoes('Восстанови второй код.',['xylophone','drum','xylophone'])]]],
 ['Воспроизводить последовательность из четырёх звуков.',[
  ['Сейчас прозвучат четыре звука. Попробуй послушать до конца.',quartet],
  ['Можно мысленно повторить услышанное, пока картинки скрыты.',echoes('Два инструмента, четыре звука',['bell','bell','drum','bell'])],
  ['После записи я повторю все четыре звука, включая повторения.',quartet]],
  [echoes('Повтори четыре звука двух инструментов.',['drum','bell','bell','drum'],['bell','drum']),
   echoes('Прослушай четыре звука трёх инструментов.',['rattle','drum','bell','rattle'],instruments.slice(0,3)),
   echoes('Восстанови четыре разных звука.',['sticks','bell','xylophone','drum']),quartet,
   [echoes('Оркестр Мелоди. Восстанови первый рисунок.',['tambourine','xylophone','rattle','sticks']),
    echoes('Восстанови второй рисунок оркестра.',['bell','rattle','bell','tambourine'])]]],
 ['Замечать и воспроизводить короткие интервалы и паузы.',[
  ['Слышишь два удара? Между ними небольшая пауза.',tap('Два удара',[540])],
  ['Послушай три удара. Между последними двумя пауза длиннее.',pause],
  ['Я могу повторить рисунок в своём темпе: два удара близко, третий после паузы.',pause]],
  [hear('Выбери вариант с таким же ритмом.',[500,950],[[900,420],[500,950],[540,540]]),equal,pause,
   hear('Найди знакомый ритм среди звучащих вариантов.',[960,400],[[460,880],[960,400],[570,570]]),
   [tap('Ритмический мост. Повтори рисунок с длинной первой паузой.',[1050,390]),
    hear('Прослушай второй рисунок моста и найди его повтор.',[540,540],[[540,540],[450,1050],[990,450]])]]],
 ['Вспоминать набор или порядок знакомых слов.',[
  ['Я послушаю три слова. Картинки появятся после записи.',words('Три фрукта',['plum','apple','pear'],['orange'])],
  ['Мысленно представляю лодку, шарф и чашку.',words('Мысленные картинки',['boat','scarf','cup'],['train','hat'])],
  ['Придумаю маленькую историю: мяч приехал на поезде к медвежонку.',words('Игрушки в истории',['ball','train','bear'],['doll'])]],
  [words('Вспомни три названия фруктов. Выбери картинки в любом порядке.',['pear','plum','apple'],['orange','cup']),
   words('Найди три игрушки, которые услышишь.',['doll','train','ball'],['bear','boat','key']),
   words('Запомни три слова из разных групп.',['fox','hat','chair'],['bunny','scarf','shelf','cup']),
   words('Выбери картинки в порядке звучания слов.',['cup','boat','book'],['spoon','bus','key'],true),
   [words('Сундук звучащих слов. Вспомни три названных предмета.',['key','orange','bus'],['book','train','pear']),
    words('Запомни порядок слов о разных предметах.',['spoon','scarf','shelf'],['cup','chair','hat'],true)]]],
 ['Удерживать одно, два и три действия устного поручения.',[
  ['Я слушаю короткое поручение и выполняю одно действие.',appleJob],
  ['Сначала дослушаю два действия. Первое и второе можно мысленно повторить.',twinJob],
  ['Теперь действий три. Можно прослушать поручение снова.',threeJob]],
  [appleJob,twinJob,spoken('Сделай два перемещения.','Положи мяч в коробку. Поставь книгу на полку.',[put('ball','box'),put('book','shelf')],['bear','cup']),
   threeJob,[spoken('Музыкальная мастерская. Выполни первое поручение.','Положи ракушку в корзину. Нажми кнопку.',[put('shell','basket'),a('press','switch')],['apple']),
    spoken('Выполни второе поручение.','Поставь барабан на полку. Положи ключ в коробку. Выбери флажок.',[put('drum','shelf'),put('key','box'),a('choose','flag')],['bell'])]]],
 ['Применять способы запоминания звуков, слов, ритмов и действий.',[
  ['Мысленно повторю три звука в услышанном порядке.',chime],
  ['Представлю три предмета, которые назвала Мелоди.',words('Воображаем предметы',['apple','doll','cup'],['bear','pear'])],
  ['Перед действием повторю в уме поручение.',twinJob]],
  [echoes('Воспроизведи эхо из трёх звуков.',['rattle','xylophone','bell']),quartet,pause,
   words('Выбери три услышанных слова.',['bunny','bus','spoon'],['fox','chair','cup']),
   [echoes('Концерт поющих ветров. Повтори эхо природных звуков.',['rain','stream','bird'],['rain','stream','bird','paper']),
    words('Найди три предмета по короткому сообщению.',['apple','boat','book'],['orange','train','key'],false,'Для концерта принеси яблоко, игрушечную лодку и книгу.'),
    twinJob]]],
]);
