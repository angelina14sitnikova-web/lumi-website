import {distance,samplePath} from '../writing/geometry.js';
import {row} from './paths.js';

const hits=(p,points,r)=>points.some(q=>distance(p,q)<=r);
const length=path=>path.slice(1).reduce((sum,p,i)=>sum+distance(path[i],p),0);
const samples=path=>samplePath(path,6);
const ink=strokes=>strokes.filter(stroke=>stroke.points?.length>1&&length(stroke.points)>=9).map(stroke=>samples(stroke.points));
const equal=(a,b)=>a?.length===b.length&&b.every((v,i)=>a[i]===v);

function follows(strokes,guide,radius){
  let index=0, started=false;
  for(const stroke of strokes){
    if(!hits(stroke[0],[guide[Math.max(0,index-1)]],radius*1.35))continue;
    started=true;
    for(const p of stroke){
      while(index<guide.length&&distance(p,guide[index])<=radius*.73) index++;
    }
    if(index>=guide.length&&hits(guide.at(-1),stroke.slice(-4),radius))return true;
  }
  return started&&index===guide.length&&hits(guide.at(-1),strokes.at(-1)?.slice(-4)??[],radius);
}

function traceValid(spec,value){
  const paths=spec.paths.map(samples);
  const strokes=ink(value.strokes??[]);
  const r=(spec.tolerance??19)*(value.wide?1.32:1);
  if(!strokes.length)return false;
  const all=strokes.flat(), guides=paths.flat();
  if(all.filter(p=>hits(p,guides,r*1.2)).length/all.length<(spec.strict?.96:.81))return false;
  if(spec.strict){
    if(Math.abs(strokes.reduce((sum,p)=>sum+length(p),0)-length(paths[0]))>length(paths[0])*.19)return false;
    const axisLocked=strokes.every(stroke=>stroke.every((p,i)=>{
      if(i===0)return true;
      const prev=stroke[i-1];
      return Math.min(Math.abs(p.x-prev.x),Math.abs(p.y-prev.y))<4.2||hits(p,spec.paths[0],r*.95);
    }));
    if(!axisLocked)return false;
    const step=spec.paths[0];
    if(!step.every(p=>hits(p,all,r*.69)))return false;
  }
  let since=0;
  return paths.every(path=>{
    const candidates=strokes.filter(stroke=>stroke.filter(p=>hits(p,path,r*1.18)).length/stroke.length>=.65);
    const drawn=candidates.flat();
    if(!drawn.length||candidates.reduce((n,stroke)=>n+length(stroke),0)<length(path)*.65)return false;
    const checkpoints=Array.from({length:7},(_,i)=>path[Math.round((path.length-1)*i/6)]);
    if(!checkpoints.every(p=>hits(p,drawn,r))||path.filter(p=>hits(p,drawn,r*.87)).length/path.length<.85)return false;
    if(!spec.directed)return true;
    const byIndex=strokes.slice(spec.ordered?since:0);
    if(!follows(byIndex,path,r))return false;
    if(spec.ordered){
      const offset=byIndex.findIndex(stroke=>hits(path.at(-1),stroke.slice(-4),r));
      if(offset<0)return false;
      since+=offset+1;
    }
    return true;
  });
}

function inside(p,polygon){
  let yes=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i],b=polygon[j];
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes;
  }
  return yes;
}
const hatchCheck=(region,strokes,wide)=>{
  const theta=region.angle*Math.PI/180;
  const normal=p=>-p.x*Math.sin(theta)+p.y*Math.cos(theta);
  const edge=samples(region.outline);
  const projections=edge.map(normal),low=Math.min(...projections),high=Math.max(...projections);
  const spread=high-low;
  const rows=new Set();
  for(const line of strokes){
    const a=line[0],b=line.at(-1),span=distance(a,b);
    if(span<Math.min(42,spread*.47)||span/length(line)<.70)continue;
    if(Math.abs(normal(a)-normal(b))/span>(wide?.46:.34))continue;
    if(line.filter(p=>inside(p,region.outline)||hits(p,edge,wide?20:10)).length/line.length<.87)continue;
    const i=Math.floor((normal(a)+normal(b)-2*low)/2/spread*(region.count+2));
    if(i>=0&&i<region.count+2)rows.add(i);
  }
  return rows.size>=region.count;
};

export function hatchSample(region){
  const t=region.angle*Math.PI/180,dx=Math.cos(t),dy=Math.sin(t);
  const normal=p=>-p.x*dy+p.y*dx;
  const dots=region.outline.map(normal),lo=Math.min(...dots),hi=Math.max(...dots);
  return Array.from({length:region.count},(_,i)=>{
    const offset=lo+(hi-lo)*(i+1)/(region.count+1);
    const hits=[];
    for(let j=1;j<region.outline.length;j++){
      const a=region.outline[j-1],b=region.outline[j],v=dots[j-1],w=dots[j];
      if((v<=offset)===(w<=offset))continue;
      const t=(offset-v)/(w-v);
      hits.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
    }
    hits.sort((a,b)=>(a.x-b.x)*dx+(a.y-b.y)*dy);
    let best=[];
    for(let j=0;j<hits.length;j+=2){
      if(hits[j+1]&&(!best.length||distance(hits[j],hits[j+1])>distance(...best)))best=hits.slice(j,j+2);
    }
    return best;
  });
}

export function check(spec,value){
  if(!value)return false;
  switch(spec.type){
    case 'trace':return traceValid(spec,value);
    case 'hatch':{
      const strokes=ink(value.strokes??[]);
      const regions=spec.chooseAngle?spec.regions.map(region=>({...region,angle:value.angle})):spec.regions;
      const edges=regions.map(({outline})=>samples(outline));
      const all=strokes.flat();
      return all.length>0&&all.filter(p=>regions.some(({outline},i)=>inside(p,outline)||hits(p,edges[i],value.wide?20:10))).length/all.length>=.84
        &&regions.every(region=>hatchCheck(region,strokes,value.wide));
    }
    case 'grid':return spec.free?value.matrix?.flat().filter(Boolean).length>=3 :
      value.matrix?.length===spec.rows&&spec.matrix.every((row,i)=>equal(value.matrix[i],row));
    case 'mosaic':return value.slots?.length===spec.pieces.length&&spec.pieces.every((piece,i)=>{
      const match=spec.pieces[value.slots[i]];
      return match&&piece.shape===match.shape&&piece.tint===match.tint&&(piece.turn??0)===(match.turn??0)&&(piece.size??0)===(match.size??0);
    });
    case 'tap':return equal(value.order,spec.points.map((_,i)=>i));
    case 'order':return equal(value.order,spec.items)&&(!spec.offscreen||value.tried===true);
    case 'hand':return value.tried===true;
    case 'steps':return value.parts?.length===spec.parts.length&&spec.parts.every((part,i)=>check(part,value.parts[i]));
    case 'free':{
      const strokes=ink(value.strokes??[]), flat=strokes.flat();
      if(strokes.length<spec.min||flat.length<18)return false;
      if(spec.region&&flat.filter(p=>inside(p,spec.region)).length/flat.length<.86)return false;
      if(spec.areas?.some(region=>flat.filter(p=>inside(p,region)).length<8))return false;
      if(spec.axis){
        const half=side=>flat.filter(p=>side*(p.x-320)>14);
        return [-1,1].every(side=>half(side).length>12&&half(side).filter(p=>hits({x:640-p.x,y:p.y},half(-side),37)).length/half(side).length>.72);
      }
      return true;
    }
    case 'rule':{
      const selected=value.rule??[];
      return selected.length===spec.size&&new Set(selected).size===spec.size&&selected.every(s=>spec.choices.includes(s))&&
        traceValid(ruleBoard(spec,selected),value);
    }
    default:return false;
  }
}

export function ruleBoard(spec,selected){
  return {...spec,type:'trace',paths:row(Array.from({length:spec.repeats},()=>selected).flat(),{scale:.95}),tolerance:spec.size*spec.repeats>6?13:20,lined:true};
}

export function ready(spec){
  if(!spec?.prompt)return false;
  switch(spec.type){
    case 'trace':return spec.paths?.length>0&&spec.paths.every(path=>path.length>=2&&path.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=640&&p.y>=0&&p.y<=430));
    case 'hatch':return spec.regions?.length>0&&spec.regions.every(region=>hatchSample(region).every(path=>path.length===2));
    case 'grid':return spec.cols>0&&spec.rows>0&&(spec.free||spec.matrix?.length===spec.rows&&spec.matrix.every(row=>row.length===spec.cols));
    case 'mosaic':return spec.pieces?.length>1;
    case 'order':return spec.items?.length>1;
    case 'tap':return spec.points?.length>1;
    case 'hand':return spec.moves?.length>0;
    case 'steps':return spec.parts?.length>1&&spec.parts.every(ready);
    case 'free':return spec.min>=1;
    case 'rule':return spec.choices?.length>=spec.size&&spec.repeats>=2;
    default:return false;
  }
}
