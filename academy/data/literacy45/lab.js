import {moduleLessons,word as w,custom as s,scene,step,choice,repeat,wordChoice,audioChoice,multi} from './builders.js';
import {compareFirst,initial,sounds} from './cave.js';
import {wordsWithSound} from './words.js';

const words=values=>values.map(w);
const same=(a,b,answer)=>choice([a,b],['same','different'],answer?'same':'different');
const hearWords=(a,b,answer)=>same(w(a),w(b),answer);
const alternate={a:s('a-other'),m:s('m-other'),s:s('s-other'),n:s('n-other')};
const pairs={
 l:{hard:s('l'),soft:s('l-soft'),words:['лук','люк']},
 n:{hard:s('n'),soft:s('n-soft'),words:['нос','нёс']},
 m:{hard:s('m-other'),soft:s('m-soft'),words:['мал','мял']},
};
const comparePortals=(key,soft)=>{
 const pair=pairs[key], i=soft?1:0;
 return audioChoice(soft?pair.soft:pair.hard,pair.words.map(w),i,{reveal:w(pair.words[i])});
};
const presence=(signal,values,{multiple=false,missing=false}={})=>{
 const options=words(values), hits=wordsWithSound(signal,options);
 const answer=missing?options.filter(id=>!hits.includes(id)):hits;
 const extra={choices:Object.fromEntries(options.map(id=>[id,id])),listenChoices:true,pictureChoices:true,reveal:answer};
 return multiple?multi(sounds[signal],options,answer,extra):choice(sounds[signal],options,answer[0],{...extra,accepts:answer});
};
const signals=(key,variants,correct)=>audioChoice(sounds[key],variants,correct);
const dist=[['сок','шок'],['том','дом'],['коза','коса']];
const choosePair=(values,index)=>wordChoice(values[index],values);
export {presence};
export const labLessons=moduleLessons(4,[
 ['Различать одинаковые и разные звуки в отдельных записях речи.',[
  scene('Две записи сделаны отдельно. В обеих слышится один и тот же звук.',[sounds.a,alternate.a],['single-sound','single-sound']),
  scene('Теперь послушай два разных гласных.',[sounds.a,sounds.u],['single-sound','single-sound']),
  scene('Послушай одинаковые согласные, затем сравни два разных согласных.',[sounds.m,alternate.m,sounds.m,sounds.s],Array(4).fill('single-sound')),
 ],
 step('Звуки одинаковые?','Послушай обе записи до конца. Звуки одинаковые или разные?',same(sounds.a,alternate.a,true)),
 step('Как в образце','Найди запись того же звука.',signals('m',[sounds.s,alternate.m],1)),
 step('Другой звук','Какая запись отличается от образца?',signals('a',[alternate.a,sounds.u],1)),
 step('Пары гласных и согласных','Послушай каждую пару. Выбери, одинаковые ли звуки.',same(sounds.u,sounds.i,false),same(sounds.n,alternate.n,true)),
 step('Звуковые двойники','Послушай звуки попарно и разложи похожие и разные пары.',
  ...[[sounds.a,alternate.a,true],[sounds.m,alternate.m,true],[sounds.m,sounds.s,false],[sounds.s,alternate.s,true],[sounds.i,sounds.u,false]]
   .map(([a,b,equal])=>same(a,b,equal)))],
 ['Слышать разницу между твёрдым и мягким началом слова.',[
  scene('Два слова начинаются немного по-разному. Послушай каждое начало отдельно.',
   [w('лук'),pairs.l.hard,w('люк'),pairs.l.soft],[w('лук'),'single-sound',w('люк'),'single-sound']),
  scene('У этих двух слов начало тоже отличается.',
   [w('нос'),pairs.n.hard,w('нёс'),pairs.n.soft],[w('нос'),'single-sound',w('нёс'),'single-sound']),
  scene('Сравни ещё два начала. Различие слышно даже без остальной части слова.',
   [w('мал'),pairs.m.hard,w('мял'),pairs.m.soft],[w('мал'),'single-sound',w('мял'),'single-sound']),
 ],
 step('Два звучания','Послушай два звука и скажи, похожи ли они.',repeat([pairs.l.hard,pairs.l.soft])),
 step('Первый звуковой портал','Прослушай ключ и найди слово с таким началом.',comparePortals('l',false)),
 step('Второй звуковой портал','Прослушай второй ключ и выбери подходящее слово.',comparePortals('l',true)),
 step('Слова и звуковые ключи','Какое слово начинается как запись перед выбором?',comparePortals('n',false),comparePortals('n',true)),
 step('Два хрустальных портала','Подбери слова к разным записям первого звука.',
  comparePortals('l',false),comparePortals('n',true),comparePortals('m',false),comparePortals('m',true))],
 ['Различать знакомые слова, отличающиеся одним согласным.',[
  scene('Сок можно пить. Слово «шок» здесь относится к сильному удивлению.',words(['сок','шок']),words(['сок','шок'])),
  scene('Том — это одна книга из серии. Дом — здание, где могут жить люди.',words(['том','дом']),words(['том','дом'])),
  scene('Коза — животное. Коса на картинке сделана из заплетённых волос.',words(['коза','коса']),words(['коза','коса'])),
 ],
 step('Два слова','Послушай обе записи. Слова одинаковые или разные?',hearWords('сок','шок',false)),
 step('Книга или здание','Послушай слово. Покажи картинку, которую назвали.',choosePair(dist[1],0)),
 step('Животное или причёска','Послушай слово. Найди подходящую картинку.',choosePair(dist[2],1)),
 step('Сходство и различия','Прослушай обе записи и сравни звучание.',...dist.map(([a,b])=>hearWords(a,b,false))),
 step('Хрустальные близнецы','Верни каждой картинке её запись.',...dist.flatMap(values=>[choosePair(values,0),choosePair(values,1)]))],
 ['Слышать один и тот же звук в разных частях слова.',[
  scene('В слове «мак» заданный звук слышится в начале.',[sounds.m,w('мак')],['single-sound',w('мак')]),
  scene('Тот же звук можно услышать внутри слова.',[sounds.m,w('сумка')],['single-sound',w('сумка')]),
  scene('В слове «дом» этот звук прозвучит в конце.',[sounds.m,w('дом')],['single-sound',w('дом')]),
 ],
 step('Услышь первый сигнал','Послушай сигнал и найди слово, в котором он слышен.',presence('m',['кот','дом','сок'])),
 step('Услышь второй сигнал','Послушай другой сигнал. Найди его в слове.',presence('s',['мак','нос','кот'])),
 step('Два слова','В каком из двух слов слышится звуковой ключ?',presence('m',['сумка','шишка'])),
 step('Звук в разных местах','Выбери все слова, в которых слышен звуковой ключ.',presence('m',['кот','сумка','дом','мак'],{multiple:true})),
 step('Поиск хрустальных сигналов','Собери несколько коллекций. Важно услышать звук, где бы он ни находился.',
  presence('m',['мак','мама','аист'],{multiple:true}),presence('s',['нос','сок','кот'],{multiple:true}),presence('n',['нога','машина','ложка'],{multiple:true}))],
 ['Узнавать знакомые звуки речи в разных образцах.',[
  scene('Сначала послушаем знакомые гласные по одному.',[sounds.a,sounds.u,sounds.i],Array(3).fill('single-sound')),
  scene('Теперь прозвучат три отдельных согласных.',[sounds.m,sounds.s,sounds.n],Array(3).fill('single-sound')),
  scene('Послушай сигнал, а потом слово, в котором он встречается.',[sounds.s,w('нос')],['single-sound',w('нос')]),
 ],
 step('Совпадающая запись','Послушай образец и найди другой вариант такого же звука.',signals('a',[sounds.u,alternate.a],1)),
 step('Два гласных','Послушай и выбери совпадающую запись.',signals('u',[sounds.u,sounds.i],0)),
 step('Два согласных','Какой из согласных совпадает с образцом?',signals('s',[alternate.s,sounds.m],0)),
 step('Звук внутри слова','Найди слово с услышанным звуком.',presence('n',['ложка','машина','мяч'])),
 step('Звуковой детектор','Восстанови пять сигналов по их звучанию.',
  signals('m',[sounds.s,alternate.m],1),signals('a',[alternate.a,sounds.u],0),signals('n',[sounds.s,alternate.n],1),
  signals('i',[sounds.a,sounds.i],1),signals('s',[alternate.s,sounds.m],0))],
 ['Сравнивать слова по отдельным звуковым признакам.',[
  scene('В словах «мак» и «бак» отличается начало.',words(['мак','бак']),words(['мак','бак'])),
  scene('Этот звук можно услышать в начале одного слова и в конце другого.',[sounds.s,w('сок'),w('нос')],['single-sound',w('сок'),w('нос')]),
  scene('Можно сравнить начало слов или найти звук в разных местах.',words(['мак','мыло','сумка']),words(['мак','мыло','сумка'])),
 ],
 step('Одинаковое начало','Найди два слова, которые начинаются так же, как образец.',initial('m',['мак','сок','мыло'],{byWord:'мама',multiple:true})),
 step('Звук в слове','Послушай сигнал и найди его в одном из слов.',presence('s',['слон','мак','мишка'])),
 step('Мак или бак?','Послушай запись. Какое слово произнесли?',wordChoice('бак',['мак','бак'])),
 step('Где сигнала нет?','Послушай звуковой ключ. Найди слово, где его нет.',presence('m',['кот','дом','мама'],{missing:true})),
 step('Большой эксперимент','Выполни несколько разных опытов. Перед выбором внимательно послушай инструкцию.',
  {...compareFirst('мак','мыло'),instruction:'Одинаковые или разные звуки стоят в начале?'},
  {...presence('s',['кот','нос','мак']),instruction:'Выбери слово со звуковым ключом.'},
  {...hearWords('коза','коса',false),instruction:'Сравни звучание двух слов.'})],
]);
