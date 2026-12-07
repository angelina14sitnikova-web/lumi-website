import {p,line,ring,arch,curve,waves,routeLine,item} from '../writing34/shape-kit.js';
import {spiral,loop,triangle,square} from '../writing45/kit.js';
import {samplePath} from '../../writing/geometry.js';
export {p,line,ring,arch,curve,waves,routeLine,item,spiral,loop,triangle,square};
export const P=(...points)=>routeLine(...points);
export const rect=(x,y,w,h)=>P([x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]);
export const house=[rect(195,185,250,180),P([195,185],[320,75],[445,185]),rect(293,260,55,105),rect(218,215,48,42),rect(371,215,48,42)];
export const butterfly=P([320,100],[228,67],[139,86],[113,161],[156,221],[118,280],[153,344],[227,338],[320,265]);
export const cloud=curve(103,264,533,264,210,357,412,363).concat(curve(533,264,461,190,567,206,505,167),curve(461,190,311,132,463,111,335,74),curve(311,132,199,181,266,72,208,108),curve(199,181,103,264,145,151,82,199));
export const leaf=curve(120,310,525,107,178,106,364,63).concat(curve(525,107,120,310,481,258,309,361));
export const fish=curve(144,213,472,213,217,98,390,95).concat(P([472,213],[548,133],[548,293],[472,213]),curve(472,213,144,213,372,330,229,328));
export const flower=Array.from({length:145},(_,i)=>{const a=i/144*Math.PI*2,r=118+29*Math.cos(a*6);return p(320+r*Math.cos(a),217+r*Math.sin(a));});
const label='Попробуй продолжить с ближайшей отметки. Можно включить подсказку.';
export function board(type,kind,prompt,fields={}){
 return {type,kind,prompt,instructionText:prompt,narrationText:prompt,hint:label,...fields};
}
export function draw(type,prompt,paths,options={}){
 const {tolerance=32,direction=false,closed=false,guide='wide',dots=false,...rest}=options;
 const targets=paths.map(points=>{
  const samples=samplePath(points,9);
  return {type,points,samples,tolerance,direction,closed,guide,dots:dots?points:undefined,
   checkpoints:[.22,.47,.72].map(t=>samples[Math.round(t*(samples.length-1))])};
 });
 return board(type,'ink',prompt,{mode:'trace',targets,assist:true,...rest});
}
export const hand=(type,prompt,moves,settings={})=>board(type,'hand',prompt,{moves,...settings});
export const seq=(type,prompt,expected,keys=4)=>board(type,'sequence',prompt,{expected,keys});
export const free=(prompt,fields={})=>board('freeDrawing','ink',prompt,{mode:'free',exportable:true,...fields});
export const spatial=(type,prompt,pieces,options={})=>board(type,'spatial',prompt,{pieces:pieces.map(([name,region])=>({name,region})),...options});
export const mosaic=(prompt,columns,slots,preset=[],type='mosaicComposition')=>board(type,'tiles',prompt,{columns,slots,preset,pieces:[...new Set([...slots.filter(Boolean),'rose:circle','blue:square','gold:triangle','mint:circle'])]});
export const sort=(prompt,pieces,bins)=>board('objectSorting','sort',prompt,{pieces:pieces.map(([id,art,goal])=>({id,art,goal})),bins});
export const guided=(prompt,steps)=>board('sequentialDrawingInstruction','stages',prompt,{steps});
export const mirror=(prompt,paths,extra={})=>draw('symmetryCompletion',prompt,paths.map(path=>path.map(({x,y})=>p(640-x,y))),{
 tolerance:37,guide:'points',samples:paths,axis:320,sampleDivider:line(320,35,320,395),...extra,
});
export const dots=(prompt,points)=>draw('connectDots',prompt,[points],{direction:true,guide:'points',dots:true,tolerance:28});
export const road=(prompt,path,{branches=[],alternates=[],width=36,checkpoints=[],type='mazeDrawing'}={})=>
 board(type,'ink',prompt,{mode:'route',actor:'lumi',goal:'star',width,start:{...path[0],r:32},end:{...path.at(-1),r:32},
  corridors:[path,...alternates],branches,checkpoints,solution:path});
export function define(number,rows){
 return Object.fromEntries(rows.map(([goal,scenes,rounds],i)=>{
  const id='writing-56-lesson-'+number+'-'+(i+1), audioSrc='writing56/media/voice-'+number+'-'+(i+1)+'.mp3';
  const spec=(entry,key)=>{
   const referencePaths=entry.targets?.map(t=>t.points)??entry.corridors??[];
   return {...entry,id:key,goal,audioSrc,visualAssets:[...(entry.items?.map(i=>i.name)??[]),...(entry.pieces?.map(p=>p.name??p.art??p)??[])],
    referencePaths,startPoints:referencePaths.map(path=>path[0]),endPoints:referencePaths.map(path=>path.at(-1)),
    checkpoints:entry.checkpoints??entry.targets?.flatMap(t=>t.checkpoints)??[],allowedRegions:entry.pieces?.map(p=>p.region).filter(Boolean)??(entry.corridors?entry.corridors.map(path=>({path,width:entry.width})):entry.targets?.map(t=>({path:t.points,radius:t.tolerance}))??[]),
    targetObjects:entry.slots??entry.pieces??[],acceptedAnswers:entry.slots??entry.expected??(entry.mode==='trace'?{shapeTolerance:entry.targets.map(t=>t.tolerance)}:entry.mode==='route'?{routeBoundaries:true}:null),
    validationRule:entry.mode==='trace'?(entry.targets.some(t=>t.direction)?'orderedTrajectory':'trajectoryCoverage'):entry.mode==='route'?'connectedCorridor':entry.kind,difficulty:Number(key.match(/-(\d+)(?:-r\d+)?$/)?.[1])||1,
    responseMode:entry.kind,requiresAdult:entry.kind==='hand',
    ...(entry.steps?{steps:entry.steps.map((step,i)=>spec(step,key+'-step-'+(i+1)))}:{})};
  };
  return [id,{format:'writing56',world:number,goal,
   scenes:scenes.map(([description,example],j)=>({id:id+'-scene-'+(j+1),title:'Объяснение Луми',description,board:spec(example,id+'-scene-'+(j+1))})),
   practice:rounds.map((game,j)=>{
    const taskId=id+'-exercise-'+(j+1);
    const entries=[game].flat().map((entry,i)=>spec(entry,taskId+'-r'+(i+1)));
    return {...entries[0],id:taskId,kind:'writing56',title:entries[0].prompt,instruction:entries[0].prompt,rounds:entries};
   })}];
 }));
}
