import {createLessonAudio} from '../literacy/audio.js';
import {el,button} from '../writing/ui.js';

import {organFile,organNotes} from './organ-audio.js';
const themes=[
 ['Лесное эхо',[0,2,1,0]],
 ['Хрустальная дорожка',[2,3,4,2]],
 ['Праздник звуков',[0,2,4,5,4,2]],
];
const source=new URL(organFile,import.meta.url).href;
const tone=index=>{ const {offset,duration}=organNotes[index];return {sound:'organ',offset,duration}; };
const hues=['#a9c5cd','#d4a359','#7e9bd2','#73aeaa','#aa83c0','#d3a95c'];
export function mountCrystalOrgan(root,{unlocked=6}={}){
 const box=el('section','crystal-organ');
 const audio=createLessonAudio({organ:source});
 const stage=el('div','crystal-pipes');stage.setAttribute('aria-hidden','true');
 const panel=el('div','crystal-keys'),list=el('div','lesson-actions');
 const message=el('p','literacy-message');message.setAttribute('role','status');
 const pipes=[],keys=[];
 let count=unlocked, sequence=null, position=0, playing=false;
 function glow(index){
  const pipe=pipes[index];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   pipe.animate([{opacity:.55,filter:'brightness(1.8)'},{opacity:1,filter:'brightness(1)'}],{duration:580});
 }
 async function playMelody(pattern,practice){
  if(count<6||playing)return;
  playing=true;sequence=null;position=0;
  try{
   const result=await audio.play(pattern.map(tone),{gap:.08,onClip:index=>glow(pattern[index])});
   if(result.status==='finished'&&practice){sequence=pattern;message.textContent='Теперь сыграй эту мелодию на клавишах.';}
  }catch{message.textContent='Включи звук или попробуй ещё раз.';}
  finally{playing=false;}
 }
 for(const [index,{text:label}] of organNotes.entries()){
  const pipe=el('span','crystal-pipe');
  pipe.style.setProperty('--tone',hues[index]);pipe.style.setProperty('--pipe-height',String(58+index*7)+'%');
  stage.append(pipe);pipes.push(pipe);
  const key=button(label,async()=>{
   if(playing||index>=count)return;
   try{
    const playingNote=audio.play([tone(index)]);
    glow(index);
    if(sequence){
     if(index===sequence[position])position++;
     else{position=0;message.textContent='Попробуй сыграть с начала. Образец можно повторить.';}
     if(position===sequence.length){message.textContent='Мелодия получилась!';sequence=null;position=0;}
    }
    await playingNote;
   }catch{message.textContent='Включи звук, чтобы услышать клавиши.';}
  });
  key.className='crystal-key';
  key.style.setProperty('--tone',hues[index]);panel.append(key);keys.push(key);
 }
 const melody=el('select');melody.setAttribute('aria-label','Мелодия для игры');
 for(const [i,[name]] of themes.entries()){
  const option=el('option','',name);option.value=String(i);melody.append(option);
 }
 list.append(melody,button('Послушать мелодию',()=>void playMelody(themes[Number(melody.value)][1],false)),
  button('Повтори мелодию Луми',()=>void playMelody(themes[Number(melody.value)][1],true)));
 const range=el('input');range.type='range';range.min='0';range.max='1';range.step='.05';range.value=String(audio.getVolume());
 range.setAttribute('aria-label','Громкость органа');
 const volume=el('label','','Громкость органа');volume.append(range);
 range.addEventListener('input',()=>audio.setVolume(Number(range.value)));
 box.append(el('h2','','Хрустальный орган'),stage,panel,volume,list,message);root.append(box);
 void audio.preload(['organ']);
 const unlock=value=>{
  count=value;
  keys.forEach((key,index)=>{key.disabled=index>=count;pipes[index].classList.toggle('lit',index<count);});
  list.hidden=count<6;
 };
 unlock(count);
 return {unlock,playCrystal(index){glow(index);void audio.play([tone(index)]).catch(()=>{});},dispose:()=>audio.dispose()};
}
