const colorLabels={red:'красный', blue:'синий', yellow:'жёлтый', green:'зелёный', violet:'фиолетовый',
  teal:'бирюзовый', orange:'оранжевый', pink:'розовый', cyan:'голубой'};
const shapeLabels={circle:'круг',square:'квадрат',triangle:'треугольник',star:'звезда',rect:'прямоугольник',oval:'овал'};
const sizeLabels={small:'маленький',medium:'средний',big:'большой'};
export const traitLabels={color:'Цвет',shape:'Форма',size:'Размер'};
export const valueLabel = value => colorLabels[value] ?? shapeLabels[value] ?? sizeLabels[value] ?? value;
export const figure = (color,shape,size='medium') => ({color,shape,size,
  label:[sizeLabels[size],colorLabels[color],shapeLabels[shape]].join(' ')});
export const item = (art,label,extra={}) => ({art,label,...extra});
export const word = (label,art) => item(art,label);
export const count = (count,art='star') => ({art,label:String(count),count});
export const tiles = (values,art='star') => values.map(n=>count(n,art));
export const scene = (text, kind, props={}) => ({text,kind,...props, voiceSrc:null});
export const lesson = (scenes,...practice) => ({scenes,practice});
export const define = (world, lessons) =>
  Object.fromEntries(lessons.map(({scenes,practice},i)=>{
    const id='logic-67-lesson-'+world+'-'+(i+1);
    return [id,{world,format:'logic67',scenes,practice:practice.map((rounds,j)=>({
      id:id+'-practice-'+(j+1),kind:'logic67',
      rounds:(Array.isArray(rounds)?rounds:[rounds]).map(round=>({...round,voiceSrc:null})),
    }))}];
  }));
const make = (mode,prompt,hint,extra) => ({mode,prompt,hint,...extra});
const matches = (items,rule) => items.flatMap((entry,i)=>rule(entry,i)?[i]:[]);
export const pick = (prompt,items,rule,hint,extra={}) =>
  make('pick',prompt,hint,{items,correct:typeof rule==='function'?matches(items,rule):[rule],unique:true,...extra});
export const select = (prompt,items,rule,hint,extra={}) =>
  make('multi',prompt,hint,{items,correct:typeof rule==='function'?matches(items,rule):rule,...extra});
export const sort = (prompt,items,bins,rule,hint,extra={}) =>
  make('sort',prompt,hint,{items,bins,correct:items.map(rule),...extra});
export function by(prompt,items,trait,values) {
  return sort(prompt,items,values.map(value=>({label:valueLabel(value),[trait]:value})),
    item=>values.indexOf(item[trait]),'Посмотри на значки корзин. Сейчас важен только один признак.');
}
export function venn(prompt,items,traits,first,second) {
  return sort(prompt,items,[{label:'Только '+traits[0]},{label:'Подходят оба признака'},
    {label:'Только '+traits[1]},{label:'Вне обручей'}],entry=>first(entry) ?
    (second(entry)?1:0):(second(entry)?2:3),
  'Проверь каждый признак отдельно. Если подходят оба, положи фигуру в пересечение.',{venn:true,traits});
}
export const openSort = (items,traits=['color','shape','size']) => make('openSort',
  'Выбери правило и разложи фигуры. Покажи взрослому, почему они вместе.',
  'Сначала выбери значок признака. Затем проверь этот признак у каждой фигуры.',{items,traits});
export const order = (prompt,items,hint='Посмотри, что должно произойти сначала.',extras={}) =>
  make('order',prompt,hint,{items,correct:items.map((_,i)=>i),...extras});
export const evidence = (prompt,labels,correct,hint) => select(prompt,labels.map(([label,art])=>word(label,art)),correct,hint);
export const pattern = (prompt,items,correct,unlocked,prefill=[],hint='Сравни одинаковые части ряда и посмотри, что должно стоять на этом месте.') =>
  make('pattern',prompt,hint,{items,correct,unlocked,prefill:correct.map((value,i)=>unlocked.includes(i)?(prefill[i]??null):value)});
export const repeat = (block,times) => Array.from({length:times},()=>block).flat();
export const gaps = (prompt,items,block,times,unlocked,wrong={},hint) => {
  const row=repeat(block,times);
  const prefill=row.map((value,i)=>unlocked.includes(i)?(wrong[i]??null):value);
  return pattern(prompt,items,row,unlocked,prefill,hint);
};
export const invent = (prompt,items,blocks,lengths,steps) => make('invent',prompt,
  steps?'Проверь, одинаково ли изменилось число предметов каждый раз.':'Собери первый блок из разных предметов и повтори его целиком.',
  {items,blocks,lengths,steps});
export const arrow = direction => ({direction,label:{up:'Вверх',right:'Вправо',down:'Вниз',left:'Влево'}[direction]});
export function map(width,height,start,goal,{walls=[],via=[],collect=[]}={}) {
  const index=([x,y])=>(height-y)*width+x-1;
  const keys=Object.fromEntries(collect.map((pos,i)=>[index(pos),'crystal-'+i]));
  return {width,height,start:index(start),goal:index(goal),walls:walls.map(index),via:via.map(index),keys,needKeys:Object.values(keys)};
}
export const route = (prompt,map,props={}) => make('route',prompt,
  'Запусти команды ещё раз. Следи, где Луми остановился и какие метки остались.',{map,...props});
export const predict = (prompt,map,program) => make('predict',prompt,
  'Следуй по стрелкам от старта и отмечай по одной клетке за команду.',{map,program});
export const rotate = (prompt,pieces,targets) => make('rotate',prompt,
  'Поверни деталь на четверть оборота. Сравни её направление и выступы с образцом.',{pieces,targets});
export const mosaic = (prompt,items,correct,cols,start=[]) => make('mosaic',prompt,
  'Сравни клетки с образцом. Для отражения ищи клетку на таком же расстоянии от оси.',
  {items,correct,cols,start});
export const assemble = (prompt,width,height,silhouette,pieces=silhouette.map(([shape])=>shape),example=silhouette.map(([,x,y,turn])=>[x,y,turn??0])) =>
  make('assemble',prompt,'Сравни край детали с контуром. Поверни деталь, если она не помещается.',{width,height,silhouette,pieces,example});
export const observe = (prompt,apparatus,items,correct,parameter,conclusion) =>
  make('observe',prompt,'Запусти опыт и сравни видимый результат с карточками.',{apparatus,items,correct:[correct],parameter,conclusion});
