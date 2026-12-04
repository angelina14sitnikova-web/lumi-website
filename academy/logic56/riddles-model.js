import {clues,crystal,where} from './model.js';
import {pathToGoal,runProgram} from './robot-model.js';

function randomFrom(seed){
  let x=seed>>>0;
  return limit=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*limit);};
}
export function generateRiddle(seed,level=1){
  const next=randomFrom(seed),number=level===1?2:3;
  const universe=['red','blue','gold'].flatMap(color=>['circle','square','triangle'].flatMap(shape=>
    ['small','big'].map(size=>crystal(color,shape,size))));
  const target=universe[next(universe.length)], keys=['color','shape','size'].sort((a,b)=>a.localeCompare(b));
  const spin=next(keys.length);
  const fields=(level===1?[keys[spin],keys[(spin+1)%keys.length]]:keys).slice(0,number);
  const conditions=clues(target,fields);
  if(level===3){
    const comparison=conditions[next(conditions.length)], alt=[...new Set(universe.map(item=>item[comparison.key]))].filter(value=>value!==comparison.value);
    comparison.value=alt[next(alt.length)];comparison.op='not';
  }
  const fails=universe.filter(item=>!where(item,conditions));
  const passing=universe.filter(item=>where(item,conditions));
  const chosen=[passing[next(passing.length)]];
  while(chosen.length<Math.min(3+level,fails.length+1)&&fails.length){
    chosen.push(...fails.splice(next(fails.length),1));
  }
  for(let i=chosen.length-1;i>0;i--){const j=next(i+1);[chosen[i],chosen[j]]=[chosen[j],chosen[i]];}
  if(chosen.filter(item=>where(item,conditions)).length!==1)throw Error('Нарушена однозначность загадки.');
  return {mode:'choose',instruction:'Подбери кристалл, который подходит по всем карточкам.',hint:'Отметь по очереди цвет, форму и размер. Если дано исключение, оставь только другие варианты.',
    objects:chosen,conditions,all:false,seed,level};
}
export function spatialAnswers(r){
  const ids=r.objects.map(o=>o.id);
  if(ids.length>6||ids.length!==new Set(ids).size||ids.length!==r.cells.length)return [];
  const result=[];
  function search(row,remaining){
    if(!remaining.length){
      const xy=id=>r.cells[row.indexOf(ids.indexOf(id))];
      if(r.relations.every(([a,rel,b,c])=>{
        const first=xy(a),second=xy(b);
        if(!first||!second)return false;
        switch(rel){
          case 'left':return first[0]<second[0];
          case 'right':return first[0]>second[0];
          case 'above':return first[1]<second[1];
          case 'below':return first[1]>second[1];
          case 'between':{
            const third=xy(c);
            return third&&first[1]===second[1]&&first[1]===third[1]&&
              first[0]>Math.min(second[0],third[0])&&first[0]<Math.max(second[0],third[0]);
          }
          default:return false;
        }
      }))result.push(row);
      return;
    }
    for(const i of remaining)search([...row,i],remaining.filter(index=>index!==i));
  }
  search([],ids.map((_,i)=>i));
  return result;
}
const relationLabels={left:'слева от',right:'справа от',above:'выше',below:'ниже',between:'между'};
export const spatialClueText=(relation,objects)=>{
  const label=(id,form='label')=>{
    const obj=objects.find(entry=>entry.id===id);
    return obj?.[form]??obj?.label??id;
  };
  const [a,kind,b,c]=relation;
  return label(a)+' '+relationLabels[kind]+' '+label(b,c?'with':'of')+(c?' и '+label(c,'with'):'');
};
export function randomMaze(seed,level){
  const next=randomFrom(seed),width=level+3,height=width,start=(height-1)*width,goal=width-1;
  for(let attempt=0;attempt<32;attempt++){
    const walls=[];
    const free=Array.from({length:width*height},(_,i)=>i).filter(i=>i!==start&&i!==goal);
    for(let i=0;i<level+1;i++)walls.push(...free.splice(next(free.length),1));
    const key=level>=2?free.splice(next(free.length),1)[0]:null;
    const waypoint=level>=3?free.splice(next(free.length),1)[0]:null;
    const map={width,height,start,goal,walls,keys:key===null?{}:{[key]:'gold'},
      doors:key===null?{}:{[goal]:'gold'},via:waypoint===null?[]:[waypoint],needKeys:key===null?[]:['gold']};
    const example=pathToGoal(map);
    if(example&&example.length&&runProgram(map,example).position===goal)return {map,example,seed,level};
  }
  return {map:{width:3,height:3,start:6,goal:2},example:['up','up','right','right'],seed,level};
}
