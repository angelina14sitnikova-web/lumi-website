export const token = (id,label,art=id,features={}) => ({id,label,art,...features});
const pairs = {
 apple:'Яблоко',pear:'Груша',banana:'Банан',plum:'Слива',orange:'Апельсин',lemon:'Лимон',peach:'Персик',
 cherry:'Вишня',grapes:'Виноград',ball:'Мяч',doll:'Кукла',car:'Машинка',block:'Кубик',pyramid:'Пирамидка',
 kite:'Воздушный змей',robot:'Робот',boat:'Лодка',train:'Поезд',key:'Ключ',cup:'Чашка',book:'Книга',spoon:'Ложка',
 clock:'Часы',plate:'Тарелка',bowl:'Миска',glass:'Стакан',box:'Коробка',chest:'Сундук',bell:'Колокольчик',
 cat:'Котёнок',dog:'Собака',rabbit:'Зайчик',fox:'Лисёнок',hedgehog:'Ёжик',bear:'Медвежонок',squirrel:'Белочка',
 bird:'Птица',duck:'Утка',sparrow:'Воробей',pigeon:'Голубь',mouse:'Мышонок',fish:'Рыба',butterfly:'Бабочка',
 umbrella:'Зонт',paintbrush:'Кисть',pencil:'Карандаш',boot:'Сапог',hat:'Шапка',scarf:'Шарф',mitten:'Варежка',
 chair:'Кресло',table:'Стол',shelf:'Полка',lamp:'Лампа',lantern:'Фонарь',pillow:'Подушка',rug:'Коврик',
 door:'Дверь',house:'Домик',bridge:'Мост',tree:'Дерево',seed:'Семечко',sprout:'Росток',flower:'Цветок',leaf:'Лист',
 shovel:'Лопатка',pot:'Горшок',watering:'Лейка',water:'Вода',cloud:'Облако',star:'Звезда',sun:'Солнце',moon:'Луна',
 stone:'Камень',mushroom:'Гриб',gem:'Кристалл',flag:'Флажок',fountain:'Фонтан',observatory:'Обсерватория',
 picture:'Картина',cake:'Торт',gift:'Подарок',paper:'Лист бумаги',notebook:'Тетрадь',bicycle:'Велосипед',
 bus:'Автобус',basket:'Корзина',map:'Карта',backpack:'Рюкзак',button:'Пуговица',snowman:'Снеговик',
 forest:'Лес',carrot:'Морковь',nut:'Орех',stand:'Подставка',rain:'Дождь',drum:'Барабан',triangle:'Треугольник',
 long:'Длинный звук',short:'Короткий звук',lumi:'Луми',girl:'Девочка',arrow:'Стрелка',
};
export const thing = id => token(id,pairs[id]);
export const things = ids => ids.split(' ').map(thing);
const names={red:'красный',blue:'синий',yellow:'жёлтый',green:'зелёный',violet:'фиолетовый',
 white:'белый',silver:'серебряный',black:'чёрный',orange:'оранжевый',cyan:'голубой'};
const shapes={circle:'круг',square:'квадрат',star:'звезда',triangle:'треугольник'};
export const figure = (color,shape,size='medium',edge) => token([color,shape,size,edge].filter(Boolean).join('-'),
  [size==='small'?'Маленькая фигура':size==='big'?'Большая фигура':'Фигура',shapes[shape],names[color],edge?'серебряный край':null].filter(Boolean).join(', '),
  null,{shape,color,size,edge});
export const variant = (art,id,features,label=thing(art).label) => token(id,label,art,features);
export const cards = list=>list.map(entry=>typeof entry==='string'?thing(entry):entry);
export const scene = (text,kind,items=[],extra={})=>({text,kind,items:cards(items),voiceSrc:null,...extra});
export const lesson = (scenes,...practice)=>({scenes,practice});
export const define = (world,lessons)=>Object.fromEntries(lessons.map((lesson,index)=>{
 const id='memory-67-lesson-'+world+'-'+(index+1);
 return [id,{world,format:'memory67',scenes:lesson.scenes,practice:lesson.practice.map((rounds,i)=>({
   kind:'memory67',id:id+'-practice-'+(i+1),rounds:[rounds].flat().map(round=>({...round,voiceSrc:null})),
 }))}];
}));
export const select = (prompt,items,correct,extra={})=>({mode:'pick',prompt,items:cards(items),
 correct:typeof correct==='function'?items.filter(correct).map(x=>x.id):[correct].flat(),...extra});
export function sort(prompt,items,groups,assign){
 return {mode:'sort',prompt,items:cards(items),groups:cards(groups),correct:items.map(assign)};
}
export const place = (prompt,items,correct,extra={})=>({mode:'grid',prompt,items:cards(items),correct,...extra});
export const order = (prompt,items,correct,extra={})=>({mode:'order',prompt,items:cards(items),correct,...extra});
export function pictureDiff(prompt,before,after,extra={}){
 const first=cards(before), second=cards(after);
 return {mode:'difference',prompt,before:first,after:second,
   correct:first.flatMap((item,i)=>item?.id===second[i]?.id?[]:[i]),...extra};
}
export function remember(prompt,targets,decoys=[],extra={}) {
 const display=cards(targets);
 return select(prompt,[...display,...cards(decoys)],display.map(card=>card.id),{study:{items:display},...extra});
}
export function gridMemory(prompt,items,layout,cols,extra={}) {
 return place(prompt,items,layout,{study:{items:cards(items),layout,cols},cols,...extra});
}
export function story(prompt,items,decoys=[],extra={}) {
 const display=cards(items);
 return order(prompt,[...display,...cards(decoys)],display.map(card=>card.id),{study:{items:display,story:true},...extra});
}
export const action=(id,label,art,targets=[])=>token(id,label,art,{targets:cards(targets)});
export function soundSequence(prompt,items,ids,extra={}){
 return order(prompt,items,ids,{study:{audio:ids},repeat:true,...extra});
}
export function wordsMemory(prompt,ids,decoys,ordered=false){
 const target=things(ids), other=things(decoys);
 const extras={study:{speech:target.map(x=>x.label).join(', ')}};
 return ordered?order(prompt,[...target,...other],target.map(x=>x.id),extras)
   :select(prompt,[...target,...other],target.map(x=>x.id),extras);
}
export const routes = {up:'↑',right:'→',down:'↓',left:'←'};
export function route(prompt,width,height,steps,marks={},start=[0,height-1]){
 const map={width,height,steps,marks,start};
 return {mode:'route',prompt,map,correct:steps,study:{map}};
}
