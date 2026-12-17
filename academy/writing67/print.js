import {commandText} from './activities.js';
import {el,filledCells,gridLines,paintSurface,pieceArt,sampleView,sheet,svg,labelPoint} from './graphics.js';

function image(spec){
  const area=sheet('Печатный образец задания');
  if(spec.type==='grid'){
    gridLines(area,spec.cols,spec.rows);
    if(spec.mirror)filledCells(area,spec,spec.matrix.map(row=>row.map((v,i)=>i<spec.cols/2?v:'')));
    if(spec.highlight)filledCells(area,spec,spec.matrix,{dim:true});
    return area;
  }
  if(spec.type==='tap'){
    spec.points.forEach((point,i)=>labelPoint(area,point,i+1));
    return area;
  }
  if(spec.type==='mosaic'){
    spec.pieces.forEach(piece=>area.append(pieceArt(piece,{ghost:true})));
    return area;
  }
  paintSurface(area,spec,{print:true});
  if(spec.type==='free'||spec.type==='rule')area.prepend(svg('rect',{x:40,y:38,width:560,height:354,rx:14,fill:'none',stroke:'#c5c6cb','stroke-width':2}));
  return area;
}
const boards=spec=>spec.type==='steps'?spec.parts.flatMap(boards):['hand','order'].includes(spec.type)?[]:[spec];
export function canPrint(spec){return boards(spec).length>0;}
function panel(spec){
  const block=el('section','wm-print-exercise');
  block.append(el('h3','',spec.prompt));
  if(spec.moves)block.append(el('p','wm-print-commands',spec.moves.map(commandText).join(' · ')));
  if(spec.sample){
    const show=spec.type==='grid'?sheet('Цветовой образец'):sampleView(spec.sample);
    if(spec.type==='grid'){gridLines(show,spec.cols,spec.rows);filledCells(show,spec,spec.matrix);}
    show.classList.add('wm-print-reference');
    block.append(show);
  }
  block.append(image(spec));
  return block;
}
export function printSheets(title,exercises){
  document.querySelector('.wm-print-sheet')?.remove();
  const view=el('main','wm-print-sheet');
  view.append(el('p','','Академия Луми · Подготовка руки к письму'),el('h1','',title));
  for(const spec of exercises.flatMap(boards))view.append(panel(spec));
  document.body.append(view);
  const cleanup=()=>view.remove();
  window.addEventListener('afterprint',cleanup,{once:true});
  window.print();
}
export function printIndex(root,course,back){
  const panel=el('section','academy-frame wm-print-index');
  const returnTo=el('a','academy-button','Назад к книге мастеров');returnTo.href=back;
  panel.append(el('h2','','Печатные задания A4'),returnTo);
  course.modules.forEach(module=>{
    const section=el('section','wm-print-module');
    section.append(el('h3','',module.title));
    for(const lesson of module.lessons){
      const tasks=lesson.practice.filter(canPrint);
      const lessonBox=el('details','wm-print-lesson');
      lessonBox.append(el('summary','',lesson.title));
      for(const [i,task] of lesson.practice.entries()){
        if(!canPrint(task))continue;
        const btn=el('button','lesson-secondary','A4 · '+(i+1)+' · '+task.prompt);
        btn.type='button';btn.addEventListener('click',()=>printSheets(lesson.title,[task]));
        lessonBox.append(btn);
      }
      if(tasks.length)section.append(lessonBox);
    }
    panel.append(section);
  });
  root.replaceChildren(panel);
}
