import {el,button} from '../writing/ui.js';
export function style56(){
 if(document.querySelector('[data-pen-style]'))return;
 for(const href of ['../writing/writing.css','./style.css']){
  const sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL(href,import.meta.url);sheet.dataset.penStyle='';document.head.append(sheet);
 }
}
export function nav(...content){const item=el('nav','write-controls');item.append(...content);return item;}
export function link(text,href){const a=el('a','academy-button',text);a.href=href;return a;}
export function graphic(src,alt=''){const node=el('img');node.src=src;node.alt=alt;node.loading='lazy';return node;}
export function locationArt(module,world){
 const view=el('figure','pen-location');
 view.append(graphic(module.cover),graphic('writing56/media/lumi-'+world+'.webp','Луми'),graphic(module.guideArt,module.guide),
  el('figcaption','',module.location+' · '+module.guide));
 return view;
}
export function zoomButton(area){
 const buttonNode=button('Увеличить поле',()=>{
  const active=area.classList.toggle('pen-zoom');
  buttonNode.textContent=active?'Обычный размер':'Увеличить поле';
 });
 return buttonNode;
}
