import {inkBoard} from '../writing/ink.js';
import {handBoard} from '../writing/hand.js';
import {spatialBoard} from '../writing45/map.js';
import {tileBoard,sequenceBoard} from './tiles.js';
import {continuation56,maze56,trace56} from './check.js';
import {button,el} from '../writing/ui.js';
import {zoomButton} from './ui.js';
import {studioBoard} from './studio-board.js';
import {congratulations} from './text.js';
export function board56(spec,settings={}){
 const params={...settings,example:settings.example??false};
 if(spec.kind==='stages')return staged(spec,params);
 if(spec.kind==='sequence')return sequenceBoard(spec,params);
 if(spec.kind==='sort'||spec.kind==='tiles')return tileBoard(spec,params);
 if(spec.kind==='hand')return handBoard(spec,params);
 if(spec.kind==='spatial')return spatialBoard({...spec,pen56:true},params);
 if(spec.mode==='free'&&!params.example)return studioBoard(spec,params);
 const {audio}=settings;
 const view=inkBoard({...spec,pen56:true,traceCheck:trace56,routeCheck:maze56,nextPoint:continuation56},params);
 const support=view.view.querySelector('.write-toolbar');
 support.append(zoomButton(view.view));
 if(audio&&!settings.example)support.append(button('Подсказка голосом',()=>{void audio.play(spec.hint);}));
 return view;
}
function staged(spec,settings){
 const view=el('section','pen-steps'),host=el('div'),label=el('p','write-status'),bars=el('div','write-controls');
 let index=settings.strokes?.[0]?.stage??0,completed=settings.strokes?.[0]?.completed??[],board,finished=false;
 view.append(label,bars,host);
 function show(){
  board?.destroy();host.replaceChildren();bars.replaceChildren();finished=false;
  const step=spec.steps[index],final=index===spec.steps.length-1;
  label.textContent='Шаг '+(index+1)+' из '+spec.steps.length+' · '+step.prompt;
  if(settings.audio)bars.append(settings.audio.tools(step.prompt));
  const advance=button(final?'Завершить рисунок':'Следующий шаг',()=>{
   if(!finished)return;
   if(final){void settings.audio?.play(congratulations);settings.finish?.();advance.disabled=true;}
   else{
    completed=[...completed,...current];index++;
    settings.onChange?.([{stage:index,completed,current:[]}]);show();
   }
  },true);
  advance.hidden=true;
  let current=index===(settings.strokes?.[0]?.stage??0)?settings.strokes?.[0]?.current??[]:[];
  board=board56({...step,outlines:[...(step.outlines??[]),...completed.map(s=>s.points)]},{
   ...settings,strokes:current,onChange(strokes){
    current=strokes;settings.onChange?.([{stage:index,completed,current}]);
   },
   finish(){finished=true;advance.hidden=false;},
   resetResult(){finished=false;advance.hidden=true;settings.resetResult?.();},
  });
  host.append(board.view,advance);
 }
 show();
 return {view,destroy(){board?.destroy();}};
}
