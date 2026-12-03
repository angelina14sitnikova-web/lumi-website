import {features,crystal,binsFor,matchingFields,matches,labels,vocabulary} from '../../logic56/attributes.js';
export {crystal,features};
export const cond=(field,value,not=false)=>({field,value,not});
export const propertyText=({field,value,not})=>labels[field]+(not?' исключает ':' — ')+(vocabulary[field]?.[value]??value);
const array=value=>Array.isArray(value)?value:[value];
export const select=(type,prompt,objects,conditions,mode='single')=>({
 type,prompt,objects,conditions,responseMode:mode,
 acceptedAnswers:objects.filter(o=>matches(o,conditions)).map(o=>o.id),validationRule:'filter',
});
export const pref=(prompt,objects,conditions,mode)=>select('functionalComparison',prompt,objects,conditions,mode);
export function compare(prompt,reference,objects,rule){
 const {fields=features,number,except,only}=rule;
 const filtered=objects.filter(object=>{
  const same=matchingFields(reference,object,fields);
  if(number!==undefined)return same.length===number;
  if(except)return same.length===fields.length-1&&!same.includes(except);
  return (only??fields).every(field=>same.includes(field));
 });
 return {type:'attributeMatching',prompt,reference,objects,fields,responseMode:'single',
  conditions:[],acceptedAnswers:filtered.map(o=>o.id),validationRule:'filter'};
}
export const flags=(prompt,left,right,fields,negate=false)=>({
 type:'attributeComparison',prompt,objects:[left,right],options:fields.map(id=>({id,name:labels[id]})),conditions:[],
 responseMode:'multi',acceptedAnswers:fields.filter(id=>matchingFields(left,right,fields).includes(id)!==negate),validationRule:'set',
});
export function pairs(prompt,objects,fields,number=fields.length,except){
 const acceptedAnswers=objects.flatMap((left,i)=>objects.slice(i+1).filter(right=>{
  const same=matchingFields(left,right,fields);
  return same.length===number&&(!except||!same.includes(except));
 }).map(right=>[left.id,right.id]));
 return {type:'attributeComparison',prompt,objects,fields,conditions:[],responseMode:'pair',acceptedAnswers,validationRule:'alternatives'};
}
export const objectBuilder=(prompt,target,initial=crystal('make'),options={})=>({
 type:'objectBuilder',prompt,reference:target,initial,fields:options.fields??features,free:options.free??false,
 conditions:target?(options.fields??features).map(field=>cond(field,target[field])):[],objects:[],responseMode:'build',
 acceptedAnswers:target?[target]:[initial],validationRule:'object',
});
export const sort=(type,prompt,objects,fields,extra={})=>{
 const rules=Array.isArray(fields[0])?fields:[fields];
 return {type,prompt,objects,rules,bins:rules.map(rule=>binsFor(objects,rule)),conditions:[],
  responseMode:'sort',validationRule:'sort',acceptedAnswers:[],...extra};
};
export const pick=(type,prompt,options,acceptedAnswers,objects=[])=>({
 type,prompt,options,objects,acceptedAnswers:array(acceptedAnswers),responseMode:'single',conditions:[],validationRule:'filter',
});
export const scene=(narrationText,example)=>({narrationText,text:narrationText,example});
export const task=(title,...rounds)=>({title,rounds});
export function moduleLessons(number,lessons){
 return Object.fromEntries(lessons.map(([goal,scenes,...practice],index)=>{
  const id='logic-56-lesson-'+number+'-'+(index+1);
  const sceneData=scenes.map((entry,i)=>({...entry,audioSrc:'./logic56/media/voice-'+number+'.json#'+encodeURIComponent(entry.narrationText)}));
  const tasks=practice.map((entry,i)=>{
   const taskId=id+'-exercise-'+(i+1);
   const rounds=entry.rounds.map((round,j)=>({
    ...round,
    id:taskId+'-round-'+(j+1),instructionText:round.prompt,narrationText:round.prompt,
    audioSrc:'./logic56/media/voice-'+number+'.json#'+encodeURIComponent(round.prompt),
    visualAssets:(round.objects??[]).map(o=>o.art??o.id),requiresAdult:round.requiresAdult??false,
    hint:round.hint??'Посмотри на условие и проверь свой выбор шаг за шагом.',
    difficulty:{exercise:i+1,round:j+1},
   }));
   return {...entry,...rounds[0],id:taskId,kind:'logic56',educationalGoal:goal,rounds};
  });
  return [id,{format:'logic56',world:number,goal,scenes:sceneData,practice:tasks}];
 }));
}
export const ordered=(type,prompt,options,acceptedAnswers,extra={})=>({
 type,prompt,options,objects:[],conditions:[],responseMode:'ordered',validationRule:'ordered',acceptedAnswers,...extra,
});
export const program=(type,prompt,map,extra={})=>({
 type,prompt,map,objects:[],conditions:[],responseMode:'program',validationRule:'program',...extra,
});
