import {worlds} from '../data/logic34/builders.js';
import {icon} from './art.js';
import {el} from '../writing/ui.js';

export function styles(){
 if(document.querySelector('[data-logic-styles]'))return;
 const link=el('link');
 link.rel='stylesheet';link.href=new URL('logic.css',import.meta.url);link.dataset.logicStyles='';
 document.head.append(link);
}
export function link(text,href){
 const n=el('a','academy-button',text);n.href=href;return n;
}
export function graphic(src,alt=''){
 const img=el('img');img.src=src;img.alt=alt;return img;
}
export function hero(world,module,pose=world){
 const n=el('div','logic-hero');
 const original=new URL('../../images/lumi-transparent.png',import.meta.url);
 const lumi=graphic(module?new URL('../logic45/media/lumi-'+pose+'.webp',import.meta.url):original,'Луми');
 if(module)lumi.addEventListener('error',()=>{lumi.src=original;},{once:true});
 n.append(graphic(module?.cover??new URL('./media/world-'+world+'.webp',import.meta.url)),lumi);
 if(module){
  const guide=graphic(new URL('../logic45/media/guide-'+world+'.webp',import.meta.url));
  guide.className='logic45-guide';
  n.append(guide);
 }
 const prop=el('span','logic-hero-prop');
 const tools=['image','block','butterfly','shape','part','train','bridge','verify'];
 if(!module){prop.append(icon(tools[world-1]));n.append(prop);}
 const location=module?.location??worlds[world-1];
 if(location)n.append(el('p','',location));
 return n;
}
