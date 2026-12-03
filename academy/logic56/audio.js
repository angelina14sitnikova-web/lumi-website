import {createLessonAudio} from '../literacy/audio.js';
const indexes=new Map();
export async function voice(world){
 if(!indexes.has(world))indexes.set(world,fetch(new URL('./media/voice-'+world+'.json',import.meta.url)).then(response=>{
  if(!response.ok)throw Error('Записи не загрузились');
  return response.json();
 }).catch(error=>{indexes.delete(world);throw error;}));
 const data=await indexes.get(world),manifest={};
 for(const value of Object.values(data))manifest[value.file]=new URL('./media/'+value.file,import.meta.url).href;
 const audio=createLessonAudio(manifest);
 const preload=(...texts)=>audio.preload(texts.map(text=>data[text]?.file).filter(Boolean));
 return {...audio,preload,async say(text){
  if(!text)return;
  const clip=data[text];if(!clip)throw Error('Запись недоступна');
  return audio.play([{sound:clip.file,offset:clip.offset,duration:clip.duration}]);
 }};
}
