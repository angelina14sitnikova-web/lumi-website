import {button,el} from '../writing/ui.js';
const synth=globalThis.speechSynthesis;
export const adultMessage='Если устройство не озвучивает по-русски, попроси взрослого прочитать задание.';
export function createNarrator() {
  let volume=0.8, current=null, utterance=null;
  function stop(){
    current?.pause();
    current=null;
    if(utterance){utterance.onend=null;utterance.onerror=null;synth?.cancel();utterance=null;}
  }
  function speak(text,src,failed=()=>{}){
    stop();
    if(src){
      const audio=new Audio(src);
      current=audio;
      audio.volume=volume;
      audio.play().catch(()=>{if(current===audio){current=null;speak(text,null,failed);}});
      return;
    }
    const voice=synth?.getVoices().find(entry=>entry.lang.replace('_','-').toLowerCase().startsWith('ru')&&entry.localService);
    if(!voice||!('SpeechSynthesisUtterance' in globalThis)){failed();return;}
    utterance=new SpeechSynthesisUtterance(text);
    utterance.voice=voice;
    utterance.lang='ru-RU';
    utterance.rate=.84;
    utterance.volume=volume;
    utterance.onend=()=>{utterance=null;};
    utterance.onerror=()=>{utterance=null;failed();};
    synth.speak(utterance);
  }
  function controls(text,src){
    const n=el('div','relic-audio'), message=el('p','relic-audio-note',
      src?'':adultMessage);
    message.setAttribute('role','status');
    const range=el('input');range.type='range';range.min='0';range.max='1';range.step='.05';range.value=volume;
    range.setAttribute('aria-label','Громкость рассказа');
    range.addEventListener('input',()=>{volume=Number(range.value);if(current)current.volume=volume;});
    n.append(button('Прослушать',()=>speak(text,src,()=>{message.textContent=adultMessage;})),
      button('Остановить звук',stop),range,message);
    return n;
  }
  return {speak,stop,controls};
}
