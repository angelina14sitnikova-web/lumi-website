import {moduleLessons,word as w,custom as s,scene,step,choice,repeat,audioChoice,multi} from './builders.js';
import {lexicon,wordsStartingWith} from './words.js';

const words=values=>values.map(w);
const sounds={a:s('a'),u:s('u'),i:s('i'),o:s('o'),m:s('m'),s:s('s'),n:s('n')};
const audible=options=>Object.fromEntries(options.map(id=>[id,id]));
export const initial=(sound,values,{multiple=false,byWord}={})=>{
 const options=words(values);
 const answers=wordsStartingWith(sound,options);
 const extra={choices:audible(options),pictureChoices:true,listenChoices:true,reveal:answers};
 const clips=byWord?w(byWord):sounds[sound];
 return multiple?multi(clips,options,answers,extra):choice(clips,options,answers[0],{...extra,accepts:answers});
};
export const compareFirst=(a,b)=>choice(words([a,b]),['same','different'],
 lexicon[w(a)].first===lexicon[w(b)].first?'same':'different',{reveal:words([a,b])});
export const sayFirst=value=>repeat([w(value),sounds[lexicon[w(value)].first]],{reveal:w(value)});
export const selectFirst=(value,phonemes)=>{
 const correct=phonemes.indexOf(lexicon[w(value)].first);
 return audioChoice(w(value),phonemes.map(id=>sounds[id]),correct,{reveal:w(value)});
};
export const invent=sound=>repeat(sounds[sound]);
const goal=(sound,values,extra)=>initial(sound,values,extra);
const gatePrompt='Послушай первый звук. Прослушай названия и выбери подходящее слово.';
const voices=[
 ['a',['мак','аист','утка']],['u',['нос','утка','мыло']],['i',['иглы','облако','мак']],['o',['сок','аист','облако']],
];
const consonants=[
 ['m',['сок','мак','нос']],['s',['мыло','сок','утка']],['n',['мак','нос','утка']],
];
const vowelsDemo=scene('Послушай начало каждого слова. Эти гласные звучат отчётливо и стоят в начале.',
 words(['аист','утка','иглы','облако']),words(['аист','утка','иглы','облако']));
export const caveLessons=moduleLessons(3,[
 ['Направлять слуховое внимание на начало произносимого слова.',[
   scene('Послушай слово, а потом отдельно его первый звук.',[w('мак'),sounds.m],[w('мак'),'single-sound']),
   scene('У этих слов начало разное. Послушай оба слова.',words(['мак','сом']),words(['мак','сом'])),
   scene('Прислушайся, как одинаково начинаются два слова.',words(['нос','нога']),words(['нос','нога'])),
 ],
 step('Начало слова','Послушай слово и попробуй повторить его первый звук вместе с Луми.',sayFirst('мак')),
 step('Сравни начало','Первые звуки одинаковые или разные?',compareFirst('мак','сом')),
 step('Другое слово с тем же началом','Найди слово, которое начинается так же, как образец.',goal('m',['нос','мыло','сок'],{byWord:'мак'})),
 step('Одинаковый первый звук','Выбери все слова, которые начинаются так же, как образец.',goal('n',['мак','нос','нога','утка'],{multiple:true,byWord:'нос'})),
 step('Звуковые ворота',gatePrompt,...consonants.map(([sound,values])=>goal(sound,values)))],
 ['Выделять отчётливый ударный гласный в начале знакомого слова.',[
   scene('Послушай название птицы и отдельный первый звук.',[w('аист'),sounds.a],[w('аист'),'single-sound']),
   scene('Слово «утка» начинается по-другому. Сначала слово, затем его начало.',[w('утка'),sounds.u],[w('утка'),'single-sound']),
   vowelsDemo,
 ],
 ...voices.map(([sound,values],i)=>step(['Первое окно','Второе окно','Третье окно','Четвёртое окно'][i],gatePrompt,goal(sound,values))),
 step('Галерея гласных','Отнеси слово к подходящему звуковому кристаллу.',...voices.map(([sound,values])=>goal(sound,values)))],
 ['Слышать начальные согласные в знакомых словах.',[
   scene('Вот два слова с одинаковым начальным звучанием.',[w('мак'),w('мыло'),sounds.m],[w('мак'),w('мыло'),'single-sound']),
   scene('Послушай, что общего у этих слов в начале.',[w('сок'),w('сумка'),sounds.s],[w('сок'),w('сумка'),'single-sound']),
   scene('Сравни, с какого звука начинается каждое слово.',words(['нос','мак','сок']),words(['нос','мак','сок'])),
 ],
 step('Слова к первому образцу',gatePrompt,goal('m',['сок','мак','нос'])),
 step('Слова ко второму образцу',gatePrompt,goal('s',['мыло','сок','мак'])),
 step('Два слова к одному звуку','Выбери два слова, которые начинаются с услышанного звука.',
  goal('n',['мак','нос','сок','нога'],{multiple:true})),
 step('Слушай начало','Сравни первые звуки. Они одинаковые или разные?',compareFirst('нос','сок')),
 step('Кристаллы согласных','Подбери к каждому звуковому кристаллу слова.',
  ...consonants.map(([sound,values])=>goal(sound,values)))],
 ['Выделять первый звук с опорой на короткий звуковой образец.',[
  scene('Сначала слово целиком, затем только его начало.',[w('утка'),sounds.u],[w('утка'),'single-sound']),
  scene('Послушай, как Луми оставляет только самый первый звук.',[w('мак'),sounds.m],[w('мак'),'single-sound']),
  scene('Попробуй услышать первый звук ещё одного слова.',[w('сок'),sounds.s],[w('сок'),'single-sound']),
 ],
 step('Послушай начало слова «утка»','Повтори отдельный первый звук, если хочешь.',sayFirst('утка')),
 step('Послушай начало слова «мак»','Повтори первый звук с помощью образца.',sayFirst('мак')),
 step('Назови начало','Сначала попробуй назвать первый звук, затем послушай образец.',sayFirst('сок')),
 step('Карточки первых звуков','Прослушай слово и найди запись первого звука.',selectFirst('нос',['m','s','n'])),
 step('Хрустальное эхо','Послушай слова и произнеси первые звуки по желанию.',
  ...['утка','мак','нос','аист','мыло'].map(sayFirst))],
 ['Объединять слова по одинаковому первому звуку.',[
  scene('Два слова начинаются одним и тем же звуком.',words(['мак','мыло']),words(['мак','мыло'])),
  scene('В этих словах тоже можно услышать одинаковое начало.',words(['сок','сумка']),words(['сок','сумка'])),
  scene('Вот ещё два слова с одинаковым начальным гласным.',words(['утка','ухо']),words(['утка','ухо'])),
 ],
 step('Пара к первому звуку','Найди два слова, которые начинаются с услышанного звука.',goal('m',['мак','мыло','нос'],{multiple:true})),
 step('Вторая пара','Найди оба слова с одинаковым заданным началом.',goal('s',['мак','сок','сумка'],{multiple:true})),
 step('Начинается как «утка»','Найди слово, которое начинается так же, как образец.',goal('u',['сок','ухо','облако'],{byWord:'утка'})),
 step('Три похожих начала','Выбери три слова, которые начинаются как услышанное слово.',goal('m',['мама','мак','мыло','сок','нос'],{multiple:true,byWord:'мак'})),
 step('Подземные коллекции','Подбери несколько слов к каждому звуковому ключу.',
  goal('m',['мама','мыло','нос'],{multiple:true}),goal('u',['утка','ухо','аист'],{multiple:true}),goal('s',['сок','нос','сумка'],{multiple:true}))],
 ['Подбирать разные знакомые слова с заданным началом.',[
  scene('Звуковой ключ подходит к слову «мак».',[sounds.m,w('мак')],['single-sound',w('мак')]),
  scene('Другой ключ открывает картинку со словом «утка».',[sounds.u,w('утка')],['single-sound',w('утка')]),
  scene('К одному ключу могут подойти разные слова.',[sounds.m,w('мак'),w('мыло')],['single-sound',w('мак'),w('мыло')]),
 ],
 step('Найди начало слова',gatePrompt,goal('a',['утка','аист','иглы'])),
 step('Подбери другой ключ',gatePrompt,goal('s',['нос','сок','мама'])),
 step('Все подходящие слова','Послушай все названия. Отметь подходящие слова.',goal('m',['мак','мыло','мама','мяч','сок'],{multiple:true})),
 step('Придумай слово','Послушай звук и придумай своё слово, которое с него начинается.',invent('u')),
 step('Сокровищница первых звуков',gatePrompt,...[...voices,consonants[0]].map(([sound,values])=>goal(sound,values)))],
]);
export {sounds};
