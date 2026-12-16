import {el,button,reduced} from '../writing/ui.js';
import {visual,tileShape} from './art.js';

export function resultOf(apparatus,parameters) {
  const p=parameters;
  switch(apparatus) {
    case 'slope': return p.slope?0:1;
    case 'push': return p.push?0:1;
    case 'ice': return p.warm?1:0;
    case 'lamp': return p.on?0:1;
    case 'float': return p.floats?0:1;
    case 'books':
    case 'stack': return p.left+(p.add===0?1:0)>p.right+(p.add===1?1:0)?0:1;
    case 'race': return p.angles[0]>p.angles[1]?0:1;
    case 'fit': return p.length<=p.width&&p.length>p.height?0:1;
    case 'steps': return p.left<p.right?0:1;
    default: return null;
  }
}

function move(node,keyframes,duration=650) {
  if(reduced()||!node.animate){
    Object.assign(node.style,keyframes.at(-1));
    return Promise.resolve();
  }
  return node.animate(keyframes,{duration,easing:'ease-in-out',fill:'forwards'}).finished;
}

function stack(height,kind) {
  const pile=el('div','island-pile');
  pile.dataset.kind=kind;
  for(let i=0;i<height;i++)pile.append(el('span','island-layer'));
  return pile;
}

export function labModel(host,round) {
  const {parameter:p,apparatus}=round;
  const stage=el('div','island-apparatus');
  stage.dataset.apparatus=apparatus;
  host.append(stage);
  let play;
  if(['slope','push','race'].includes(apparatus)){
    const angles=apparatus==='race'?p.angles:[apparatus==='slope'?24:0];
    const bearings=angles.map(angle=>{
      const groove=el('div','island-groove'), track=el('div','island-track'), ball=el('span','island-lab-ball');
      groove.style.setProperty('--slope',angle+'deg');
      track.append(ball);groove.append(track);stage.append(groove);
      return ball;
    });
    play=()=>Promise.all(bearings.map((ball,i)=>move(ball,[{left:'0%'},{left:'calc(100% - 28px)'}],
      angles.length>1?760/Math.sqrt(Math.sin(angles[i]*Math.PI/180)):630)));
  } else if(apparatus==='ice'||apparatus==='float'){
    const ball=apparatus==='ice'?tileShape('square','cyan'):el('span','island-lab-ball');
    const water=el('span',apparatus==='ice'?'island-puddle':'island-tank');
    stage.append(water,ball);
    play=()=>apparatus==='ice'?Promise.all([move(ball,[{transform:'scale(1)'},{transform:'scale(.08)',opacity:0}]),
      move(water,[{transform:'scale(.15)',opacity:0},{transform:'scale(1)',opacity:1}])])
      :move(ball,[{translate:'0 -34px'},{translate:'0 14px'},{translate:'0 5px'}]);
  } else if(apparatus==='lamp'){
    const lamp=visual({art:'lamp',label:'Лампа'});
    stage.append(lamp);
    if(!p.on)stage.classList.add('lamp-lit');
    play=()=>move(stage,[{filter:'brightness('+(p.on ? .42 : 1.3)+')'},
      {filter:'brightness('+(p.on?1.3:.42)+')'}]);
  } else if(apparatus==='stack'||apparatus==='books') {
    const piles=[stack(p.left,apparatus),stack(p.right,apparatus)];
    stage.append(...piles);
    play=()=>{
      const added=el('span','island-layer');
      piles[p.add].append(added);return move(added,[{transform:'translateY(-54px)',opacity:0},{transform:'translateY(0)',opacity:1}]);
    };
  } else if(apparatus==='fit') {
    const slots=Array.from({length:2},(_,i)=>{
      const frame=el('div','island-fit-frame'), strip=el('span','island-fit-strip');
      frame.style.width=p.width*22+'px';frame.style.height=p.height*22+'px';
      strip.style.width=(i===0?p.length:.45)*22+'px';
      strip.style.height=(i===1?p.length:.45)*22+'px';
      frame.append(strip);stage.append(frame);
      return strip;
    });
    play=()=>Promise.all(slots.map(strip=>move(strip,[{translate:'-22px -26px',opacity:.4},{translate:'0 0',opacity:1}])));
  } else {
    const paths=[p.left,p.right].map(n=>{
      const row=el('div','island-lab-path');
      for(let i=0;i<n;i++)row.append(tileShape('square','teal'));
      stage.append(row);
      return row;
    });
    play=()=>Promise.all(paths.flatMap(row=>[...row.children].map((node,i)=>
      node.animate&&!reduced()?node.animate([{opacity:.35},{opacity:1}],{duration:210,delay:i*120,fill:'both'}).finished:Promise.resolve())));
  }
  return {stage,play};
}

export function experiment(host,round) {
  const demo=el('div','island-apparatus-host'),phase=el('p','island-step-label','Сначала предположи.'),
    options=el('div','island-bank'),controls=el('div','island-controls'),result=el('p','island-feedback');
  let guess=null, observed=null, running=false, ran=false;
  const cards=[];
  function draw(){
    for(const [index,node] of cards.entries()) {
      node.disabled=running;
      node.setAttribute('aria-pressed',String((ran?observed:guess)===index));
    }
    start.disabled=running||guess===null||ran;
  }
  for(const [index,entry] of round.items.entries()){
    const node=button('',()=>{
      if(ran)observed=index;else guess=index;
      draw();
    });
    node.className='island-piece';
    node.dataset.piece=index;
    node.append(visual(entry),el('span','',entry.label));
    cards.push(node);options.append(node);
  }
  const start=button('Запустить опыт',async()=>{
    if(guess===null||running||ran)return;
    running=true;draw();
    phase.textContent='Наблюдай.';
    await model.play();
    running=false;ran=true;draw();
    phase.textContent='Теперь выбери увиденный результат.';
    result.textContent=round.conclusion;
  },true);
  result.setAttribute('role','status');
  const model=labModel(demo,round);
  controls.append(start);
  host.append(phase,demo,options,controls,result);draw();
  return {read:()=>observed,blocked:()=>!ran||running,
    guide:()=>cards[resultOf(round.apparatus,round.parameter)]?.classList.add('island-guided')};
}
