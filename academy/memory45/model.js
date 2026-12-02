const modes=new Set(['visualAttention','spot','difference','track','visualMemory','spatialMemory','auditoryAttention','auditoryMemory','rhythmMemory','verbalMemory','actionSequence','storyMemory','movementImitation','memoryPuzzle','repairPicture']);
export function sameOrder(a,b){
 return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((id,index)=>id===b[index]);
}
export function sameGroup(a,b){
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)return false;
 const counts=new Map();
 for(const id of b)counts.set(id,(counts.get(id)??0)+1);
 for(const id of a){if(!counts.get(id))return false;counts.set(id,counts.get(id)-1);}
 return true;
}
export function rhythmMatches(sample,times){
 if(!Array.isArray(times)||times.length!==sample.length+1||!times.every(Number.isFinite))return false;
 const gaps=times.slice(1).map((time,i)=>time-times[i]);
 if(gaps.some(g=>g<=0))return false;
 if(gaps.length===1)return true;
 const ratio=gaps[1]/gaps[0], expected=sample[1]/sample[0];
 if(expected>1.45)return ratio>=1.35;
 if(expected<.69)return ratio<=.74;
 return ratio>=.57&&ratio<=1.75;
}
export const expected=round=>round.kind==='rhythmMemory'&&!round.choices?[0,...round.intervals.map((_,i)=>round.intervals.slice(0,i+1).reduce((a,b)=>a+b,0))]:round.answer;
export function checkRound(round,answer){
 if(!modes.has(round.kind))return false;
 if(round.kind==='rhythmMemory'&&!round.choices)return rhythmMatches(round.intervals,answer);
 if(round.alternatives?.some(a=>sameOrder(answer,a)))return true;
 if(!Array.isArray(round.answer))return round.answer===answer;
 return (round.ordered||round.kind==='spatialMemory'?sameOrder:sameGroup)(answer,round.answer);
}
export function validRound(round){
 if(!modes.has(round?.kind)||!round.prompt||!Array.isArray(round.options)||!round.options.length)return false;
 if(new Set(round.options).size!==round.options.length)return false;
 if(round.clips&&(!round.clips.length||round.clips.some(id=>typeof id!=='string')))return false;
 if(round.kind==='track'){
  if(!round.paths?.length||round.paths.length>3||round.paths[0].length<2)return false;
  if(round.paths.some(path=>path.length!==round.paths[0].length||path.some(i=>!Number.isInteger(i)||!round.options[i])))return false;
  if(round.options[round.paths[0].at(-1)]!==round.answer)return false;
 }
 if(round.kind==='rhythmMemory'){
  if(!Array.isArray(round.intervals)||![1,2].includes(round.intervals.length)||round.intervals.some(gap=>!Number.isFinite(gap)||gap<=0))return false;
 }else if(!round.physical&&[].concat(round.answer).some(id=>!(round.kind==='spatialMemory'&&id===null)&&!round.options.includes(id)))return false;
 return checkRound(round,expected(round));
}
export const ready=task=>Boolean(task.title&&task.rounds?.length&&task.rounds.every(validRound));
export const check=(task,answer)=>Array.isArray(answer)&&answer.length===task.rounds.length&&task.rounds.every((r,i)=>checkRound(r,answer[i]));
