export const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export const commands={up:'Вверх',down:'Вниз',left:'Влево',right:'Вправо',take:'Взять предмет',put:'Положить предмет',activate:'Запустить механизм'};
export const marks={up:'↑',down:'↓',left:'←',right:'→',take:'↓',put:'↑',activate:'⏻'};
export const point=(x,y)=>x+','+y;
export const coords=cell=>cell.split(',').map(Number);
export const grid=(width,height,start,goal,extra={})=>({width,height,start,goal,walls:[],keys:{},doors:{},items:{},waypoints:[],...extra});
export function validGrid(map){
 if(!map||!Number.isInteger(map.width)||!Number.isInteger(map.height)||map.width<2||map.height<2||map.width>8||map.height>8)return false;
 const inside=cell=>{
  if(typeof cell!=='string')return false;
  const [x,y]=coords(cell);
  return point(x,y)===cell&&[x,y].every(Number.isInteger)&&x>=0&&y>=0&&x<map.width&&y<map.height;
 };
 const locations=[map.start,map.goal,...map.walls,...map.waypoints,...Object.keys(map.keys),...Object.keys(map.doors),...Object.keys(map.items)];
 return locations.every(inside)&&!map.walls.includes(map.start)&&!map.walls.includes(map.goal);
}
export function enter(map,state){
 const keys=map.keys[state.cell] ? [...new Set([...state.keys,map.keys[state.cell]])].sort() : state.keys;
 const visited=state.cell===map.waypoints[state.visited]?state.visited+1:state.visited;
 return {...state,keys,visited};
}
export function initial(map){
 return enter(map,{cell:map.start,keys:[],visited:0,carrying:null,items:{...map.items},active:false});
}
export function transition(map,state,command){
 if(Object.hasOwn(directions,command)){
  const [x,y]=coords(state.cell),[dx,dy]=directions[command],target=point(x+dx,y+dy);
  if(x+dx<0||x+dx>=map.width||y+dy<0||y+dy>=map.height)return {error:'Дальше край карты.'};
  if(map.walls.includes(target))return {error:'Здесь препятствие.'};
  if(map.doors[target]&&!state.keys.includes(map.doors[target]))return {error:'Сначала найди ключ от этой двери.'};
  return {state:enter(map,{...state,cell:target})};
 }
 if(command==='take'){
  if(state.carrying||!Object.hasOwn(state.items,state.cell))return {error:'Здесь невозможно взять предмет.'};
  const items={...state.items},carrying=items[state.cell];delete items[state.cell];
  return {state:{...state,carrying,items}};
 }
 if(command==='put'){
  if(!state.carrying||state.items[state.cell])return {error:'Сюда пока нельзя положить предмет.'};
  return {state:{...state,carrying:null,items:{...state.items,[state.cell]:state.carrying}}};
 }
 if(command==='activate'&&state.cell===map.goal)return {state:{...state,active:true}};
 return {error:'Эта команда здесь не срабатывает.'};
}
export function reached(map,state){
 return state.cell===map.goal&&state.visited===map.waypoints.length&&
  (!map.delivery||state.items[map.goal]===map.delivery)&&(!map.needsActivation||state.active)&&
  (!map.holding||state.carrying===map.holding);
}
export function execute(map,program){
 let state=initial(map);
 for(const [index,command] of program.entries()){
  const result=transition(map,state,command);
  if(result.error)return {...result,index,state};
  state=result.state;
 }
 return {state,success:reached(map,state)};
}
const stateKey=state=>JSON.stringify([state.cell,state.keys,state.visited,state.carrying,
 Object.entries(state.items).sort(([a],[b])=>a.localeCompare(b)),state.active]);
export function solve(map,maxStates=50000){
 if(!validGrid(map))return {status:'invalid'};
 const available=map.delivery||map.holding||map.needsActivation?Object.keys(commands):Object.keys(directions);
 const first=initial(map),queue=[{state:first,parent:-1,command:null}],seen=new Set([stateKey(first)]);
 for(let head=0;head<queue.length;head++){
  const {state}=queue[head];
  if(reached(map,state)){
   const program=[];
   for(let i=head;queue[i].parent!==-1;i=queue[i].parent)program.push(queue[i].command);
   return {status:'solved',program:program.reverse()};
  }
  for(const command of available){
   const next=transition(map,state,command).state;
   if(!next)continue;
   const key=stateKey(next);
   if(seen.has(key))continue;
   if(queue.length>=maxStates)return {status:'limit'};
   seen.add(key);queue.push({state:next,parent:head,command});
  }
 }
 return {status:'blocked'};
}
