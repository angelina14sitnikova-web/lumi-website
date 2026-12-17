import {BOARD} from '../writing/geometry.js';

export const point = (x,y) => ({x,y});
export const poly = (...pairs) => pairs.map(([x,y])=>point(x,y));
export const move = (path,x,y,sx=1,sy=sx) => path.map(p=>point(x+p.x*sx,y+p.y*sy));
export const mirror = path => path.map(p=>point(BOARD.width-p.x,p.y));
export const join = (...paths) => paths.flatMap((path,i)=>i?path.slice(1):path);
export function bezier(start,...curves){
  let [x,y]=start;
  const path=[point(x,y)];
  for(const [a,b,c,d,e,f] of curves){
    for(let i=1;i<=16;i++){
      const t=i/16,u=1-t;
      path.push(point(u**3*x+3*u*u*t*a+3*u*t*t*c+t**3*e,u**3*y+3*u*u*t*b+3*u*t*t*d+t**3*f));
    }
    [x,y]=[e,f];
  }
  return path;
}
export function oval(x,y,rx,ry,from=-90,to=270){
  const n=Math.ceil(Math.abs(to-from)/8);
  return Array.from({length:n+1},(_,i)=>{
    const theta=(from+(to-from)*i/n)*Math.PI/180;
    return point(x+rx*Math.cos(theta),y+ry*Math.sin(theta));
  });
}
export const marks={
  bar:poly([0,-58],[0,58]),short:poly([0,5],[0,58]),long:poly([0,-74],[0,58]),
  slant:poly([22,-58],[-22,58]),circle:oval(0,0,29,29),oval:oval(0,0,28,54),
  left:oval(0,0,30,53,-50,-310),right:oval(0,0,30,53,-130,130),
  arc:oval(0,31,32,55,180,360),wave:bezier([-36,14],[-20,14,-20,-27,0,-12],[14,-1,17,28,36,9]),
  hook:bezier([0,-58],[0,-25,-7,42,1,55],[9,73,27,51,30,34]),
  upLoop:bezier([-38,54],[-5,13,39,-50,20,-68],[-2,-89,-20,-19,-6,9],[8,37,23,52,40,52]),
  downLoop:bezier([-39,-37],[-20,-44,-10,-15,3,44],[11,82,39,69,20,34],[7,10,-16,-15,39,-33]),
  loop:bezier([-34,44],[-11,43,38,-30,18,-48],[-4,-68,-37,-20,-7,7],[12,24,16,45,36,44]),
};
export const symbols = {bar:'палочка',short:'короткая линия',long:'длинная линия',slant:'наклонная палочка',
  circle:'круг',oval:'овал',left:'полуовал, открытый вправо',right:'полуовал, открытый влево',
  arc:'дуга',wave:'волна',hook:'палочка с крючком',loop:'петля',upLoop:'восходящая петля',downLoop:'нисходящая петля'};

export function row(elements,{y=218,left=48,right=592,scale:ratio=1}={}){
  const gap=(right-left)/elements.length;
  return elements.map((name,i)=>move(marks[name],left+(i+.5)*gap,y,Math.min(ratio,gap/85)));
}
export function linked(elements,x=70,y=220,w=500){
  const width=w/elements.length;
  const parts=row(elements,{left:x,right:x+w,y,scale:1.04});
  const result=[point(x,y)];
  parts.forEach((path,i)=>result.push(point(x+i*width,y),...path,point(x+(i+1)*width,y)));
  return result;
}
export const box=(x,y,w,h)=>poly([x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]);
export const triangle=(x,y,w,h)=>poly([x,y+h],[x+w/2,y],[x+w,y+h],[x,y+h]);

const wingTop=bezier([320,183],[306,137,231,58,158,56],[55,52,64,178,113,192],[160,210,242,224,320,215]);
const wingBottom=bezier([320,215],[268,203,139,205,121,247],[84,333,155,364,214,348],[267,335,300,289,320,250],[322,235,320,227,320,215]);
const leafHalf=bezier([320,46],[289,83,151,117,185,243],[201,309,247,343,320,373]);
const heartHalf=bezier([320,154],[269,61,163,66,139,143],[106,225,199,300,320,365]);
const vaseHalf=bezier([320,91],[292,91,254,91,225,91],[226,148,259,155,238,193],[169,263,175,339,238,353],[265,358,287,361,320,361]);
const castleHalf=poly([320,96],[294,96],[294,126],[264,126],[264,96],[231,96],[231,201],[202,201],[202,160],[168,160],[168,193],[132,193],[132,160],[96,160],[96,342],[320,342]);
const flowerHalf=bezier([320,364],[242,360,182,351,185,284],[182,254,230,282,301,328],[309,301,319,263,320,229],[222,267,189,190,258,166],[171,97,253,56,284,112],[283,58,310,47,320,49]);
export const halves={heart:[heartHalf],leaf:[leafHalf],vase:[vaseHalf],castle:[castleHalf,box(152,231,43,67)],
  butterfly:[wingTop,wingBottom],flower:[flowerHalf]};
export const pictures={
  apple:[bezier([320,133],[289,105,218,101,178,147],[116,218,192,365,254,360],[282,355,303,337,320,342],[350,339,357,364,397,359],[452,347,514,205,467,149],[434,109,365,106,320,133]),
    bezier([320,135],[319,108,326,76,347,61]),bezier([335,102],[349,62,388,51,412,60],[395,86,374,108,335,102])],
  cloud:[bezier([128,290],[66,294,69,197,143,199],[128,126,207,96,255,140],[289,56,407,58,436,153],[528,125,574,218,520,250],[544,302,479,321,443,293],[395,328,336,318,309,305],[242,329,175,325,128,290])],
  leaf:[join(leafHalf,mirror(leafHalf).reverse()),poly([320,73],[320,373]),poly([319,231],[268,184],[241,169])],
  fish:[bezier([433,203],[397,92,218,95,119,209],[194,307,362,322,433,249],[471,269,506,305,555,295],[532,264,521,228,555,160],[515,162,467,188,433,203]),
    bezier([304,244],[299,219,314,213,352,243],[330,269,305,273,304,244]),oval(180,198,13,13)],
  house:[poly([131,204],[320,67],[509,204],[476,204],[476,361],[164,361],[164,204],[131,204]),box(202,224,58,55),box(385,224,54,55),poly([280,361],[280,246],[350,246],[350,361]),poly([393,120],[393,74],[426,74],[426,143])],
  basicHouse:[poly([184,217],[320,91],[456,217],[436,217],[436,360],[204,360],[204,217],[184,217]),box(287,259,64,101)],
  balloon:[oval(320,166,120,110),poly([306,275],[290,301],[350,301],[333,275]),bezier([320,301],[290,337,355,355,320,402])],
  kite:[poly([320,52],[527,208],[320,377],[113,208],[320,52]),poly([113,208],[527,208]),poly([320,52],[320,377])],
  butterfly:[wingTop,wingBottom,mirror(wingTop),mirror(wingBottom),oval(320,230,13,105)],
};
export const travel={
  straight:poly([75,220],[565,220]),
  wave:bezier([58,221],[112,65,191,65,242,224],[299,386,368,372,422,222],[468,98,527,105,583,214]),
  bends:poly([62,324],[179,324],[179,111],[318,111],[318,295],[572,295]),
  zig:poly([55,293],[142,115],[228,294],[313,115],[398,294],[483,115],[580,293]),
  arches:join(oval(150,262,78,100,180,360),oval(306,262,78,134,180,360),oval(462,262,78,100,180,360),poly([540,262],[540,318],[587,318])),
  mixed:join(poly([47,285],[122,285],[184,224]),oval(233,224,49,65,180,360),oval(331,224,49,52,180,360),
    bezier([380,224],[412,214,464,121,432,120],[387,118,410,235,478,232],[508,232,511,182,540,201],[559,218,566,245,599,237])),
};
export const directions={
  R:{x:1,y:0,arrow:'→',word:'вправо'},D:{x:0,y:1,arrow:'↓',word:'вниз'},
  L:{x:-1,y:0,arrow:'←',word:'влево'},U:{x:0,y:-1,arrow:'↑',word:'вверх'},
};
export function gridLayout(cols,rows,vertices=false){
  const step=Math.min(490/cols,330/rows),x=(640-step*cols)/2,y=(430-step*rows)/2;
  return {x,y,step,at:(c,r)=>point(x+(c+(vertices?0:.5))*step,y+(r+(vertices?0:.5))*step)};
}
