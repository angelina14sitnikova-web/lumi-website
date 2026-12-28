import { BOARD,distance } from './geometry.js';

const brushes = {
  pencil: {opacity:1, size:.72},
  brush: {opacity:.88, size:1.35},
  wax: {opacity:.81, size:1.05},
  marker: {opacity:.57,size:1.6},
  eraser: {opacity:1, size:1.6},
};
const midpoint = (a,b) => ({x:(a.x+b.x)/2,y:(a.y+b.y)/2});

export function boardPoint(rect, x, y) {
  return {x:BOARD.width*(x-rect.left)/rect.width,y:BOARD.height*(y-rect.top)/rect.height};
}

export function paintStroke(ctx,stroke) {
  if(stroke.tool==='fill'){
    ctx.save();ctx.fillStyle=stroke.color;
    for(const [x,y,width] of stroke.runs)ctx.fillRect(x*2,y*2,width*2,2);
    ctx.restore();return;
  }
  const [first,...rest]=stroke.points;
  if(!first) return;
  const brush=brushes[stroke.tool]??brushes.brush;
  const width=stroke.width*brush.size;
  ctx.save();
  ctx.globalAlpha=brush.opacity*(stroke.opacity??1);
  if(stroke.tool==='eraser') ctx.globalCompositeOperation='destination-out';
  let pigment=stroke.color;
  if(pigment==='rainbow'){
    const gradient=ctx.createLinearGradient(Math.max(0,first.x-55),Math.max(0,first.y-30),Math.min(BOARD.width,first.x+168),Math.min(BOARD.height,first.y+94));
    ['#cf678a','#dc9c55','#c5a022','#67a098','#658dd4','#9673b6'].forEach((color,i)=>gradient.addColorStop(i/5,color));
    pigment=gradient;
  }
  ctx.strokeStyle=ctx.fillStyle=pigment;
  ctx.lineWidth=width;
  ctx.lineCap=ctx.lineJoin='round';
  ctx.beginPath();
  if(!rest.length) {
    ctx.arc(first.x,first.y,width/2,0,2*Math.PI);
    ctx.fill();
  } else {
    ctx.moveTo(first.x,first.y);
    rest.forEach((point,i)=>{
      const next=rest[i+1];
      if(!next||stroke.object) ctx.lineTo(point.x,point.y);
      else {
        const middle=midpoint(point,next);
        ctx.quadraticCurveTo(point.x,point.y,middle.x,middle.y);
      }
    });
    if(stroke.object){ctx.closePath();ctx.fill();}
    else ctx.stroke();
  }
  ctx.restore();
}

export function createDrawing(canvas,{strokes=[],change=()=>{},fixedWidth=false,beforeStroke=()=>false,sampleDistance=.45,multiPointer=false}={}) {
  const ctx=canvas.getContext('2d');
  const cache=document.createElement('canvas'),cached=cache.getContext('2d');
  let cacheDirty=true;
  let committed=structuredClone(strokes), undone=[], pending=0, resizeFrame=0;
  const active=new Map();
  let style={tool:'brush',color:'#4a8dc4',width:13};
  canvas.style.touchAction='none';
  canvas.style.aspectRatio=BOARD.width+' / '+BOARD.height;
  function render(){
    const sx=canvas.width/BOARD.width, sy=canvas.height/BOARD.height;
    if(cacheDirty){
      cached.setTransform(sx,0,0,sy,0,0);
      cached.clearRect(0,0,BOARD.width,BOARD.height);
      committed.forEach(stroke=>paintStroke(cached,stroke));
      cacheDirty=false;
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(cache,0,0);
    ctx.setTransform(sx,0,0,sy,0,0);
    for(const stroke of active.values())paintStroke(ctx,stroke);
  }
  function invalidate(){
    if(!pending) pending=requestAnimationFrame(()=>{pending=0;render();});
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height) return;
    const density=window.devicePixelRatio||1;
    const width=Math.max(1,Math.round(rect.width*density)), height=Math.max(1,Math.round(rect.height*density));
    if(width!==canvas.width||height!==canvas.height) {
      endActive();
      canvas.width=cache.width=width;canvas.height=cache.height=height;cacheDirty=true;
      render();
    }
  }
  function position(event){
    const rect=canvas.getBoundingClientRect();
    return boardPoint(rect,event.clientX,event.clientY);
  }
  function add(event,stroke){
    const point=position(event), points=stroke.points;
    if(point.x<0||point.y<0||point.x>BOARD.width||point.y>BOARD.height) return false;
    if(distance(points.at(-1),point)>sampleDistance) points.push(point);
    return true;
  }
  function finish(event,addEnd){
    const id=event.pointerId,stroke=active.get(id);
    if(!stroke)return;
    if(addEnd)add(event,stroke);
    active.delete(id);
    if(canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    committed.push(stroke);
    if(!cacheDirty)paintStroke(cached,stroke);
    undone=[];
    invalidate();
    change(committed);
  }
  function down(event){
    if(event.button!==0||active.has(event.pointerId)||(!multiPointer&&(active.size||(event.pointerType==='touch'&&!event.isPrimary))))return;
    const point=position(event);
    if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
    event.preventDefault();
    if(beforeStroke(point))return;
    const pressure=!fixedWidth&&event.pointerType==='pen'&&event.pressure>0?(.82+Math.min(1,event.pressure)*.36):1;
    active.set(event.pointerId,{...style,width:style.width*pressure,points:[point]});
    try{ canvas.setPointerCapture(event.pointerId); }catch{}
    invalidate();
  }
  function move(event){
    const stroke=active.get(event.pointerId);
    if(!stroke)return;
    const events=event.getCoalescedEvents?.();
    for(const sample of events?.length?events:[event]){
      if(!add(sample,stroke)){finish(event,false);break;}
    }
    invalidate();
  }
  const up=e=>finish(e,true), cancel=e=>finish(e,false);
  const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel};
  for(const [name,handler] of Object.entries(handlers)) canvas.addEventListener(name,handler);
  function scheduleResize(){
    if(!resizeFrame) resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize();});
  }
  const observer=new ResizeObserver(scheduleResize);
  observer.observe(canvas);
  window.addEventListener('resize',scheduleResize);
  resize();
  function updated(){cacheDirty=true;invalidate();change(committed);}
  function endActive(){for(const pointerId of active.keys())finish({pointerId},false);}
  function interrupted(){if(document.hidden)endActive();}
  window.addEventListener('blur',endActive);
  document.addEventListener('visibilitychange',interrupted);
  return {
    setStyle(next){style={...style,...next};},
    undo(){endActive();if(committed.length){undone.push(committed.pop());updated();}},
    redo(){endActive();if(undone.length){committed.push(undone.pop());updated();}},
    clear(){endActive();committed=[];undone=[];updated();},
    replace(next){endActive();committed=structuredClone(next);undone=[];updated();},
    read(){return structuredClone(committed);},
    exportInk(){render();return canvas;},
    destroy(){
      const pointers=[...active.keys()];
      active.clear();
      for(const id of pointers)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
      if(pending) cancelAnimationFrame(pending);
      if(resizeFrame) cancelAnimationFrame(resizeFrame);
      observer.disconnect();
      window.removeEventListener('resize',scheduleResize);
      window.removeEventListener('blur',endActive);
      document.removeEventListener('visibilitychange',interrupted);
      for(const [name,handler] of Object.entries(handlers)) canvas.removeEventListener(name,handler);
    },
  };
}
