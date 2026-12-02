import { art as earlierArt } from '../literacy45/materials.js';
import { picture } from '../speech/art.js';
import { words } from '../data/literacy56/words.js';
import { el, button } from '../writing/ui.js';

const asset=name=>new URL('./media/'+name,import.meta.url).href;
const labels={
  vowel:'Гласный · круг',hard:'Твёрдый согласный · квадрат',soft:'Мягкий согласный · ромб',
  consonant:'Согласный · квадрат','crystal-beat':'Кристалл','sentence-strip':'Полоска слова',
  speech:'Речь',environment:'Звуки вокруг',last:'Последний',middle:'Средний','same':'Одинаково','different':'По-разному',
};
const newArt=new Set('varnish chalk thread corner coal brother take bridge crowbar raspberry cheese moon sleeping-cat drawing-boy watering-girl reading-mom'.split(' '));
const sceneArt={
 'flying-bird':{props:[['cloud',5,4,.65],['bird',57,31,.64,'fly']]},
 'reading-lumi':{props:[['lumi',2,27,.76],['book',80,84,.45]]},
 'cat-on-chair':{props:[['chair',45,35,.75],['cat',47,40,.44]]},
 'whole-sentence':{props:[['voice',5,44,.60],['arrow',80,47,.51]]},
 'air-open':{props:[['mouth',4,41,.63],['arrow',83,41,.48]]},
 'air-closed':{props:[['mouth',4,41,.63],['hand',67,67,.53]]},
 wind:'cloud',
};
const cardArt={кот:'cat',спит:'bed',рыжий:'circle:orange',рыжая:'circle:orange',мама:'adult',читает:'book',
 книгу:'book',мальчик:'boy',рисует:'crayon',девочка:'girl',поливает:'watering-girl',цветы:'flower',дом:'house',
 птица:'bird',летит:'flying-bird',Луми:'lumi',любит:'happy',читать:'book',сидит:'chair',на:'cat-on-chair',стуле:'chair'};
function image(id){
  const node=el('img');node.src=asset(id+'.webp');node.alt='';node.draggable=false;return node;
}
function shape(id){
  const node=el('span','literacy56-symbol');
  node.dataset.symbol=id;
  node.setAttribute('aria-hidden','true');
  return node;
}
export function activityArt(id){
  if(id.startsWith('card:')){
    const name=cardArt[id.slice(5)]??'question';
    if(name==='lumi'){
      const node=el('img');node.src=new URL('../../images/lumi-transparent.png',import.meta.url).href;node.alt='';return node;
    }
    return activityArt(name);
  }
  if(id.startsWith('word-track-')||id.startsWith('syllable-track-')){
    const model=el('span','literacy56-model');
    for(let i=0;i<Number(id.at(-1));i++)model.append(shape(id.startsWith('word')?'sentence-strip':'crystal-beat'));
    return model;
  }
  if(newArt.has(id))return image(id);
  if(sceneArt[id])return picture(sceneArt[id]);
  if(id==='sample:footsteps')return earlierArt('footsteps');
  if(id.startsWith('sample:'))return picture('voice');
  if(id.startsWith('scheme-')){
    const model=el('span','literacy56-model');
    for(const letter of id.slice(7))model.append(shape({h:'hard',v:'vowel',s:'soft',c:'consonant'}[letter]));
    return model;
  }
  if(Object.hasOwn(labels,id)&&!['speech','environment','last','middle','same','different'].includes(id))return shape(id);
  if(id==='speech'||id==='environment')return earlierArt(id==='speech'?'whole-word':'leaves');
  if(['first','last','middle'].includes(id))return shape(id);
  if(id.startsWith('sound-'))return picture('voice');
  if(id==='same'||id==='different')return shape(id);
  const entry=words[id];
  if(entry&&newArt.has(entry.art))return image(entry.art);
  if(entry&&['лес','мышь','лист','рыба','шар','книга'].includes(entry.spelling))return picture(entry.art==='forest'?'park':entry.art);
  return earlierArt(id);
}
export function activityLabel(id){
  if(id.startsWith('scheme-'))return 'Звуковая схема · '+[...id.slice(7)].map(key=>({h:'квадрат',s:'ромб',v:'круг',c:'квадрат'})[key]).join(', ');
  if(id.startsWith('card:'))return id.slice(5);
  if(id.startsWith('syllable-track-'))return 'Слоговых фишек: '+id.at(-1);
  if(id.startsWith('word-track-'))return 'Словесных полосок: '+id.at(-1);
  return labels[id]??words[id]?.spelling??({first:'Первый',second:'Второй',third:'Третий',one:'Один',two:'Два',three:'Три',four:'Четыре',ready:'Готово',together:'Выполнили вместе','single-sound':'Отдельный звук','whole-word':'Слово',footsteps:'Шаги','sample:footsteps':'Шаги','sample:a':'Гласный звук','sample:m':'Гудящий согласный',wind:'Ветер','sleeping-cat':'Спящий кот','cat-on-chair':'Кот на стуле','drawing-boy':'Мальчик рисует','watering-girl':'Девочка поливает цветы','reading-mom':'Мама читает','flying-bird':'Птица летит',rain:'Дождь',bell:'Колокольчик',leaves:'Листья',stream:'Ручей',drum:'Барабан',bird:'Птица',rattle:'Погремушка'})[id]??id;
}
const css=new URL('./style.css',import.meta.url).href;
export function addStyle(){
  if(![...document.styleSheets].some(sheet=>sheet.href===css)&&!document.querySelector('link[href="'+css+'"]')){
    const link=el('link');link.rel='stylesheet';link.href=css;document.head.append(link);
  }
}
async function load(url){
  const response=await fetch(url);
  if(!response.ok)throw Error('Не загрузились звуки');
  return response.json();
}
export async function openMaterials(world){
  const records=await load(asset('module-'+world+'.json'));
  const manifest={},clips={};
  for(const [id,entry] of Object.entries(records)){
    const href=asset(entry.file);
    manifest[href]=href;
    clips[id]=entry.offset==null?{sound:href}:{sound:href,offset:entry.offset,duration:entry.duration};
  }
  return {cover:asset('world-'+world+'.webp'),lumi:new URL('../../images/lumi-transparent.png',import.meta.url).href,
    manifest,clips,labels,art:activityArt,label:activityLabel,
    canIllustrate:id=>Boolean(words[id]||Object.hasOwn(labels,id)||id.startsWith('scheme-')||id.startsWith('card:')||id.includes('-track-')||newArt.has(id)||Object.hasOwn(sceneArt,id)||
      ['one','two','three','four','first','second','third','single-sound','whole-word','footsteps'].includes(id)),
    describe:id=>records[id]?.text??activityLabel(id),
    chipVoice:{vowel:'voice:Гласный звук.',consonant:'voice:Согласный звук.',hard:'voice:Твёрдый согласный.',soft:'voice:Мягкий согласный.'},
    success:'voice:Получилось!',retry:'voice:Послушай ещё раз. Можно попробовать снова.',
    medal:asset('medal-'+world+'.webp'),crystal:asset('crystal-'+world+'.webp'),editable:true,
  };
}
export async function startLiteracy56(options){
  addStyle();
  try{
    const materials=await openMaterials(options.lesson.world);
    const {startListeningLesson}=await import("../literacy/lesson.js");
    startListeningLesson({...options,materials});
  }catch{
    const error=el('section','lesson-step');
    error.append(el('p','','Звуки урока не загрузились. Проверьте соединение и попробуйте ещё раз.'),
      button('Загрузить звуки',()=>void startLiteracy56(options),true));
    options.root.replaceChildren(error);
  }
}
