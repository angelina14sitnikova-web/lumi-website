import {el} from '../writing/ui.js';
import {graphic,styles} from '../logic/ui.js';

export const adult='Если озвучка недоступна, попроси взрослого прочитать инструкцию. Для музыкальных заданий понадобится звук.';
export function harborStyle(){
 styles();
 if(document.querySelector('[data-harbor-style]'))return;
 const sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL('./course.css',import.meta.url);sheet.dataset.harborStyle='';
 document.head.append(sheet);
}
export function cover(module,world){
 const hero=el('figure','harbor-hero');
 hero.append(graphic(module.cover),graphic('memory56/media/lumi-'+world+'.webp','Луми'),
  graphic(module.guideArt,module.guide),el('figcaption','',module.location+' · '+module.guide));
 return hero;
}
