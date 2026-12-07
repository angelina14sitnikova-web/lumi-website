import {gems,shuffled,search,entry as entry} from '../data/memory56/build.js';
import {arr,altered} from '../data/memory56/make-module.js';
import {path} from '../data/memory56/lighthouse.js';
import {neighbors,valid} from './model.js';

const collection=['book','cup','ball','chair','lamp','plant','key','shell','clock','pear'];
export function generated(mode,level,seed){
 if(![1,2,3].includes(level)||!Number.isInteger(seed))throw new RangeError('Настройки задания');
 let round;
 if(mode==='search'){
  const objects=gems(6+level*2,seed);
  const target=shuffled(objects,seed+20)[0],keys=['color','shape','size'];
  round=search('Отметь все предметы, которые подходят по карточке.',objects,
   [Object.fromEntries(keys.slice(0,level).map(key=>[key,target[key]]))],{type:'attributeSearch'});
 }else if(mode==='room'){
  const order=shuffled(collection,seed).slice(0,3+level-1),indices=shuffled([...Array(9).keys()],seed+3);
  const sample=Array(9).fill(null);order.forEach((id,index)=>{sample[indices[index]]=id;});
  round=arr('Запомни предметы и восстанови их места.',sample,3,true,
   {type:'sceneReconstruction',other:collection.filter(id=>!order.includes(id)).slice(0,2)});
 }else if(mode==='change'){
  const before=shuffled(collection,seed).slice(0,3+level).map((id,position)=>entry(id,id,{position}));
  const index=Math.abs(seed)%before.length;
  const after=before.filter((_,i)=>index!==i);
  if(level>1)after.push(entry('flower','flower',{position:8}));
  round=altered(level>1?'Найди исчезнувший предмет и новый предмет.':'Найди предмет, который исчез.',before,after,
   level>1?['missing','added']:['missing'],level);
 }else if(mode==='route'){
  const route=[shuffled([...Array(12).keys()],seed)[0]];
  for(let turn=0;turn<level+1;turn++){
   const choices=[...Array(12).keys()].filter(cell=>!route.includes(cell)&&neighbors(route.at(-1),cell,4,3));
   if(!choices.length)choices.push(route.at(-2));
   route.push(shuffled(choices,seed+turn*97)[0]);
  }
  round=path('Запомни путь и повтори клетки в том же порядке.',route,'lumi');
 }else throw new RangeError('Неизвестный режим');
 if(!valid(round))throw new Error('Не удалось подготовить задание.');
 return {...round,seed,level};
}
