export const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export const commands={up:'Вверх',down:'Вниз',left:'Влево',right:'Вправо',take:'Взять предмет',put:'Положить предмет',activate:'Активировать механизм'};
const stepCap=60;
export function initialState(map){
  return {position:map.start,items:{...map.items},keys:[],doors:[],carrying:null,via:0,activated:[],
    visited:[map.start],steps:0,failure:null};
}
export function moveCommand(map,from,to){
  const x=to%map.width-from%map.width,y=Math.floor(to/map.width)-Math.floor(from/map.width);
  return Object.keys(directions).find(key=>directions[key][0]===x&&directions[key][1]===y)??null;
}
export function step(map,state,command){
  if(state.failure)return state;
  const fail=reason=>({...state,failure:reason});
  if(!Object.hasOwn(commands,command))return fail('Неизвестная команда.');
  if(state.steps>=stepCap)return fail('Программа уже выполнила шестьдесят шагов.');
  const next={...state,steps:state.steps+1,items:{...state.items},keys:[...state.keys],doors:[...state.doors],
    activated:[...state.activated],visited:[...state.visited]};
  const here=state.position;
  if(Object.hasOwn(directions,command)){
    const [dx,dy]=directions[command],x=here%map.width+dx,y=Math.floor(here/map.width)+dy;
    if(x<0||x>=map.width||y<0||y>=map.height)return fail('Дальше край поля.');
    const dest=y*map.width+x;
    if(map.walls?.includes(dest))return fail('На пути препятствие.');
    const door=map.doors?.[dest];
    if(door&&!next.doors.includes(dest)){
      if(!next.keys.includes(door))return fail('Для этой двери нужен ключ.');
      next.doors.push(dest);
    }
    const key=map.keys?.[dest];
    if(key&&!next.keys.includes(key))next.keys.push(key);
    next.position=dest;next.visited.push(dest);
    if(map.via?.[next.via]===dest)next.via++;
  }else if(command==='take'){
    if(state.carrying||!next.items[here])return fail('Здесь нельзя взять новый предмет.');
    next.carrying=next.items[here];delete next.items[here];
  }else if(command==='put'){
    if(!state.carrying||next.items[here])return fail('Здесь нельзя положить предмет.');
    next.items[here]=state.carrying;next.carrying=null;
  }else{
    if(!map.switches?.includes(here))return fail('На этой клетке нет механизма.');
    if(!next.activated.includes(here))next.activated.push(here);
  }
  return next;
}
export function atGoal(map,state){
  return Boolean(!state.failure&&state.position===map.goal&&state.via===(map.via?.length??0)&&
    (map.needKeys??[]).every(key=>state.keys.includes(key))&&
    Object.entries(map.deliveries??{}).every(([pos,id])=>state.items[pos]===id)&&
    (map.needCarrying===undefined||state.carrying===map.needCarrying)&&
    (map.needActivated??[]).every(pos=>state.activated.includes(pos)));
}
export function runProgram(map,program){
  return program.reduce((state,command)=>step(map,state,command),initialState(map));
}
export function robotAnswer(r,program){
  return Array.isArray(program)&&program.length>0&&program.length<=stepCap&&
    (r.moves===undefined||r.moves===program.length)&&atGoal(r.map,runProgram(r.map,program));
}
export function pathToGoal(map){
  const maxPositions=map.width*map.height;
  if(maxPositions<1||maxPositions>100||Object.keys(map.keys??{}).length>4||(map.via?.length??0)>6)return null;
  const start=initialState(map), queue=[[start,[]]], seen=new Set();
  for(let i=0;i<queue.length&&i<12000;i++){
    const [state,path]=queue[i];
    if(atGoal(map,state))return path;
    for(const direction of Object.keys(directions)){
      const next=step(map,state,direction), hash=[next.position,next.via,next.keys.slice().sort().join(','),next.doors.slice().sort((a,b)=>a-b).join(',')].join('|');
      if(!next.failure&&!seen.has(hash)){
        seen.add(hash);queue.push([next,[...path,direction]]);
      }
    }
  }
  return null;
}
export function sequenceAnswers(r){
  const objects=r.objects;
  if(!objects.length||objects.length>6)return [];
  const valid=[];
  function append(path,remaining){
    if(remaining.length===0){
      if(r.pick==='first')valid.push([path[0]]);
      else if(r.pick==='last')valid.push([path.at(-1)]);
      else if(r.pick==='gap')valid.push([path[r.gap]]);
      else valid.push(path);
      return;
    }
    for(const index of remaining){
      const shape=objects[index].id;
      if(r.before.some(([from,to])=>shape===to&&!path.some(i=>objects[i].id===from)))continue;
      if(r.pick==='gap'&&path.length!==r.gap&&index!==r.template[path.length])continue;
      append([...path,index],remaining.filter(i=>i!==index));
    }
  }
  append([],objects.map((_,i)=>i));
  return valid.filter((row,i)=>valid.findIndex(other=>other.join(',')===row.join(','))===i);
}
