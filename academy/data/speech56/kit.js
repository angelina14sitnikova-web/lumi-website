import {language} from '../speech34/builders.js';
import {demo,step,visual,token} from '../speech45/builders.js';
import {choose,multi,place,order,say,task} from '../speech34/builders.js';
export {visual,token};
export const card=(id,label,art=id,extra={})=>token(id,art,{label,...extra});
export const plot=(...objects)=>({props:objects.map((item,i)=>Array.isArray(item)?item:[item,8+i*164/objects.length,61,.87/objects.length+.26,'rise'])});
export const show=(prompt,model,...art)=>demo(prompt,...art.map((value,i)=>step(value,Array.isArray(model)?model[i]:model,'rise')));
export const select=(type,prompt,model,options,correct,context,extra={})=>({...choose(prompt,model,options,correct,{context,...extra}),type});
export const some=(type,prompt,model,options,correct,count,context)=>({...multi(prompt,model,options,correct,count,{context}),type});
export const match=(type,prompt,model,options,slots,extra={})=>({...place(prompt,model,options,slots,extra),type});
export const arrange=(type,prompt,model,options,expected,extra={})=>({...order(prompt,model,options,expected,extra),type});
export const speak=(type,prompt,model,options,extra={})=>({...say(prompt,model,options.map((option,i)=>typeof option==='object'&&!option.art?token('picture-'+i,option):option),'speak',{...extra,requiresAdult:true}),type});
export const game=(title,...rounds)=>task(title,...rounds);
export const words=(entries)=>entries.map(([label,art,id],i)=>card(id??'option-'+i,label,art));
export const picks=(type,prompt,model,entries,valid,context,extra)=>{
 const cards=words(entries);return select(type,prompt,model,cards,valid.map(i=>cards[i].id),context,extra);
};
export const list=(type,prompt,model,entries,valid,count,context)=>{
 const cards=words(entries);return some(type,prompt,model,cards,valid.map(i=>cards[i].id),count,context);
};
export const practice=(title,round)=>game(title,round);
export const free=(title,prompt,sample,...image)=>game(title,speak('creativeSpeech',prompt,sample,image));
export function define(world,lessons){
 return Object.fromEntries(lessons.map(([goal,scenes,...practice],i)=>{
  const id=`speech-56-lesson-${world}-${i+1}`;
  return [id,{format:'speech56',world,goal,scenes:scenes.map(scene=>({...scene,audioIndex:true,audioSrc:`speech56/media/voice-${world}.json`})),practice:practice.map((activity,j)=>({
    ...activity,audioSrc:`speech56/media/voice-${world}.json`,kind:'speech56',id:`${id}-exercise-${j+1}`,type:activity.rounds[0].type,goal,
    rounds:activity.rounds.map((round,k)=>({...round,audioSrc:`speech56/media/voice-${world}.json`,audioIndex:true,id:`${id}-exercise-${j+1}-round-${k+1}`,goal,
     difficulty:j+1,check:round.correct?'acceptable options':round.slots?'slot constraints':'confirmation',
     hint:round.hint??round.adultPrompt})),
  }))}];
 }));
}

export const A=(title,kind,prompt,model,correct,others,context)=>practice(title,picks(kind,prompt,model,[...others.slice(0,1),correct,...others.slice(1)],[1],context));
export const B=(title,kind,prompt,model,options,slots,extra)=>practice(title,match(kind,prompt,model,options,slots,extra));
export const C=(title,kind,prompt,model,options,expected,extra)=>practice(title,arrange(kind,prompt,model,options,expected,extra));
export const T=(title,kind,prompt,model,art,extra)=>game(title,speak(kind,prompt,model,art,extra));
export const phrases=(...parts)=>parts.map(([id,text,art])=>card(id,text,art));
export const open=(kind,prompt,model,groups,extra={})=>({...language(prompt,model,'creative',{requiresAdult:true,...extra}),type:kind,cards:[],groups});
export const branch=(prompt,model,nodes,extra={})=>({...language(prompt,model,'branch',{...extra}),type:'dialogueBranching',cards:[],nodes});
export function sentence(prompt,model,cards,orders,extra={}){
 const length=orders[0].length;
 const slots=Array.from({length},(_,i)=>['arrow',[...new Set(orders.map(order=>order[i]))],`Часть ${i+1}`]);
 return match('sentenceBuilder',prompt,model,cards,slots,{responseMode:'compose',orders,...extra});
}
export const group=(id,label,pairs,extra={})=>({id,label,options:pairs.map(([label,art])=>({label,art})),...extra});
