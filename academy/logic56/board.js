import {button,el,reduced} from '../writing/ui.js';
import {drag} from '../logic/board.js';
import {icon} from '../logic/art.js';
import {effectArt,gem,illustration,itemLabel,labeled,mark} from './art.js';
import {base,properties,solutions,stageAnswer,textFor} from './model.js';

const toggle=(array,value)=>array.includes(value)?array.filter(id=>id!==value):[...array,value];
import {mountSpatial} from './spatial-view.js';
import {experimentView,solutionView} from './experiment-view.js';
import {mountGeometry,mountJigsaw,mountVisualChoice} from './geometry-view.js';
import {mountCommandMatch,mountRobot,mountSequence} from './robot-view.js';
import {mountPattern} from './pattern-view.js';
import {conditionText,flagsFor,propertyName as prompt,CORRECT,RETRY} from './audio-text.js';
const categoryArt={'Одежда':'summer-shirt','Посуда':'cup','Транспорт':'bus','Фрукты':'apple','Мебель':'chair','Животные':'cat'};
const marker=(key,value)=>categoryArt[key]?illustration({art:categoryArt[key]}):mark(key,value);

export function mountBoard(host,r,{next=()=>{},narrator,demo=false,forbiddenRule=null,free=false}={}) {
  if(r.mode==='spatial')return mountSpatial(host,r,{demo,narrator,next});
  if(r.mode==='solution')return solutionView(host,r,{demo,narrator,next});
  if(['investigate','cause'].includes(r.mode))return experimentView(host,r,{demo,narrator,next});
  if(r.mode==='geometry')return mountGeometry(host,r,{demo,narrator,next});
  if(r.mode==='jigsaw')return mountJigsaw(host,r,{demo,narrator,next});
  if(['split','rotation'].includes(r.mode))return mountVisualChoice(host,r,{demo,narrator,next});
  if(r.mode==='sequence')return mountSequence(host,r,{demo,narrator,next});
  if(r.mode==='commandMatch')return mountCommandMatch(host,r,{narrator,next});
  if(['robot','robotPrediction','mapRoute'].includes(r.mode))return mountRobot(host,r,{demo,narrator,next});
  if(['pattern','patternBlock','patternBuild'].includes(r.mode))return mountPattern(host,r,{demo,narrator,next:{
    check:result=>stageAnswer(r,result),advance:next,
  }});
  const stage=el('section','relic-board'),board=el('div','relic-play');
  const feedback=el('p','relic-feedback');
  feedback.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  stage.append(board,feedback,nav);host.append(stage);
  const expected=solutions(r);
  let picked=null,selected=null,selection=[],rule=null,confirmed=false,solved=false,
    showHint=false, value=null, selectionBefore=null, frameTimer=null, animation=null;
  const defaults=Array(r.slots?.length??r.objects?.length??0).fill(null);
  let edits={...(r.start??base)},placements=r.preset?[...r.preset]:[...defaults];
  const renders=[];
  function conditionList(conditions) {
    const bar=el('div','relic-flags');
    conditions.forEach(c=>{
      const text=conditionText(c), b=button('',()=>narrator?.speak(text));
      b.className='relic-flag';
      const validMark=properties[c.key]&&(c.value===undefined||Object.hasOwn(properties[c.key][1],c.value));
      b.append(labeled(validMark?mark(c.key,c.value):categoryArt[c.value]?marker(c.value):icon('verify'),text));
      bar.append(b);
      renders.push(b);
    });
    if(showHint&&bar.firstElementChild)bar.firstElementChild.classList.add('relic-tip');
    return bar;
  }
  function tile(parent,item,action,active=false,hint=false) {
    const b=button('',action);
    b.className='relic-tile';
    b.disabled=demo||solved;
    b.setAttribute('aria-pressed',String(active));
    const label=itemLabel(item);
    b.setAttribute('aria-label',label);
    b.append(illustration(item));
    if(item.label)b.append(el('span','',item.label));
    if(hint)b.classList.add('relic-tip');
    parent.append(b);
    return b;
  }
  function rules(parent,keys,chosen,handler,multi=false) {
    const field=el('div','relic-flags');
    keys.forEach(key=>{
      const b=button('',()=>{handler(key);render();});
      b.className='relic-flag';b.disabled=demo||solved||key===forbiddenRule;
      b.setAttribute('aria-pressed',String(multi?chosen.includes(key):chosen===key));
      b.append(labeled(marker(key),prompt(key)));
      field.append(b);renders.push(b);
    });
    parent.append(field);
  }
  function chooseItem(index,multi){
    if(multi)selection=toggle(selection,index);
    else selected=index;
    render();
  }
  function place(objectId,target) {
    if(solved||demo)return;
    const updated=[...placements];
    if(r.mode==='group'||r.mode==='openGroup')updated[objectId]=target;
    else {
      const previous=updated.indexOf(objectId);
      if(previous!==-1)updated[previous]=null;
      updated[target]=objectId;
    }
    placements=updated;picked=null;render();
  }
  function groupBoard(){
    const bank=el('div','relic-options'), targets=el('div','relic-targets');
    const isGroup=r.mode!=='slots';
    const groups=r.mode==='openGroup' ? (rule?[...new Set(r.objects.map(item=>item[rule]))].map(value=>({
      name:textFor(rule,value),conditions:[{key:rule,value}]})):[]) : (r.groups??r.slots);
    function token(parent,index){
      const node=tile(parent,r.objects[index],()=>{
        if(!suppressed()){picked=picked===index?null:index;render();}
      },picked===index);
      const suppressed=drag(node,stage,index,place);
      if(r.objects[index].material)node.append(el('span','',textFor('material',r.objects[index].material)));
    }
    function target(group,index,compact=false){
      const box=el('div','relic-target');box.dataset.slot=index;
      const label=isGroup?group.name:'Место '+(index+1);
      const dest=button(compact&&r.table?'Сюда':label,()=>{if(picked!==null)place(picked,index);});
      dest.disabled=demo||solved;
      if(compact)dest.setAttribute('aria-label',label);
      box.append(dest);
      if(!compact)box.append(conditionList(isGroup?group.conditions:group));
      if(isGroup)placements.forEach((entry,id)=>{if(entry===index)token(box,id);});
      else if(placements[index]!==null)token(box,placements[index]);
      if(showHint&&picked!==null&&(isGroup?(r.mode==='openGroup'?r.objects[picked][rule]===group.conditions[0].value:expected[picked]===index):expected[index].includes(picked)))box.classList.add('relic-tip');
      return box;
    }
    r.objects.forEach((item,index)=>{
      if(isGroup?placements[index]===null:!placements.includes(index))token(bank,index);
    });
    if(r.previous)board.append(el('p','relic-previous','Прежнее правило · '+r.previous));
    if(r.mode==='openGroup')rules(board,r.rules,rule,key=>{
      if(key!==rule){rule=key;placements=[...defaults];picked=null;}
    });
    board.append(bank);
    if(r.table){
      const {rows,columns,rowKey,columnKey}=r.table;
      const table=el('table','relic-table'), head=el('thead'), top=el('tr'), body=el('tbody');
      top.append(el('td'));
      for(const value of columns){
        const th=el('th');th.scope='col';th.append(labeled(mark(columnKey,value),textFor(columnKey,value)));top.append(th);
      }
      head.append(top);table.append(head,body);
      for(const [row,value] of rows.entries()){
        const tr=el('tr'),th=el('th');th.scope='row';th.append(labeled(mark(rowKey,value),textFor(rowKey,value)));tr.append(th);
        for(let col=0;col<columns.length;col++){
          const index=row*columns.length+col,td=el('td');
          td.append(target(groups[index],index,true));tr.append(td);
        }
        body.append(tr);
      }
      board.append(table);
    }else if(r.tree){
      const tree=el('div','relic-tree');
      for(const [parent] of r.tree){
        const node=el('section','relic-tree-branch');
        node.append(el('h3','',parent));
        const leaves=el('div','relic-targets');
        groups.forEach((group,index)=>{if(group.parent===parent)leaves.append(target(group,index,true));});
        node.append(leaves);tree.append(node);
      }
      board.append(tree);
    }else{
      groups.forEach((group,index)=>targets.append(target(group,index)));
      board.append(targets);
    }
    if(r.confirm)confirmControl();
  }
  function confirmControl(){
    const confirm=el('label','relic-confirm'),input=el('input');
    input.type='checkbox';input.checked=confirmed;input.disabled=demo||solved;
    input.addEventListener('change',()=>{confirmed=input.checked;});
    confirm.append(input,document.createTextNode('Я объяснил свой выбор вслух.'));board.append(confirm);
  }
  function builderBoard(){
    const view=el('figure','relic-object');view.append(gem(edits));
    const form=el('div','relic-customize');
    for(const key of r.keys){
      const group=el('fieldset'),legend=el('legend','',prompt(key));
      group.append(legend);
      Object.entries(properties[key][1]).forEach(([id,label])=>{
        const b=button('',()=>{
          selectionBefore={...edits};edits[key]=id;render();
          formFocus(key,id);
        });
        b.dataset.choice=key+'-'+id;b.className='relic-flag';b.disabled=demo||solved;
        b.setAttribute('aria-pressed',String(edits[key]===id));
        b.append(labeled(mark(key,id),label));group.append(b);
      });
      form.append(group);renders.push(group);
    }
    board.append(view,form);
    if(!demo){
      const undo=button('Отменить последнее изменение',()=>{edits=selectionBefore;selectionBefore=null;render();});
      undo.disabled=!selectionBefore||solved;board.append(undo);
    }
  }
  function formFocus(key,id){board.querySelector('[data-choice="'+key+'-'+id+'"]')?.focus();}
  function render(){
    board.replaceChildren();
    renders.length=0;
    const conditions=flagsFor(r);
    if(conditions.length)board.append(conditionList(conditions));
    if(r.reference){
      const reference=el('figure','relic-reference');reference.append(illustration(r.reference),el('figcaption','','Образец'));
      board.append(reference);
    }
    if(['group','slots','openGroup'].includes(r.mode))groupBoard();
    else if(r.mode==='builder')builderBoard();
    else {
      const options=el('div','relic-options');
      const selectable=['choose','compare','pairs','ownRule'].includes(r.mode);
      const multi=r.all||['pairs','ownRule'].includes(r.mode);
      r.objects?.forEach((item,i)=>{
        if(selectable){
          const n=tile(options,item,()=>chooseItem(i,multi),multi?selection.includes(i):selected===i,
            showHint&&['choose','compare'].includes(r.mode)&&expected.includes(i));
          if(demo&&(multi?selection.includes(i):selected===i))renders.push(n);
        }else{
          const n=el('figure','relic-example');n.append(illustration(item));
          if(item.label)n.append(el('figcaption','',item.label));options.append(n);
        }
      });
      board.append(options);
      if(r.mode==='features')rules(board,r.keys,selection,key=>{selection=toggle(selection,key);},true);
      if(r.mode==='rule'||r.mode==='ownRule')rules(board,r.options,rule,key=>{rule=key;});
      if(r.confirm)confirmControl();
    }
  }
  function readAnswer(){
    switch(r.mode){
      case 'choose':case 'compare':return r.all?selection:selected;
      case 'pairs':case 'features':return selection;
      case 'rule':return rule;
      case 'openGroup':return {key:rule,groups:placements,confirmed};
      case 'ownRule':return {key:rule,pair:selection,confirmed};
      case 'builder':return {...edits,confirmed};
      default:return placements;
    }
  }
  function resultEffect(){
    if(!r.effect)return;
    const item=r.objects[selected??selection[0]];
    if(!item)return;
    const fig=el('figure','relic-effect');
    fig.append(effectArt(r.effect,item));board.append(fig);
  }
  function check(){
    value=readAnswer();
    if(!stageAnswer(r,value)){
      feedback.textContent=RETRY+' '+r.hint;
      narrator?.speak(feedback.textContent);return;
    }
    solved=true;render();resultEffect();
    feedback.textContent=CORRECT;
    narrator?.speak(CORRECT);
    const proceed=button('Дальше',()=>next(value),true);
    nav.replaceChildren(proceed);proceed.focus();
  }
  function demoApply(){
    if(r.mode==='choose'||r.mode==='compare'){
      selected=expected[0];selection=expected;
    }else if(r.mode==='pairs')selection=expected[0]??[];
    else if(r.mode==='features')selection=expected;
    else if(r.mode==='rule')rule=expected[0];
    else if(r.mode==='group')placements=expected;
    else if(r.mode==='slots')placements=expected.map(list=>list[0]);
    else if(r.mode==='builder'&&r.target)edits={...r.target};
  }
  let animations=[];
  function dispose(){
    clearTimeout(frameTimer);animation?.cancel();
    for(const entry of animations)entry.cancel();
    animations=[];
  }
  function play(){
    dispose();
    selected=null;selection=[];rule=null;placements=r.preset?[...r.preset]:[...defaults];
    edits={...(r.start??base)};render();
    const walk=[...renders];
    function conclude(){
      demoApply();render();resultEffect();
      if(!reduced())for(const item of board.querySelectorAll('[aria-pressed="true"],.relic-target'))animations.push(
        item.animate([{outlineColor:'transparent',opacity:.65},{opacity:1,outlineColor:'#c78d36'}],{duration:480}));
    }
    if(reduced()){conclude();return;}
    function show(i){
      if(i===walk.length){
        if(r.mode==='group'){sortStep(0);return;}
        conclude();return;
      }
      animation=walk[i].animate([{backgroundColor:'#fff7dd'},{backgroundColor:'#f6dea4'},{backgroundColor:'#fff7dd'}],{duration:420});
      frameTimer=setTimeout(()=>show(i+1),430);
    }
    function sortStep(index){
      if(index===expected.length)return;
      placements[index]=expected[index];render();
      const targets=board.querySelectorAll('.relic-target');
      const current=targets[expected[index]];
      if(current)animation=current.animate([{backgroundColor:'#fde4a6'},{backgroundColor:'#edf3e7'}],{duration:340});
      frameTimer=setTimeout(()=>sortStep(index+1),390);
    }
    show(0);
  }
  if(!demo&&!free)nav.append(button('Подсказка',()=>{showHint=true;render();feedback.textContent=r.hint;narrator?.speak(r.hint);}),
    button('Проверить',check,true));
  render();
  return {dispose,play};
}
