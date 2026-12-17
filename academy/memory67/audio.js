import {createLessonAudio} from '../literacy/audio.js';

const media = path=>new URL(path,import.meta.url).href;
const forest = name=>media('../literacy/media/forest/'+name+'.mp3');
export const recordings={
 bell:forest('bell'),drum:forest('drum'),rain:forest('rain'),bird:forest('bird'),dog:forest('dog'),cat:forest('cat'),
 triangle:media('../memory45/media/triangleTone.mp3'),
 short:media('./media/short.mp3'),long:media('./media/long.mp3'),
};

export function memoryAudio(){
 const transport=createLessonAudio(recordings);
 let cancelSpeech, voiceTrack;
 let serial=0;
 function stop(){
  serial++;
  transport.stop();
  if(voiceTrack){
   const track=voiceTrack;
   voiceTrack=null;
   track.player.pause();
   track.finish(false);
  }
  if(cancelSpeech){
   cancelSpeech(false);cancelSpeech=null;
   globalThis.speechSynthesis?.cancel();
  }
 }
 async function play(ids){
  stop();
  const turn=serial;
  try{
   const result=await transport.play(ids,{gap:.28});
   return turn===serial&&result.status==='finished';
  }catch{return false;}
 }
 function playVoice(source){
  stop();
  return new Promise(resolve=>{
   const player=new Audio(new URL(source,import.meta.url));
   const track={player,finish:success=>{if(voiceTrack===track)voiceTrack=null;resolve(success);}};
   voiceTrack=track;
   player.onended=()=>track.finish(true);
   player.onerror=()=>track.finish(false);
   player.play().catch(()=>track.finish(false));
  });
 }
 async function speak(text){
  stop();
  const synth=globalThis.speechSynthesis;
  const voice=synth?.getVoices().find(voice=>voice.localService&&/^ru(?:-|_|$)/i.test(voice.lang));
  if(!voice||typeof SpeechSynthesisUtterance==='undefined')return false;
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.8;
  return new Promise(resolve=>{
   const finished=success=>{if(cancelSpeech===finished)cancelSpeech=null;resolve(success);};
   cancelSpeech=finished;
   utterance.onend=()=>finished(true);
   utterance.onerror=()=>finished(false);
   synth.speak(utterance);
  });
 }
 return {play,playVoice,speak,stop,dispose:()=>{stop();return transport.dispose();}};
}
