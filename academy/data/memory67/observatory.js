import {define,figure,gridMemory,lesson,order,remember,route,scene,select,soundSequence,thing,things,token,variant,wordsMemory} from './build.js';
import {lantern} from './garden.js';
import {stories} from './library.js';

const memo=(prompt,ids,decoys,extra={})=>remember(prompt,things(ids),things(decoys),extra);
const recolor=(art,color,i)=>variant(art,art+'-'+color+'-'+i,{color},thing(art).label+' '+(i+1));
const figures=['red','blue','yellow','green','violet','cyan'].map((color,i)=>figure(color,['circle','square','triangle','star'][i%4]));
const flash=['red','blue','yellow','green','violet'].map((color,i)=>lantern(50+i,'circle','oval','flat','star',color));
const patterns=['red','blue','yellow','green'].map(color=>figure(color,'square'));
const mosaic=[0,1,0,2,3,2].map(i=>patterns[i].id);
const manyFigures=['red','blue','yellow','green'].flatMap(color=>['circle','square','triangle'].map(shape=>figure(color,shape)));
const strategies=[
 token('repeat','Повторение','book'),
 token('groups','Группировка','basket'),
 token('image','Воображаемая картинка','picture'),
];
const strategyChoice={mode:'strategy',prompt:'Что помогло запомнить? Можно отметить любой способ.',items:strategies,correct:[]};
const picture=(text,ids)=>scene(text,'imagine',things(ids));
const scan=(text,ids)=>scene(text,'scan',things(ids));
const clue=(text,ids,clues)=>scene(text,'clues',things(ids),{clues});
const tour=things('house tree bridge lantern fountain observatory');
const route1=route('Повтори три шага по памяти.',3,3,['right','up','right']);
const route2=route('Восстанови четыре шага.',3,3,['up','up','right','right']);
const route3=route('Пройди по пути мимо дерева и фонаря.',4,4,['right','up','up','right','right'],
 {'1,3':'tree','1,1':'lantern','3,1':'house'});
const route4=route('Восстанови путь по полю 4×4.',4,4,['right','up','up','right','up']);
const route5=order('Выложи ориентиры от дома до обсерватории.',tour,tour.map(x=>x.id),
 {study:{items:tour,story:true},cues:things('map')});
const introLights=Array.from({length:12},(_,i)=>lantern(70+i,i%2?'square':'circle',i%3===1?'square':'oval',
 i%3===1?'foot':'flat',[1,5,10].includes(i)?'star':'circle',[1,5,10].includes(i)?'blue':'yellow'));
const groupsFood=things('apple pear book notebook ball block hat scarf');
const picturePool=things('key house tree apple umbrella cup cat ball chair lantern');
const selfImage={
 mode:'ownRecall',
 prompt:'Восстанови пять предметов из своей картинки.',
 items:picturePool,
 correct:picturePool.slice(0,5).map(x=>x.id),
 study:{items:picturePool,chooseCount:5,imagine:true},
};
const organize=(prompt,ids,decoys)=>memo(prompt,ids,decoys,
 {study:{items:things(ids),organize:true},cues:things('basket')});
const fantasy=(prompt,ids,decoys,extra={})=>memo(prompt,ids,decoys,{study:{items:things(ids),imagine:true},...extra});
const replayStory=(name)=>order('Вспомни порядок действий.',stories[name],stories[name].map(x=>x.id),{study:{items:stories[name],story:true}});
const routeDemo=(text,source)=>scene(text,'route',[],{map:source.map});

export const memoryObservatory=define(6,[
 lesson([
  scan('Луми рассматривает пять предметов.','key house flower cup apple'),
  scene('Можно повторить: рассмотри и назови каждый предмет.','line',things('key house flower cup apple')),
  scene('После повтора попробуем вспомнить снова.','hide',things('key house flower cup apple')),
 ],
 remember('Вспомни четыре фигуры. Можно повторить просмотр.',figures.slice(0,4),figures.slice(4)),
 wordsMemory('Вспомни четыре услышанных слова.','house book ball flower','cup umbrella star'),
 order('Верни пять цветных фонарей в запомнившийся порядок.',flash,flash.map(x=>x.id),{study:{items:flash}}),
 gridMemory('Восстанови узор из шести клеток.',patterns,mosaic,3),
 replayStory('flower')),
 lesson([
  scene('У Луми много разных предметов.','line',things('cup hat plate scarf spoon mitten')),
  scene('Удобно рассмотреть каждую группу отдельно.','group',things('cup plate spoon hat scarf mitten'),{groups:things('plate hat')}),
  scene('Скроем предметы и вспомним группы по очереди.','hide',things('cup plate spoon hat scarf mitten')),
 ],
 organize('Вспомни посуду и одежду.','cup plate spoon hat scarf mitten','bowl boot doll'),
 remember('Восстанови шесть фигур, сгруппированных по форме.',manyFigures.slice(0,6),manyFigures.slice(6),
  {study:{items:manyFigures.slice(0,6),organize:true},cues:figures.slice(0,3)}),
 remember('Сгруппируй восемь фигур по цвету и вспомни их.',manyFigures.slice(0,8),manyFigures.slice(8),
  {study:{items:manyFigures.slice(0,8),organize:true}}),
 organize('Вспомни четыре группы по два предмета.','bus car ball block tree flower table chair','shelf leaf train doll'),
 organize('Запомни десять предметов, выбрав группы.','bus car ball block tree flower table chair cup key','shelf leaf train doll')),
 lesson([
  scan('Вот три разных предмета.','key apple umbrella'),
  picture('Ключ открывает огромное яблоко, а сверху зонтик.','key apple umbrella'),
  scene('Связь помогает вспомнить каждый предмет.','hide',things('key apple umbrella')),
 ],
 fantasy('Что было в сцене с котёнком?', 'cat cup ball','dog spoon key'),
 fantasy('Соедини луну, книгу и цветок в сказочный образ.','moon book flower','star lantern leaf'),
 fantasy('Представь зайчика в сапоге с морковкой под зонтом.','rabbit boot carrot umbrella','cat pear scarf lamp'),
 fantasy('Свяжи четыре предмета по-своему, затем вспомни их.','key house tree apple','cup pear boot leaf'),
 selfImage),
 lesson([
  routeDemo('Луми идёт от дома к волшебной башне.',route1),
  clue('Заметь ориентиры: дерево, фонарь и мост.','tree lantern bridge',['Дерево','Фонарь','Мост']),
  routeDemo('Луми повторяет дорогу по памяти.',route3),
 ],route1,route2,route3,route4,route5),
 lesson([
  clue('Один способ — повторить материал.','book ball apple',['Повторение']),
  clue('Можно объединить предметы или придумать образ.','basket moon flower',['Группы','Образ']),
  scene('Выбери удобный приём или соедини несколько.','line',strategies),
 ],
 organize('Запомни шесть предметов по группам и повтори.','apple pear cup plate ball block','banana lamp rabbit'),
 gridMemory('Запомни узор по двум строкам.',patterns,mosaic,3,{cues:things('picture')}),
 wordsMemory('Представь картинку из четырёх услышанных слов.','moon tree cup key','star apple chair book'),
 route3,[memo('Запомни восемь предметов любым способом.','apple pear book notebook ball block hat scarf','cup boot fox key',
  {study:{items:groupsFood,organize:true,imagine:true},cues:strategies}),strategyChoice]),
 lesson([
  scene('Пять огоньков освещают древнюю карту.','lanterns',flash),
  clue('Вспомним внимание, картинки, звуки и истории.','leaf picture bell book map',
   ['Внимание','Картинки','Звуки','Истории','Способы']),
  scene('Пять ворот ведут к Великому фонарю памяти.','assemble',things('door lantern gem observatory star')),
 ],
 [
  select('Врата внимательности. Найди три фонарика с синей звездой.',introLights,
    item=>item.mark==='star'&&item.color==='blue',{signal:figure('blue','star')}),
  select('Новое правило. Найди фонарики с круглой ручкой.',introLights,item=>item.handle==='circle',
    {signal:figure('yellow','circle')}),
 ],
 gridMemory('Галерея воспоминаний. Восстанови шесть предметов на своих местах.',
  things('moon star book key gem flower lantern stone'),['moon','star','book','key','gem','flower'],3),
 soundSequence('Музыкальный портал. Воспроизведи пять звуков.',
  things('bell drum triangle'),['bell','drum','triangle','bell','drum']),
 replayStory('finale'),
 remember('Великий фонарь. Восстанови восемь предметов среди двенадцати.',groupsFood,
  things('cup boot fox key'),{study:{items:groupsFood,organize:true,imagine:true}})),
]);
