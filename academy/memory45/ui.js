import {el} from '../writing/ui.js';
import {graphic,styles} from '../logic/ui.js';

export function theme(){
 styles();
 if(document.querySelector('[data-memory45-style]'))return;
 const css=el('link');
 css.dataset.memory45Style='';css.rel='stylesheet';css.href=new URL('style.css',import.meta.url);
 document.head.append(css);
}
export function hero(module,index){
 const panel=el('div','logic-hero');
 panel.append(graphic(module.cover),graphic(new URL('media/lumi-'+index+'.webp',import.meta.url),'Луми'));
 const friend=graphic(new URL('media/guide-'+index+'.webp',import.meta.url));
 friend.className='memory45-guide';
 panel.append(friend,el('p','',module.location));
 return panel;
}
