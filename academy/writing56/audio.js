import {createLessonAudio} from '../memory/audio.js';
import {button,el} from '../writing/ui.js';
const voices=[()=>import('../data/writing56/voice-1.js'),()=>import('../data/writing56/voice-2.js'),
 ()=>import('../data/writing56/voice-3.js'),()=>import('../data/writing56/voice-4.js'),
 ()=>import('../data/writing56/voice-5.js'),()=>import('../data/writing56/voice-6.js'),()=>import('../data/writing56/voice-7.js')];
export async function speech56(lesson){
 const clips=lesson?await voices[lesson.world-1]().then(m=>m.default[lesson.id]??{}).catch(()=>({})):{};
 const file=lesson?new URL('media/'+lesson.id.replace('writing-56-lesson-','voice-')+'.mp3',import.meta.url).href:null;
 const transport=createLessonAudio(file?{[file]:file}:{});
 const fallback='Если звук недоступен, взрослый может прочитать задание вслух.';
 async function play(text){
  if(!clips[text])return false;
  try{
   const [start,end]=clips[text];
   await transport.play([{sound:file,offset:start,duration:end-start,gain:.76}]);return true;
  }catch{return false;}
 }
 function tools(text){
  const area=el('div','write-controls pen-audio'),status=el('p','write-status',clips[text]?'':fallback);
  status.setAttribute('role','status');
  const volume=el('input');volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=transport.getVolume();
  volume.setAttribute('aria-label','Громкость');volume.addEventListener('input',()=>transport.setVolume(Number(volume.value)));
  if(clips[text])area.append(button('Прослушать',async()=>{if(!await play(text))status.textContent=fallback;}),button('Остановить звук',transport.stop),volume);
  const wrap=el('div');wrap.append(area,status);return wrap;
 }
 return {...transport,play,tools};
}
