import {button,el,reduced} from '../writing/ui.js';
import {illustration,itemLabel} from './art.js';
import {saveProject} from './projects.js';

function piece(item,onClick,disabled=false){
  const node=button('',onClick);
  node.className='relic-tile relic-pattern-tile';
  node.setAttribute('aria-label',item?itemLabel(item):'Пустая клетка');
  if(item)node.append(illustration(item));
  else node.append(el('span','relic-empty','?'));
  node.disabled=disabled;
  return node;
}

async function makeImage(items,row){
  const width=960,cols=Math.min(8,row.length||1);
  const surface=Object.assign(document.createElement('canvas'),{width,height:130*Math.ceil(Math.max(1,row.length)/cols)+50});
  const ctx=surface.getContext('2d');
  ctx.fillStyle='#fffbeb';ctx.fillRect(0,0,surface.width,surface.height);
  for(const [index,id] of row.entries()){
    const raw=new XMLSerializer().serializeToString(illustration(items[id]));
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(raw);
    await img.decode();
    ctx.drawImage(img,22+(index%cols)*(width-35)/cols,20+Math.floor(index/cols)*130,(width-55)/cols,115);
  }
  return surface;
}
async function exportFile(items,row){
  const canvas=await makeImage(items,row);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw Error('PNG недоступен');
  const href=URL.createObjectURL(blob),link=el('a');
  link.href=href;link.download='lumi-ornament.png';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
}
export function printPattern(items,row){
  const paper=el('div','relic-print'),img=el('img');paper.append(img);
  return makeImage(items,row).then(async canvas=>{
    img.src=canvas.toDataURL();img.alt='Орнамент Луми';
    document.body.append(paper);
    try{await img.decode();window.print();}finally{paper.remove();}
  });
}
export function mountPattern(host,r,{demo=false,next,initial=null,onSaved=null,free=false,narrator}={}){
  const board=el('section','relic-board relic-pattern'),workspace=el('div','relic-play');
  const feedback=el('p','relic-feedback');feedback.setAttribute('role','status');
  const controls=el('div','lesson-actions');
  board.append(workspace,feedback,controls);host.append(board);
  let picked=null,focusIndex=null,done=false,solved=false,saved=false,showHint=false,isSaving=false;
  let visible=r.visible?[...r.visible]:[], block=initial?[...initial.block]:[],row=initial?[...initial.row]:[],past=[];
  let id=initial?.id??null, title=initial?.title??'';
  let timer=0,animations=[];
  const design=r.mode==='patternBuild';
  const resetSave=()=>{saved=false;};
  function mutate(action){
    if(done)return;
    past.push({block:[...block],row:[...row]});action();resetSave();render();
  }
  function undo(){
    const last=past.pop();if(!last)return;
    block=last.block;row=last.row;resetSave();render();
  }
  function sequence(ids,handler,kind=''){
    const view=el('div','relic-sequence '+kind);
    ids.forEach((value,i)=>{
      const node=piece(value===null?null:r.objects[value],()=>handler?.(i),demo||done||!handler);
      node.dataset.index=i;
      if(focusIndex===i&&kind==='relic-series')node.classList.add('relic-tip');
      view.append(node);
    });
    return view;
  }
  function colorOptions(action){
    const choices=el('div','relic-pattern-palette');
    r.objects.forEach((obj,i)=>{
      const btn=piece(obj,()=>action(i),demo||done);
      btn.dataset.piece=i;
      if(i===picked)btn.classList.add('relic-tip');
      choices.append(btn);
    });
    return choices;
  }
  function matchView(){
    if(r.showBlock||showHint){
      workspace.append(el('p','relic-previous','Повторяющийся кусочек'),sequence(r.block,null,'relic-repeat'));
    }
    const rowNode=sequence(visible,i=>{
      if(focusIndex===i){focusIndex=null;render();return;}
      if(picked!==null&&(!r.correction?r.positions.includes(i):true)){
        if(r.correction)visible=[...r.visible];
        visible[i]=picked;picked=null;focusIndex=null;render();return;
      }
      focusIndex=i;render();
    },'relic-series');
    workspace.append(rowNode);
    workspace.append(colorOptions(id=>{
      if(focusIndex!==null&&(!r.correction?r.positions.includes(focusIndex):true)){
        if(r.correction)visible=[...r.visible];
        visible[focusIndex]=id;focusIndex=null;
      }else picked=id;
      render();
    }));
  }
  function blockChoice(){
    workspace.append(sequence(visible,null,'relic-series'));
    for(const [index,option] of r.choices.entries()){
      const choice=button('',()=>{picked=index;render();});choice.className='relic-pattern-option';
      choice.disabled=demo||done;choice.dataset.blockChoice=index;
      choice.setAttribute('aria-pressed',String(index===picked));
      choice.append(...option.map(id=>illustration(r.objects[id])));workspace.append(choice);
    }
  }
  function buildView(){
    const limit=4, max=28;
    const label=el('h3','','Кусочек узора');
    const strip=el('div','relic-sequence relic-repeat');
    for(let i=0;i<limit;i++){
      const remove=i<block.length;
      const node=piece(remove?r.objects[block[i]]:null,()=>{
        if(picked!==null)mutate(()=>{block[i]=picked;row=[];});
        else if(remove)mutate(()=>{block.splice(i,1);row=[];});
      },demo||done||i>block.length);
      node.dataset.buildSlot=i;strip.append(node);
    }
    workspace.append(label,strip,colorOptions(i=>{picked=i;render();}));
    const buildControls=el('div','lesson-actions');
    const repeat=button('Повторить кусочек',()=>mutate(()=>{row.push(...block);}));
    repeat.disabled=!block.length||row.length+block.length>max||done||demo;
    const add=button('Добавить выбранную деталь',()=>mutate(()=>row.push(picked)));
    add.hidden=!free;add.disabled=picked===null||row.length>=max||done||demo;
    const undoButton=button('Отменить действие',undo);
    undoButton.disabled=!past.length||done||demo;
    buildControls.append(repeat,add,undoButton);
    workspace.append(buildControls,el('h3','','Орнамент'),sequence(row,i=>mutate(()=>row.splice(i,1)),'relic-series'));
    if(r.named||free){
      const label=el('label','relic-project-label','Название узора'),input=el('input');
      input.value=title;input.maxLength=60;input.placeholder='Мой орнамент';
      input.addEventListener('input',()=>{title=input.value;resetSave();});
      label.append(input);
      const tools=el('div','lesson-actions'), save=button('Сохранить узор',async()=>{
        if(isSaving)return;
        isSaving=true;save.disabled=true;
        const project={id:id??crypto.randomUUID(),type:'pattern',title:title.trim()||'Мой орнамент',
          palette:r.objects,block:[...block],row:[...row],updated:Date.now()};
        try{
          await saveProject(project);id=project.id;saved=true;feedback.textContent='Узор сохранён.';
          onSaved?.(project);
        }catch{feedback.textContent='Сохранение недоступно в этом браузере.';}
        finally{isSaving=false;save.disabled=false;}
      });
      const exportButton=button('Скачать PNG',()=>exportFile(r.objects,row).catch(()=>{feedback.textContent='Не удалось создать PNG.';}));
      const printButton=button('Печать',()=>printPattern(r.objects,row).catch(()=>{feedback.textContent='Не удалось открыть печать.';}));
      save.disabled=!row.length||isSaving||done;exportButton.disabled=!row.length;printButton.disabled=!row.length;
      workspace.append(label,tools);
      tools.append(save,exportButton,printButton);
    }
  }
  function render(){
    workspace.replaceChildren();
    if(design)buildView();
    else if(r.mode==='patternBlock')blockChoice();
    else matchView();
  }
  function check(){
    const result=design?{block:[...block],row:[...row],saved}:r.mode==='patternBlock'?r.choices[picked]:r.correction?[...visible]:r.positions.map(i=>visible[i]);
    if(!next.check(result)){
      feedback.textContent=r.hint;narrator?.speak(r.hint);return;
    }
    done=true;render();feedback.textContent='Получилось!';narrator?.speak('Получилось!');
    const proceed=button('Дальше',()=>next.advance(result),true);
    controls.replaceChildren(proceed);proceed.focus();
  }
  function dispose(){clearTimeout(timer);for(const anim of animations)anim.cancel();animations=[];}
  function play(){
    dispose();picked=null;visible=[...r.visible];showHint=true;render();
    const update=()=>{
      if(r.mode==='patternBlock')picked=r.choices.findIndex(option=>option.every((value,i)=>value===r.block[i]));
      else r.positions.forEach(i=>{visible[i]=r.block[i%r.block.length];});
      solved=true;render();
      if(!reduced())for(const cell of workspace.querySelectorAll('.relic-series button'))animations.push(
        cell.animate([{transform:'scale(.88)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:420}));
    };
    if(reduced()){update();return;}
    solved=false;
    const steps=[...workspace.querySelectorAll('.relic-repeat button')];
    steps.forEach((cell,i)=>animations.push(cell.animate([{background:'#fff'},{background:'#f4d893'},{background:'#fff'}],
      {duration:420,delay:i*420})));
    timer=setTimeout(()=>{if(!solved)update();},Math.max(420,420*steps.length));
  }
  if(!demo&&!free)controls.append(button('Подсказка',()=>{showHint=true;feedback.textContent=r.hint;render();narrator?.speak(r.hint);}),button('Проверить',check,true));
  render();
  return {dispose,play};
}
