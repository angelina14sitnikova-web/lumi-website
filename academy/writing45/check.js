import {distance, samplePath} from '../writing/geometry.js';

const ordered = new Set(['connectDots','continuousPath','wave','arc','loop','spiral','patternCopy']);
const linear = new Set(['straightLine','diagonalLine','strokeLength']);
const near = (a,b,r) => (a.x-b.x)**2+(a.y-b.y)**2 <= r*r;
const length = points => points.slice(1).reduce((sum,p,i) => sum+distance(p,points[i]),0);
const hits = (point,list,radius) => list.some(p => near(point,p,radius));

export function traceWriting45(strokes,target,assist=false){
  const radius = target.tolerance*(assist?1.32:1);
  const path = target.samples??samplePath(target.points,10);
  const compact = strokes.filter(s => s.tool!=='eraser' && s.points.length>=2 && length(s.points)>=14);
  const plausible = compact.map(s => samplePath(s.points,8)).filter(points => {
    const matching=points.filter(p=>hits(p,path,radius)).length;
    return matching>=Math.min(4,points.length) && matching/points.length>=.64;
  });
  const all=plausible.flat();
  const covered=path.filter(p=>hits(p,all,radius)).length/path.length;
  if(covered < (target.closed?.84:target.type==='circle'?.76:.81))return {done:false};
  const keys=target.checkpoints??[];
  if(!keys.every(p=>hits(p,all,radius*.92)))return {done:false};
  if(target.closed){
    const seam=target.points[0];
    return {done:hits(seam,all,radius*.86)};
  }
  if(target.type==='circle')return {done:true};
  const first=path[0],last=path.at(-1);
  if(linear.has(target.type)){
    const span=distance(first,last);
    if(target.type==='strokeLength'&&!compact.some(stroke=>{
      const a=stroke.points[0],b=stroke.points.at(-1),d=distance(a,b),l=length(stroke.points);
      return (near(a,first,radius)&&near(b,last,radius)||near(b,first,radius)&&near(a,last,radius))&&
        d>=span*.57&&d<=span*1.52&&l<=d*1.55;
    }))return {done:false};
    return {done:hits(first,all,radius)&&hits(last,all,radius)};
  }
  if(!ordered.has(target.type))return {done:hits(first,all,radius)&&hits(last,all,radius)};
  return {done:follow(plausible,path,radius)>=path.length-1};
}

// Track progress only through nearby consecutive checkpoints. A new stroke
// must start beside the last reached segment. Revisiting a crossing never
// advances a loop all the way to its exit.
function follow(strokes,path,radius){
  let reached=-1;
  for(const stroke of strokes){
    const entry=path[Math.max(0,reached)];
    const start=stroke.findIndex(p=>near(p,entry,radius));
    if(start<0)continue;
    for(const point of stroke.slice(start)){
      for(let limit=0;limit<2&&reached+1<path.length&&near(point,path[reached+1],radius*.82);limit++)reached++;
    }
  }
  return reached;
}

export function continuation45(strokes,target,assist=false){
  const points=target.samples??samplePath(target.points,10);
  const ink=strokes.filter(s=>s.tool!=='eraser'&&s.points.length>1).map(s=>samplePath(s.points,8));
  return points[Math.min(points.length-1,Math.max(0,follow(ink,points,target.tolerance*(assist?1.32:1))+1))];
}
