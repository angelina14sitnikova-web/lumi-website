import {ages,ageOf,href,labels,sections,tone} from './meta.js';
import {button,download,el,link,printImage,readyImage,row,say,uid,vector} from './ui.js';
import {achievements,getDraft,getWork,listWorks,putDraft,putWork,readAwards,recordSave,removeDraft,removeWork,reward} from './storage.js';

const root=document.querySelector('#workshop'), params=new URLSearchParams(location.search);
const kind=params.get('space')??'home',raw=params.get('item'),index=raw===null?null:Number(raw);
const errorMessage='Браузер не смог сохранить работу. Её можно скачать в PNG.';
const manuscript=Object.keys(sections);
const subtitle=(title,code)=>say(sections[title][1],'ws-'+code);
let ageFilter=params.has('age')?Number(params.get('age')):-1;
const catalogLink=()=>link('← Мастерская','workshop.html');
const dates=new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'long',day:'numeric'});

function filters(onChange){
 const controls=el('div','ws-row ws-filters');
 const choices=['Все занятия',...ages].map((label,i)=>{
  const b=button(label,()=>{
   ageFilter=i-1;for(const [j,item] of choices.entries())item.setAttribute('aria-pressed',String(j-1===ageFilter));onChange();
  });
  b.setAttribute('aria-pressed',String(i-1===ageFilter));return b;
 });controls.append(...choices);return controls;
}
function home(){
 const hero=el('section','ws-hero'),copy=el('div','ws-hero-copy');
 const banner=readyImage('workshop/art/banner.webp','Луми рисует розовый цветок в сказочной мастерской','ws-banner');
 copy.append(el('h1','','Мастерская Луми'),el('p','','Рисуй, фантазируй и создавай!'),link('Начать творить','#creative-space',true));
 hero.append(banner,copy);
 const grid=el('div','ws-directions');grid.id='creative-space';
 function paint(){
  grid.replaceChildren();
  for(const [i,key] of manuscript.entries()){
   const card=el('a','ws-direction');
   card.href=href(key,undefined,ageFilter<0?{}:{age:ageFilter});
   const picture=el('span','ws-category-image');picture.style.setProperty('--col',i%3);picture.style.setProperty('--r',Math.floor(i/3));
   const arrow=el('span','ws-arrow','→');arrow.setAttribute('aria-hidden','true');
   card.append(picture,el('h2','',sections[key][0]),arrow);grid.append(card);
  }
 }
 const introduction=say('Привет! Сегодня мы будем творить настоящие чудеса!','ws-welcome');
 root.append(hero,grid,introduction,filters(paint));
 paint();
}
function head(title,back=catalogLink()){
 const heading=el('header','ws-title');
 heading.append(back,el('h1','',title));root.append(heading);return heading;
}
const drawChoices=['Свободный холст','Зеркальные рисунки','Соединяем точки','Композиция из фигур'];
const collageIcons=['tree','flower','lumi','cone','house','balloon','cake','heart','butterfly','fish','train','butterfly','dragon','planet','castle','chair','leaf','crystal','city','book','crown','curtain','bow','moon'];
const printIcons=['lumi','waves','star','circle','leaf','triangle','cat','paw','fox','waves','house','heart','flower','star','rainbow','boat',
 'castle','waves','butterfly','square','balloon','oval','circle','book','dragonFull','square','butterfly','heart','waves','book','bow','star'];
async function catalog(space){
 head(sections[space][0]);
 const grid=el('section','ws-items');
 let extras={};
 if(space==='mosaic'){
  const [m,ui]=await Promise.all([import('./art/mosaics.js'),import('./mosaic.js')]);extras={...m,...ui};
 }
 if(space==='color')extras=await import('./coloring-png.js');
 if(space==='steps')extras=await import('./art/lessons.js');
 if(space==='print')extras=await import('./print.js');
 const cards=space==='draw'?drawChoices:labels[space];
 function show(){
  grid.replaceChildren();
  if(space==='mosaic')grid.append(freeTile());
  cards.forEach((name,i)=>{
   if(space!=='draw'&&ageFilter>=0&&ageOf(space,i)!==ageFilter)return;
   const box=el('article','ws-tile');
   box.style.setProperty('--tile',tone[i%tone.length]);
   const picture=el('div','ws-thumb');
   if(space==='mosaic')picture.append(extras.pixels(extras.mosaics[i]));
   else if(space==='color'){
    const preview=readyImage(extras.coloringPng(i),'','ws-coloring-preview');
    preview.loading='lazy';preview.width=1280;preview.height=860;picture.append(preview);
   }
   else if(space==='steps'){
    const art=svgLesson(extras.lessons[i].flatMap(s=>s.paths));picture.append(art);
   }else picture.append(vector((space==='print'?printIcons[i]:space==='draw'?['sun','butterfly','star','heart'][i]:collageIcons[i])??'book'));
   box.append(picture,el('h2','',name));
   if(space!=='draw')box.append(el('p','ws-age',ages[ageOf(space,i)]));
   if(space==='print'){
    const uri=extras.pdfPath(i);
    box.append(el('p','',extras.descriptions[i]),el('p','ws-age',extras.pageCount(i)+' стр. · PDF · A4'));
    const direct=link('Скачать PDF',uri);direct.download='';
    box.append(row(link('Просмотр',href('print',i),true),direct,button('Печать',()=>openPrint(uri))));
   }else box.append(link('Открыть',href(space,i),true));
   grid.append(box);
  });
 }
 root.append(subtitle(space,'open-'+space),filters(show),grid);show();
}
function svgLesson(paths){
 const ns='http://www.w3.org/2000/svg',sheet=document.createElementNS(ns,'svg');sheet.setAttribute('viewBox','0 0 100 100');
 for(const d of paths){
  const n=document.createElementNS(ns,'path');n.setAttribute('d',d);n.setAttribute('fill','none');n.setAttribute('stroke','#8b66a4');n.setAttribute('stroke-width','2.1');sheet.append(n);
 }
 return sheet;
}
function freeTile(){
 const box=el('article','ws-tile');
 box.append(el('h2','','Свободная мозаика'),el('p','','Выбери размер поля и выложи свой рисунок.'),link('Открыть',href('mosaic',-1),true));return box;
}
function openPrint(uri){
 const frame=el('iframe','ws-print-frame');frame.title='Печать PDF';
 frame.onload=()=>{
  try{frame.contentWindow.focus();frame.contentWindow.print();}
  catch{window.open(uri,'_blank','noopener');}
 };
 frame.src=uri;document.body.append(frame);
}
async function pdf(i){
 const p=await import('./print.js'),title=labels.print[i],uri=p.pdfPath(i);
 head(title,link('← Материалы для печати',href('print')));
 const frame=el('iframe','ws-pdf-view');frame.src=uri;frame.title=title;
 const copy=link('Скачать PDF',uri,true);copy.download='';
 root.append(el('p','',p.descriptions[i]),el('p','ws-age',ages[ageOf('print',i)]+' · '+p.pageCount(i)+' стр. · A4'),
  row(copy,link('Открыть PDF во весь экран',uri),button('Печать',()=>openPrint(uri))),frame);
}
async function gallery(){
 head('Мои работы');
 root.append(el('p','ws-note','Взрослым. Работы хранятся в этом браузере. Очистка данных браузера может удалить галерею. Важные рисунки удобно скачать в PNG.'));
 const board=el('section','ws-items'),badges=el('section','ws-awards'),sort=el('select'),filter=el('select');
 for(const [node,options] of [[sort,[['new','Сначала новые'],['old','Сначала старые']]],[filter,[['all','Все категории'],...Object.entries(sections).filter(([k])=>k!=='print').map(([k,v])=>[k,v[0]])]]]){
  for(const [key,name] of options){const option=el('option','',name);option.value=key;node.append(option);}
 }
 sort.setAttribute('aria-label','Сортировка');filter.setAttribute('aria-label','Категория работ');
 root.append(row(filter,sort,link('Новая работа',href('draw',0,{draft:uid()}),true)),board,badges);
 let urls=[];
 async function paint(){
  const [works,awards]=await Promise.all([listWorks(),readAwards()]);
  for(const old of urls)URL.revokeObjectURL(old);urls=[];
  board.replaceChildren();
  const subset=works.filter(w=>filter.value==='all'||filter.value===w.kind).sort((a,b)=>(a.created-b.created)*(sort.value==='old'?1:-1));
  if(!subset.length)board.append(el('p','','Здесь будут твои сохранённые работы.'));
  for(const w of subset){
   const tile=el('article','ws-tile ws-work');
   const url=URL.createObjectURL(w.preview);urls.push(url);
   const name=el('h2','',w.title);
   const rename=button('Переименовать',async()=>{
    const title=prompt('Название работы',w.title)?.trim().slice(0,70);if(!title)return;
    w.title=title;await putWork(w);name.textContent=title;
   });
   const copy=button('Создать копию',async()=>{
    await putWork({...w,id:uid(),title:(w.title+' — копия').slice(0,70),created:Date.now(),copy:true});await paint();
   });
   const del=button('Удалить',async()=>{
    if(!confirm('Удалить работу «'+w.title+'» из галереи?'))return;
    await removeWork(w.id);await removeDraft('work:'+w.id);await paint();
   });
   tile.append(readyImage(url,w.title),name,el('p','ws-age',dates.format(w.created)+' · '+sections[w.kind][0]+(w.finished?'':' · Черновик')),
    row(link('Открыть и продолжить',href(w.kind,w.item,{work:w.id}),true),rename,copy),
    row(button('PNG',()=>download(w.preview,w.title+'.png')),button('Печать',()=>printImage(w.preview,w.title)),del));
   board.append(tile);
  }
  const entries=el('div','ws-award-grid');
  for(const [id,title,,caption] of achievements){
   const award=el('article','ws-award'+(awards?.badges[id]?' earned':''));
   award.append(vector(awards?.badges[id]?'crown':'star'),el('h3','',title),el('p','',caption),
    el('span','ws-age',awards?.badges[id]?'Получено':'Можно получить'));
   entries.append(award);
  }
  badges.replaceChildren(el('h2','','Творческие достижения'),entries);
 }
 sort.onchange=filter.onchange=()=>void paint().catch((e)=>fail(e));await paint();
}
function fail(error){
 console.error(error);
 const text=el('p','ws-note','Не получилось открыть раздел. Попробуй обновить страницу.');
 root.append(text,catalogLink());
}
async function editor(space,item){
 const old=params.get('work')?await getWork(params.get('work')).catch(()=>null):null;
 if(params.get('work')&&!old){head('Работа не найдена');root.append(link('Мои работы',href('works')));return;}
 const id=old?.id??uid();
 let key=old?'work:'+id:space+':'+item+':'+(params.get('draft')??'default');
 let draft=await getDraft(key).catch(()=>null);
 const displayed=space==='draw'?drawChoices[item]:item===-1?'Свободная мозаика':labels[space][item];
 let saved=old,queue=Promise.resolve(),current,animation;
 const status=el('p','ws-status');status.setAttribute('role','status');
 const feedback=el('div','ws-reply');
 head(displayed,link('← '+sections[space][0],href(space)));
 const name=el('input');name.type='text';name.maxLength=70;name.placeholder='Название';name.value=draft?.title??old?.title??displayed;
 name.setAttribute('aria-label','Название работы');
 const onchange=(state)=>{
  const snapshot={state:structuredClone(state),title:name.value,id:saved?.id??draft?.id??id};
  const currentKey=key;
  queue=queue.catch(()=>{}).then(()=>putDraft(currentKey,snapshot)).catch(()=>{status.textContent=errorMessage;});
 };
 if(space==='mosaic'){
  const [{mosaics},{blank,mosaicEditor}]=await Promise.all([import('./art/mosaics.js'),import('./mosaic.js')]);
  const target=item<0?null:mosaics[item];
  current=mosaicEditor({initial:draft?.state??old?.state??{mode:target?'sample':'free',matrix:blank(target?.length??8)},target,
    onchange,oncheck:ok=>{if(ok)feedback.replaceChildren(say('Как красиво у тебя получилось!','ws-success-mosaic'));}});
 }else{
  const {painter,newSurface}=await import('./surface.js');
  const data=space==='collage'?await import('./art/collections.js'):null;
  const pngState=draft?.state??old?.state;
  let outline=null;
  if(space==='color'&&(!pngState||pngState.outlineVersion==='png-1')){
   const {loadColoringPng}=await import('./coloring-png.js');
   try{outline=await loadColoringPng(item);}catch{
    status.textContent='Не удалось загрузить PNG. Для новой работы доступен контур из первой версии.';
    if(pngState?.outlineVersion==='png-1')throw new Error('The saved coloring outline is unavailable');
   }
  }
  const defaults=space==='collage'?data.startingObjects[item]??[]:[];
  let initial=draft?.state??old?.state??newSurface(defaults);
  initial.initial=defaults;
  if(outline)initial.outlineVersion='png-1';
  if(space==='collage'&&item===19&&initial.pages.length===1)initial.pages.push(...Array.from({length:3},()=>newSurface().pages[0]));
  if(space==='steps'){
   const [{lessons},{animator}]=await Promise.all([import('./art/lessons.js'),import('./lesson.js')]);
   animation=animator({lesson:lessons[item],id:item,index:initial.step??0,
    updated(i){current.read().step=i;onchange(current.read());},guideChanged(){current?.paint();}});
   root.append(animation.view);
  }
  const legacy=space==='color'&&!outline?(await import('./art/collections.js')).coloring[item]:[];
  current=painter({session64:initial,kind:space,scene:legacy,outline,
   items:space==='collage'?data.collage[item]:[],book:space==='collage'&&item===19,updated:onchange,guide:()=>animation?.guide()??[],preset:space==='draw'?item:0});
 }
 name.oninput=()=>onchange(current.read());
 async function save(finished){
  try{
   if(finished&&space==='mosaic'){
    const state=current.read();
    if(state.mode!=='free'&&item>=0){
     const [{matches},{mosaics}]=await Promise.all([import('./mosaic.js'),import('./art/mosaics.js')]);
     if(!matches(state.matrix,mosaics[item])){status.textContent='Сравни мозаику с образцом или сохрани её как черновик.';return;}
    }
    if(!state.matrix.some(r=>r.some(Boolean))){status.textContent='Добавь цвет хотя бы в одну клетку.';return;}
   }
   if(finished&&space!=='mosaic'){
    const art=current.read();
    if(!art.pages.some(p=>p.strokes.length||p.objects.some(o=>!art.initial?.some(q=>q.id===o.id&&q.x===o.x&&q.y===o.y&&q.s===o.s&&q.angle===o.angle&&!o.tint)))){status.textContent='Добавь что-нибудь своё на лист.';return;}
    if(space==='steps'){
     const {lessons}=await import('./art/lessons.js');
     if(art.step<lessons[item].length-1){status.textContent='Готовую работу можно сохранить после последнего шага. Черновик можно сохранить сейчас.';return;}
    }
   }
   const work={id:saved?.id??draft?.id??id,kind:space,item,created:saved?.created??Date.now(),modified:Date.now(),copy:saved?.copy??false,finished:saved?.finished||finished,
    title:(name.value.trim()||displayed).slice(0,70),state:structuredClone(current.read()),preview:await current.blob(),challenge:space==='draw'&&item>0?item:null};
   await queue;await putWork(work);await removeDraft(key);saved=work;
   key='work:'+work.id;history.replaceState(null,'',href(space,item,{work:work.id}));
   await recordSave(work);
   status.textContent=finished?'Работа сохранена.':'Черновик сохранён. Его можно открыть в «Моих работах».';
   const phrases=['Как красиво у тебя получилось!','Ты настоящий художник!','Мне очень нравится твоя идея!'];
   const phrase=finished?(space==='color'?phrases[item%3]:'Твоя работа теперь в нашей галерее!'):'Продолжишь, когда захочешь.';
   const reply=say(phrase,finished?(space==='color'?'ws-color-save-'+item%3:'ws-save'):'ws-draft');
   reply.classList.add('ws-celebrate');feedback.replaceChildren(reply);
  }catch{status.textContent=errorMessage;}
 }
 current.view.addEventListener('lumi-retry',()=>feedback.replaceChildren(say('Можно попробовать по-другому. В творчестве столько интересных возможностей!','ws-try-again')));
 root.append(subtitle(space,'open-'+space),current.view,row(name,button('Сохранить работу',()=>save(true),true),
  button('Сохранить черновик',()=>save(false)),button('Скачать PNG',async()=>download(await current.blob(),(name.value||displayed)+'.png')),
  button('Печать рисунка',async()=>printImage(await current.blob(),name.value||displayed)),
  link('Новая работа',href(space,item,{draft:uid()})),link('Мои работы',href('works'))),status,feedback);
 if(space==='color'){
  const {coloringPng}=await import('./coloring-png.js'),png=coloringPng(item);
  const original=link('Скачать чистую раскраску PNG',png);original.download='lumi-coloring-'+(item+1)+'.png';
  root.append(row(original,link('Открыть чёрно-белый оригинал',png)));
 }
 if(space==='collage'&&item===19)root.append(button('Скачать все страницы книги в PNG',async()=>download(await current.bookBlob(),(name.value||displayed)+'.png')));
}
async function start(){
 if(kind==='home'){home();return;}
 if(kind==='works'){await gallery();return;}
 if(!sections[kind]){home();return;}
 reward(s=>{if(!s.visited.includes(kind))s.visited.push(kind);}).catch(()=>{});
 if(index===null){await catalog(kind);return;}
 const limit=kind==='draw'?drawChoices.length:labels[kind].length;
 if(!Number.isInteger(index)||index< (kind==='mosaic'?-1:0)||index>=limit){await catalog(kind);return;}
 if(kind==='print')await pdf(index);else await editor(kind,index);
}
start().catch(fail);
