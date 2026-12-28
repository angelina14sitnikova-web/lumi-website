export {el,svg} from '../academy/writing/ui.js';
import {el,svg} from '../academy/writing/ui.js';
import {art} from './art/shapes.js';
export const button=(label,action,main=false)=>{
 const b=el('button',main?'ws-button primary':'ws-button',label);b.type='button';b.onclick=action;return b;
};
export function link(label,href,main=false){
 const a=el('a',main?'ws-button primary':'ws-button',label);a.href=href;return a;
}
export function readyImage(src,alt='',css=''){
 const picture=el('img',css);picture.alt=alt;picture.src=src;picture.decoding='async';return picture;
}
export function row(...children){const d=el('div','ws-row');d.append(...children);return d;}
export function group(label,...children){
 const box=el('details','ws-group');box.open=true;
 box.append(el('summary','',label),...children);return box;
}
export const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
export function say(text,id,src){
 const p=el('div','ws-speech');p.dataset.audioId=id;
 p.append(readyImage('enchanted-library/assets/lumi-reading.png','Луми'),el('p','',text));
 if(src){const audio=el('audio');audio.src=src;audio.controls=true;audio.preload='none';p.append(audio);}
 return p;
}
export function vector(scene,{outline=false,whole=false}={}){
 const node=svg('svg',{viewBox:whole?'0 0 640 430':'0 0 100 100',role:'presentation'});
 const records=whole?scene:[{id:scene,x:50,y:50,s:100}];
 for(const item of records){
  const g=svg('g',{transform:`translate(${item.x} ${item.y}) rotate(${item.angle??0}) scale(${item.s/100}) translate(-50 -50)`});
  for(const part of art[item.id]??[]){
   g.append(svg('path',{d:part.d,stroke:outline?'#4c4055':'#785a77','stroke-width':outline?2.1:1.75,
    fill:part.c===null?'none':outline?'white':item.tint??part.c,transform:part.angle?`rotate(${part.angle} 50 50)`:'', 'stroke-linecap':'round','stroke-linejoin':'round'}));
  }
  node.append(g);
 }
 return node;
}
export function download(blob,name){
 const uri=URL.createObjectURL(blob),a=el('a');a.href=uri;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(uri),45000);
}
export function printImage(blob,label='Рисунок'){
 const uri=URL.createObjectURL(blob),frame=el('iframe','ws-print-frame');frame.title=label;
 document.body.append(frame);
 const doc=frame.contentDocument;doc.body.style.margin='0';
 const image=doc.createElement('img');image.alt=label;image.style.cssText='max-width:100%;max-height:270mm;display:block;margin:auto';
 doc.body.append(image);
 image.onload=()=>{frame.contentWindow.focus();frame.contentWindow.print();};
 image.src=uri;
 frame.contentWindow.addEventListener('afterprint',()=>{frame.remove();URL.revokeObjectURL(uri);},{once:true});
}
