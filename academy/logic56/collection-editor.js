import {button,el,svg} from '../writing/ui.js';
import {illustration} from './art.js';
import {exportArtwork,printArtwork} from './project-export.js';
import {saveProject} from './projects.js';

export const collectionItems=[
  {label:'Яблоко',art:'apple'},{label:'Груша',art:'pear'},{label:'Слива',art:'plum'},
  {label:'Чашка',art:'cup'},{label:'Миска',art:'bowl'},{label:'Тарелка',art:'plate'},
  {label:'Автобус',art:'bus'},{label:'Корабль',art:'ship'},{label:'Самолёт',art:'airplane'},
  {label:'Шапка',art:'winter-hat'},{label:'Футболка',art:'summer-shirt'},{label:'Пальто',art:'winter-coat'},
];
export function mountCollection(host,{initial,onSaved}={}){
  const area=el('section','relic-board'),stage=el('div','relic-play'),feedback=el('p','relic-feedback');
  area.append(stage,feedback);host.append(area);
  let id=initial?.id,selected=initial?[...initial.items]:[],title=initial?.title??'';
  function draw(){
    const art=svg('svg',{viewBox:'0 0 600 380'});
    art.append(svg('rect',{width:600,height:380,fill:'#fff9e4'}));
    for(const [index,item] of selected.entries()){
      const icon=illustration(collectionItems[item]);
      icon.setAttribute('x',(index%4)*150+22);
      icon.setAttribute('y',Math.floor(index/4)*120+24);
      icon.setAttribute('width',106);icon.setAttribute('height',105);
      art.append(icon);
    }
    return art;
  }
  function render(){
    stage.replaceChildren();
    const choices=el('div','relic-options'),shelf=el('div','relic-options relic-program');
    collectionItems.forEach((item,index)=>{
      const b=button('',()=>{
        selected=selected.includes(index)?selected.filter(id=>id!==index):[...selected,index];render();
      });b.className='relic-tile';b.setAttribute('aria-pressed',String(selected.includes(index)));
      b.append(illustration(item),el('span','',item.label));choices.append(b);
    });
    selected.forEach(index=>{
      const item=collectionItems[index],node=button('',()=>{selected=selected.filter(id=>id!==index);render();});
      node.className='relic-tile';node.append(illustration(item));node.setAttribute('aria-label','Убрать: '+item.label);shelf.append(node);
    });
    const label=el('label','relic-project-label','Название коллекции'),input=el('input');input.value=title;input.maxLength=60;
    input.addEventListener('input',()=>{title=input.value;});label.append(input);
    const nav=el('div','lesson-actions');
    nav.append(button('Сохранить коллекцию',async()=>{
      const entry={id:id??crypto.randomUUID(),type:'collection',title:title.trim()||'Моя коллекция',items:[...selected],updated:Date.now()};
      try{await saveProject(entry);id=entry.id;feedback.textContent='Коллекция сохранена.';onSaved?.(entry);}
      catch{feedback.textContent='Сохранение недоступно.';}
    }),button('Скачать PNG',()=>exportArtwork(draw(),'lumi-collection.png').catch(()=>{feedback.textContent='Экспорт недоступен.';})),
    button('Печать',()=>printArtwork(draw()).catch(()=>{feedback.textContent='Печать недоступна.';})));
    stage.append(choices,shelf,label,nav);
  }
  render();return {dispose(){}};
}
