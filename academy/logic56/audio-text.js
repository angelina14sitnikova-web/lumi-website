import {apparatus} from './experiment-model.js';
import {commands} from './robot-model.js';
import {properties,clues,textFor} from './model.js';
export const propertyName=key=>properties[key]?.[0]??key;
export const conditionText=c=>c.label??(propertyName(c.key)+' · '+(c.op==='not'?'Не ':'')+textFor(c.key,c.value));
export const CORRECT='Получилось!';
export const RETRY='Попробуй ещё раз.';
export function flagsFor(r){
  if(r.mode==='compare')return [...clues(r.reference,r.keys),...(r.conditions??[]),
    ...(r.different??[]).map(key=>({key,label:'Отличается · '+propertyName(key)})),
    ...(r.different?.length?[]:[{key:'count',label:'Совпадений: '+r.count}])];
  if(r.mode==='builder'&&r.target)return clues(r.target,r.keys);
  if(r.mode==='pairs')return (r.same??[]).map(key=>({key,label:'Совпадает · '+propertyName(key)}))
    .concat((r.different??[]).map(key=>({key,label:'Отличается · '+propertyName(key)})));
  return r.conditions??[];
}
export function spokenLines(lesson){
  const roundLines=r=>[
    ...(['robot','robotPrediction','commandMatch','mapRoute'].includes(r.mode)?Object.values(commands):[]),
    ...(r.apparatus?[...apparatus[r.apparatus].results,...apparatus[r.apparatus].setting,'Опыт записан.']:[]),
    ...(r.mode==='solution'?r.objects.map(object=>object.label):[]),
    ...(r.mode==='sequence'?r.objects.map(object=>object.label):[]),
    ...flagsFor(r).map(conditionText),
    ...(r.slots??[]).flatMap(slot=>slot.map(conditionText)),
    ...(r.groups??[]).flatMap(group=>group.conditions.map(conditionText)),
  ];
  return [CORRECT,...lesson.scenes.flatMap(({text,example})=>[text,...roundLines(example)]),
    ...lesson.practice.flatMap(task=>task.rounds.flatMap(r=>[r.instruction,r.hint,RETRY+' '+r.hint,...roundLines(r)]))];
}
