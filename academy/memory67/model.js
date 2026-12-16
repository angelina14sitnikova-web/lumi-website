const exact=(left,right)=>Array.isArray(left)&&left.length===right.length&&left.every((value,i)=>value===right[i]);
const set=(left,right)=>Array.isArray(left)&&left.length===right.length&&new Set(left).size===left.length&&
  left.every(value=>right.includes(value));
export function checkRound(round,value){
 switch(round.mode){
   case 'pick':
   case 'difference': return set(value,round.correct);
   case 'ownRecall': return value && Array.isArray(value.chosen) &&
     value.chosen.length===round.study.chooseCount && new Set(value.chosen).size===value.chosen.length &&
     value.chosen.every(id=>round.items.some(item=>item.id===id)) && set(value.answer,value.chosen);
   case 'plan': return Array.isArray(value)&&round.lengths.includes(value.length)&&new Set(value).size===value.length&&
     value.every(id=>round.correct.includes(id))&&round.cover.every(ids=>ids.some(id=>value.includes(id)));
   case 'strategy': return Array.isArray(value)&&new Set(value).size===value.length&&value.every(id=>round.items.some(item=>id===item.id));
   case 'sort':
   case 'order':
   case 'grid':
   case 'route': return exact(value,round.correct);
   default: return false;
 }
}
export function example(round){
 if(round.mode==='ownRecall')return {chosen:round.correct,answer:round.correct};
 if(round.mode==='plan')return round.cover.map(ids=>ids[0]);
 return round.correct??[];
}
export const ready=task=>task.kind==='memory67'&&Boolean(task.id&&task.rounds?.length&&task.rounds.every(round=>
  round.prompt&&checkRound(round,example(round))));
export const check=(task,value)=>Array.isArray(value)&&value.length===task.rounds.length&&
  task.rounds.every((round,index)=>checkRound(round,value[index]));
