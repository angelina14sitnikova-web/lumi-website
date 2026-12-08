import {button,el} from '../writing/ui.js';
import {caption,picture} from '../speech/art.js';
const art=(value,label)=>{const n=el('span','golden-icon');n.append(picture(value));n.setAttribute('role','img');n.setAttribute('aria-label',label??caption(value));return n;};
function play(voice,values,status){if(!voice)return;void voice.play(values).catch(()=>{status.textContent='Предложите взрослому прочитать фразу вслух.';});}
const optionsRow=()=>el('div','golden-options');
export function mountGoldenActivity(host,round,next,{voice}={}){
 const panel=el('section','golden-activity ym-hide-content');
 const surface=el('div');const status=el('p','speech-status');status.setAttribute('role','status');
 const tools=el('div','lesson-actions');
 const proceed=button('Продолжить',()=>next('continue'),true);proceed.hidden=true;
 const support=el('details','speech-adult');support.append(el('summary','','Подсказка взрослому'),el('p','',round.adultPrompt));
 tools.append(button('Послушать инструкцию',()=>play(voice,[round.instructionText],status)),proceed);
 panel.append(el('p','speech-instruction',round.instructionText),surface,status,support,tools);host.replaceChildren(panel);
 if(round.responseMode==='branch'){
  const trail=el('ol','golden-conversation');panel.insertBefore(trail,surface);
  function step(id){
   voice?.stop();const node=round.nodes[id];surface.replaceChildren();proceed.hidden=Boolean(node.choices?.length);
   const line=el('div','golden-dialogue-line');line.append(art(node.art??round.context??'rabbit'),el('p','',node.text));
   line.append(button('Послушать героя',()=>play(voice,[node.text],status)));surface.append(line);
   const choices=optionsRow();
   for(const option of node.choices??[]){
    const control=button('',()=>{trail.append(el('li','',option.text));step(option.next);});control.dataset.branch=option.next;
    control.append(art(option.art??'voice'),el('span','',option.text));choices.append(control);
   }
   if(choices.childElementCount){surface.append(choices,button('Послушать варианты',()=>play(voice,node.choices.map(option=>option.text),status)));}
   else status.textContent='Беседа завершена. Можно ответить герою своими словами.';
  }
  tools.prepend(button('Начать разговор заново',()=>{trail.replaceChildren();status.textContent='';step('start');}));step('start');
 }else{
  let groups=round.groups.map(group=>({...group}));
  const chosen=new Map();const sketch=el('div','golden-outline');
  const spoken=button('Я закончил рассказ',async()=>{
   if(round.studio){
    spoken.disabled=true;
    try{
     const {bookStore}=await import('../speech67/studio.js');
     const projects=await bookStore.all();
     if(!projects.some(book=>book.pages.some(page=>page.entities.length||page.text.trim()))){
      status.textContent='Сначала создай и сохрани книгу с иллюстрацией в студии.';
      return;
     }
    }catch{status.textContent='Браузер не открыл библиотеку. Попробуй снова.';return;}
    finally{spoken.disabled=false;}
   }
   if(round.planValidation){
    const target=chosen.get('target')?.label;
    const constraints=round.planValidation[target];
    if(!constraints||groups.some(group=>group.id!=='target'&&chosen.has(group.id)&&!constraints[group.id]?.includes(chosen.get(group.id).label))){
     status.textContent='Проверь, подходят ли подсказки к выбранному предмету.';
     return;
    }
   }
   status.textContent='Устная часть завершена. Можно продолжать.';
   proceed.hidden=false;
  },true);
  tools.prepend(spoken,button('Послушать пример',()=>play(voice,[round.speechModel],status)));
  if(round.studio){
   const studio=el('a','academy-button',round.studio.label);
   studio.href=round.studio.url;studio.target='_blank';studio.rel='noopener';
   tools.append(studio);
  }
  function draw(){
   surface.replaceChildren();
   if(round.context)surface.append(art(round.context));
   for(const [index,group] of groups.entries()){
    const field=el('fieldset');field.append(el('legend','',group.label));
    const bank=optionsRow();
    for(const entry of group.options){
     const control=button('',()=>{chosen.set(group.id,entry);proceed.hidden=true;draw();surface.querySelector(`[data-option="${group.id}-${group.options.indexOf(entry)}"]`)?.focus();});
     control.dataset.option=`${group.id}-${group.options.indexOf(entry)}`;control.setAttribute('aria-pressed',String(chosen.get(group.id)===entry));
     control.append(art(entry.art),el('span','',entry.label));bank.append(control);
    }
    field.append(bank);
    if(round.minSelections&&voice)field.append(button('Послушать варианты',()=>play(voice,group.options.map(option=>option.label),status)));
    if(round.reorder){
     const move=delta=>{const target=index+delta;if(target<0||target>=groups.length)return;[groups[index],groups[target]]=[groups[target],groups[index]];draw();};
     const prev=button('Раньше',()=>move(-1)),after=button('Позже',()=>move(1));prev.disabled=index===0;after.disabled=index===groups.length-1;
     field.append(prev,after);
    }
    if(group.name){const label=el('label','','Вымышленное имя');const input=el('input','ym-disable-keys');input.maxLength=35;input.value=group.written??'';input.addEventListener('input',()=>{group.written=input.value;});label.append(input);field.append(label);}
    surface.append(field);
   }
   sketch.replaceChildren(...groups.flatMap(group=>chosen.has(group.id)?[art(chosen.get(group.id).art,chosen.get(group.id).label)]:[]));
   spoken.disabled=groups.filter(group=>chosen.has(group.id)).length<Math.min(groups.length,round.minSelections??0);
   surface.append(sketch);
  }
  let short=false;
  tools.prepend(button('Короткий план',()=>{short=!short;groups=short?round.groups.slice(0,Math.min(3,round.groups.length)):round.groups.map(group=>({...group}));draw();}));
  draw();
 }
 return {dispose(){voice?.stop();}};
}
