export const round=(kind,prompt,options,answer,extra={})=>({kind,prompt,options,answer,...extra});
export const set=(sample,options,prompt='Найди предметы, которые были в образце.')=>round('visualMemory',prompt,options,sample,{sample});
export const find=(sample,options,prompt='Найди такую же картинку.')=>round('visualAttention',prompt,options,sample,{sample:[sample]});
export const spot=(scene,answer,prompt='Найди предметы с образца на картинке.',sample=answer)=>round('spot',prompt,[].concat(answer),[].concat(answer),{scene,sample:[].concat(sample)});
export const diff=(left,right,answer,prompt='Покажи, что изменилось.')=>round('difference',prompt,answer,answer,{left,right});
export const track=(options,paths,subject,prompt='Проследи за выделенным предметом и покажи, где он остановился.',screen=false)=>round('track',prompt,options,options[paths[0].at(-1)],{paths,subject,screen});
export const changed=(sample,after,options,answer,prompt)=>round('visualMemory',prompt,options,answer,{sample,after});
export const layout=(sample,columns,prompt='Верни предметы в ячейки по памяти.')=>round('spatialMemory',prompt,[...new Set(sample.filter(Boolean))],sample,{sample,columns});
export const order=(sample,options=Array.from(new Set([...sample].reverse())),prompt='Восстанови порядок показа.')=>round('storyMemory',prompt,options,sample,{sample,ordered:true});
export const question=(sample,options,index,prompt)=>round('storyMemory',prompt,options,sample[index],{sample});
export const sound=(clips,options,answer,prompt='Послушай и выбери.',extra={})=>round('auditoryAttention',prompt,options,answer,{clips,...extra});
export const soundOrder=(clips,options,answer=clips,prompt='Повтори звуки в услышанном порядке.',extra={})=>round('auditoryMemory',prompt,options,answer,{clips,ordered:true,...extra});
export const words=(clips,options,answer,prompt='Выбери оба названных предмета.',ordered=false)=>round('verbalMemory',prompt,options,answer,{clips,ordered});
export const rhythm=(intervals,choices=null)=>round('rhythmMemory',choices?'Послушай и выбери рисунок ударов.':'Повтори удары на барабане.',choices?.map((_,i)=>String(i))??['drum'],choices?String(choices.findIndex(v=>v.join(',')===intervals.join(','))):intervals,{intervals,choices,clips:intervals.map(()=>'beat').concat('beat')});
export const actions=(initial,steps,prompt,extra={})=>round('actionSequence',prompt,[...new Set(steps.flatMap(step=>step.options??[step.id]))],steps.map(step=>step.id),{initial,steps,ordered:true,...extra});
export const step=(id,art,...distractors)=>({id,art,options:[id,...distractors]});
export const move=(sample,physical=false,prompt='Запомни движения и повтори их.')=>round('movementImitation',prompt,['clap','up','down','side','shoulders'],physical?'together':sample,{sample,physical,ordered:!physical});
export const scene=(text,example)=>({text,example});
export const task=(title,...rounds)=>({title,rounds});
export function moduleLessons(world,entries){
 return Object.fromEntries(entries.map(([scenes,...games],i)=>{
  const id='memory-45-lesson-'+world+'-'+(i+1);
  return [id,{format:'memory45',world,scenes,practice:games.map((game,j)=>({
   ...game,kind:'memory45',rounds:game.rounds.map((exercise,k)=>({
    id:id+'-exercise-'+(j+1)+'-'+(k+1),goal:game.title,level:j+1,hint:'Повтори образец или попробуй с подсказкой.',feedback:'Получилось!',
    ...exercise,
   })),
  }))}];
 }));
}
