import {createLessonAudio} from '../memory/audio.js';
import {button,el} from '../writing/ui.js';

const shared=new URL('../memory45/media/sounds.json',import.meta.url);
export async function makeAudio(lesson,number){
 let voices={},sounds={};
 const loaders=[()=>import('../data/memory56/voice-1.js'),()=>import('../data/memory56/voice-2.js'),
  ()=>import('../data/memory56/voice-3.js'),()=>import('../data/memory56/voice-4.js'),
  ()=>import('../data/memory56/voice-5.js'),()=>import('../data/memory56/voice-6.js'),()=>import('../data/memory56/voice-7.js')];
 const results=await Promise.allSettled([fetch(shared).then(response=>{if(!response.ok)throw Error('audio');return response.json();}),
  lesson?loaders[number-1]():Promise.resolve(null)]);
 if(results[0].status==='fulfilled')sounds=results[0].value;
 if(results[1].status==='fulfilled'&&lesson)voices=results[1].value?.default[lesson.id]??{};
 const records={},manifest={};
 for(const [id,clip] of Object.entries(sounds)){
  const file=new URL(clip.file,shared).href;
  manifest[file]=file;records[id]={sound:file,offset:clip.offset,duration:clip.duration,gain:clip.gain};
 }
 for(const [id,file] of Object.entries({sticks:'sticks.mp3',xylophone:'xylophone.mp3',tambourine:'tambourine.mp3'})){
  const url=new URL('media/'+file,import.meta.url).href;manifest[url]=url;records[id]={sound:url,gain:.62};
 }
 if(lesson){
  const voiceFile=new URL('media/'+lesson.id.replace('memory-56-lesson-','voice-')+'.mp3',import.meta.url).href;
  manifest[voiceFile]=voiceFile;
  for(const [text,[offset,end]] of Object.entries(voices))records[text]={sound:voiceFile,offset,duration:end-offset,gain:.74};
 }
 const transport=createLessonAudio(manifest);
 async function play(line,opts){
  const sequence=(Array.isArray(line)?line:[line]).map(message=>records[message]);
  if(sequence.some(record=>!record))return false;
  try{return (await transport.play(sequence,opts)).status==='finished';}
  catch{return false;}
 }
 function tools(text,onFail){
  const instrument=el('div','harbor-audio');
  const volume=el('input');volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=transport.getVolume();
  volume.setAttribute('aria-label','Громкость');
  volume.addEventListener('input',()=>transport.setVolume(Number(volume.value)));
  if(text)instrument.append(button('Прослушать инструкцию',async()=>{if(!await play(text))onFail?.();}));
  instrument.append(button('Остановить звук',transport.stop),volume);
  return instrument;
 }
 return {...transport,play,has:text=>Boolean(records[text]),tools};
}
