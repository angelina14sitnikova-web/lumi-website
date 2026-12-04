import {button,el,reduced} from '../writing/ui.js';
import {image} from '../logic/art.js';
import {apparatus,outcome,investigationAnswer,solutionAnswers} from './experiment-model.js';

const path=(d,fill='#919f90',stroke='none',weight=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'" stroke-linecap="round" stroke-linejoin="round"/>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+fill+'"/>';
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const ground=rect(9,124,242,14,'#b3c4a4');
function diagram(kind,setting,result){
  const active=result!==null,yes=result===1;
  let art='',move=null;
  switch(kind){
    case 'ball':case 'water':case 'obstacle':case 'incline':case 'gate':{
      const data={ball:[setting?200:53,111],water:[setting?199:55,113],
        obstacle:[setting?53:201,112],incline:[201,setting?119:83],gate:setting?[202,113]:[142,61]}[kind];
      if(kind==='incline')art=path('M48 30Q100 '+(setting?102:46)+' 200 '+data[1],'none','#94b0a7',10);
      else if(kind==='gate')art=path('M48 28q86 25 153 85','none','#94b0a7',10);
      else art=path('M130 35Q115 92 48 116 M130 35q35 56 77 80','none','#94b0a7',9);
      if(kind==='obstacle')art+=rect(setting?179:63,76,15,34,'#ab7280');
      if(kind==='gate')art+=rect(140,setting?26:53,12,34,'#b57c60');
      if(kind==='ball'||kind==='water')art+=path(setting?'M145 48l19 11-2-10m2 10-10 1':'M113 47 94 58l3-10m-3 10 10 2','none','#4d7f89',4);
      const start=kind==='incline'||kind==='gate'?[49,22]:[130,27], end=[data[0],data[1]-7];
      art+='<g class="relic-model-moving">'+circle(...(active?end:start),kind==='water'?11:8,kind==='water'?'#6da9cc':'#d99d57')+'</g>';
      if(active)move={x:start[0]-end[0],y:start[1]-end[1],duration:kind==='incline'&&setting?430:810};
      break;
    }
    case 'rain':
      art=path('M58 43q6-23 32-13 18-21 45 4 27-9 42 17v16H58z','#a7b3c5');
      if(active&&yes){
        art+=path('M73 75l-5 13m26-15-6 15m30-13-5 14m28-15-5 13m31-11-3 11','none','#71a8cb',4);
        art+='<g class="relic-model-moving"><ellipse cx="130" cy="128" rx="74" ry="13" fill="#8bc3d8"/></g>';
        move={x:0,y:-16,duration:660};
      }
      break;
    case 'lamp':
      art=path('M40 104h65q32 0 32-26V54','none','#869a89',5)+rect(29,91,38,19,setting?'#dfab67':'#9896a1')+
        path('M100 58h73l-16-29h-40z',active&&yes?'#ffe383':'#afaa99','#8c8169');
      if(active&&yes){art+='<g class="relic-model-moving">'+path('M102 60h69l26 60H73z','#f8da7e88')+'</g>';move={x:0,y:0,duration:400};}
      break;
    case 'tower':
      art=rect(49,83,36,41,'#a88065')+(setting?rect(170,83,36,41,'#a88065'):'')+rect(37,77,176,12,'#b18c65');
      art+='<g class="relic-model-moving">'+rect(active&&!yes?167:140,active&&!yes?107:56,39,22,'#ac80a8')+'</g>';
      if(active&&!yes)move={x:-27,y:-51,duration:580};
      break;
    case 'aperture':
      art=rect(131,27,17,32,'#958a9f')+rect(131,84,17,40,'#958a9f');
      art+='<g class="relic-model-moving">'+(setting?circle(active&&yes?184:74,71,11,'#6da995'):
        path(active?'M94 53l36 20-36 20z':'M58 53l36 20-36 20z','#d39b68'))+'</g>';
      if(active)move={x:yes?-110:-36,y:0,duration:620};
      break;
    case 'bridge':
      art=rect(21,83,61,35,'#9b8a77')+rect(179,83,57,35,'#9b8a77')+rect(78,116,105,19,'#83bed0');
      art+='<g class="relic-model-moving">'+rect(setting?66:109,active&&!yes?104:72,setting?133:44,13,'#c59e63')+'</g>';
      if(active&&!yes)move={x:0,y:-32,duration:530};
      break;
    case 'key':
      art=rect(139,37,48,66,active&&yes?'#c19864':'#77758c')+circle(157,65,11,'#f3dbac');
      art+='<g class="relic-model-moving">'+(setting?circle(72,66,15,'#e1ba64'):rect(57,52,30,30,'#ce9b74'))+
        rect(78,59,active&&yes?89:37,13,'#d7a762')+'</g>';
      if(active&&yes)move={x:-24,y:0,duration:580};
      break;
    case 'box':
      art=rect(setting?130:153,87,setting?82:36,38,'#c69476');
      art+='<g class="relic-model-moving">'+rect(active&&yes?148:69,active&&yes?92:58,39,31,'#af83b0')+'</g>';
      if(active&&yes)move={x:-79,y:-28,duration:710};
      break;
    default: {
      const gears=(x,y,r)=>circle(x,y,r,'#c29b68')+circle(x,y,r*.35,'#e9dfba')+
        Array.from({length:8},(_,i)=>'<g transform="rotate('+(i*45)+' '+x+' '+y+')">'+rect(x-r-4,y-5,11,10,'#c29b68')+'</g>').join('');
      art=gears(55,84,23)+gears(200,81,28)+(setting?gears(120,74,26):'');
      if(active&&yes)art+='<g class="relic-model-moving">'+path('M133 89h54','none','#7cbbaa',4)+'</g>';
      if(active&&yes)move={x:-65,y:0,duration:540};
    }
  }
  return {node:image(ground+art,'0 0 260 145'),move};
}
export function solutionView(host,r,{demo=false,narrator,next=()=>{}}={}){
  const board=el('section','relic-board'), bank=el('div','relic-options'),status=el('p','relic-feedback'),nav=el('div','lesson-actions');
  status.setAttribute('role','status');board.append(bank,status,nav);host.append(board);
  let picked=null,done=false,animations=[];
  const valid=solutionAnswers(r);
  function paint(){
    bank.replaceChildren();
    r.objects.forEach((row,i)=>{
      const b=button('',()=>{picked=i;narrator?.speak(row.label);paint();});
      b.className='relic-solution';b.dataset.solution=i;b.disabled=demo||done;b.setAttribute('aria-pressed',String(picked===i));
      const steps=row.steps??row.parts;
      const boxes=Array.from({length:steps},(_,j)=>rect(12+j*23,36,18,18,row.valid?'#9eb79a':j===1?'#bd817d':'#d9b68a')).join('');
      b.append(image(boxes,'0 0 160 80'),el('span','',row.label));
      if(!row.valid||!row.reaches)b.append(el('span','relic-previous','Условие не выполнено'));
      bank.append(b);
    });
  }
  function dispose(){for(const item of animations)item.cancel();animations=[];}
  function play(){
    dispose();picked=valid[0];paint();
    if(reduced())return;
    for(const option of bank.children){
      option.querySelectorAll('rect').forEach((detail,index)=>animations.push(detail.animate(
        [{opacity:.18},{opacity:1}],{duration:320,delay:index*190,fill:'backwards'})));
    }
  }
  if(!demo)nav.append(button('Подсказка',()=>{status.textContent=r.hint;narrator?.speak(r.hint);}),button('Проверить',()=>{
    if(!valid.includes(picked)){status.textContent=r.hint;return;}
    done=true;paint();status.textContent='Получилось!';narrator?.speak('Получилось!');
    nav.replaceChildren(button('Дальше',()=>next(picked),true));
  },true));
  paint();return {play,dispose};
}
export function experimentView(host,r,{demo=false,narrator,next=()=>{},free=false}={}){
  const board=el('section','relic-board'),stage=el('div','relic-play');
  const status=el('p','relic-feedback');status.setAttribute('role','status');
  const nav=el('div','lesson-actions');
  board.append(stage,status,nav);host.append(board);
  const a=apparatus[r.apparatus],cause=r.mode==='cause';
  let setting=r.setting,guess=null,result=null,done=false,animation=null,timer=null,records=[],compared=null;
  function showResult(){
    result=outcome(r.apparatus,setting);compared=null;
    status.textContent=a.results[result];narrator?.speak(status.textContent);paint(true);
  }
  function paint(animate=false){
    stage.replaceChildren();
    const art=diagram(r.apparatus,setting,result),figure=el('figure','relic-experiment-art');
    figure.append(art.node);
    stage.append(figure);
    if(animate&&art.move&&!reduced()){
      animation?.cancel();
      const {x,y,duration}=art.move;
      animation=art.node.querySelector('.relic-model-moving')?.animate([
        {transform:'translate('+x+'px,'+y+'px)',opacity:.25},{transform:'translate(0px,0px)',opacity:1}
      ],{duration,easing:'ease-in-out'});
    }
    if(!cause){
      const params=el('div','relic-flags'),predictions=el('div','relic-options');
      a.setting.forEach((label,i)=>{
        const b=button(label,()=>{setting=i;result=null;guess=null;compared=null;narrator?.speak(label);paint();});
        b.dataset.setting=i;b.setAttribute('aria-pressed',String(setting===i));b.disabled=r.fixed||done||demo;params.append(b);
      });
      a.results.forEach((label,i)=>{
        const b=button(label,()=>{guess=i;narrator?.speak(label);paint();});b.dataset.guess=i;
        b.setAttribute('aria-pressed',String(guess===i));b.disabled=result!==null||done||demo;predictions.append(b);
      });
      stage.append(el('p','relic-previous',a.parameter),params,el('p','relic-previous','Твоё предположение'),predictions);
      if(result!==null&&compared===null){
        const choices=el('div','lesson-actions');
        for(const [same,label] of [[true,'Совпало'],[false,'Получилось иначе']]){
          const compare=button(label,()=>{
            if(guess===null||done||demo)return;
            if((guess===result)!==same){status.textContent='Посмотри, что показал опыт: '+a.results[result];return;}
            if(records.length>=12)records.shift();
            records.push({setting,guess,observed:result,same});compared=same;status.textContent='Опыт записан.';paint();
          });compare.dataset.same=same;compare.disabled=demo;choices.append(compare);
        }
        stage.append(choices);
      }
    }else if(result!==null){
      const options=el('div','relic-options');
      a.setting.forEach((label,i)=>{
        const b=button(label,()=>{guess=i;paint();});b.dataset.cause=i;b.disabled=done||demo;
        b.setAttribute('aria-pressed',String(i===guess));options.append(b);
      });stage.append(options);
    }
    if(records.length){
      const list=el('ol','relic-results');
      for(const row of records)list.append(el('li','',a.setting[row.setting]+' → '+a.results[row.observed]));
      stage.append(list);
    }
  }
  function dispose(){clearTimeout(timer);animation?.cancel();timer=null;}
  function play(){
    dispose();setting=r.setting;guess=outcome(r.apparatus,setting);result=null;paint();
    const conclude=()=>{
      showResult();
      if(r.change){
        timer=setTimeout(()=>{setting=1-setting;guess=outcome(r.apparatus,setting);showResult();},reduced()?150:1450);
      }
    };
    if(reduced())conclude();else timer=setTimeout(conclude,420);
  }
  if(!demo)nav.append(button(cause?'Показать событие':'Запустить модель',()=>{
    if(!cause&&guess===null){status.textContent='Сначала выбери предположение.';return;}
    showResult();
  }),button('Повторить опыт',()=>{result=null;guess=null;compared=null;status.textContent='';paint();}),button('Подсказка',()=>{
    status.textContent=r.hint;narrator?.speak(r.hint);
  }));
  if(!demo&&!free)nav.append(button('Проверить',()=>{
    const correct=cause?result!==null&&guess===setting:investigationAnswer(r,records);
    if(!correct){status.textContent=r.hint;return;}
    done=true;paint();status.textContent='Получилось!';narrator?.speak('Получилось!');
    nav.replaceChildren(button('Дальше',()=>next(cause?guess:records.map(row=>({...row}))),true));
  },true));
  paint();return {play,dispose};
}
