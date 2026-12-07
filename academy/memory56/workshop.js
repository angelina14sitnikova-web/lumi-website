import {button,el,svg} from '../writing/ui.js';
import {exportArtwork} from '../logic56/project-export.js';
import {picture,name} from './art.js';
import {mountBoard} from './board.js';
import {makeAudio} from './audio.js';
import {deleteProject,listProjects,saveProject} from './projects.js';
import {arr,ordered,setMemory,r,object as tile} from '../data/memory56/make-module.js';
import {echoes} from '../data/memory56/wind.js';
import {path} from '../data/memory56/lighthouse.js';
import {neighbors,valid} from './model.js';

const kinds={room:'Комната',set:'Набор предметов',sequence:'Карточки по порядку',story:'История в картинках',
 route:'Маршрут',sound:'Звуковая последовательность',rhythm:'Ритм',differences:'Поиск отличий'};
const items=['book','cup','ball','chair','lamp','plant','key','shell','clock','pear','flower','doll','boat','window','shelf','apple','bird','house','cloud','tree','sun'];
const sounds=['bell','drum','rattle','sticks','xylophone','tambourine'];
const N=9,W=4,H=3;
function fresh(kind='room'){
 const grid=()=>Array(N).fill(null);
 return {id:null,kind,title:'',values:kind==='room'||kind==='differences'?grid():[],second:grid(),gaps:[]};
}
function artFor(id){return picture(id);}
function options(values){return [...new Set(values.concat(items.slice(0,7)))];}
function challenge(project){
 const {kind,values,second,gaps}=project;
 if(kind==='room'&&values.some(Boolean))return arr('Запомни комнату. Затем верни каждый предмет в свою область.',values,3,true,{other:items.filter(id=>!values.includes(id)).slice(0,4)});
 if(kind==='set'&&values.length)return setMemory('Запомни предметы, затем найди их в любом порядке.',values,options(values));
 if((kind==='sequence'||kind==='story')&&values.length)return ordered('Запомни порядок карточек.',values,options(values));
 if(kind==='route'&&values.length>1)return path('Запомни и повтори клетки маршрута.',values,'lumi');
 if(kind==='sound'&&values.length>1)return echoes('Прослушай рисунок и повтори звуки по порядку.',values,sounds);
 if(kind==='rhythm'&&gaps.length)return r('rhythmReproduction','rhythm','Прослушай и повтори ритмический рисунок.',{intervals:gaps,study:true,
  alternative:[gaps,[460,460],[410,1000],[990,400]].filter((value,i,all)=>all.findIndex(other=>String(other)===String(value))===i)});
 if(kind==='differences'){
  const objects=grid=>grid.flatMap((id,position)=>id?[tile('p'+position,id,{position})]:[]);
  const count=values.filter((value,index)=>value!==second[index]).length;
  if(count>=3&&count<=6)return r('pictureComparison','compare','Найди все различия между двумя картинками.',{before:objects(values),after:objects(second),count});
 }
 return null;
}
function cellArt(id,value){
 const node=artFor(id);node.setAttribute('width',value);node.setAttribute('height',value);
 return node;
}
const rect=(x,y,width,height,fill)=>svg('rect',{x,y,width,height,rx:14,fill,stroke:'#b6c8c0'});
const title=(text,x,y,size)=>{const label=svg('text',{x,y,fill:'#294e58','font-size':size,'font-family':'sans-serif'});label.textContent=text;return label;};
function sheet(project,answer=false){
 const {kind,values,second,gaps}=project;
 const width=800;
 const pictureGrid=['room','differences','route'].includes(kind), columns=kind==='route'?4:kind==='differences'||kind==='room'?3:Math.max(1,Math.min(5,values.length||gaps.length+1));
 const points=kind==='route'?Array(W*H).fill(null):kind==='differences'?values.concat(second):kind==='rhythm'?Array(gaps.length+1).fill('drum'):values;
 const size=Math.min(128,Math.floor(640/columns));let rows=Math.ceil(points.length/columns);
 const height=150+Math.max(1,rows)*(size+10);
 const art=svg('svg',{viewBox:'0 0 '+width+' '+height,xmlns:'http://www.w3.org/2000/svg'});
 art.append(rect(0,0,width,height,'#fffaed'),title(project.title||kinds[kind],72,58,27),
  title(answer?'Лист для ответа':'Образец · Академия Луми',74,96,17));
 const x0=Math.floor((width-columns*(size+10)+10)/2);
 const centers=[];
 for(let i=0;i<points.length;i++){
  const x=x0+(i%columns)*(size+10),y=118+Math.floor(i/columns)*(size+10);
  centers.push([x+size/2,y+size/2]);
  art.append(rect(x,y,size,size,pictureGrid?'#e7efe8':'#f1ead6'));
  if(!answer&&points[i]){
   const item=cellArt(points[i],size-14);item.setAttribute('x',x+7);item.setAttribute('y',y+7);art.append(item);
  }
  if(kind==='route'&&i===values[0]){
   const flag=cellArt('flag',size-30);flag.setAttribute('x',x+15);flag.setAttribute('y',y+15);art.append(flag);
  }
  if(!answer&&kind==='rhythm'&&gaps[i]!=null)art.append(title(gaps[i]>700?'Длинная пауза':'Короткая пауза',x+5,y+size-5,13));
 }
 if(kind==='route'&&!answer&&values.length>1){
  const polyline=svg('polyline',{points:values.map(i=>centers[i].join(',')).join(' '),fill:'none',stroke:'#3d7981','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'});
  art.append(polyline);
  values.forEach((value,i)=>{const [x,y]=centers[value];art.append(svg('circle',{cx:x,cy:y,r:12,fill:'#39767e'}),title(String(i+1),x-5,y+5,14));art.lastChild.setAttribute('fill','#fff');});
 }
 return art;
}
async function inlineImages(art){
 await Promise.all([...art.querySelectorAll('img')].map(async image=>{
  const url=new URL(image.src,location.href);
  if(url.origin!==location.origin)throw Error('Источник изображения недоступен для экспорта.');
  const response=await fetch(url);if(!response.ok)throw Error('Изображение не загрузилось.');
  const blob=await response.blob();
  const data=await new Promise((resolve,reject)=>{
   const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);
  });
  const node=svg('image',{href:data,x:image.getAttribute('x'),y:image.getAttribute('y'),width:image.getAttribute('width'),height:image.getAttribute('height')});image.replaceWith(node);
 }));
 return art;
}
async function printPages(project){
 const area=el('div','harbor-print'), pages=[await inlineImages(sheet(project))];
 if(!['differences','sound','rhythm'].includes(project.kind))pages.push(await inlineImages(sheet(project,true)));
 area.append(...pages);document.body.append(area);
 try{window.print();}finally{area.remove();}
}
export async function mountWorkshop(root){
 let project=fresh(),selection=null,second=false,board,audio,history=[],role=1,run=0;
 const editor=el('section','harbor-editor'),saved=el('section','harbor-editor'),note=el('p','harbor-status');
 note.setAttribute('role','status');
 const type=el('select');type.setAttribute('aria-label','Вид проекта');
 Object.entries(kinds).forEach(([id,label])=>{const option=el('option','',label);option.value=id;type.append(option);});
 const titleInput=el('input');titleInput.maxLength=55;titleInput.placeholder='Название работы';titleInput.setAttribute('aria-label','Название работы');
 titleInput.addEventListener('input',()=>{project.title=titleInput.value;});
 const controls=el('div','harbor-controls');
 type.addEventListener('change',()=>load(fresh(type.value)));
 controls.append(type,titleInput,button('Новая работа',()=>load(fresh(project.kind))));
 root.append(controls,note,editor,saved);
 function rollback(){if(!history.length)return;project=history.pop();edit();}
 function update(change){
  history.push(structuredClone(project));if(history.length>30)history.shift();change();edit();
 }
 function load(record){project=structuredClone(record);selection=null;history=[];second=false;type.value=project.kind;titleInput.value=project.title;edit();}
 function tileButton(id,click,selected=false){
  const b=button('',click);b.className='harbor-tile';b.setAttribute('aria-label',name(id));b.setAttribute('aria-pressed',String(selected));b.append(artFor(id));return b;
 }
 function status(text){note.textContent=text;}
 async function showSaved(){
  try{
   const records=await listProjects();saved.replaceChildren(el('h2','','Мои работы'));
   for(const record of records.sort((a,b)=>b.updated-a.updated)){
    const row=el('div','harbor-controls');row.append(button(record.title||kinds[record.kind],()=>load(record)),button('Удалить',async()=>{
     if(!confirm('Удалить работу «'+(record.title||kinds[record.kind])+'»?'))return;
     try{await deleteProject(record.id);if(project.id===record.id)project.id=null;await showSaved();status('Работа удалена.');}catch{status('Не удалось удалить работу.');}
    }));saved.append(row);
   }
  }catch{saved.replaceChildren(el('p','','Браузер не открыл хранилище работ. Можно продолжить редактирование и экспорт.'));}
 }
 async function start(){
  const exercise=challenge(project);
  if(!exercise||!valid(exercise)){status(project.kind==='differences'?'Подготовь от трёх до шести отличий.':'Добавь больше деталей, чтобы запустить задание.');return;}
  pause();const current=run;
  editor.replaceChildren(el('h2','','Поиграй с близкими'),el('p','','Участник '+role+' подготовил задание. Передай устройство участнику '+(3-role)+'.'),
   el('p','harbor-instruction',exercise.prompt));
  const voice=await makeAudio(null);
  if(current!==run){void voice.dispose();return;}
  audio=voice;const host=el('div');editor.append(host,audio.tools(null));
  board=mountBoard(host,exercise,{audio,next:()=>{role=3-role;edit();status('Теперь участник '+role+' может создать новое задание.');}});
  editor.append(button('Поменяться ролями',()=>{role=3-role;edit();status('Теперь задание готовит участник '+role+'.');}),button('К редактированию',edit));
 }
 function pause(){run++;board?.dispose();board=null;if(audio)void audio.dispose();audio=null;}
 async function preview(id){
  audio??=await makeAudio(null);
  await audio.play(id);
 }
 function edit(){
  pause();editor.replaceChildren(el('h2','',kinds[project.kind]));
  const {kind}=project, workspace=el('div','harbor-cells'),bank=el('div','harbor-grid'),extra=el('div','harbor-controls');
  workspace.style.setProperty('--columns',kind==='route'?4:kind==='room'||kind==='differences'?3:5);
  const grid=second&&kind==='differences'?project.second:project.values;
  if(kind==='room'||kind==='differences'){
   editor.append(el('p','','Выбери предмет, затем выбери место. Для удаления сначала выбери ластик.'));
   (kind==='differences'?items.slice(0,13):items).forEach(id=>bank.append(tileButton(id,()=>{selection=id;edit();},selection===id)));
   bank.append(button('Ластик',()=>{selection=null;edit();}));
   if(kind==='differences')extra.append(button(second?'Первая картинка':'Вторая картинка',()=>{second=!second;edit();}),
    button('Скопировать первую',()=>update(()=>{project.second=[...project.values];second=true;})));
   grid.forEach((id,index)=>{
    const b=button('',()=>update(()=>{grid[index]=selection;}));b.className='harbor-slot';
    b.setAttribute('aria-label','Место '+(index+1)+(id?' · '+name(id):''));if(id)b.append(artFor(id));workspace.append(b);
   });
  }else if(kind==='route'){
   editor.append(el('p','','Отметь старт, затем выбирай соседние клетки. Можно отменить последний шаг.'));
   for(let cell=0;cell<W*H;cell++){
    const b=button('',()=>{
     const prev=grid.at(-1);
     if(prev!=null&&!neighbors(prev,cell,W,H)){status('Выбери соседнюю клетку.');return;}
     if(grid.length>=10){status('В этом маршруте уже десять остановок.');return;}
     update(()=>grid.push(cell));
    });
    b.className='harbor-slot';const i=grid.lastIndexOf(cell);
    b.setAttribute('aria-label','Клетка '+(cell+1));if(i>=0)b.textContent=i===0?'Старт':String(i);workspace.append(b);
   }
  }else if(kind==='rhythm'){
   editor.append(el('p','','Добавляй короткие и длинные паузы между ударами.'));
   workspace.append(artFor('drum'));
   project.gaps.forEach(gap=>{workspace.append(el('span','harbor-caption',gap>700?'Длинная пауза':'Короткая пауза'),artFor('drum'));});
   [400,1000].forEach(gap=>bank.append(button(gap>700?'Длинная пауза':'Короткая пауза',()=>{
    if(project.gaps.length<4)update(()=>project.gaps.push(gap));
   })));
   bank.append(button('Послушать',async()=>{audio??=await makeAudio(null);await audio.play(Array(project.gaps.length+1).fill('beat'),{gaps:project.gaps.map(gap=>gap/1000-.11)});}));
  }else{
   editor.append(el('p','','Нажми на карточку, чтобы добавить её. Нажми на добавленную карточку, чтобы убрать.'));
   const pool=kind==='sound'?sounds:items;
   pool.forEach(id=>bank.append(tileButton(id,()=>{
    if(grid.length>=8||kind==='set'&&grid.includes(id))return;
    update(()=>grid.push(id));if(kind==='sound')void preview(id);
   })));
   grid.forEach((id,index)=>workspace.append(tileButton(id,()=>update(()=>grid.splice(index,1)))));
   if(kind==='sound')bank.append(button('Послушать',async()=>{if(grid.length){audio??=await makeAudio(null);await audio.play(grid);}}));
  }
  editor.append(extra,workspace,bank);
  extra.append(button('Отменить действие',rollback),button('Поиграй с близкими',()=>{void start();},true),button('Сохранить',async()=>{
   try{project.id??=crypto.randomUUID();project.updated=Date.now();await saveProject(project);await showSaved();status('Работа сохранена в этом браузере.');}
   catch{status('Браузер не сохранил работу. Её можно экспортировать.');}
  }),button('Экспорт PNG',async()=>{
   try{await exportArtwork(await inlineImages(sheet(project)),'lumi-memory-project.png');}
   catch{status('Не удалось подготовить PNG в этом браузере.');}
  }),button('Печать',async()=>{
   try{await printPages(project);}catch{status('Не удалось подготовить печать в этом браузере.');}
  }));
 }
 addEventListener('pagehide',pause);addEventListener('pageshow',event=>{if(event.persisted)edit();});
 edit();await showSaved();
}
