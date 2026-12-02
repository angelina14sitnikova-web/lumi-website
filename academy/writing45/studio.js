import {inkBoard} from '../writing/ink.js';
import {handBoard} from '../writing/hand.js';
import {makeGallery,readDrawing} from '../writing/gallery.js';
import {installDrawingExport} from '../writing/export.js';
import {unlockedPaints} from '../writing/paints.js';
import {button,el} from '../writing/ui.js';
import {programUrl} from '../course-model.js';
import {free} from '../data/writing45/kit.js';
import {spatialBoard} from './map.js';

export const modes45=[
  ['warmup','Пальчиковая разминка',1,1,1],
  ['lines','Мастерская прямых линий',2,1,2],
  ['strokes','Волшебные штрихи',2,3,3],
  ['curves','Сад плавных узоров',3,1,2],
  ['shapes','Обведение фигур',4,2,1],
  ['pictures','Незаконченные картинки',4,5,5],
  ['trails','Графические дорожки',6,3,4],
  ['maps','Волшебный картограф',5,5,4],
  ['decor','Декоративная мастерская',6,2,5],
  ['art','Свободное рисование'],
];
export const studioUrl=(mode='art')=>`writing-studio.html?course=writing-4-5&mode=${mode}`;
export const modeForWorld=['warmup','trails','curves','shapes','maps','art'];

export function mountStudio45(root,course){
  document.querySelector('#writing-studio h1').textContent='Художественная мастерская';
  document.querySelector('#writing-studio .academy-return').href=programUrl(course);
  const studio=el('section','write-studio'), menu=el('nav','write-studio-modes');
  menu.setAttribute('aria-label','Режимы мастерской');
  const status=el('p','write-feedback');status.setAttribute('role','status');
  const gallery=makeGallery({course:course.id,open:async id=>{
    try{const item=await readDrawing(id);if(item?.course===course.id){select('art',item);studio.scrollIntoView({block:'start'});}}
    catch{status.textContent='Не удалось открыть сохранённый рисунок.';}
  }});
  gallery.view.id='my-masterpieces';
  const galleryLink=el('a','academy-button','Мои шедевры');galleryLink.href='#my-masterpieces';
  const title=el('h2');
  const board=el('div');studio.append(title,board);
  root.append(menu,galleryLink,studio,status,gallery.view);
  const buttons=new Map();let view;
  function select(key,file){
    const mode=modes45.find(entry=>entry[0]===key)??modes45.at(-1);
    view?.destroy?.();board.replaceChildren();status.textContent='';
    for(const [id,control] of buttons)control.setAttribute('aria-pressed',String(id===mode[0]));
    title.textContent=mode[1];
    const [, ,m,l,e]=mode;
    const task=m?course.modules[m-1].lessons[l-1].practice[e-1]:null;
    const spec=task?.rounds[0]??free();
    const finish=()=>{status.textContent=spec.kind==='hand'?'Разминка завершена.':'Получилось! Можно продолжить в своём темпе.';};
    if(task)board.append(el('p','write-prompt',task.instruction));
    if(file){
      view=inkBoard(free({items:file.items,outlines:file.outlines,paper:file.paper,insertedCount:(file.items?.length??0)-(file.baseItems??0),extraColors:unlockedPaints(course)}),{
        strokes:file.strokes,exportControls:ctx=>installDrawingExport(ctx,{...file,course:course.id,onSave:gallery.show}),
      });
    }else if(spec.kind==='hand')view=handBoard(spec,{finish});
    else if(spec.kind==='spatial')view=spatialBoard(spec,{finish});
    else{
      view=inkBoard({...spec,extraColors:unlockedPaints(course)},{
        finish:spec.mode==='free'?undefined:finish,
        exportControls:ctx=>installDrawingExport(ctx,{course:course.id,items:spec.items,baseItems:spec.items?.length??0,outlines:spec.outlines,onSave:gallery.show}),
      });
    }
    board.append(view.view,button('Начать заново',()=>select(key)));
  }
  for(const [key,label] of modes45){const item=button(label,()=>select(key));buttons.set(key,item);menu.append(item);}
  select(new URLSearchParams(location.search).get('mode')??'art');
  void gallery.show();
}
