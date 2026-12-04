import {answerFor} from '../../memory56/model.js';
export const entry=(id,art,props={})=>({id,art,...props});
export function shuffled(list,seed=1){
 const copy=[...list];let p=seed>>>0;
 for(let i=copy.length-1;i>0;i--){
  p=(Math.imul(p,1664525)+1013904223)>>>0;
  const j=Math.floor((p/4294967296)*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
export const r=(type,mode,prompt,fields={})=>({type,mode,prompt,hint:'Попробуй ещё раз. Можно повторить показ или прослушивание.',...fields});
export const task=(...rounds)=>rounds;
export const scene=(text,example)=>({text,example});
export function lesson(module,index,goal,scenes,tasks){
 const id='memory-56-lesson-'+module+'-'+index;
 return [id,{format:'memory56',world:module,goal,scenes:scenes.map((item,i)=>({...item,id:id+'-scene-'+(i+1)})),
 practice:tasks.map((rounds,j)=>{
  const taskId=id+'-exercise-'+(j+1);
  const first=rounds[0];
  const phases=rounds.map((game,k)=>{
   const targets=answerFor(game);
   return {...game,id:taskId+'-'+(k+1),goal,instructionText:game.prompt,narrationText:game.prompt,
    audioSrc:'memory56/media/voice-'+module+'-'+index+'.mp3',
    visualAssets:game.objects?.map(item=>item.art)??game.options??game.sample??[],
    targetObjects:targets,distractors:(game.objects?.map(x=>x.id)??game.options??[]).filter(x=>!targets.includes(x)),
    presentationOrder:game.clips??game.sample??game.route??[],
    presentationMode:game.mode,exposureMode:game.study?'self-paced':'continuous',
    delayDuration:game.delay??0,acceptedAnswers:targets,validationRule:game.mode,
    difficulty:j+1,responseMode:game.mode,requiresAdult:Boolean(game.retell),
   };
  });
  return {id:taskId,kind:'memory56',type:first.type,goal,instructionText:first.prompt,narrationText:first.prompt,
   audioSrc:phases[0].audioSrc,visualAssets:phases.map(game=>game.visualAssets),objects:phases.map(game=>game.objects??[]),
   targetObjects:phases.map(game=>game.targetObjects),distractors:phases.map(game=>game.distractors),
   presentationOrder:phases.map(game=>game.presentationOrder),presentationMode:first.mode,
   exposureMode:phases[0].exposureMode,delayDuration:phases[0].delayDuration,acceptedAnswers:phases.map(game=>game.acceptedAnswers),
   validationRule:phases.map(game=>game.validationRule),difficulty:j+1,hint:first.hint,responseMode:first.mode,
   requiresAdult:phases.some(game=>game.requiresAdult),rounds:phases};
 })}];
}
export const colors={red:'Красный',blue:'Синий',gold:'Жёлтый',mint:'Зелёный',rose:'Розовый',purple:'Сиреневый',cream:'Молочный'};
export const shapes={circle:'Круг',square:'Квадрат',triangle:'Треугольник',oval:'Овал'};
export const sizes={small:'Маленький',big:'Большой',medium:'Средний'};
export const patterns={dots:'В крапинку',stripes:'В полоску',plain:'Без узора'};
export const propertyLabels={color:colors,shape:shapes,size:sizes,pattern:patterns};
export function gems(count,seed=1){
 const pool=Object.keys(colors).slice(0,4).flatMap(color=>Object.keys(shapes).slice(0,3)
  .flatMap(shape=>['small','big'].flatMap(size=>['plain','stripes','dots'].map(pattern=>({color,shape,size,pattern})))));
 return shuffled(pool,seed).slice(0,count).map((properties,i)=>entry('gem'+i,'shape',properties));
}
export function search(prompt,objects,rules,extra={}){
 return r('visualSearch','search',prompt,{objects,rules,...extra});
}
export function compared(prompt,before,after,count,extra={}){
 return r('pictureComparison','compare',prompt,{before,after,count,...extra});
}
export function setMemory(prompt,sample,options,extra={}){
 return r('visualSetMemory','recall',prompt,{sample,options,solution:sample,study:true,...extra});
}
export function ordered(prompt,sample,options=[...new Set(sample)].reverse(),extra={}){
 return r('pictureSequenceMemory','recall',prompt,{sample,options,solution:sample,study:true,ordered:true,sequential:true,...extra});
}
export function layout(prompt,sample,columns,extra={}){
 return r('visualSpatialMemory','place',prompt,{sample,columns,options:[...new Set(sample.filter(Boolean))],study:true,...extra});
}
