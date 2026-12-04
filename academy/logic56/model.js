import {spatialAnswers} from './riddles-model.js';
import {investigationAnswer,solutionAnswers,outcome} from './experiment-model.js';
import {geometryAnswer,jigsawAnswer,rotationAnswers,splitAnswers} from './geometry-model.js';
import {robotAnswer,runProgram,sequenceAnswers} from './robot-model.js';
import {patternAnswers,patternReady,patternBuildAnswer} from './pattern-model.js';

export const properties = {
  color: ['Цвет', {red:'Красный', blue:'Синий', gold:'Жёлтый', mint:'Зелёный'}],
  shape: ['Форма', {circle:'Круг', square:'Квадрат', triangle:'Треугольник'}],
  size: ['Размер', {small:'Маленький', medium:'Средний', big:'Большой'}],
  pattern: ['Узор', {plain:'Без узора', stripes:'Полоски', dots:'Крапинки'}],
  jewels: ['Украшения', {0:'Без украшений', 1:'Одно украшение', 2:'Два украшения', 3:'Три украшения'}],
  material: ['Материал', {wood:'Дерево', metal:'Металл', cloth:'Ткань'}],
};
export const traits = Object.keys(properties).slice(0, 5);
export const base = {color:'red', shape:'circle', size:'big', pattern:'plain', jewels:'0'};
export const crystal = (color,shape,size,pattern='plain',jewels='0') =>
  ({color,shape,size,pattern,jewels});
export const textFor = (key,value) => properties[key]?.[1][value] ?? String(value);
export const equalOn = (a,b,keys) => a && b && keys.every(key => a[key] === b[key]);
export const where = (item,conditions) => conditions.every(({key,op,value}) => {
  if(op==='has') return item[key]?.includes(value)===true;
  if(op==='not') return item[key]!==value;
  if(op==='atLeast') return item[key]>=value;
  return item[key]===value;
});
export const clues = (item,keys) => keys.map(key => ({key,value:item[key]}));
export function sameSet(actual,expected) {
  return Array.isArray(actual) && actual.length===expected.length &&
    new Set(actual).size===actual.length && actual.every(value=>expected.includes(value));
}
function selected(stage,test) {
  return stage.objects.map((item,index) => test(item) ? index : -1).filter(index=>index!==-1);
}
export function solutions(stage) {
  const {mode,objects=[],reference,keys=[],conditions=[],count,rule} = stage;
  switch(mode){
    case 'choose': return selected(stage,item=>where(item,conditions));
    case 'compare': return selected(stage,item=>keys.filter(key=>item[key]===reference[key]).length===count && where(item,conditions) &&
      (stage.different??[]).every(key=>item[key]!==reference[key]));
    case 'features': return keys.filter(key=>equalOn(objects[0],objects[1],[key])!==(stage.differences===true));
    case 'pairs': return objects.flatMap((first,a)=>objects.flatMap((second,b)=>
      b>a && keys.filter(key=>first[key]===second[key]).length===count &&
      (stage.same??[]).every(key=>first[key]===second[key]) &&
      (stage.different??[]).every(key=>first[key]!==second[key]) ? [[a,b]] : []));
    case 'rule': return stage.categoryNames?stage.rule.answers:stage.options.filter(key=>objects.every(item=>equalOn(item,objects[0],[key])));
    case 'group': return objects.map(item=>stage.groups.findIndex(group=>where(item,group.conditions)));
    case 'slots': return stage.slots.map(slot=>selected(stage,item=>where(item,slot)));
    case 'builder': return stage.target ? [clues(stage.target,keys)] : [];
    case 'order': return stage.orders;
    case 'pattern': return patternAnswers(stage)[0]??[];
    case 'patternBlock': return stage.block;
    case 'solution': return solutionAnswers(stage);
    case 'cause': return [stage.setting];
    case 'investigate': return [(stage.change?[0,1]:[stage.goal??stage.setting]).map(setting=>{
      const observed=outcome(stage.apparatus,setting);return {setting,observed,guess:1-observed,same:false};
    })];
    case 'jigsaw': return [stage.positions];
    case 'geometry': return [stage.answer];
    case 'split': return splitAnswers(stage);
    case 'rotation': return rotationAnswers(stage);
    case 'sequence': return sequenceAnswers(stage);
    case 'spatial': return spatialAnswers(stage);
    case 'commandMatch': return stage.objects.map(object=>object.id);
    case 'robotPrediction': return [runProgram(stage.map,stage.example).position];
    case 'mapRoute':
    case 'robot': return [stage.example];
    default: return rule?.answers ?? [];
  }
}
export function stageAnswer(stage,value) {
  const expected=solutions(stage);
  switch(stage.mode){
    case 'choose':
    case 'compare': return stage.all ? sameSet(value,expected) : expected.includes(value);
    case 'features': return sameSet(value,expected);
    case 'solution':
    case 'cause':return expected.includes(value);
    case 'investigate':return investigationAnswer(stage,value);
    case 'jigsaw':return jigsawAnswer(stage,value);
    case 'geometry':return stage.free?value?.saved===true&&geometryAnswer(stage,value.layout):geometryAnswer(stage,value);
    case 'split':
    case 'rotation':return expected.includes(value);
    case 'robot':
    case 'mapRoute':return robotAnswer(stage,value);
    case 'robotPrediction':return expected.includes(value);
    case 'commandMatch':return Array.isArray(value)&&value.length===expected.length&&expected.every((id,i)=>id===value[i]);
    case 'sequence':
    case 'spatial':
    case 'pairs':
    case 'order': return Array.isArray(value) && expected.some(entry=>entry.length===value.length &&
      (stage.mode==='pairs' ? sameSet(value,entry) : entry.every((part,index)=>part===value[index])));
    case 'rule': return expected.includes(value);
    case 'group':
      return Array.isArray(value) && value.length===stage.objects.length &&
        stage.objects.every((item,index)=>stage.groups[value[index]] && where(item,stage.groups[value[index]].conditions));
    case 'openGroup': {
      if(!value || !stage.rules.includes(value.key) || !Array.isArray(value.groups))return false;
      const keys=[...new Set(stage.objects.map(item=>item[value.key]))];
      return (!stage.confirm || value.confirmed===true) && value.groups.length===stage.objects.length &&
        stage.objects.every((item,index)=>keys[value.groups[index]]===item[value.key]);
    }
    case 'patternBuild': return patternBuildAnswer(stage,value);
    case 'pattern': if(stage.correction)return Array.isArray(value)&&value.length===stage.visible.length&&
      stage.visible.every((id,index)=>value[index]===(stage.positions.includes(index)?stage.block[index%stage.block.length]:id));
      // Continuation and completion return only the filled positions.
      return Array.isArray(value)&&value.length===expected.length&&expected.every((part,index)=>part===value[index]);
    case 'patternBlock': return Array.isArray(value) && expected.length===value.length &&
      expected.every((part,index)=>part===value[index]);
    case 'slots': return Array.isArray(value) && value.length===expected.length &&
      new Set(value).size===value.length && expected.every((entry,index)=>entry.includes(value[index]));
    case 'builder': return Boolean(value && traits.every(key=>Object.hasOwn(properties[key][1],value[key])) &&
      (!stage.target || equalOn(value,stage.target,stage.keys)) && (!stage.confirm || value.confirmed===true));
    case 'ownRule': {
      if(!value || !stage.options.includes(value.key) || !Array.isArray(value.pair)) return false;
      const [a,b]=value.pair;
      return value.pair.length===2 && a!==b && equalOn(stage.objects[a],stage.objects[b],[value.key]) &&
        (!stage.confirm || value.confirmed===true);
    }
    default: return false;
  }
}
export const check = (task,answer) => Array.isArray(answer) && answer.length===task.rounds.length &&
  task.rounds.every((round,index)=>stageAnswer(round,answer[index]) &&
    (!round.distinct || answer[index]?.key!==answer[index-1]?.key));
export const ready = task => task.kind==='logic56' && Boolean(task.id && task.hint && task.instructionText &&
  task.rounds?.length && task.rounds.every(round=>round.instruction && round.hint && patternReady(round)));
