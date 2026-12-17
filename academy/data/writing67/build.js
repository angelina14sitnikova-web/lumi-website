import {box,directions,gridLayout,halves,mirror,oval,row,triangle} from '../../writing67/paths.js';

export const trace=(prompt,paths,options={})=>({type:'trace',prompt,paths,...options});
export const steps=(prompt,...parts)=>({type:'steps',prompt,parts});
export const hand=(prompt,moves,options={})=>({type:'hand',prompt,moves,...options});
export const order=(prompt,items,options={})=>({type:'order',prompt,items,...options});
export const connect=(prompt,points,options={})=>trace(prompt,[points],{dots:true,directed:true,tolerance:24,...options});
export const tap=(prompt,points)=>({type:'tap',prompt,points});
export const route=(prompt,path,options={})=>trace(prompt,[path],{directed:true,wide:true,tolerance:25,...options});
export const pattern=(prompt,names,options={})=>{
  const paths=row(names,options);
  const omit=options.omit??Array.from({length:options.prefix??0},(_,i)=>i);
  return trace(prompt,paths.filter((_,i)=>!omit.includes(i)),{
    given:paths.filter((_,i)=>omit.includes(i)),sample:options.copy?paths:undefined,
    guide:!options.copy,lined:options.lined,slots:options.copy?paths.map(path=>path[0].x):undefined,
    tolerance:names.length>6?13:19,...options,
  });
};
export const repeat=(names,n)=>Array.from({length:n},()=>names).flat();
export const symmetry=(prompt,paths,options={})=>trace(prompt,paths.map(mirror),{given:paths,axis:true,guide:false,anchors:true,tolerance:30,...options});
export const half=(prompt,name,options)=>symmetry(prompt,halves[name],options);
export const dict=(prompt,start,commands,options={})=>{
  const cols=options.cols??6,rows=options.rows??5,layout=gridLayout(cols,rows,true);
  const moves=commands.split(' ').map(token=>[token[0],Number(token.slice(1)||1)]);
  let [x,y]=start;
  const vertices=[start];
  for(const [key,n] of moves){
    const direction=directions[key];
    if(!direction||!Number.isInteger(n)||n<1)throw new Error('Invalid command '+key);
    for(let i=0;i<n;i++)vertices.push([x+=direction.x,y+=direction.y]);
  }
  if(vertices.some(([c,r])=>c<0||c>cols||r<0||r>rows))throw new Error('Route outside grid: '+prompt);
  return {type:'trace',prompt,paths:[vertices.map(([c,r])=>layout.at(c,r))],
    start,vertices,grid:{cols,rows},moves,dictation:options.dictation??false,guide:false,directed:true,
    strict:true,tolerance:Math.min(16,layout.step*.26),
    commandAudio:options.dictation?moves.map(([key,n])=>'writing67/media/dict-'+key+n+'.mp3'):null,...options};
};
export const cells=(prompt,lines,options={})=>{
  const matrix=lines.map(line=>[...line].map(s=>s==='.'?'':s));
  if(!matrix[0].length||matrix.some(row=>row.length!==matrix[0].length))throw new Error('Uneven matrix: '+prompt);
  return {type:'grid',prompt,cols:matrix[0].length,rows:matrix.length,matrix,sample:true,...options};
};
export const gridFree=(prompt,cols,rows)=>({type:'grid',prompt,cols,rows,free:true});
export const hatch=(prompt,...regions)=>({type:'hatch',prompt,regions});
export const zone=(outline,angle,count=4)=>({outline:[...outline,outline[0]],angle,count});
export const rectangle=(x,y,w,h,angle,count)=>zone(box(x,y,w,h),angle,count);
export const ellipse=(x,y,rx,ry,angle,count)=>zone(oval(x,y,rx,ry),angle,count);
export const triangular=(x,y,w,h,angle,count)=>zone(triangle(x,y,w,h),angle,count);
export const free=(prompt,options={})=>({type:'free',prompt,min:3,...options});
export const creative=(prompt,size,repeats,options={})=>({type:'rule',prompt,size,repeats,...options});
export const mosaic=(prompt,pieces,given=[])=>({type:'mosaic',prompt,pieces,given});
export const piece=(x,y,shape,tint,options={})=>({x,y,shape,tint,...options});
export const motion=(text,action,title)=>({text,action,title});
export function moduleLessons(index,lessons){
  if(lessons.length!==6)throw new Error('Six lessons required');
  return Object.fromEntries(lessons.map(([scenes,practice],i)=>{
    const id='writing-67-lesson-'+index+'-'+(i+1);
    if(scenes.length!==3||practice.length!==5)throw new Error('Unexpected counts: '+id);
    return [id,{format:'writing67',
      scenes:scenes.map((scene,j)=>({...scene,audioId:id+'-scene-'+(j+1),audio:null})),
      practice:practice.map((task,j)=>{
        const taskId=id+'-task-'+(j+1);
        return {...task,id:taskId,kind:'writing67',audioId:taskId,audio:null,
          commandIds:task.dictation?task.moves.map((_,i)=>taskId+'-command-'+(i+1)):null};
      }),
    }];
  }));
}
