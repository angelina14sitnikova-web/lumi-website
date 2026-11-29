import {startListeningLesson} from '../literacy/lesson.js';
import {button,el} from '../writing/ui.js';
import {openMaterials} from './materials.js';

export async function startCrystalLesson(options){
 const {root,lesson}=options;
 try {
  const materials=await openMaterials(lesson.world);
  const asset=name=>new URL('./media/'+name,import.meta.url).href;
  startListeningLesson({...options,materials:{...materials,
   medal:asset('medal-'+lesson.world+'.svg'),crystal:asset('crystal-'+lesson.world+'.svg'),
  }});
 } catch {
  const pane=el('section','lesson-step');
  pane.append(el('p','','Звуки урока пока не загрузились. Проверьте соединение и попробуйте ещё раз.'),
   button('Загрузить звуки',()=>void startCrystalLesson(options),true));
  root.replaceChildren(pane);
 }
}
