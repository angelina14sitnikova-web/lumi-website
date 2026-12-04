import {button,el,svg} from '../writing/ui.js';
import {commands,initialState,pathToGoal,runProgram} from './robot-model.js';
import {mountRobot,renderMap,robotIcon} from './robot-view.js';
import {exportArtwork,printArtwork} from './project-export.js';
import {saveProject} from './projects.js';

const tools={start:['Старт','home'],goal:['Выход','goal'],wall:['Стена','wall'],
  key:['Ключ','key'],door:['Дверь','door'],via:['Обязательная точка','visit'],
  item:['Кристалл','amber'],character:['Персонаж','robot'],empty:['Ластик','']};
const fresh=size=>({width:size,height:size,start:(size-1)*size,goal:size-1,walls:[],keys:{},doors:{},via:[],items:{},characters:[]});
export function mazeArtwork(map,solution=[]){
  const n=svg('svg',{viewBox:'0 0 '+44*map.width+' '+44*map.height});
  const backing=svg('rect',{width:44*map.width,height:44*map.height,fill:'#fff9e6'});n.append(backing);
  const trace=new Set(solution);
  for(let i=0;i<map.width*map.height;i++){
    const x=i%map.width*44,y=Math.floor(i/map.width)*44;
    const rect=svg('rect',{x:x+2,y:y+2,width:40,height:40,rx:5,stroke:'#a4ad97',fill:trace.has(i)?'#d8e6bf':'#f9f4e3'});
    n.append(rect);
    const id=map.walls.includes(i)?'wall':map.goal===i?'goal':map.start===i?'home':map.keys[i]?'key':
      map.doors[i]?'door':map.items[i]?'amber':map.via.includes(i)?'visit':map.characters?.includes(i)?'robot':null;
    if(id){
      const icon=robotIcon(id);
      for(const [name,value] of Object.entries({x:x+7,y:y+7,width:30,height:30}))icon.setAttribute(name,value);
      n.append(icon);
    }
    const via=map.via.indexOf(i);
    if(via!==-1){
      const digit=svg('text',{x:x+33,y:y+13,fill:'#526751','font-size':11,'font-weight':700});
      digit.textContent=via+1;n.append(digit);
    }
  }
  return n;
}
function programArtwork(program){
  const count=program.length,cols=Math.min(6,Math.max(1,count)),rows=Math.ceil(Math.max(1,count)/cols);
  const scene=svg('svg',{viewBox:'0 0 '+(cols*145)+' '+(rows*115)});
  scene.append(svg('rect',{width:cols*145,height:rows*115,fill:'#fff8e6'}));
  program.forEach((id,index)=>{
    const x=(index%cols)*145,y=Math.floor(index/cols)*115;
    scene.append(svg('rect',{x:x+6,y:y+6,width:133,height:103,rx:9,stroke:'#a4ae99',fill:'#fffdf3'}));
    const mark=robotIcon(id);
    for(const [key,value] of Object.entries({x:x+48,y:y+10,width:54,height:54}))mark.setAttribute(key,value);
    const title=svg('text',{x:x+72,y:y+90,'text-anchor':'middle','font-size':11,fill:'#3c5151'});
    title.textContent=(index+1)+'. '+commands[id];scene.append(mark,title);
  });
  return scene;
}
export function mountMazeEditor(host,{initial,narrator,onSaved}={}){
  const board=el('section','relic-board relic-maze-editor'),view=el('div','relic-play');
  const message=el('p','relic-feedback');message.setAttribute('role','status');
  const testArea=el('div');board.append(view,message,testArea);host.append(board);
  let map=initial?.map?structuredClone(initial.map):fresh(5), id=initial?.id, tool='wall',trial=null,solution=null,
    preview=false,history=[],name=initial?.title??'',sourceProgram=initial?.program??[];
  function clearTrial(){
    trial?.dispose();trial=null;testArea.replaceChildren();solution=null;preview=false;
  }
  function mark(index){
    if(tool==='start'&&index===map.goal||tool==='goal'&&index===map.start)return;
    const end=map.start===index||map.goal===index;
    if(end&&!['start','goal'].includes(tool)){message.textContent='Выбери другую клетку. Здесь старт или выход.';return;}
    history.push(structuredClone(map));
    const alts=map.walls.includes(index);
    map.walls=map.walls.filter(value=>value!==index);
    const removePoint=map.via.includes(index);map.via=map.via.filter(value=>value!==index);
    const key=Boolean(map.keys[index]),door=Boolean(map.doors[index]),item=Boolean(map.items[index]);
    delete map.keys[index];delete map.doors[index];delete map.items[index];
    const hadCharacter=map.characters?.includes(index);map.characters=(map.characters??[]).filter(pos=>pos!==index);
    if(tool==='wall'&&!alts)map.walls.push(index);
    if(tool==='key'&&!key)map.keys[index]='gold';
    if(tool==='door'&&!door)map.doors[index]='gold';
    if(tool==='item'&&!item)map.items[index]='amber';
    if(tool==='character'&&!hadCharacter)map.characters.push(index);
    if(tool==='start')map.start=index;
    if(tool==='goal')map.goal=index;
    if(tool==='via'&&!removePoint&&map.via.length<6)map.via.push(index);
    clearTrial();paint();
  }
  function verify(){
    const path=pathToGoal(map);
    solution=path?runProgram(map,path).visited:null;preview=Boolean(path);
    message.textContent=path?'Путь существует. Он отмечен на карте.':'Путь пока закрыт. Передвинь стену или положи ключ перед дверью.';
    narrator?.speak(message.textContent);paint();return path;
  }
  function paint(){
    view.replaceChildren();
    const settings=el('div','relic-flags'),size=el('select');size.setAttribute('aria-label','Размер поля');
    for(const n of [4,5,6,7,8]){
      const option=el('option','',n+' × '+n);option.value=n;size.append(option);
    }
    size.value=String(map.width);
    size.addEventListener('change',()=>{
      history.push(structuredClone(map));map=fresh(Number(size.value));clearTrial();paint();
    });
    const palette=el('div','relic-commands');
    Object.entries(tools).forEach(([key,[label,icon]])=>{
      const control=button('',()=>{tool=key;paint();});
      control.className='relic-command';control.dataset.tool=key;control.setAttribute('aria-pressed',String(tool===key));
      if(icon)control.append(robotIcon(icon));
      control.append(el('span','',label));palette.append(control);
    });
    settings.append(size);view.append(settings,palette,renderMap(map,initialState(map),mark,{trace:preview?solution??[]:[]}));
    const actions=el('div','lesson-actions');
    const undo=button('Отменить действие',()=>{map=history.pop();clearTrial();paint();});undo.disabled=!history.length;
    const run=button('Пустить помощника',()=>{
      const example=verify()??[];
      trial?.dispose();testArea.replaceChildren();
      trial=mountRobot(testArea,{mode:'robot',map:structuredClone(map),example,preset:sourceProgram,hint:'Проверь, открыт ли путь.'},{narrator,
        onProgram:program=>{sourceProgram=program;},sandbox:true});
      testArea.scrollIntoView({block:'end'});
    });
    const check=button('Проверить проходимость',verify);
    actions.append(undo,check,run);
    const projectName=el('label','relic-project-label','Название работы'),field=el('input');field.value=name;field.maxLength=60;
    field.addEventListener('input',()=>{name=field.value;});projectName.append(field);
    const save=button('Сохранить лабиринт',async()=>{
      const project={type:'maze',id:id??crypto.randomUUID(),title:name.trim()||'Мой лабиринт',
        map:structuredClone(map),program:[...sourceProgram],updated:Date.now()};
      save.disabled=true;
      try{await saveProject(project);id=project.id;message.textContent='Лабиринт сохранён.';onSaved?.(project);}
      catch{message.textContent='Сохранение недоступно.';}
      finally{save.disabled=false;}
    });
    const output=el('div','lesson-actions'),solutionOption=el('input');solutionOption.type='checkbox';
    const choice=el('label','relic-confirm');choice.append(solutionOption,document.createTextNode('Показать решение в экспорте'));
    const artwork=()=>{
      const path=solutionOption.checked?pathToGoal(map):null;
      return mazeArtwork(map,path?runProgram(map,path).visited:[]);
    };
    output.append(save,button('Скачать PNG',()=>exportArtwork(artwork(),'lumi-maze.png').catch(()=>{message.textContent='Экспорт недоступен.';})),
      button('Печать',()=>printArtwork(artwork()).catch(()=>{message.textContent='Печать недоступна.';})));
    const cards=el('div','lesson-actions');
    const cardAction=(print)=>()=>{
      if(!sourceProgram.length){message.textContent='Сначала составь программу для помощника.';return;}
      const art=programArtwork(sourceProgram),result=print?printArtwork(art):exportArtwork(art,'lumi-algorithm.png');
      result.catch(()=>{message.textContent='Карточки недоступны.';});
    };
    cards.append(button('Скачать карточки программы',cardAction(false)),button('Печать программы',cardAction(true)));
    view.append(actions,projectName,choice,output,cards);
  }
  paint();return {dispose(){trial?.dispose();}};
}
