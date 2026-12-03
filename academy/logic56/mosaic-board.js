import {el,button,svg} from '../writing/ui.js';
import {artUrl} from './art.js';
import {polygon,turn} from './geometry.js';
const tones=['#478c8a','#df9154','#765fa8','#b44966','#d0a83b'];
const add=(host,className)=>{const node=el('div',className);host.append(node);return node;};
const makeButton=(label,action,id)=>{const n=button(label,action);n.dataset.choice=id;return n;};
function partSvg(source,index,columns,rows){
 const x=index%columns,y=Math.floor(index/columns),w=240/columns,h=180/rows;
 const node=svg('svg',{viewBox:[x*w,y*h,w,h].join(' '),'aria-hidden':'true'});
 node.append(svg('image',{href:artUrl(source),x:0,y:0,width:240,height:180,preserveAspectRatio:'none'}));
 return node;
}
function pieces(host,round){
 let selected=null,order=Array.from({length:round.columns*round.rows},(_,i)=>round.fixed?.includes(i)?i:null);
 const optionIds=(round.tray??order.map((_,i)=>i)).slice().reverse();
 const render=()=>{
  host.replaceChildren();
  if(round.showSample){const n=el('img','l56-puzzle-sample');n.src=artUrl(round.source);n.alt='Целая картина';host.append(n);}
  const board=add(host,'l56-grid l56-puzzle');board.style.setProperty('--columns',round.columns);
  const tray=add(host,'l56-row');
  order.forEach((value,i)=>{
   const place=()=>{
    if(round.fixed?.includes(i))return;
    if(selected!=null){const former=order.indexOf(selected);if(former>=0&&!round.fixed?.includes(former))order[former]=null;order[i]=selected;selected=null;}
    else if(value!=null){selected=value;order[i]=null;}
    render();
   };
   const n=makeButton(value==null?'Пустое место '+(i+1):'Фрагмент '+(value+1),place,'slot-'+i);
   if(value!=null){n.textContent='';n.append(partSvg(round.source,value,round.columns,round.rows));}
   else n.classList.add('l56-hole');
   n.addEventListener('dragover',event=>event.preventDefault());
   n.addEventListener('drop',event=>{event.preventDefault();place();});
   board.append(n);
  });
  for(const id of optionIds){
   if(order.some((value,position)=>id===value&&!round.fixed?.includes(position)))continue;
   const n=makeButton('Фрагмент '+(id+1),()=>{selected=id;render();},'piece-'+id);
   n.setAttribute('aria-label','Фрагмент '+(id+1));n.textContent='';
   n.append(partSvg(round.source,id,round.columns,round.rows));n.classList.add('l56-card');
   n.setAttribute('aria-pressed',String(selected===id));n.draggable=true;
   n.addEventListener('dragstart',event=>{selected=id;event.dataTransfer.setData('text/plain',String(id));});
   tray.append(n);
  }
  host.append(button('Показать контур',()=>board.classList.toggle('l56-puzzle-hint')));
  board.style.setProperty('--puzzle-image','url("'+artUrl(round.source)+'")');
 };
 render();
 return {value:()=>order.slice(),demonstrate(value){order=value.slice();render();}};
}
function composition(host,r,onSave){
 let parts=r.parts.map(()=>null),selected=0,angle=0;
 const history=[];
 function change(next,index=selected){history.push(structuredClone(parts));parts[index]=next;render();}
 const glyph=(vertices,fill)=>svg('polygon',{points:vertices.map(pt=>pt.join(',')).join(' '),fill,stroke:'#2a4057','stroke-width':.025});
 function render(){
  host.replaceChildren();
  const field=svg('svg',{viewBox:'0 0 '+r.width+' '+r.height,'aria-label':'Поле силуэта'});
  field.classList.add('l56-compose-field');
  for(const part of r.target??[])field.append(glyph(polygon(part.kind,part.angle,part.x,part.y),'#eadbc2'));
  parts.forEach((part,i)=>{if(part)field.append(glyph(polygon(part.kind,part.angle,part.x,part.y),tones[i%tones.length]));});
  host.append(field);
  const tray=add(host,'l56-row');
  r.parts.forEach((kind,i)=>{
   const n=makeButton('Деталь '+(i+1),()=>{selected=i;angle=parts[i]?.angle??0;render();},'shape-'+i);
   n.classList.add('l56-card');n.setAttribute('aria-pressed',String(i===selected));
   const shape=svg('svg',{viewBox:'-.13 -.13 2.26 2.26','aria-hidden':'true'});
   shape.append(glyph(polygon(kind,i===selected?angle:parts[i]?.angle??0),tones[i%tones.length]));n.prepend(shape);tray.append(n);
  });
  const targets=add(host,'l56-grid');targets.style.setProperty('--columns',r.width);
  for(let y=0;y<r.height;y++)for(let x=0;x<r.width;x++){
   const n=makeButton('Позиция '+(x+1)+', '+(y+1),()=>change({kind:r.parts[selected],angle,x,y}),'position-'+x+'-'+y);
   n.classList.add('l56-card');n.append(el('span','l56-glyph','·'));targets.append(n);
  }
  const controls=add(host,'lesson-actions');
  controls.append(button('Повернуть на четверть',()=>{
   angle=turn(angle);const exists=parts[selected];if(exists)change({...exists,angle});else render();
  }),button('Убрать деталь',()=>change(null)),button('Отменить действие',()=>{
   if(!history.length)return;parts=history.pop();angle=parts[selected]?.angle??0;render();
  }));
  if(onSave)controls.append(button('Сохранить композицию',()=>onSave('composition',{round:r,parts})));
 }
 render();
 return {value:()=>parts.slice(),demonstrate(value){parts=structuredClone(value);render();}};
}
function rotation(host,r){
 let selected=null;
 const make=(angle,mirror=false)=>{
  const node=svg('svg',{viewBox:'-.12 -.12 1.24 1.24','aria-hidden':'true'});
  node.append(svg('polygon',{points:polygon(r.figure,angle,0,0,mirror).map(v=>v.join(',')).join(' '),fill:'#478c8a',stroke:'#27384b','stroke-width':.036}));
  return node;
 };
 const original=make(r.initialAngle),tray=add(host,'l56-row'),options=add(host,'l56-row');
 tray.append(original);
 const controls=[];
 for(const [index,option] of r.variants.entries()){
  const n=makeButton('Положение '+(index+1),()=>{
   selected=option;controls.forEach((entry,i)=>entry.setAttribute('aria-pressed',String(i===index)));
  },'rotation-'+index);
  controls.push(n);n.classList.add('l56-card');n.prepend(make(option.angle,option.mirror));options.append(n);
 }
 host.append(button('Повернуть и сравнить',()=>{
  tray.replaceChildren(make((r.initialAngle+r.quarters)%4));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)tray.firstChild.animate([
   {transform:'rotate(-'+r.quarters*90+'deg)'},{transform:'rotate(0)'}],{duration:420});
 }));
 return {value:()=>selected,demonstrate(value){selected=value;tray.replaceChildren(make(value.angle));}};
}
export const mountMosaic=(host,round,save)=>round.validationRule==='puzzle'?pieces(host,round):
 round.validationRule==='composition'?composition(host,round,save):rotation(host,round);
