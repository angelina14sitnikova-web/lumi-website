import {sameGroup,sameOrder,rhythmMatches} from '../memory45/model.js';
export const permitted={
 visualSearch:'search',attributeSearch:'search',detailMatching:'search',visualDiscrimination:'search',
 movingObjectTracking:'track',liveChangeDetection:'observe',taskCompletion:'place',pictureComparison:'compare',
 selfChecking:'place',eventObservation:'observe',ruleSwitching:'search',attributeSwitching:'search',
 modalitySwitching:'audio',commandSwitching:'actions',visualSetMemory:'recall',visualSpatialMemory:'place',
 missingObjectMemory:'change',addedObjectMemory:'change',sceneReconstruction:'place',soundSequenceMemory:'audio',
 rhythmRecognition:'rhythm',rhythmReproduction:'rhythm',wordSetMemory:'audio',wordOrderMemory:'audio',
 auditoryInstruction:'actions',pictureSequenceMemory:'recall',actionSequenceMemory:'actions',
 eventOrderMemory:'recall',storyMemory:'story',routeMemory:'route',delayedChangeDetection:'change',
};
export function matches(item,criteria){
 return Object.entries(criteria??{}).every(([key,value])=>Array.isArray(value)?value.includes(item[key]):item[key]===value);
}
export function difference(before,after){
 const result=[];
 for(const a of before){
  const b=after.find(b=>b.id===a.id);
  if(!b)result.push({id:'missing-'+a.id,origin:a,modified:null,kind:'missing'});
  else {
   const keys=['position','color','shape','size','pattern','detail','art','lit'];
   const edits=keys.filter(key=>a[key]!==b[key]);
   if(edits.length)result.push({id:'changed-'+a.id,origin:a,modified:b,kind:edits.includes('position')?'moved':'changed',edits});
  }
 }
 for(const b of after)if(!before.some(a=>a.id===b.id))result.push({id:'added-'+b.id,origin:null,modified:b,kind:'added'});
 return result;
}
export function trackDestination(round){
 const target=round.actors.find(actor=>actor.id===round.target);
 return target?.path.at(-1);
}
export function neighbors(a,b,width,height){
 return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<width*height&&b<width*height&&
  Math.abs(Math.floor(a/width)-Math.floor(b/width))+Math.abs(a%width-b%width)===1;
}
export function answerFor(round){
 switch(round.mode){
  case 'search':return round.objects.filter(item=>round.rules.some(rule=>matches(item,rule))).map(item=>item.id);
  case 'track':return [trackDestination(round)];
  case 'compare':case 'observe':return difference(round.before,round.after).map(edit=>edit.id);
  case 'change':return difference(round.before,round.after).filter(edit=>round.changeKinds.includes(edit.kind))
   .map(edit=>(edit.origin??edit.modified).id);
  case 'place':return round.sample.map(item=>item??null);
  case 'rhythm':return round.options?[round.options.findIndex(value=>sameOrder(value,round.intervals))]:
   [0,...round.intervals.map((_,i)=>round.intervals.slice(0,i+1).reduce((a,b)=>a+b,0))];
  case 'route':return round.route.slice(1);
  case 'actions':return round.steps.map(step=>[step.verb,step.object,step.destination??null].join(':'));
  default:return round.solution;
 }
}
export function correct(round,value){
 const expected=answerFor(round);
 if(!Array.isArray(value)||!Array.isArray(expected))return false;
 if(round.mode==='rhythm'&&!round.options)return rhythmMatches(round.intervals,value);
 if(round.type==='soundSequenceMemory'&&!round.supportDisabled&&expected.length>2&&value.length===2)return sameOrder(value,expected.slice(0,2));
 if(round.ordered||['place','track','route','rhythm','actions'].includes(round.mode))return sameOrder(value,expected);
 if(round.type==='visualSetMemory'&&!round.supportDisabled&&expected.length>3&&value.length===3)return sameGroup(value,expected.slice(0,3));
 return sameGroup(value,expected);
}
const variants={taskCompletion:['actions','search'],modalitySwitching:['search']};
export function valid(round){
 if(!Object.hasOwn(permitted,round.type)||!round.prompt||!round.hint)return false;
 if(permitted[round.type]!==round.mode&&!variants[round.type]?.includes(round.mode))return false;
 const mode=round.mode;
 if(mode==='search'&&(!round.rules?.length||new Set(round.objects.map(item=>item.id)).size!==round.objects.length))return false;
 if(mode==='route'&&(!round.route?.length||!round.route.slice(1).every((cell,i)=>neighbors(round.route[i],cell,round.width,round.height))))return false;
 if(mode==='track'&&(!round.actors?.length||!round.actors.some(actor=>actor.id===round.target)||
  round.actors.some(actor=>actor.path.length<2||actor.path.some(pos=>pos<0||pos>=round.width*round.height))))return false;
 if(mode==='compare'&&difference(round.before,round.after).length!==round.count)return false;
 const answer=answerFor(round);
 if(!answer?.length||answer.includes(undefined))return false;
 if(['audio','recall','story','change'].includes(mode)&&answer.some(id=>!round.options.includes(id)))return false;
 return correct(round,answer);
}
export const ready=task=>Boolean(task.id&&task.rounds?.length&&task.rounds.every(valid));
export const check=(task,value)=>Array.isArray(value)&&value.length===task.rounds.length&&task.rounds.every((round,i)=>correct(round,value[i]));
