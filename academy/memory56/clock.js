// Logical time advances only while the scene is visible and playing.
export function makeClock({hidden=()=>document.hidden,request=callback=>requestAnimationFrame(callback),
 cancel=id=>cancelAnimationFrame(id)}={}){
 let frame=null,active=null,paused=false;
 function settle(result){
  if(frame!==null)cancel(frame);
  frame=null;
  const job=active;active=null;
  job?.resolve(result);
 }
 function tick(timestamp){
  frame=null;
  const job=active;
  if(!job)return;
  if(hidden()||paused)job.previous=null;
  else {
   const delta=job.previous===null?0:Math.min(65,timestamp-job.previous);
   job.previous=timestamp;job.elapsed+=delta;
   const progress=Math.min(1,job.elapsed/job.duration);
   job.draw(progress);
   if(active!==job)return;
   if(progress===1){settle(true);return;}
  }
  frame=request(tick);
 }
 return {
  play(ms,draw=()=>{}){
   settle(false);paused=false;
   return new Promise(resolve=>{active={duration:Math.max(ms,1),draw,resolve,elapsed:0,previous:null};frame=request(tick);});
  },
  pause(){paused=true;if(active)active.previous=null;},
  resume(){paused=false;},
  resetTimestamp(){if(active)active.previous=null;},
  setPaused(value){paused=value;if(active)active.previous=null;},
  stop(){settle(false);},
 };
}
