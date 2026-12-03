import {result,machineCheck} from './experiments.js';
import {fitsComposition,rotationMatches} from './geometry.js';
import {fitGroups,matchingFields,sameOrder,sameSet,vocabulary} from './attributes.js';
import {execute,solve} from './grid.js';
import {experimentAnswer,experimentExample,validExperiment} from '../logic45/experiment-model.js';

export function answer(round,value){
 const accepts=round.acceptedAnswers??[];
 switch(round.validationRule){
  case 'filter': return round.responseMode==='multi'?sameSet(value,accepts):accepts.includes(value);
  case 'set': return sameSet(value,accepts);
  case 'alternatives': return accepts.some(pair=>sameSet(value,pair));
  case 'pattern-edit':
  case 'ordered': return accepts.some(order=>sameOrder(value,order));
  case 'rule-pair': return Boolean(value&&round.rules[value.rule]&&answer(round.rules[value.rule],value.pair));
  case 'object': return Boolean(value&&round.fields.every(field=>Object.hasOwn(vocabulary[field],value[field]))&&
    (round.free||matchingFields(value,round.reference,round.fields).length===round.fields.length));
  case 'sort': return Boolean(value&&round.rules[value.rule]&&fitGroups(round.objects,round.rules[value.rule],round.bins[value.rule],value.placed));
  case 'program': return Array.isArray(value)&&value.length>0&&value.length<=40&&
    (!round.steps||value.length===round.steps)&&execute(round.map,value).success===true;
  case 'pattern-build': return Array.isArray(value)&&value.length===round.structure.length*2&&
    value.every((part,i)=>round.options.some(option=>option.id===part)&&part===value[i%round.structure.length])&&
    round.structure.every((type,i)=>round.structure.every((other,j)=>(type===other)===(value[i]===value[j])));
  case 'experiment': return experimentAnswer(round,value);
  case 'machine':return machineCheck(round,value);
  case 'puzzle':return sameOrder(value,accepts);
  case 'composition':return fitsComposition(round,value);
  case 'rotation':return Boolean(value&&rotationMatches(round.figure,value,(round.initialAngle+round.quarters)%4));
  case 'confirm': return value===true;
  default:return false;
 }
}
export function example(round){
 const accepts=round.acceptedAnswers??[];
 switch(round.validationRule){
  case 'filter': return round.responseMode==='multi'?accepts:accepts[0];
  case 'set':return accepts;
  case 'alternatives':
  case 'pattern-edit':
  case 'ordered':return accepts[0];
  case 'rule-pair':return {rule:0,pair:example(round.rules[0])};
  case 'object':return round.free?round.initial:round.reference;
  case 'sort':return {rule:0,placed:round.objects.map(object=>round.bins[0].findIndex(bin=>
   round.rules[0].every((field,i)=>bin[i]===object[field])))};
  case 'program':return round.solution??solve(round.map).program;
  case 'pattern-build':return (round.structure+round.structure).split('').map(code=>round.options[code.charCodeAt(0)-65].id);
  case 'experiment':return validExperiment(round)?experimentExample(round):undefined;
  case 'machine':{
   const inputs={...round.initial,...round.exampleInputs};
   return {inputs,guess:round.outcomes[0],observed:result(round.world,inputs,round.figure)};
  }
  case 'puzzle':return accepts;
  case 'composition':return round.exampleParts??round.target;
  case 'rotation':return round.variants.find(part=>answer(round,part));
  case 'confirm':return true;
  default:return undefined;
 }
}
export const isReady=task=>task.kind==='logic56'&&Array.isArray(task.rounds)&&task.rounds.length>0&&
 task.rounds.every(round=>round.instructionText&&round.audioSrc&&answer(round,example(round)));
export const check=(task,values)=>Array.isArray(values)&&values.length===task.rounds.length&&
 task.rounds.every((round,index)=>answer(round,values[index]));
