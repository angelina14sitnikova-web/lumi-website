import {button,el,reduced,svg} from '../writing/ui.js';
import {drag} from '../logic/board.js';
import {geometryPolygon,geometryAnswer,jigsawAnswer,rotationAnswers,splitAnswers} from './geometry-model.js';
import {saveProject} from './projects.js';
import {exportArtwork,printArtwork} from './project-export.js';

const paints=['#65a48d','#bf8ab2','#e1b46c','#6a9bc3','#d8897d'];
const figures={square:'Квадрат',rectangle:'Прямоугольник',triangle:'Треугольник',roof:'Треугольная крыша',wideRoof:'Широкая треугольная крыша'};
let unique=0;
function svgNode(viewBox,html){
  const n=svg('svg',{viewBox,'aria-hidden':'true'});n.innerHTML=html;return n;
}
function polygon(points,fill,extra=''){
  return '<polygon points="'+points.map(pair=>pair.join(',')).join(' ')+'" fill="'+fill+'" '+extra+'/>';
}
const outlines='stroke="#4a6766" stroke-width=".025" vector-effect="non-scaling-stroke"';
export function geometryArtwork(r,layout){
  const art=layout.flatMap((position,i)=>position?[polygon(geometryPolygon(r.pieces[i],position),paints[i%paints.length],outlines)]:[]).join('');
  return svgNode('0 0 '+r.width+' '+r.height,'<rect width="'+r.width+'" height="'+r.height+'" rx=".08" fill="#ffffef"/>'+art);
}
const landscapes={
  house:'<path d="M75 132h95v76H75z" fill="#efd5a2" stroke="#ad8053" stroke-width="4"/><path d="m60 136 62-59 64 59z" fill="#b77e96" stroke="#896178" stroke-width="5"/><path d="M108 208v-49h26v49" fill="#a7774d"/><path d="M81 148h17v18H81zm67 4h15v19h-15z" fill="#ffd46c"/>',
  boat:'<path d="M69 145h108l-23 45H96z" fill="#ad7c60" stroke="#765c54" stroke-width="5"/><path d="M129 144V54l-47 82zm9-4V71l33 69z" fill="#ffe4a8" stroke="#a78b63" stroke-width="4"/><path d="M0 166q25-14 50 0t50 0 50 0 50 0 50 0 50 0v74H0z" fill="#73b5bf" opacity=".6"/>',
  tower:'<path d="M100 121h56v88h-56z" fill="#c6a9ce"/><path d="m91 125 36-79 37 79z" fill="#805d8b" stroke="#674a76" stroke-width="4"/><path d="M122 203v-31q0-12 9-12 9 0 9 12v31m-24-58h12v-11h-12z" fill="#f1ca6f"/>',
  garden:'<path d="M113 223q5-87 35-118m-14 48q-45-49-91-28 33 31 84 39m1-1q28-35 77-41-12 36-80 55" stroke="#4b8b73" stroke-width="6" fill="#83b49a"/><path d="M148 125c-48-1-51-53-4-38 26-41 66-13 31 17 26 40-20 59-27 21" fill="#c287a9"/><circle cx="153" cy="106" r="13" fill="#eac66d"/>',
  lamp:'<path d="M87 102h76l-7 55H94z" fill="#efd28c" stroke="#a57f4c" stroke-width="6"/><path d="m80 102 46-37 45 37z" fill="#a27979"/><path d="M126 158v58m-28 0h55" stroke="#816778" stroke-width="8" stroke-linecap="round"/><circle cx="126" cy="125" r="16" fill="#fff5c3"/>',
};
function picture(key){
  return '<rect width="240" height="240" fill="#c7dce0"/><path d="M0 187Q61 139 118 188q39-29 122-2v54H0z" fill="#91b8a6"/>'+
    '<circle cx="180" cy="55" r="24" fill="#fff2b9"/><path d="M35 185v-65m-4 32q-14-19-24-12m27-8q20-26 33-22" fill="none" stroke="#6b795e" stroke-width="7" stroke-linecap="round"/>'+
    landscapes[key]+'<path d="M8 223h224M25 14h190" stroke="#61818e" stroke-opacity=".5" stroke-width="3"/>';
}
function seam(x1,y1,x2,y2,indent){
  if(!indent)return ' L '+x2+' '+y2;
  const dx=x2-x1,dy=y2-y1,nx=dy*.14,ny=-dx*.14;
  const xy=(ratio,bow)=>[x1+dx*ratio+nx*bow,y1+dy*ratio+ny*bow].join(' ');
  return ' L '+xy(.31,0)+' C '+xy(.31,indent)+' '+xy(.69,indent)+' '+xy(.69,0)+' L '+xy(1,0);
}
function profile(index,r){
  const col=index%r.columns,row=Math.floor(index/r.columns),w=240/r.columns,h=240/r.rows;
  const x=col*w,y=row*h;
  return 'M '+x+' '+y+seam(x,y,x+w,y,row?-1:0)+seam(x+w,y,x+w,y+h,col<r.columns-1?1:0)+
    seam(x+w,y+h,x,y+h,row<r.rows-1?1:0)+seam(x,y+h,x,y,col?-1:0)+'Z';
}
function fragment(r,index,zoom=false){
  const clip='mosaic-'+(++unique), x=index%r.columns*240/r.columns,y=Math.floor(index/r.columns)*240/r.rows;
  const art='<defs><clipPath id="'+clip+'"><path d="'+profile(index,r)+'"/></clipPath></defs>'+
    '<g clip-path="url(#'+clip+')">'+picture(r.picture)+'</g>';
  return svgNode(zoom?[x-24,y-24,240/r.columns+48,240/r.rows+48].join(' '):'0 0 240 240',art);
}
function frame(host){
  const area=el('section','relic-board'),stage=el('div','relic-play'),feedback=el('p','relic-feedback'),nav=el('div','lesson-actions');
  feedback.setAttribute('role','status');area.append(stage,feedback,nav);host.append(area);
  return {area,stage,feedback,nav};
}
function pass(ui,result,next,narrator){
  ui.feedback.textContent='Получилось!';narrator?.speak('Получилось!');
  const control=button('Дальше',()=>next(result),true);
  ui.nav.replaceChildren(control);control.focus();
}
export function mountJigsaw(host,r,{demo=false,narrator,next=()=>{}}={}){
  const f=frame(host);let placed=Array(r.positions.length).fill(null),selected=null,show=r.support,
    done=false,timer=null,separate=false,animations=[];
  const fragments=[...r.cut].reverse();
  function place(piece,slot){
    if(demo||done||!r.positions.includes(slot))return;
    const existing=placed.indexOf(piece);
    if(existing!==-1)placed[existing]=null;
    placed[r.positions.indexOf(slot)]=piece;selected=null;render();
  }
  function render(){
    f.stage.replaceChildren();
    if(show||r.whole){
      const sample=el('figure','relic-jigsaw-sample');sample.append(svgNode('0 0 240 240',picture(r.picture)));f.stage.append(sample);
    }
    const tray=el('div','relic-options'),field=el('div','relic-puzzle logic-frame');
    const outline=svgNode('0 0 240 240',r.cut.map(id=>{
      if(r.missing&&!r.positions.includes(id))return '';
      return '<path d="'+profile(id,r)+'" fill="#f8f2de" stroke="'+(show?'#718e82':'#cec6a9')+'" stroke-width="1"/>';
    }).join(''));
    if(r.missing)for(const id of r.cut)if(!r.positions.includes(id))field.append(fragment(r,id));
    field.append(outline);
    placed.forEach(id=>{if(id!==null)field.append(fragment(r,id));});
    for(const slot of r.positions){
      const n=button('',()=>{if(selected!==null)place(selected,slot);
        else if(placed[r.positions.indexOf(slot)]!==null){placed[r.positions.indexOf(slot)]=null;render();}});
      n.className='relic-ghost-slot';n.dataset.slot=slot;n.setAttribute('aria-label','Место '+(slot+1));
      n.disabled=demo||done;
      n.style.cssText='left:'+(slot%r.columns*100/r.columns)+'%;top:'+(Math.floor(slot/r.columns)*100/r.rows)+
        '%;width:'+(100/r.columns)+'%;height:'+(100/r.rows)+'%';
      field.append(n);
    }
    for(const id of fragments){
      if(placed.includes(id))continue;
      const n=button('',()=>{if(!suppress()){selected=selected===id?null:id;render();}});
      n.dataset.fragment=id;n.className='relic-piece';n.disabled=demo||done;n.setAttribute('aria-label','Деталь '+(id+1));
      if(selected===id)n.classList.add('relic-tip');
      n.append(fragment(r,id,true));tray.append(n);
      const suppress=drag(n,f.area,id,place,17);
    }
    if(!r.whole)f.stage.append(field);
    if(!r.whole&&(!demo||r.separate||separate))f.stage.append(tray);
  }
  const dispose=()=>{
    clearTimeout(timer);timer=null;
    for(const animation of animations)animation.cancel();
    animations=[];
  };
  function play(){
    dispose();placed=placed.map(()=>null);separate=true;show=true;render();
    if(r.whole||r.separate){
      if(!reduced()){
        const elements=r.whole?f.stage.querySelectorAll('.relic-jigsaw-sample svg'):f.stage.querySelectorAll('.relic-piece');
        elements.forEach((element,index)=>animations.push(element.animate(
          [{transform:r.whole?'scale(.85)':'translateY(-28px) scale(.8)',opacity:.25},
            {transform:'none',opacity:1}],{duration:480,delay:index*110,fill:'backwards'})));
      }
      return;
    }
    const animate=index=>{
      if(index===r.positions.length)return;
      placed[index]=r.positions[index];render();
      if(reduced()){animate(index+1);return;}
      timer=setTimeout(()=>animate(index+1),430);
    };
    animate(0);
  }
  if(!demo)f.nav.append(button('Образец и контур',()=>{show=!show;render();}),button('Проверить',()=>{
    if(!jigsawAnswer(r,placed)){f.feedback.textContent=r.hint;narrator?.speak(r.hint);return;}
    done=true;render();pass(f,[...placed],next,narrator);
  },true));
  render();return {dispose,play};
}
export function mountGeometry(host,r,{demo=false,narrator,next=()=>{},free=false,initial=null,onSaved=null}={}){
  const f=frame(host);let placed=initial?.layout?.map(value=>value&&[...value])??r.preset?.map(value=>[...value])??r.pieces.map(()=>null),
    rotation=r.pieces.map((_,i)=>placed[i]?.[2]??0),selected=null,past=[],done=false,timer=null,localSaved=false,projectId=initial?.id;
  function change(action){
    if(done||demo)return;
    past.push([placed.map(value=>value&&[...value]),[...rotation]]);
    action();localSaved=false;render();
  }
  function place(id,index){
    const x=index%r.width,y=Math.floor(index/r.width);
    change(()=>{placed[id]=[x,y,rotation[id]];selected=id;});
  }
  function canvas(){
    const area=el('div','relic-geometry');
    const background=r.silhouette.map(([piece,x,y,angle],i)=>polygon(geometryPolygon(piece,[x,y,angle??0]),
      r.colored?paints[i%paints.length]:'#dddcc8','stroke="#aaa898" stroke-width=".035"')).join('');
    const lines=Array.from({length:r.width},(_,x)=>'M'+x+' 0v'+r.height)
      .concat(Array.from({length:r.height},(_,y)=>'M0 '+y+'h'+r.width)).join(' ');
    const art=background+'<path d="'+lines+'" fill="none" stroke="#a2b3aa" stroke-width=".018"/>'+
      placed.flatMap((value,i)=>value?[polygon(geometryPolygon(r.pieces[i],value),paints[i%paints.length],
        'fill-opacity=".86" stroke="'+(selected===i?'#323b55':'#f6f1dc')+'" stroke-width=".035"')]:[]).join('');
    area.style.aspectRatio=r.width+'/'+r.height;area.append(svgNode('0 0 '+r.width+' '+r.height,art));
    for(let i=0;i<r.width*r.height;i++){
      const target=button('',()=>{if(selected!==null)place(selected,i);});
      target.dataset.slot=i;target.className='relic-ghost-slot';target.disabled=demo||done;
      target.setAttribute('aria-label','Клетка '+(Math.floor(i/r.width)+1)+', '+(i%r.width+1));
      target.style.cssText='left:'+(i%r.width*100/r.width)+'%;top:'+(Math.floor(i/r.width)*100/r.height)+
        '%;width:'+(100/r.width)+'%;height:'+(100/r.height)+'%';
      area.append(target);
    }
    return area;
  }
  function render(){
    f.stage.replaceChildren();
    const area=canvas(),tools=el('div','relic-options');
    r.pieces.forEach((shape,i)=>{
      const b=button('',()=>{if(!suppressed()){selected=selected===i?null:i;render();}});
      b.className='relic-tile relic-geometry-piece';b.dataset.geometryPiece=i;
      b.setAttribute('aria-label',(figures[shape]??shape)+' '+(i+1));b.disabled=demo||done;
      if(i===selected)b.classList.add('relic-tip');
      if(placed[i])b.classList.add('relic-placed');
      b.append(svgNode('-.2 -.2 2.4 2.4',polygon(geometryPolygon(shape,[0,0,rotation[i]]),paints[i%paints.length])),el('span','',figures[shape]??shape));
      const suppressed=drag(b,f.area,i,place,8);tools.append(b);
    });
    f.stage.append(area,tools);
    if(!demo){
      const nav=el('div','lesson-actions');
      const rotate=button('Повернуть',()=>change(()=>{
        rotation[selected]=(rotation[selected]+90)%360;if(placed[selected])placed[selected][2]=rotation[selected];
      })),back=button('Вернуть деталь',()=>change(()=>{placed[selected]=null;})),
        undo=button('Отменить действие',()=>{[placed,rotation]=past.pop();localSaved=false;render();});
      rotate.disabled=back.disabled=selected===null||done;undo.disabled=!past.length||done;
      nav.append(rotate,back,undo);f.stage.append(nav);
      if(r.free||free){
        const extras=el('div','lesson-actions');
        extras.append(button('Сохранить композицию',async()=>{
          if(!geometryAnswer(r,placed)){f.feedback.textContent='Размести детали внутри поля.';return;}
          const entry={id:projectId??crypto.randomUUID(),type:r.projectType??'geometry',title:r.projectType==='mosaic'?'Мозаика':'Геометрическая композиция',width:r.width,height:r.height,
            pieces:r.pieces,layout:placed.map(value=>value&&[...value]),updated:Date.now()};
          try{await saveProject(entry);projectId=entry.id;localSaved=true;f.feedback.textContent='Композиция сохранена.';onSaved?.(entry);}
          catch{f.feedback.textContent='Сохранение недоступно.';}
        }),button('Скачать PNG',()=>exportArtwork(geometryArtwork(r,placed),'lumi-geometry.png').catch(()=>{f.feedback.textContent='Экспорт недоступен.';})),
        button('Печать',()=>printArtwork(geometryArtwork(r,placed)).catch(()=>{f.feedback.textContent='Печать недоступна.';})));
        f.stage.append(extras);
      }
    }
  }
  const dispose=()=>{clearTimeout(timer);timer=null;};
  function play(){
    dispose();placed=placed.map(()=>null);render();
    const animate=i=>{
      if(i>=r.answer.length)return;
      placed[i]=[...r.answer[i]];rotation[i]=placed[i][2];selected=i;render();
      if(reduced())animate(i+1);else timer=setTimeout(()=>animate(i+1),550);
    };animate(0);
  }
  if(!demo&&!free)f.nav.append(button('Подсказка',()=>{f.feedback.textContent=r.hint;narrator?.speak(r.hint);}),button('Проверить',()=>{
    const result=r.free?{layout:placed.map(value=>value&&[...value]),saved:localSaved}:placed.map(value=>value&&[...value]);
    if(r.free?(!localSaved||!geometryAnswer(r,placed)):!geometryAnswer(r,placed)){f.feedback.textContent=r.free?'Сохрани композицию.':r.hint;return;}
    done=true;render();pass(f,result,next,narrator);
  },true));
  render();return {dispose,play};
}

function shapeImage(r,i,played=false){
  if(r.mode==='rotation'){
    const a=played?r.angle:(i===-1?0:r.options[i]);
    return svgNode('0 0 100 100','<g transform="rotate('+a+' 50 50)">'+
      (r.shape==='square'?'<rect x="22" y="22" width="56" height="56" rx="4" fill="#77ab98"/>':
        '<path d="M14 37h45V18h20v42H59v18H38V61H14z" fill="#826eab" stroke="#5d507b" stroke-width="4"/><circle cx="69" cy="28" r="4" fill="#f7db83"/>')+'</g>');
  }
  const [axis,pos]=r.options[i],y0=r.figure==='rectangle'?28:14,y1=r.figure==='rectangle'?72:86;
  const body=r.figure==='circle'?'<circle cx="50" cy="50" r="36" fill="#e5b97c"/>':
    '<rect x="14" y="'+y0+'" width="72" height="'+(y1-y0)+'" rx="2" fill="#dcac79"/>';
  const position=14+72*pos, yp=y0+(y1-y0)*pos;
  const cut=(axis==='vertical'||axis==='cross'?'M'+position+' '+y0+'V'+y1+' ':'')+
    (axis==='horizontal'||axis==='cross'?'M14 '+yp+'H86':'');
  if(played&&pos===.5){
    const cuts=axis==='cross'?[[0,0,50,50,-1,-1],[50,0,50,50,1,-1],[0,50,50,50,-1,1],[50,50,50,50,1,1]]:
      axis==='vertical'?[[0,0,50,100,-1,0],[50,0,50,100,1,0]]:[[0,0,100,50,0,-1],[0,50,100,50,0,1]];
    const id='part-'+(++unique);
    const defs=cuts.map(([x,y,w,h],i)=>'<clipPath id="'+id+'-'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath>').join('');
    const layers=cuts.map(([, , , ,dx,dy],i)=>'<g class="relic-split-piece" style="--dx:'+(dx*7)+'px;--dy:'+(dy*7)+'px" clip-path="url(#'+id+'-'+i+')">'+body+'</g>').join('');
    return svgNode('0 0 100 100','<defs>'+defs+'</defs>'+layers);
  }
  return svgNode('0 0 100 100',body+'<path d="'+cut+'" fill="none" stroke="#6e5346" stroke-width="3" stroke-dasharray="'+(played?'0':'5 3')+'"/>');
}
export function mountVisualChoice(host,r,{demo=false,next=()=>{},narrator}={}){
  const f=frame(host),rotation=r.mode==='rotation';
  const accepted=rotation?rotationAnswers(r):splitAnswers(r);
  let picked=null,show=false,done=false,activeAnimation=null;
  function render(){
    activeAnimation?.cancel();
    f.stage.replaceChildren();
    if(rotation){
      const sample=el('figure','relic-reference');sample.append(shapeImage(r,-1,show),el('figcaption','',show?'После поворота':'До поворота'));
      f.stage.append(sample,el('p','relic-previous','Вправо · '+({0:'исходное положение',90:'четверть оборота',180:'половина оборота',270:'три четверти оборота'}[r.angle])));
      if(show&&!reduced())activeAnimation=sample.firstElementChild.animate([{transform:'rotate('+(-r.angle)+'deg)'},{transform:'rotate(0deg)'}],{duration:560});
    }else if(show){
      const sample=el('figure','relic-reference');sample.append(shapeImage(r,picked,true),el('figcaption','',accepted.includes(picked)?'Равные части':'Части разной формы или размера'));f.stage.append(sample);
    }
    const choices=el('div','relic-options');
    r.options.forEach((_,i)=>{
      const n=button('',()=>{picked=i;show=false;render();});n.className='relic-tile';
      n.dataset.visual=i;n.disabled=demo||done;n.setAttribute('aria-label','Вариант '+(i+1));
      n.setAttribute('aria-pressed',String(i===picked));n.append(shapeImage(r,i));choices.append(n);
    });
    f.stage.append(choices);
  }
  function play(){picked=accepted[0];show=true;render();}
  if(!demo)f.nav.append(button(rotation?'Повернуть и сравнить':'Разделить и сравнить',()=>{
    if(picked===null){f.feedback.textContent='Сначала выбери вариант.';return;}
    show=true;render();
  }),button('Проверить',()=>{
    if(!show||!accepted.includes(picked)){f.feedback.textContent=r.hint;return;}
    done=true;render();pass(f,picked,next,narrator);
  },true));
  render();return {play,dispose(){activeAnimation?.cancel();}};
}
