const ellipse=(width,height)=>Array.from({length:20},(_,i)=>{
  const angle=i*Math.PI/10;
  return [(1+Math.cos(angle))*width/2,(1+Math.sin(angle))*height/2];
});
const shapes={circle:ellipse(1,1),oval:ellipse(2,1),tail:ellipse(.5,1.25),
  smallRoof:[[0,.5],[.25,0],[.5,.5]],square:[[0,0],[1,0],[1,1],[0,1]],rectangle:[[0,0],[2,0],[2,1],[0,1]],
  triangle:[[0,0],[1,0],[0,1]],roof:[[0,1],[.5,0],[1,1]],wideRoof:[[0,1],[1,0],[2,1]]};
const epsilon=.000001;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function polyArea(points){
  return Math.abs(points.reduce((sum,[x,y],i)=>{
    const [nx,ny]=points[(i+1)%points.length];
    return sum+x*ny-y*nx;
  },0)/2);
}
export function geometryPolygon(shape,placement){
  const vertices=shapes[shape];
  if(!vertices||!placement)return [];
  const [tx,ty,rotation=0]=placement;
  const radians=rotation*Math.PI/180;
  const rotated=vertices.map(([x,y])=>[x*Math.cos(radians)-y*Math.sin(radians),x*Math.sin(radians)+y*Math.cos(radians)]);
  const x0=Math.min(...rotated.map(([x])=>x)),y0=Math.min(...rotated.map(([,y])=>y));
  return rotated.map(([x,y])=>[x-x0+tx,y-y0+ty]);
}
function intersection(subject,clip){
  return clip.reduce((input,a,i)=>{
    const b=clip[(i+1)%clip.length],result=[];
    input.forEach((point,index)=>{
      const previous=input[(index+input.length-1)%input.length];
      const cp=cross(a,b,point),cv=cross(a,b,previous);
      if((cp>=-epsilon)!==(cv>=-epsilon)){
        const ratio=cv/(cv-cp);
        result.push(previous.map((val,axis)=>val+(point[axis]-val)*ratio));
      }
      if(cp>=-epsilon)result.push(point);
    });
    return result;
  },subject);
}
export function geometryAnswer(r,response) {
  if(!Array.isArray(response)||response.length!==r.pieces.length)return false;
  const valid=r.pieces.every((_,i)=>{
    const p=response[i];
    if(p===null&&r.free)return true;
    return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&
      p[0]>=0&&p[1]>=0&&p[0]<r.width&&p[1]<r.height&&p[2]%90===0;
  });
  if(!valid)return false;
  const pieces=r.pieces.flatMap((shape,i)=>response[i]?[geometryPolygon(shape,response[i])]:[]);
  if(r.free)return pieces.length>0&&pieces.every(polygon=>polygon.every(([x,y])=>x<=r.width+epsilon&&y<=r.height+epsilon));
  if(r.preset&&response.every((value,i)=>value.join(',')===r.preset[i].join(',')))return false;
  const silhouette=r.silhouette.map(([shape,x,y,rotation])=>geometryPolygon(shape,[x,y,rotation??0]));
  const area=polygons=>polygons.reduce((sum,polygon)=>sum+polyArea(polygon),0);
  if(Math.abs(area(pieces)-area(silhouette))>epsilon)return false;
  return pieces.every((polygon,i)=>{
    const fill=silhouette.reduce((sum,target)=>sum+polyArea(intersection(polygon,target)),0);
    return Math.abs(polyArea(polygon)-fill)<epsilon&&pieces.slice(0,i).every(other=>polyArea(intersection(polygon,other))<epsilon);
  });
}
export function jigsawAnswer(r,response){
  if(!Array.isArray(response)||response.length!==r.positions.length)return false;
  return r.positions.every((position,index)=>response[index]===position);
}
const modulo=(a,n)=>((a%n)+n)%n;
export function rotationAnswers(r){
  return r.options.flatMap((angle,index)=>{
    const same=modulo(angle-r.angle,r.period??360)===0;
    return same?[index]:[];
  });
}
export function splitAnswers(r){
  return r.options.flatMap((cut,index)=>{
    const [axis,pos]=cut;
    const valid=r.parts===4?axis==='cross'&&pos===.5:
      (axis==='vertical'||axis==='horizontal'||axis==='diagonal'&&r.figure!=='circle')&&pos===.5;
    return valid?[index]:[];
  });
}
