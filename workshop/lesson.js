import {button,el,row,svg,say} from './ui.js';

export function animator({lesson,id,index=0,updated,guideChanged}){
 const wrap=el('section','ws-demo'),title=el('h2'),paper=svg('svg',{viewBox:'0 0 640 430','aria-label':'Демонстрация движения карандаша'}),speech=el('div');
 let showGuide=false,frame=0;const controls=el('div','ws-row');
 function draw(){
  cancelAnimationFrame(frame);paper.replaceChildren();speech.replaceChildren();
  const data=lesson[index];title.textContent=`Шаг ${index+1} из ${lesson.length}`;
  speech.append(say(data.label,`ws-lesson-${id+1}-step-${index+1}`,data.audio));
  const group=svg('g',{transform:'translate(120 12) scale(4)',fill:'none','stroke-width':.85,'stroke-linecap':'round','stroke-linejoin':'round'});
  for(const step of lesson.slice(0,index))for(const d of step.paths)group.append(svg('path',{d,stroke:'#b9a2c6'}));
  const active=data.paths.map(d=>svg('path',{d,stroke:'#74479e'}));
  if(data.paint){
   group.append(svg('path',{d:lesson.slice(0,index).flatMap(s=>s.paths).find(d=>d.endsWith('Z'))??'M28 52Q50 22 72 52Q50 82 28 52Z',
    fill:'#ffd176',stroke:'#c384a5',class:'ws-color-demo'}));
  }
  group.append(...active);paper.append(group);
  const marker=svg('circle',{r:5,fill:'#f1c66d','aria-hidden':'true'});
  const length=active.map(p=>p.getTotalLength());
  if(active.length)paper.append(marker);
  let start;
  function tick(now){
   start??=now;
   const t=Math.min(1,(now-start)/Math.min(6200,1400+active.length*280));
   let run=t*length.reduce((n,m)=>n+m,0);
   for(const [i,p] of active.entries()){
    const n=length[i],part=Math.min(n,Math.max(0,run));
    p.style.strokeDasharray=n;p.style.strokeDashoffset=n-part;
    if(run>=0&&run<=n&&n>0){
     const at=p.getPointAtLength(part);marker.setAttribute('cx',120+at.x*4);marker.setAttribute('cy',12+at.y*4);
    }
    run-=n;
   }
   if(t<1)frame=requestAnimationFrame(tick);
  }
  if(active.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){tick(performance.now());}else marker.remove();
  back.disabled=index===0;next.disabled=index===lesson.length-1;
 }
 const back=button('Предыдущий шаг',()=>{index--;updated(index);draw();guideChanged();});
 const next=button('Следующий шаг',()=>{index++;updated(index);draw();guideChanged();},true);
 const ghost=button('Показать прозрачный образец',()=>{showGuide=!showGuide;ghost.setAttribute('aria-pressed',String(showGuide));guideChanged();});
 controls.append(back,button('Повторить показ',draw),button('Остановить показ',()=>cancelAnimationFrame(frame)),ghost,next);
 wrap.append(title,paper,speech,controls);draw();
 return {view:wrap,guide:()=>showGuide?lesson.slice(0,index+1).flatMap(s=>s.paths):[]};
}
