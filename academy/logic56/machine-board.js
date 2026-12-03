import {el,button,svg} from '../writing/ui.js';
import {result,variables,results} from './experiments.js';
import {artwork} from './art.js';

export function mountMachine(host,r,{demo,next,speak}){
 let input={...r.initial},guess=null,observed=null;
 const stage=el('div','l56-machine'),panel=el('div'),status=el('p','l56-status');
 status.setAttribute('role','status');
 const nextButton=button('Дальше',()=>next({inputs:{...input},guess,observed}),true);nextButton.hidden=true;
 const line=(d,stroke='#859ca5',width=11)=>svg('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round'});
 function draw(){
  stage.replaceChildren();
  const field=svg('svg',{viewBox:'0 0 360 160','aria-label':'Игровая модель опыта'});
  field.append(svg('rect',{width:360,height:160,rx:15,fill:'#e5efeb'}));
  const lane=r.world==='ball'||r.world==='water';
  const position=observed==='left'?[56,116]:observed==='right'?[306,116]:observed==='pass'?[288,80]:observed==='fall'?[180,132]:[180,53];
  if(lane){
   field.append(line('M56 126 115 126 180 66 242 126 308 126'));
   field.append(line(input.arrow==='left'||input.slope==='left'?'M182 43l-28 24m1-14-2 15 15-1':'M182 43l29 24m-2-14 3 15-16-2','#306c79',4));
   if(input.shutter==='closed')field.append(line('M173 54v39','#a64e5f',10));
   if(input.obstacle&&input.obstacle!=='none')field.append(svg('rect',{x:input.obstacle==='left'?133:213,y:87,width:20,height:23,rx:3,fill:'#a74d59'}));
  }else if(r.world==='bridge'){
   field.append(line('M67 143h226','#ad8454',9));
   if(input.platform!=='none')field.append(line(input.platform==='wide'?'M125 95h112':'M164 95h33','#998352',13));
  }else{
   field.append(svg('rect',{x:185,y:28,width:28,height:110,rx:6,fill:'#a38056'}));
   const hole=input.hole;
   field.append(hole==='circle'?svg('circle',{cx:200,cy:79,r:14,fill:'#e5efeb'}):
    hole==='square'?svg('rect',{x:186,y:65,width:28,height:28,fill:'#e5efeb'}):svg('path',{d:'M200 63l16 31h-32Z',fill:'#e5efeb'}));
  }
  const moving=lane?svg('circle',{cx:position[0],cy:position[1],r:12,fill:'#367cb6'}):
   svg('rect',{x:position[0]-10,y:position[1]-10,width:20,height:20,rx:4,fill:'#6a9c74'});
  field.append(moving);stage.append(field);
  if(observed&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   moving.animate([{transform:'translate('+(180-position[0])+'px,'+(53-position[1])+'px)'},{transform:'translate(0,0)'}],{duration:540});
  panel.replaceChildren();
  for(const name of r.editable){
   const row=el('div','l56-row');row.append(el('strong','',variables[name].name));
   for(const [id,title] of Object.entries(variables[name].values)){
    const n=button(title,()=>{input[name]=id;observed=null;nextButton.hidden=true;draw();});
    n.dataset.parameter=name+'-'+id;n.setAttribute('aria-pressed',String(input[name]===id));row.append(n);
   }
   panel.append(row);
  }
  const row=el('div','l56-row');row.append(el('strong','','Что произойдёт?'));
  for(const id of r.outcomes){
   const n=button(results[id],()=>{guess=id;observed=null;nextButton.hidden=true;draw();});
   n.dataset.guess=id;n.setAttribute('aria-pressed',String(id===guess));row.append(n);
  }
  panel.append(row);
 }
 const start=button('Запустить опыт',()=>{
  if(guess==null){status.textContent='Сначала выбери, что может произойти.';return;}
  if(r.requireChange&&!r.editable.some(field=>input[field]!==r.initial[field])){
   status.textContent='Сначала измени один параметр.';return;
  }
  observed=result(r.world,input,r.figure);
  status.textContent=results[observed]+'. '+(observed===guess?'Догадка подтвердилась.':'Теперь видно, что получилось при этих условиях.');
  nextButton.hidden=false;draw();
 },true);
 host.replaceChildren(stage,...(demo?[]:[panel,start,status,nextButton]));draw();
 return {dispose(){host.getAnimations({subtree:true}).forEach(a=>a.cancel());},
  play(){input={...r.initial,...r.exampleInputs};guess=r.outcomes[0];observed=result(r.world,input,r.figure);draw();}};
}
