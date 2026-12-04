import {button,el,reduced} from '../writing/ui.js';
import {image} from '../logic/art.js';
import {illustration} from './art.js';
import {atGoal,commands,initialState,moveCommand,runProgram,sequenceAnswers,step,stepCap} from './robot-model.js';

const symbols={
  up:'M50 86V17M27 40l23-23 23 23', down:'M50 14v69M27 60l23 23 23-23',
  left:'M86 50H17m23-23L17 50l23 23', right:'M14 50h69M60 27l23 23-23 23',
  take:'M23 70h54v18H23zM50 66V21M32 38l18-17 18 17',
  put:'M23 70h54v18H23zM50 14v50M32 46l18 18 18-18',
  activate:'M18 86h64V69H18zm13-23V47q0-12 19-12t19 12v16M50 22V10m-21 17-11-9m53 9 11-9',
  gear:'M45 10h10l4 14 12 5 13-7 7 8-8 12 4 14 12 5-2 10-15 1-9 10 2 14-10 4-7-12-14-2-9 11-9-5 5-14-8-12-15-1-2-10 13-6 3-13-8-11 7-8 13 7 12-5zm-9 43a15 15 0 1 0 30 0 15 15 0 1 0-30 0z',
  home:'M20 52 50 21l31 31v32H20zM43 83V61h15v23',
  goal:'M28 89V17m0 7h51L66 43l13 17H28',
  wall:'M10 28h80v53H10zm0 26h80M34 28v26m33 0v27',
  key:'M44 48h43v15H73v12H62V63H44m-27-8a17 17 0 1 1 34 0 17 17 0 0 1-34 0z',
  door:'M26 88V34q0-22 24-22t24 22v54zM60 53h4',
  visit:'M50 14 60 39 88 41 68 60 73 88 50 75 27 88 32 60 12 41 40 39Z',
  amber:'M50 15 83 40 73 74 50 88 27 74 17 40zM17 40h66m-33 48-13-48 13-25 13 25z',
  jade:'M50 15 83 40 73 74 50 88 27 74 17 40zM17 40h66m-33 48-13-48 13-25 13 25z',
};
const machine='<rect x="17" y="23" width="66" height="51" rx="14" fill="#7293a6" stroke="#435c6e" stroke-width="4"/><path d="M50 24V10" stroke="#435c6e" stroke-width="5"/><circle cx="50" cy="11" r="6" fill="#e1ae61"/><rect x="24" y="37" width="52" height="25" rx="9" fill="#dbe9e2"/><circle cx="39" cy="49" r="4" fill="#416878"/><circle cx="61" cy="49" r="4" fill="#416878"/><rect x="22" y="71" width="18" height="10" rx="4" fill="#435c6e"/><rect x="60" y="71" width="18" height="10" rx="4" fill="#435c6e"/>';
const tints={gear:'#d7aa62',goal:'#d6a354',home:'#96baa8',wall:'#ad9b89',key:'#edca6d',door:'#a78362',visit:'#d7aa72',amber:'#ecc274',jade:'#89c1a8'};
export function robotIcon(id){
  if(id==='robot')return image(machine,'0 0 100 100');
  return image('<path fill-rule="evenodd" d="'+symbols[id]+'" fill="'+(tints[id]??'none')+'" stroke="#354d5c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>','0 0 100 100');
}
const lessonFeedback='Получилось!';
function finish(nav,feedback,result,next,narrator){
  feedback.textContent=lessonFeedback;narrator?.speak(lessonFeedback);
  const continueButton=button('Дальше',()=>next(result),true);
  nav.replaceChildren(continueButton);continueButton.focus();
}
export function renderMap(map,state,onCell,{chosen=null,trace=[]}={}){
  const node=el('div','relic-grid');
  node.style.setProperty('--relic-columns',map.width);
  for(let i=0;i<map.width*map.height;i++){
    const tile=onCell?button('',()=>onCell(i)):el('div');
    tile.className='relic-cell';tile.dataset.cell=i;
    const words=['Клетка '+(Math.floor(i/map.width)+1)+', '+(i%map.width+1)];
    for(const [active,asset,label] of [
      [map.start===i,'home','Старт'],[map.goal===i,'goal','Выход'],
      [map.walls?.includes(i),'wall','Препятствие'],[map.via?.includes(i),'visit','Точка '+(map.via?.indexOf(i)+1)],
      [map.deliveries?.[i],'visit','Доставить '+(map.deliveries?.[i]==='amber'?'янтарный кристалл':'зелёный кристалл')],
      [map.keys?.[i]&&!state.keys.includes(map.keys[i]),'key','Ключ'],
      [map.doors?.[i]&&!state.doors.includes(i),'door','Закрытая дверь'],
      [map.switches?.includes(i),'activate',state.activated.includes(i)?'Механизм работает':'Кнопка механизма'],
      [state.items[i],state.items[i],state.items[i]==='gear'?'Шестерёнка':'Кристалл'],
      [map.characters?.includes(i),'robot','Персонаж'],
      [i===state.position,'robot','Помощник'],
    ]){
      if(!active)continue;
      tile.append(robotIcon(asset));words.push(label);
    }
    const via=map.via?.indexOf(i)??-1;
    if(via>=0)tile.append(el('span','relic-step-tag',String(via+1)));
    if(i===chosen)tile.classList.add('relic-tip');
    if(trace.includes(i))tile.classList.add('relic-traced');
    if(state.activated.includes(i))tile.classList.add('relic-power');
    tile.setAttribute('aria-label',words.join('. '));
    if(!onCell)tile.setAttribute('role','img');
    node.append(tile);
  }
  return node;
}
function commandButton(id,action,disabled=false){
  const entry=button('',action);
  entry.className='relic-command';entry.setAttribute('aria-label',commands[id]);
  entry.append(robotIcon(id),el('span','',commands[id]));
  entry.disabled=disabled;entry.dataset.command=id;
  return entry;
}
export function mountRobot(host,r,{demo=false,narrator,next=()=>{},sandbox=false,onProgram=null}={}){
  const area=el('section','relic-board'),stage=el('div','relic-play');
  const status=el('p','relic-feedback');status.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  area.append(stage,status,nav);host.append(area);
  const source=r.map;
  let state=initialState(source),program=r.locked?[...r.example]:[...(r.preset??[])],
    cursor=0, selected=null, predicted=null, running=false, hint=false, done=false, timer=null,history=[];
  const prediction=r.mode==='robotPrediction', direct=r.mode==='mapRoute';
  if(prediction)program=[...r.example];
  const halt=()=>{running=false;clearTimeout(timer);timer=null;};
  function reset(){
    halt();state=initialState(source);cursor=0;status.textContent='';render();
  }
  function change(action){
    if(done||running||r.locked||prediction)return;
    history.push([...program]);
    action();onProgram?.([...program]);reset();
  }
  function tapCell(cell){
    if(done||running)return;
    if(prediction){predicted=cell;render();return;}
    const trial=runProgram(source,program),command=moveCommand(source,trial.position,cell);
    if(!command){status.textContent='Выбери соседнюю клетку.';return;}
    const trialStep=step(source,trial,command);
    if(trialStep.failure){status.textContent=trialStep.failure;return;}
    change(()=>program.push(command));
  }
  function render(){
    stage.replaceChildren();
    const map=renderMap(source,state,(!demo&&(prediction||direct))?tapCell:null,{
      chosen:predicted,trace:direct?runProgram(source,program).visited:state.visited.slice(0,-1),
    });
    stage.append(map);
    if(state.carrying){
      const bag=el('div','relic-bag');bag.append(robotIcon(state.carrying),el('span','',state.carrying==='gear'?'Шестерёнка у помощника':'Кристалл у помощника'));stage.append(bag);
    }
    const track=el('div','relic-program');
    program.forEach((id,index)=>{
      const item=commandButton(id,()=>{
        selected=selected===index?null:index;narrator?.speak(commands[id]);render();
      },running||demo||done);
      item.dataset.programIndex=index;
      if(selected===index)item.classList.add('relic-tip');
      if(cursor-1===index)item.classList.add(state.failure?'relic-bad-command':'relic-current-command');
      item.setAttribute('aria-pressed',String(selected===index));
      track.append(item);
    });
    if(!program.length)track.append(el('p','relic-previous','Добавь команды в дорожку.'));
    stage.append(track);
    if(!r.locked&&!prediction&&!demo){
      const bank=el('div','relic-commands');
      for(const id of Object.keys(commands)){
        const control=commandButton(id,()=>{
          narrator?.speak(commands[id]);
          change(()=>{
            if(selected!==null){program[selected]=id;selected=null;}
            else if(program.length<stepCap)program.push(id);
          });
        },running||done);
        bank.append(control);
      }
      stage.append(bank);
      const edits=el('div','lesson-actions');
      for(const [text,func,disabled] of [
        ['Сдвинуть раньше',()=>{[program[selected-1],program[selected]]=[program[selected],program[selected-1]];selected--;},selected===null||selected===0],
        ['Сдвинуть позже',()=>{[program[selected],program[selected+1]]=[program[selected+1],program[selected]];selected++;},selected===null||selected>=program.length-1],
        ['Удалить команду',()=>{program.splice(selected,1);selected=null;},selected===null],
        ['Вставить перед выбранной',()=>{program.splice(selected,0,program[selected]);},selected===null||program.length>=stepCap],
      ]){
        const control=button(text,()=>change(func));
        control.disabled=Boolean(disabled||running||done);edits.append(control);
      }
      const undo=button('Отменить действие',()=>{program=history.pop();selected=null;onProgram?.([...program]);reset();});
      undo.disabled=!history.length||running||done;edits.append(undo);
      stage.append(edits);
    }
    if(hint){
      const id=r.example[cursor]??r.example[0];
      if(id){
        const note=el('div','relic-bag');
        note.append(robotIcon(id),el('span','','Попробуй: '+commands[id]));stage.append(note);
      }
    }
  }
  function runOne(){
    if(cursor>=program.length||state.failure){halt();render();return false;}
    const current=program[cursor];
    cursor++;
    state=step(source,state,current);
    if(state.failure){
      status.textContent='Шаг '+cursor+'. '+state.failure;
      narrator?.speak(state.failure);
      halt();
    }else if(cursor===program.length){
      halt();
      if(atGoal(source,state)){
        status.textContent='Цель достигнута.';
      }else{
        status.textContent='Программа закончилась. Проверь цель и обязательные клетки.';
      }
    }
    render();
    return !state.failure&&cursor<program.length;
  }
  function automatic(){
    if(!running)return;
    if(!runOne())return;
    timer=setTimeout(automatic,reduced()?90:380);
  }
  function play(auto=true){
    reset();
    if(demo)program=[...(r.demoRun??r.example)];
    running=true;render();
    if(auto)automatic();
  }
  if(!demo){
    const run=button('Запустить программу',()=>{
      if(!program.length){status.textContent='Сначала добавь команды.';return;}
      if(prediction&&predicted===null){status.textContent='Сначала покажи клетку.';return;}
      play();
    });
    nav.append(run,button('Один шаг',()=>{
      if(done||running||(!program.length)||prediction)return;
      if(state.failure||cursor>=program.length)reset();
      runOne();
    }),button('Остановить',()=>{halt();render();}),button('На старт',reset),
    button('Подсказка',()=>{hint=true;status.textContent=r.hint;narrator?.speak(r.hint);render();}));
    if(!sandbox)nav.append(button('Проверить',()=>{
      if(running)return;
      if(prediction){
        if(cursor!==program.length){status.textContent='Запусти схему, чтобы проверить прогноз.';return;}
        if(predicted!==state.position){status.textContent='Сравни выбранную клетку с местом, где стоит помощник.';return;}
      }else if(cursor!==program.length||!atGoal(source,state)||r.moves!==undefined&&program.length!==r.moves){
        status.textContent=r.moves===undefined?'Запусти программу и проверь все условия.':'Нужно выполнить цель за '+r.moves+' команд.';
        return;
      }
      done=true;render();finish(nav,status,prediction?predicted:[...program],next,narrator);
    },true));
  }
  render();
  return {dispose:halt,play};
}

export function mountSequence(host,r,{demo=false,narrator,next=()=>{}}={}){
  const board=el('section','relic-board'),stage=el('div','relic-play');
  const feedback=el('p','relic-feedback');feedback.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  board.append(stage,feedback,nav);host.append(board);
  let picked=null, focus=null,selection=r.preset?[...r.preset]:[],done=false, example=false, timer=null, playing=-1;
  const answers=sequenceAnswers(r), single=Boolean(r.pick), length=single?1:r.objects.length;
  const dispose=()=>{clearTimeout(timer);timer=null;};
  function put(index){
    narrator?.speak(r.objects[index].label);
    if(single)selection=[index];
    else if(selection.includes(index)){
      focus=selection.indexOf(index);
    }else if(selection.length<length){
      selection.push(index);
    }
    picked=index;render();
  }
  function card(index,action,active=false){
    const obj=r.objects[index],node=button('',action);node.className='relic-tile relic-story-card';
    node.dataset.story=index;node.disabled=demo||done;
    node.setAttribute('aria-pressed',String(active));node.append(illustration(obj),el('span','',obj.label));
    return node;
  }
  function render(){
    stage.replaceChildren();
    if(r.pick==='gap'){
      const preview=el('div','relic-options relic-story-template');
      r.template.forEach((id,i)=>preview.append(i===r.gap?el('span','relic-empty','?'):card(id,()=>narrator?.speak(r.objects[id].label))));
      stage.append(preview);
    }
    const options=el('div','relic-options relic-story-option'),track=el('div','relic-sequence relic-story-track');
    for(let i=0;i<length;i++){
      const index=selection[i],cell=index===undefined?el('span','relic-story-place',String(i+1)):
        card(index,()=>{focus=i;render();},focus===i||playing===i);
      track.append(cell);
    }
    r.objects.forEach((obj,i)=>{if(single||!selection.includes(i))options.append(card(i,()=>put(i),picked===i));});
    stage.append(options,track);
    if(!single&&!demo){
      const controls=el('div','lesson-actions');
      for(const [text,delta] of [['Раньше',-1],['Позже',1]]){
        const node=button(text,()=>{
          [selection[focus],selection[focus+delta]]=[selection[focus+delta],selection[focus]];
          focus+=delta;render();
        });
        node.disabled=done||focus===null||focus+delta<0||focus+delta>=selection.length;controls.append(node);
      }
      const discard=button('Убрать карточку',()=>{selection.splice(focus,1);focus=null;render();});
      discard.disabled=done||focus===null;controls.append(discard);
      stage.append(controls);
    }
  }
  function play(row=answers[0],i=0){
    dispose();
    if(demo&&!example){selection=[...row];example=true;}
    playing=i;render();
    if(i>=selection.length||reduced()){playing=-1;render();return;}
    timer=setTimeout(()=>play(row,i+1),540);
  }
  if(!demo)nav.append(button('Подсказка',()=>{feedback.textContent=r.hint;narrator?.speak(r.hint);}),
    button('Проверить',()=>{
      if(!answers.some(answer=>answer.join(',')===selection.join(','))){feedback.textContent=r.hint;return;}
      done=true;play(selection);finish(nav,feedback,[...selection],next,narrator);
    },true));
  render();
  return {dispose,play};
}

export function mountCommandMatch(host,r,{narrator,next}){
  const area=el('section','relic-board'),top=el('div','relic-commands'),bank=el('div','relic-commands');
  const feedback=el('p','relic-feedback'),nav=el('div','lesson-actions');
  feedback.setAttribute('role','status');
  const answers=Array(r.objects.length).fill(null);
  let chosen=null;
  function paint(){
    top.replaceChildren();bank.replaceChildren();
    r.objects.forEach((obj,i)=>{
      const tile=button('',()=>{chosen=i;paint();});
      tile.className='relic-command';tile.dataset.sign=i;
      tile.setAttribute('aria-label','Знак '+(i+1));tile.setAttribute('aria-pressed',String(i===chosen));
      tile.append(robotIcon(obj.id),el('span','',commands[answers[i]]??'Назови знак'));
      top.append(tile);
    });
    r.options.forEach(id=>{
      const label=button(commands[id],()=>{
        narrator?.speak(commands[id]);
        if(chosen===null)return;
        answers[chosen]=id;chosen=null;paint();
      });
      label.dataset.name=id;bank.append(label);
    });
  }
  nav.append(button('Подсказка',()=>{feedback.textContent=r.hint;narrator?.speak(r.hint);}),
    button('Проверить',()=>{
      if(!r.objects.every((obj,i)=>obj.id===answers[i])){feedback.textContent=r.hint;return;}
      finish(nav,feedback,[...answers],next,narrator);
    },true));
  area.append(top,bank,feedback,nav);host.append(area);paint();
  return {dispose(){},play(){}};
}
