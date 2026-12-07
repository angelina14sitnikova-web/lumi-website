import {distance,samplePath,drawnRoute} from '../writing/geometry.js';
const finds=(points,point,r)=>points.some(other=>distance(point,other)<=r);
const length=points=>points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
const limit=700;
const goodStroke=stroke=>stroke.tool!=='eraser'&&stroke.points.length>=2&&length(stroke.points)>=12;
const sampleInk=lines=>lines.filter(goodStroke).slice(-limit).map(s=>samplePath(s.points,6));
function reach(parts,path,radius){
 let at=-1;
 for(const part of parts){
  if(!finds(part.slice(0,4),path[Math.max(0,at)],radius*1.12))continue;
  for(const [i,point] of part.entries()){
   if(i&&distance(point,part[i-1])>radius)break;
   let end=at;
   while(end+1<path.length&&distance(point,path[end+1])<=radius*.83)end++;
   at=Math.min(end,at+2);
  }
  if(at===path.length-1)return at;
 }
 return at;
}
export function trace56(lines,target,assist=false){
 const r=target.tolerance*(assist?1.26:1), path=target.samples??samplePath(target.points,9);
 const parts=sampleInk(lines).filter(line=>line.filter(p=>finds(path,p,r)).length/line.length>=.76);
 const ink=parts.flat();
 if(!ink.length)return false;
 const covered=path.filter(point=>finds(ink,point,r*.87)).length/path.length;
 if(covered<(target.coverage??.87))return false;
 if(target.checkpoints?.some(point=>!finds(ink,point,r*.92)))return false;
 if(!finds(ink,path[0],r*.85)||!finds(ink,path.at(-1),r*.85))return false;
 const span=length(path);
 if(parts.reduce((sum,line)=>sum+length(line),0)<span*.66)return false;
 if(target.type==='strokeLength'){
  return parts.some(part=>{
   const a=part[0],b=part.at(-1),n=length(part);
   return n>=span*.66&&n<=span*1.48&&((finds([a],path[0],r)&&finds([b],path.at(-1),r))||(!target.direction&&finds([b],path[0],r)&&finds([a],path.at(-1),r)));
  });
 }
 if(target.closed){
  const first=path[0],before=path[Math.max(0,path.length-4)],after=path[Math.min(3,path.length-1)];
  if(![first,before,after].every(point=>finds(ink,point,r*.59)))return false;
 }
 if(target.direction&&reach(parts,path,r)<path.length-1)return false;
 return true;
}
export function continuation56(lines,target,assist=false){
 const path=target.samples??samplePath(target.points,9);
 const r=target.tolerance*(assist?1.26:1);
 return path[Math.min(path.length-1,Math.max(0,reach(sampleInk(lines),path,r)+1))];
}
export function maze56(strokes,spec,assist=false){
 const width=spec.width*(assist?1.15:1),tracks=[...spec.corridors,...(spec.branches??[])].flatMap(part=>samplePath(part,5));
 const parts=sampleInk(strokes).filter(part=>part.length>=3);
 if(!parts.length)return null;
 const all=parts.flat();
 if(all.filter(p=>finds(tracks,p,width)).length/all.length<.88)return null;
 const drawing=parts.map(points=>({points,tool:'brush'}));
 const allPaths=[...spec.corridors,...(spec.branches??[])];
 const exact=[];
 let start=spec.start;
 for(const end of [...(spec.checkpoints??[]),spec.end]){
  const path=drawnRoute(drawing,{start,end,corridors:allPaths,width,join:23});
  if(!path)return null;
  exact.push(...path);start=end;
 }
 return exact;
}
export function valid56(board){
 if(!board?.type||!board.instructionText)return false;
 if(['hand','sequence'].includes(board.kind))return Boolean(board.moves?.length||board.expected?.length);
 if(board.kind==='tiles')return board.columns>=2&&board.slots.length>0&&board.slots.every(id=>!id||board.pieces.includes(id));
 if(board.kind==='sort')return board.pieces.every(entry=>board.bins.includes(entry.goal));
 if(board.kind==='stages')return Boolean(board.steps.length&&board.steps.every(valid56));
 if(board.kind==='spatial')return board.pieces.length>0&&board.pieces.every(piece=>piece.name&&piece.region);
 if(board.mode==='free')return true;
 if(board.mode==='route')return Boolean(maze56([{points:board.solution}],board));
 if(board.mode==='trace')return board.targets.length>0&&board.targets.every(t=>t.points.length>=2&&trace56([{points:t.points}],t));
 return false;
}
const taskReadiness=new WeakMap();
export function ready56(task){
 if(!task||typeof task!=='object')return false;
 if(!taskReadiness.has(task))taskReadiness.set(task,Boolean(task.id&&task.rounds?.length&&task.rounds.every(valid56)));
 return taskReadiness.get(task);
}
export const check56=(task,value)=>Array.isArray(value)&&value.length===task.rounds.length&&value.every((item,i)=>item===task.rounds[i].id);
