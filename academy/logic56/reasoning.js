import {crystal,matches} from './attributes.js';
export function permutations(items){
 return items.length===0?[[]]:items.flatMap((id,index)=>permutations(items.filter((_,i)=>i!==index)).map(rest=>[id,...rest]));
}
export function arrangements(items,conditions){
 return permutations(items).filter(ordered=>conditions.every(({a,b,c,relation,index})=>{
  const x=ordered.indexOf(a),y=ordered.indexOf(b),z=ordered.indexOf(c);
  if(relation==='at')return x===index;
  if(relation==='left')return x<y;
  if(relation==='right')return x>y;
  if(relation==='between')return Math.min(y,z)<x&&x<Math.max(y,z);
  if(relation==='next')return Math.abs(x-y)===1;
  return false;
 }));
}
const domain={color:['red','blue','gold','mint'],shape:['circle','square','triangle'],size:['small','big'],pattern:['plain','stripes','dots'],ornaments:[0,1,2]};
const fields=Object.keys(domain);
function random(seed){
 let state=seed>>>0;
 return length=>{
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return Math.floor(state/4294967296*length);
 };
}
export function generatePuzzle(seed,level=1){
 const pick=random(seed);
 const rotation=pick(fields.length),steps=level===1?2:3;
 const used=Array.from({length:steps},(_,i)=>fields[(rotation+i)%fields.length]);
 const target=crystal('target',...fields.map(field=>domain[field][pick(domain[field].length)]));
 const alternatives=used.map((field,i)=>{
  const choices=domain[field].filter(value=>value!==target[field]);
  return {...target,id:'alternative-'+i,[field]:choices[pick(choices.length)]};
 });
 const conditions=used.map((field,i)=>{
  if(level>=3&&i===used.length-1)return {field,not:true,value:alternatives[i][field]};
  return {field,not:false,value:target[field]};
 });
 const objects=[target,...alternatives];
 for(let i=objects.length-1;i>0;i--){const j=pick(i+1);[objects[i],objects[j]]=[objects[j],objects[i]];}
 const acceptedAnswers=objects.filter(object=>matches(object,conditions)).map(object=>object.id);
 if(acceptedAnswers.length!==1)throw Error('Generated puzzle is not unique');
 return {seed,level,objects,conditions,acceptedAnswers,type:'constraintPuzzle',responseMode:'single',validationRule:'filter',
  prompt:'Проверь каждую подсказку и найди подходящий предмет.'};
}
export function inferPatterns(row,alphabet,lengths){
 const candidates=[];
 for(const length of lengths){
  const block=Array(length).fill(null);
  let incompatible=false;
  row.forEach((value,i)=>{
   if(value==null)return;
   const pos=i%length;
   if(block[pos]!=null&&value!==block[pos])incompatible=true;
   block[pos]=value;
  });
  if(incompatible||block.includes(null)||block.some(value=>!alphabet.includes(value)))continue;
  if(block.every((value,i)=>value===block[i%1])&&length>1)continue;
  if(candidates.some(short=>block.every((value,i)=>short[i%short.length]===value)))continue;
  candidates.push(block);
 }
 return candidates;
}
