import {button,el,reduced} from '../writing/ui.js';
import {illustration} from './art.js';
import {spatialAnswers,spatialClueText} from './riddles-model.js';
import {drag} from '../logic/board.js';

export function mountSpatial(host,r,{demo=false,narrator,next=()=>{}}={}){
  const area=el('section','relic-board'),stage=el('div','relic-play');
  const status=el('p','relic-feedback');status.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  area.append(stage,status,nav);host.append(area);
  const answers=spatialAnswers(r);
  let picked=null,slots=r.cells.map(()=>null),done=false,timer=null;
  function place(id,cell){
    if(demo||done)return;
    const previous=slots.indexOf(id);
    if(previous!==-1)slots[previous]=slots[cell];
    slots[cell]=id;picked=null;paint();
  }
  function card(index,action){
    const object=r.objects[index],n=button('',action);
    n.className='relic-tile relic-spatial-character';n.dataset.character=index;n.disabled=demo||done;
    n.setAttribute('aria-pressed',String(index===picked));n.append(illustration(object),el('span','',object.label));
    return n;
  }
  function paint(){
    stage.replaceChildren();
    const flags=el('div','relic-flags'),bank=el('div','relic-options'),grid=el('div','relic-spatial-grid');
    grid.style.setProperty('--relic-columns',r.columns);
    r.relations.forEach(relation=>{
      const text=spatialClueText(relation,r.objects);
      const n=button(text,()=>narrator?.speak(text));n.className='relic-flag';
      const mini=el('span','relic-miniatures');
      for(const id of relation.filter((_,index)=>index!==1)){
        const object=r.objects.find(obj=>obj.id===id);
        mini.append(illustration(object));
      }
      n.prepend(mini);flags.append(n);
    });
    r.objects.forEach((obj,i)=>{
      if(slots.includes(i))return;
      const n=card(i,()=>{if(!suppressed()){picked=picked===i?null:i;paint();}});
      bank.append(n);const suppressed=drag(n,area,i,place,10);
    });
    slots.forEach((item,i)=>{
      const destination=el('div','relic-target');destination.dataset.slot=i;
      const label='Место '+(i+1),target=button(label,()=>{
        if(picked!==null)place(picked,i);
        else if(item!==null){slots[i]=null;paint();}
      });
      target.disabled=demo||done;destination.append(target);
      if(item!==null){
        const n=card(item,()=>{if(!suppressed()){picked=picked===item?null:item;paint();}});
        destination.append(n);const suppressed=drag(n,area,item,place,10);
      }
      grid.append(destination);
    });
    stage.append(flags,bank,grid);
  }
  function dispose(){clearTimeout(timer);timer=null;}
  function play(){
    dispose();slots=slots.map(()=>null);paint();
    function placeNext(i){
      if(i>=slots.length)return;
      slots[i]=answers[0][i];paint();
      if(reduced())placeNext(i+1);else timer=setTimeout(()=>placeNext(i+1),460);
    }
    placeNext(0);
  }
  if(!demo){
    nav.append(button('Подсказка',()=>{status.textContent=r.hint;narrator?.speak(r.hint);}),button('Проверить',()=>{
      if(!answers.some(answer=>answer.join(',')===slots.join(','))){status.textContent=r.hint;return;}
      done=true;paint();status.textContent='Получилось!';narrator?.speak('Получилось!');
      nav.replaceChildren(button('Дальше',()=>next([...slots]),true));
    },true));
  }
  paint();return {play,dispose};
}
