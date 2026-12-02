import { el,button } from '../writing/ui.js';
import { findCourse } from '../course-model.js';
import { mountForestLesson } from '../literacy/forest-lesson.js';
import { createLessonAudio } from '../literacy/audio.js';
import { sounds,words } from '../data/literacy56/words.js';
import { sentences } from '../data/literacy56/palace.js';
import { activityArt,activityLabel,openMaterials } from './course.js';
import { mountAtlas } from './atlas.js';
import { artUrl,labUrl,worlds } from './worlds.js';

const root=document.querySelector('#literacy56-lab');
const course=findCourse('literacy-5-6');
const query=new URLSearchParams(location.search);
let dispose=()=>{};
function link(label,href){
  const node=el('a','academy-button',label);node.href=href;return node;
}
function header(title){
  const nav=el('nav','lesson-actions');
  nav.append(link('К урокам','program.html?course=literacy-5-6'),
    link('Звуковая лаборатория',labUrl()),link('Мой звуковой атлас',labUrl()+'?view=atlas'));
  root.replaceChildren(el('h1','',title),nav);
}
function tile(id,text,action){
  const item=button(text,action);
  item.classList.add('literacy56-tile');
  item.prepend(activityArt(id));
  return item;
}
function controls(audio,status){
  const group=el('div','lesson-actions');
  const volume=el('input');volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=audio.getVolume();
  volume.setAttribute('aria-label','Громкость');
  volume.addEventListener('input',()=>audio.setVolume(Number(volume.value)));
  group.append(button('Остановить звук',()=>audio.stop()),volume,status);
  return group;
}
function transport(materials,status){
  const audio=createLessonAudio(materials.manifest);
  async function play(ids){
    try{
      const clips=ids.map(id=>materials.clips[id]);
      if(clips.some(clip=>!clip))throw Error('Missing audio');
      await audio.play(clips);
      status.textContent='';
    }catch{status.textContent='Звук недоступен. Проверьте громкость и подключение или попросите взрослого помочь.';}
  }
  dispose=()=>void audio.dispose();
  return {audio,play};
}
function mixer(materials,body){
  const status=el('p');status.setAttribute('role','status');
  const {audio,play}=transport(materials,status);
  const known=['rain','wind','bell','leaves','stream','drum','bird','sample:footsteps','sample:a','sample:m','word:мак','word:дом'];
  const chain=[];
  const collection=el('div','literacy56-palette');
  const sequence=el('div','literacy56-palette');
  function layout(){
    sequence.replaceChildren(...chain.map((id,index)=>tile(id,'Убрать '+activityLabel(id),()=>{chain.splice(index,1);layout();})));
  }
  for(const id of known)collection.append(tile(id,activityLabel(id),()=>{
    void play([id]);
    if(chain.length<4){chain.push(id);layout();}
  }));
  body.append(el('p','','Послушай звуки и собери дорожку из двух, трёх или четырёх карточек.'),collection,sequence,
    button('Послушать дорожку',()=>{if(chain.length)void play(chain);},true),
    button('Очистить дорожку',()=>{chain.length=0;layout();}),controls(audio,status));
}
function composition(mode,materials,body){
  const status=el('p');status.setAttribute('role','status');
  const {audio,play}=transport(materials,status);
  const sentence=mode===7;
  const selector=el('div','literacy56-palette');
  const selected=el('div','literacy56-palette literacy56-selected-art');
  const chips=el('div','literacy56-palette');
  const row=el('div','literacy56-palette');
  const sequence=[];
  let current;
  const pictureKeys=sentence?Object.keys(sentences):Object.keys(words).filter(id=>words[id].soundCount===3&&materials.clips[id]);
  function render(){
    selected.replaceChildren(activityArt(sentence?sentences[current].art:current));
    row.replaceChildren(...sequence.map((id,index)=>tile(id,'Убрать '+activityLabel(id),()=>{sequence.splice(index,1);render();})));
  }
  function select(key){
    current=key;sequence.length=0;render();
    void play([sentence?sentences[key].audio:key]);
  }
  for(const key of pictureKeys){
    const art=sentence?sentences[key].art:key;
    selector.append(tile(art,activityLabel(art),()=>select(key)));
  }
  const opts=sentence?['sentence-strip']:['vowel','hard','soft'];
  for(const id of opts)chips.append(tile(id,activityLabel(id),()=>{
    if(sequence.length<8){sequence.push(id);render();}
    if(materials.chipVoice[id])void play([materials.chipVoice[id]]);
  }));
  current=pictureKeys[0];render();
  if(sentence){
    const characters=['card:кот','card:мальчик','card:девочка','card:Луми','card:птица'];
    const actions=['card:спит','card:читает','card:рисует','card:поливает','card:летит'];
    const objects=['card:книгу','card:цветы','card:дом','card:стуле'];
    const custom=el('div','literacy56-palette');
    const customView=el('div','literacy56-palette literacy56-selected-art');
    const description=el('p','','Собери свою картинку. Выбери героя, действие и подходящий предмет. Расскажи, что происходит.');
    const chosen=new Map();
    for(const [index,options] of [characters,actions,objects].entries()){
      const choices=el('div','literacy56-palette');
      for(const id of options)if(materials.clips[id])choices.append(tile(id,activityLabel(id),()=>{
        chosen.set(index,id);customView.replaceChildren(...[...chosen.entries()].sort((a,b)=>a[0]-b[0]).map(([,id])=>activityArt(id)));
        void play([id]);
      }));
      custom.append(choices);
    }
    body.append(description,custom,customView,button('Очистить картинку',()=>{chosen.clear();customView.replaceChildren();}));
  }
  body.append(el('p','',sentence?'Выбери картинку, составь о ней предложение вслух и положи по полоске для каждого слова.':
    'Выбери и послушай слово, затем составь его звуковую схему.'),selector,selected,chips,row,
    button('Проверить схему',()=>{
      const expected=sentence?sentences[current].words.map(()=>opts[0]):words[current].soundCategories;
      status.textContent=expected.length===sequence.length&&expected.every((id,i)=>id===sequence[i])?'Схема совпала.':'Послушай образец ещё раз или продолжи свободно.';
    }),
    button('Послушать образец',()=>void play([sentence?sentences[current].audio:current])),
    ...(!sentence?[button('Послушать отдельные звуки',()=>{
      const clips=words[current].sounds.map(id=>sounds[id]?.audio);
      if(clips.every(id=>materials.clips[id]))void play(clips);
      else status.textContent='Произнесите отдельные звуки вместе со взрослым.';
    })]:[]),
    button('Очистить схему',()=>{sequence.length=0;render();}),controls(audio,status));
}
function games(mode,materials,body){
  const sources=[
    null,[[2,2],[5,4],[1,2]],
    [[0,4],[1,4],[2,4],[5,4]],
    [[2,3],[4,4],[5,4]],
    [[0,1],[2,2],[3,2],[4,3],[5,3]],
    [[2,4],[3,4],[4,3]],
    [[2,3],[3,3],[4,3],[5,4]],
  ][mode-1];
  let index=0,level=1;
  const chooseLevel=el('select');
  chooseLevel.setAttribute('aria-label','Количество образцов');
  for(const [text,value] of [['Меньше образцов',1],['Больше образцов',2]]){
    const option=el('option','',text);option.value=value;chooseLevel.append(option);
  }
  const menu=el('div','lesson-actions'),area=el('div');
  menu.append(chooseLevel,button('Следующий набор',()=>{index=(index+1)%sources.length;start();}));
  body.append(menu,area);
  chooseLevel.addEventListener('change',()=>{level=Number(chooseLevel.value);start();});
  function start(){
    dispose();
    const lessons=course.modules[mode-1].lessons;
    const [lessonIndex,activityIndex]=sources[index];
    const exercise=lessons[lessonIndex].practice[activityIndex];
    const rounds=level===1?exercise.rounds.slice(0,2):exercise.rounds;
    const active=mountForestLesson(area,{...lessons[lessonIndex],practice:[{...exercise,rounds}]},{
      materials,saved:{mode:'practice',task:0,round:0,answers:[]},
      finish(){
        active.dispose();
        area.replaceChildren(el('p','','Набор завершён.'),button('Повторить',start,true));
      },
    });
    dispose=active.dispose;
  }
  start();
}
async function open(mode){
  header(worlds[mode-1][3]);
  const body=el('section','lesson-step');root.append(body);
  try{
    const materials=await openMaterials(mode);
    if(mode===1)mixer(materials,body);
    else if(mode>=6){
      const free=el('div'),checked=el('div');
      composition(mode,materials,free);
      body.append(button('Открыть задания с подсказками',()=>{
        dispose();free.replaceChildren();checked.replaceChildren();games(mode,materials,checked);
      }),button('Открыть свободный конструктор',()=>{
        dispose();free.replaceChildren();checked.replaceChildren();composition(mode,materials,free);
      }),free,checked);
    }else games(mode,materials,body);
  }catch{body.append(el('p','','Звуки не загрузились.'),button('Попробовать ещё раз',()=>void open(mode),true));}
}
const mode=Number(query.get('mode'));
if(query.get('view')==='atlas'){
  header('Мой звуковой атлас');
  const body=el('section','lesson-step');root.append(body);void mountAtlas(body);
}else if(worlds[mode-1]){
  void open(mode);
}else{
  header('Свободная звуковая лаборатория');
  const list=el('div','literacy56-mode-grid');
  for(const [index,[location,,,name]] of worlds.entries()){
    const entry=link(name,labUrl(index+1));
    const image=el('img');image.src=artUrl('world-'+(index+1));image.alt=location;image.loading='lazy';
    entry.prepend(image);list.append(entry);
  }
  root.append(list);
}
window.addEventListener('pagehide',()=>dispose(),{once:true});
