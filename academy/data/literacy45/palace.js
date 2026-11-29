import {moduleLessons,word as w,custom as s,scene,step,choice,repeat,wordChoice} from './builders.js';
import {durations} from './durations.js';
import {lexicon,sameRhyme} from './words.js';
import {compareFirst,initial,sounds,invent,sayFirst,selectFirst} from './cave.js';
import {presence} from './lab.js';
import {compareIntent,pattern,wordRhythm} from './theatre.js';

const words=values=>values.map(w);
const mark=['first','second','third'];
const firstPrompt='Послушай звуковой ключ и названия карточек. Выбери слово с таким началом.';
const longerPrompt='Какая запись звучала дольше? Послушай все образцы.';
const rhymePrompt='Послушай слова. Выбери пару с похожими окончаниями.';
const longer=values=>{
 const length=values.map(value=>durations[value]);
 return choice(words(values),mark.slice(0,values.length),mark[length.indexOf(Math.max(...length))],{reveal:words(values)});
};
const pair=(base,values)=>{
 const options=words(values),answer=options.filter(id=>sameRhyme(id,w(base)));
 return choice(w(base),options,answer[0],{accepts:answer,listenChoices:true,pictureChoices:true,
  choices:Object.fromEntries(options.map(id=>[id,id])),reveal:[w(base),...answer]});
};
const unlike=(values,key)=>{
 const [a,b,c]=words(values);
 const similar=(x,y)=>key==='start'?lexicon[x].first===lexicon[y].first:sameRhyme(x,y);
 const index=similar(a,b)?2:similar(a,c)?1:0;
 return choice([a,b,c],mark,mark[index],{reveal:[a,b,c]});
};
const differentness=(a,b)=>choice(words([a,b]),['same','different'],a===b?'same':'different',{reveal:words([a,b])});
const forestNoise=choice(['stream',w('дом')],['first','second'],'second');
const doors=[['a',['аист','утка','мыло']],['m',['мак','сок','нос']],['s',['сок','дом','утка']],['u',['утка','аист','нос']],['o',['мак','облако','утка']]];
const makeDoor=([sound,values])=>initial(sound,values);
const wordScene=(line,...values)=>scene(line,words(values),words(values));
export const palaceLessons=moduleLessons(6,[
 ['Узнавать знакомые слова с заданным первым звуком.',[
  scene('Первый ключ подходит к слову «мак». Послушай ключ, затем слово.',[sounds.m,w('мак')],['single-sound',w('мак')]),
  scene('Этот ключ подходит к слову «утка».',[sounds.u,w('утка')],['single-sound',w('утка')]),
  wordScene('У этих слов разные начала. Прислушайся к первому звуку каждого.','мак','сок','утка'),
 ],
 step('Звуковой ключ',firstPrompt,makeDoor(doors[0])),
 step('Другая дверь',firstPrompt,makeDoor(doors[1])),
 step('Два слова к ключу','Послушай ключ. Отметь два слова с таким началом.',initial('s',['сок','дом','сумка','мама'],{multiple:true})),
 step('Слово к образцу',firstPrompt,makeDoor(doors[3])),
 step('Зал звуковых ключей',firstPrompt,...doors.map(makeDoor))],
 ['Находить отличающееся слово по заранее названному слуховому признаку.',[
  wordScene('Сравниваем только начало. У двух слов оно одинаковое.','мак','мыло','сок'),
  wordScene('Теперь сравним окончания. У двух слов они похожи.','кот','рот','дом'),
  wordScene('Сравним, как долго звучит каждая запись.','кот','мак','черепаха'),
 ],
 step('Начинается иначе','Послушай слова. Какое начинается другим звуком?',unlike(['мак','мыло','сок'],'start')),
 step('Окончание звучит иначе','Послушай слова. Какое не похоже по окончанию на два других?',unlike(['кот','дом','рот'],'rhyme')),
 step('Самое долгое звучание',longerPrompt,longer(['кот','мак','черепаха'])),
 step('Слово без звукового ключа','В каком слове нет услышанного звука?',presence('m',['мама','дом','кот'],{missing:true})),
 step('Хрустальный детектив','Пройди пять звуковых загадок. После выбора расскажи, почему так решил.',
  {...unlike(['мыло','сок','мама'],'start'),instruction:'Какое слово начинается иначе?'},
  {...unlike(['сом','мяч','дом'],'rhyme'),instruction:'Какое слово отличается по окончанию?'},
  {...longer(['сок','бабочка','кот']),instruction:longerPrompt},
  {...presence('s',['нос','машина','сок'],{missing:true}),instruction:'В каком слове не слышно заданного звука?'},
  {...unlike(['нос','нога','утка'],'start'),instruction:'Какое слово из трёх начинается не так, как другие?'})],
 ['Выбирать звуковой признак по инструкции и сравнивать записи.',[
  wordScene('Сравним начало двух слов.','мак','мыло'),
  wordScene('Теперь послушаем их окончания.','кот','рот'),
  wordScene('В последний раз сравним длительность конкретных записей.','дом','черепаха'),
 ],
 step('Начало совпадает?','Сравни первые звуки. Они одинаковые или разные?',compareFirst('мак','мыло')),
 step('Похожее окончание',rhymePrompt,pair('кот',['дом','сок','рот'])),
 step('Протяжённость',longerPrompt,longer(['дом','черепаха'])),
 step('Близкие слова','Что произнесли? Послушай и выбери картинку.',wordChoice('коза',['коса','коза'])),
 step('Зал звуковых зеркал','Перед каждым ходом послушай новое правило.',
  {...compareFirst('утка','ухо'),instruction:'Первые звуки одинаковые или разные?'},
  {...pair('ложка',['кот','кошка','сом']),instruction:rhymePrompt},
  {...longer(['слон','бабочка']),instruction:longerPrompt},
  {...differentness('том','дом'),instruction:'Два слова прозвучали одинаково или по-разному?'})],
 ['Самостоятельно выделять первый звук знакомого слова.',[
  scene('Вот название птицы. Попробуй услышать его первый звук.',[w('аист'),sounds.a],[w('аист'),'single-sound']),
  scene('Теперь послушай слово «мак». Затем прозвучит только его начало.',[w('мак'),sounds.m],[w('мак'),'single-sound']),
  scene('Послушай слово и отдельный первый звук. Его можно повторить.',[w('сок'),sounds.s],[w('сок'),'single-sound']),
 ],
 step('Первый звук слова «утка»','Сначала попробуй назвать первый звук. Потом послушай образец.',sayFirst('утка')),
 step('Первый звук слова «нос»','Послушай и назови начало знакомого слова.',sayFirst('нос')),
 step('Первый звук слова «мыло»','Попробуй выделить первый звук. Можно сделать это вместе.',sayFirst('мыло')),
 step('Карточки со звуками','Послушай слово и выбери запись его первого звука.',selectFirst('сок',['n','s','m'])),
 step('Галерея первых звуков','Попробуй выделить первые звуки пяти слов.',...['аист','мыло','утка','нос','сок'].map(sayFirst))],
 ['Самостоятельно подбирать слова с заданным началом.',[
  scene('Два слова начинаются одним и тем же звуком. Можно подобрать и другие.',[sounds.m,w('мак'),w('мыло')],['single-sound',w('мак'),w('мыло')]),
  scene('К этому звуку тоже подходят два разных слова.',[sounds.u,w('утка'),w('ухо')],['single-sound',w('утка'),w('ухо')]),
  scene('Послушай ещё один ключ. Вспомни любое подходящее слово.',[sounds.s],['single-sound']),
 ],
 step('Выбери из двух',firstPrompt,initial('u',['сок','утка'])),
 step('Несколько слов','Найди несколько слов, которые начинаются как образец.',initial('m',['мак','сок','мама','мыло'],{multiple:true})),
 step('Твоё слово','Придумай слово на услышанный звук. Любой подходящий вариант подойдёт.',invent('m')),
 step('Ещё одно слово','Придумай слово на этот или другой удобный звук.',invent('s')),
 step('Мастерская звуковых коллекций','Выбери подходящие карточки и добавь свои слова устно.',
  initial('m',['мыло','нос','мак'],{multiple:true}),initial('u',['ухо','аист','утка'],{multiple:true}),invent('n'))],
 ['Повторять основные слуховые действия в свободной игровой форме.',[
  scene('Вспомним, чем отличаются звук ручья и слово. Затем послушай похожие окончания.',
   ['stream',w('кот'),w('рот')],['stream',w('кот'),w('рот')]),
  scene('Послушаем сначала два отдельных звука, а потом два слова.',[sounds.m,sounds.s,w('мак'),w('сок')],['single-sound','single-sound',w('мак'),w('сок')]),
  scene('На концерте пригодятся хлопки и выразительные реплики.',[w('мама'),s('beat-two'),s('at-home-question')],[w('мама'),'clap','house']),
 ],
 step('Лесное эхо','Послушай два образца. Выбери тот, в котором звучит слово.',
  forestNoise,{...pair('дом',['сом','рот','мяч']),instruction:rhymePrompt}),
 step('Звучащие поезда',longerPrompt,longer(['машина','кот']),longer(['велосипед','мяч','слон'])),
 step('Хрустальная пещера','Найди запись первого звука каждого слова.',selectFirst('утка',['m','u','a']),selectFirst('нос',['n','s','m'])),
 step('Лаборатория','Сравни два звука и найди слово со звуковым ключом.',
  {...choice([sounds.a,sounds.u],['same','different'],'different'),instruction:'Звуки одинаковые или разные?'},
  {...presence('m',['кот','мама','сок']),instruction:'Покажи слово, в котором слышен звуковой ключ.'}),
 step('Большой концерт','Пройди вместе с Луми несколько игр для выступления.',
  {...pattern(['drum','bell','rattle']),instruction:'Послушай и повтори порядок инструментов.'},
  {...wordRhythm('машина'),instruction:'Повтори ритм слова на кнопке с ладошками.'},
  {...initial('s',['сок','мак','дом']),instruction:firstPrompt},
  {...compareIntent([s('at-home'),s('at-home-question')],1,'house'),instruction:'Где прозвучал вопрос?'},
  {...repeat([s('return-joy'),s('return-sad')],{reveal:'stage'}),instruction:'Произнеси реплику с выбранным настроением, если хочешь.'})],
]);
