import {moduleLessons,word as w,custom as s,scene,step,choice,repeat,order} from './builders.js';
import {sounds} from './cave.js';
import {lexicon} from './words.js';

const poem=s('poem'), secondPoem=s('poem-second'), tongue=s('tongue'), slowTongue=s('tongue-slow');
const message=s('at-home'), question=s('at-home-question'), joy=s('return-joy'), sad=s('return-sad');
const notes=['bell','drum','rattle'];
const wordRhythm=value=>{
 const count=lexicon[w(value)].syllables;
 return {kind:'rhythm',sounds:[w(value)],options:['clap'],answer:Array(count).fill('clap'),choices:{clap:'sample:clap'},reveal:w(value)};
};
const rhythmChoice=value=>{
 const count=lexicon[w(value)].syllables;
 const paths=['one','two','three','four'];
 return choice(w(value),paths.slice(0,Math.max(3,count)),paths[count-1],{reveal:w(value)});
};
const pattern=(sample,available=notes,source=id=>id)=>{
 const values=Object.fromEntries(available.map(id=>[id,source(id)]));
 return order(sample.map(source),available,sample,{choices:values,reveal:sample.filter(id=>notes.includes(id))});
};
const compareIntent=(clips,target,reveal)=>choice(clips,['first','second','third'].slice(0,clips.length),['first','second','third'][target],{reveal});
const theatreSequencePrompt='Послушай все звуки. Повтори их порядок на карточках.';
const rhythmScene=(line,word)=>scene(line,[w(word),...Array(lexicon[w(word)].syllables).fill(s('clap'))],
 [w(word),...Array(lexicon[w(word)].syllables).fill('clap')],'play');
const staged=(line,sounds,art)=>scene(line,sounds,art,'reveal');
const verses=(poem,sample,n)=>({kind:'rhythm',sounds:[poem,sample],options:['clap'],answer:Array(n).fill('clap'),choices:{clap:s('clap')}});
export const theatreLessons=moduleLessons(5,[
 ['Слышать слоговой ритм слова и повторять его хлопками.',[
  rhythmScene('Произнесём короткое слово. Послушай один хлопок.','кот'),
  rhythmScene('Послушай слово «мама». Луми хлопает дважды, по одному разу на каждую часть.','мама'),
  rhythmScene('Слово «машина» сопровождаем тремя хлопками.','машина'),
 ],
 step('Один хлопок','Послушай слово. Коснись ладошек столько раз, сколько частей услышал.',wordRhythm('кот')),
 step('Два хлопка','Послушай слово и повтори его ритм на кнопке.',wordRhythm('мама')),
 step('Три хлопка','Хлопни на кнопке по одному разу на каждую часть слова.',wordRhythm('машина')),
 step('Подходящая ритмическая дорожка','Выбери дорожку с подходящим количеством хлопков.',rhythmChoice('черепаха')),
 step('Барабанщик Луми','Сыграй ритм пяти слов. На темп можно не смотреть.',...['кот','мама','машина','черепаха','утка'].map(wordRhythm))],
 ['Слушать ритм коротких стихов и поддерживать его движением.',[
  staged('Луми слушает короткое стихотворение.',[poem],['book']),
  scene('По строке можно мягко хлопать или покачиваться в удобном темпе.',[poem,s('beat-three')],['book','clap'],'play'),
  scene('У каждого короткого ритма своя дорожка. Послушай два примера.',[poem,s('beat-three'),secondPoem,s('beat-two')],['book','clap','book','clap'],'play'),
 ],
 step('Послушай двустишие','Послушай стихотворение целиком.',repeat(poem,{reveal:'book'})),
 step('Хлопки к строчке','Послушай стих и предложенные хлопки. Повтори их на кнопке.',verses(poem,s('beat-three'),3)),
 step('Та же дорожка','Выбери дорожку с тем же числом хлопков.',choice([secondPoem,s('beat-two')],['one','two','three'],'two',{reveal:'clap'})),
 step('Строка от Луми','Повтори строку вместе, если хочешь.',repeat(s('poem-line'),{reveal:'book'})),
 step('Поэтическая сцена','Выбери, с каким стихом выступить, и сопровождай его движениями или хлопками.',
  repeat([poem,secondPoem],{reveal:'stage'}),verses(secondPoem,s('beat-two'),2))],
 ['Произносить короткие фразы в удобном темпе и по частям.',[
  staged('Луми говорит короткую скороговорку.',[tongue],['sled']),
  staged('Её можно сказать чуть медленнее и в удобном темпе.',[slowTongue],['sled']),
  staged('Послушаем две части, а потом всю фразу.',[s('tongue-first'),s('tongue-last'),tongue],['girl','sled','sled']),
 ],
 step('Скороговорка','Послушай короткую фразу.',repeat(tongue)),
 step('Первая часть','Можно повторить начало фразы.',repeat(s('tongue-first'))),
 step('Вторая часть','Послушай вторую часть. Повтори, если хочешь.',repeat(s('tongue-last'))),
 step('Соединяем части','Произнеси фразу в удобном темпе, самостоятельно или вместе.',repeat(slowTongue)),
 step('Актёрская репетиция','Послушай короткие фразы и повтори ту, которая тебе нравится.',
  repeat([tongue,s('tongue-other'),s('tongue-third')],{reveal:'stage'}))],
 ['Различать вопрос и обычное сообщение на слух.',[
  staged('Иногда Луми просто сообщает то, что знает.',[message],['house']),
  staged('Те же слова могут прозвучать как вопрос.',[question],['house']),
  staged('Вопрос помогает узнать ответ собеседника. Послушай маленький диалог.',[question,s('at-home-answer')],['house','human']),
 ],
 step('Сравним две реплики','Послушай сообщение и вопрос.',repeat([message,question])),
 step('Где спросили?','Послушай обе записи. В какой прозвучал вопрос?',compareIntent([question,message],0,'house')),
 step('Вопрос среди реплик','Послушай три реплики. Найди вопрос.',compareIntent([s('at-home-answer'),message,question],2,'house')),
 step('Спроси героя','Попробуй произнести эту фразу как вопрос.',repeat(question)),
 step('Театр вопросов','Спроси персонажа и послушай, что он отвечает.',
  repeat([question,s('at-home-answer')],{reveal:'house'}),
  repeat([s('question-book'),s('answer-book')],{reveal:'book'}),
  repeat([s('question-park'),s('answer-park')],{reveal:'park'}))],
 ['Различать и пробовать актёрские варианты звучания одной реплики.',[
  staged('Актёр изображает радость в маленькой сценке.',[joy],['stage']),
  staged('В другой сценке актёр изображает грусть, произнося те же слова.',[sad],['stage']),
  staged('Актёр выбирает, как произнести реплику. Послушай два варианта.',[joy,sad],['stage','stage']),
 ],
 step('Два актёрских образца','Послушай, как актёр произносит одну фразу двумя способами.',repeat([joy,sad])),
 step('Радостная реплика','В какой записи актёр хотел изобразить радость?',compareIntent([sad,joy],1,'happy')),
 step('Грустная реплика','В какой записи актёр хотел изобразить грусть?',compareIntent([joy,sad],1,'sad')),
 step('Игра голосом','Выбери, как сыграть эту фразу. Можно повторить вместе.',repeat([joy,sad],{reveal:'stage'})),
 step('Театр настроений','Произнеси слова как актёр. Сначала сыграй радость, потом грусть.',
  repeat(joy,{reveal:'happy'}),repeat(sad,{reveal:'sad'}),compareIntent([sad,joy],1,'happy'))],
 ['Запоминать и воспроизводить порядок музыкальных и речевых звуков.',[
  scene('Луми слушает два инструмента по очереди.',['bell','drum'],['bell','drum'],'play'),
  scene('Теперь Луми играет три сигнала.',['rattle','bell','drum'],['rattle','bell','drum'],'play'),
  scene('В дорожку можно поставить и три звука речи.',[sounds.a,sounds.u,sounds.i],Array(3).fill('single-sound')),
 ],
 step('Два звука',theatreSequencePrompt,pattern(['drum','bell'])),
 step('Три музыкальных сигнала',theatreSequencePrompt,pattern(['bell','rattle','drum'])),
 step('Два звука речи',theatreSequencePrompt,pattern(['first','second'],['first','second'],id=>id==='first'?sounds.u:sounds.a)),
 step('Два похожих удара',theatreSequencePrompt,pattern(['drum','bell','drum'])),
 step('Оркестр Луми','Повтори порядок сигналов. Можно переслушать образец перед каждой попыткой.',
  pattern(['rattle','bell','rattle']),pattern(['second','first','second'],['first','second'],id=>id==='first'?sounds.i:sounds.u),pattern(['bell','drum','rattle']))],
]);
export {pattern,rhythmChoice,wordRhythm,compareIntent};
