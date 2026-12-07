import {lesson,scene,task,r,search,layout,entry as object,shuffled,ordered,setMemory,compared} from './build.js';
import {picture} from './island.js';
export {r,search,layout,object,shuffled,ordered,setMemory};
export function moduleOf(number,rows){
 return Object.fromEntries(rows.map(([goal,examples,games],index)=>lesson(number,index+1,goal,
  examples.map(([text,round])=>scene(text,round)),games.map(game=>task(...(Array.isArray(game)?game:[game]))))));
}
export const arr=(prompt,items,columns,study=true,extra={})=>layout(prompt,items,columns,{
 study,type:study?'visualSpatialMemory':extra.preset?'selfChecking':'taskCompletion',
 options:[...new Set(items.filter(Boolean).concat(extra.other??[]))],...extra,
});
export const action=(verb,object,destination)=>({verb,object,destination});
export function perform(prompt,steps,options={}){
 return r(options.type??'taskCompletion','actions',prompt,{steps,
  options:[...new Set(steps.map(step=>step.object).concat(options.extra??[]))],
  destinations:[...new Set(steps.map(step=>step.destination).filter(Boolean))],
  placementVerb:options.placementVerb??'put',verbs:['choose','press','activate','return'],ordered:true,...options});
}
export function audio(prompt,clips,options,answer,type='soundSequenceMemory',extra={}){
 return r(type,'audio',prompt,{clips,options,solution:answer,study:true,ordered:type==='soundSequenceMemory'||type==='wordOrderMemory',...extra});
}
export const storyOrder=(prompt,sample,distractors=[],extra={})=>ordered(prompt,sample,[...new Set([...sample,...distractors])].reverse(),extra);
export const set=(prompt,sample,others=[],seed=29)=>setMemory(prompt,sample,shuffled([...new Set(sample.concat(others))],seed));
export function compare(prompt,setting,count,seed){
 const pair=picture(setting,count,seed);
 return compared(prompt,pair.before,pair.after,count,{subject:setting});
}
export function track(prompt,art,paths,landmarks={}){
 return r('movingObjectTracking','track',prompt,{width:4,height:3,curved:true,target:'actor-0',
  actors:paths.map((path,i)=>({id:'actor-'+i,art,path})),landmarks});
}
export function observe(prompt,before,after,event=false){
 return r(event?'eventObservation':'liveChangeDetection','observe',prompt,{before,after,columns:3,cells:9});
}
export function altered(prompt,before,after,kinds,delay=0){
 return r(delay?'delayedChangeDetection':kinds.join()==='added'?'addedObjectMemory':'missingObjectMemory','change',prompt,{
  before,after,changeKinds:kinds,delay,study:true,columns:3,cells:9,options:[...new Set([...before,...after].map(o=>o.id))]});
}
