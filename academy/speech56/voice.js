import {createLessonAudio} from '../literacy/audio.js';

export async function openGoldenVoice(world){
 const base=new URL('./media/',import.meta.url);
 let clips={};
 try{const response=await fetch(new URL(`voice-${world}.json`,base));if(response.ok)clips=await response.json();}catch{}
 const sources=Object.fromEntries([...new Set(Object.values(clips).map(x=>x[0]))].map(file=>[file,new URL(file,base)]));
 const transport=createLessonAudio(sources);
 let volume=.78,saved=volume,revision=0,resolveActive;
 transport.setVolume(volume);
 const native=typeof speechSynthesis!=='undefined'?speechSynthesis:null;
 function stop(){revision++;transport.stop();native?.cancel();resolveActive?.({status:'cancelled'});resolveActive=null;}
 function setVolume(value){volume=value;if(value>0)saved=value;transport.setVolume(value);if(!value)stop();}
 function say(text,gain=1){
  const voice=native?.getVoices().find(entry=>entry.localService&&/^ru\b/i.test(entry.lang));
  if(!voice||typeof SpeechSynthesisUtterance!=='function')return Promise.reject(new Error('Нет локального русского голоса.'));
  return new Promise((resolve,reject)=>{
   const sentence=new SpeechSynthesisUtterance(text);sentence.voice=voice;sentence.lang='ru-RU';sentence.rate=.9;sentence.volume=Math.min(1,volume*gain);
   resolveActive=resolve;
   sentence.onend=()=>{resolveActive=null;resolve({status:'finished'});};
   sentence.onerror=event=>{resolveActive=null;if(['canceled','interrupted'].includes(event.error))resolve({status:'cancelled'});else reject(new Error(event.error));};
   native.speak(sentence);
  });
 }
 async function play(...phrases){
  stop();const current=revision;
  if(!volume)throw new Error('Звук выключен.');
  for(const entry of phrases.flat()){
   const {text,gain}=typeof entry==='string'?{text:entry}:entry;
   const clip=clips[text];
   const result=clip?await transport.play([{sound:clip[0],offset:clip[1],duration:clip[2],gain}]):await say(text,gain);
   if(current!==revision||result.status!=='finished')return {status:'cancelled'};
  }
  return {status:'finished'};
 }
 const hidden=()=>{if(document.hidden)stop();};
 window.addEventListener('pagehide',stop,{once:true});document.addEventListener('visibilitychange',hidden);
 return {play,stop,getVolume:()=>volume,setVolume,mute:value=>setVolume(value?0:saved),
  dispose(){stop();transport.dispose();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',stop);}};
}
