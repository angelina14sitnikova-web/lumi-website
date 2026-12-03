export const figures={
 square:[[0,0],[1,0],[1,1],[0,1]],
 rect:[[0,0],[2,0],[2,1],[0,1]],
 triangle:[[0,0],[1,0],[0,1]],
 roof:[[0,1],[.5,0],[1,1]],
 corner:[[0,0],[1,0],[1,.23],[.38,.23],[.38,1],[0,1]],
};
const rotations=[([x,y])=>[x,y],([x,y])=>[-y,x],([x,y])=>[-x,-y],([x,y])=>[y,-x]];
export const turn=(angle,by=1)=>(angle+by+4)%4;
export function polygon(type,angle,x=0,y=0,mirror=false){
 const vertices=figures[type].map(([a,b])=>rotations[angle]([mirror?-a:a,b]));
 const minX=Math.min(...vertices.map(v=>v[0])),minY=Math.min(...vertices.map(v=>v[1]));
 return vertices.map(([a,b])=>[a-minX+x,b-minY+y]);
}
function contains(vertices,x,y){
 let inside=false;
 for(let a=0,b=vertices.length-1;a<vertices.length;b=a++){
  const [ax,ay]=vertices[a],[bx,by]=vertices[b];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
export function fitsComposition(round,parts){
 if(!Array.isArray(parts)||parts.length!==round.parts.length||parts.some((part,i)=>
  !part||part.kind!==round.parts[i]||!Number.isInteger(part.x)||!Number.isInteger(part.y)||
  !Number.isInteger(part.angle)||part.angle<0||part.angle>3))return false;
 const polygons=parts.map(part=>polygon(part.kind,part.angle,part.x,part.y));
 if(polygons.some(poly=>poly.some(([x,y])=>x<0||y<0||x>round.width||y>round.height)))return false;
 if(round.free)return true;
 const targets=round.target.map(part=>polygon(part.kind,part.angle,part.x,part.y));
 for(let y=.031;y<round.height;y+=.125)for(let x=.047;x<round.width;x+=.125){
  const count=polygons.filter(poly=>contains(poly,x,y)).length;
  if(count!==Number(targets.some(poly=>contains(poly,x,y))))return false;
 }
 return true;
}
export function rotationMatches(type,answer,target){
 if(!Number.isInteger(answer.angle)||answer.angle<0||answer.angle>3)return false;
 const keys=vertices=>vertices.map(row=>row.map(n=>n.toFixed(5)).join(':')).sort().join(';');
 return keys(polygon(type,answer.angle,0,0,answer.mirror))===keys(polygon(type,target));
}
