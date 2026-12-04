import {button,el} from '../writing/ui.js';

const synth=globalThis.speechSynthesis;
export const adultMessage='Если устройство не озвучивает по-русски, попроси взрослого прочитать задание.';
export function createNarrator(narration={}) {
  let volume=.8,generation=0,player=null,utterance=null,context=null,gain=null,track=null,source=null;
  function stop(){
    generation++;
    player?.pause();player=null;
    if(source){
      source.onended=null;
      try{source.stop();}catch{}
      source.disconnect();source=null;
    }
    if(utterance){utterance.onend=null;utterance.onerror=null;synth?.cancel();utterance=null;}
  }
  function speakLocal(text,failed){
    const voice=synth?.getVoices().find(entry=>entry.lang.replace('_','-').toLowerCase().startsWith('ru')&&entry.localService);
    if(!voice||!('SpeechSynthesisUtterance' in globalThis)){failed();return;}
    utterance=new SpeechSynthesisUtterance(text);
    utterance.voice=voice;utterance.lang='ru-RU';utterance.rate=.84;utterance.volume=volume;
    utterance.onend=()=>{utterance=null;};
    utterance.onerror=()=>{utterance=null;failed();};
    synth.speak(utterance);
  }
  async function clipPlayback(clip){
    const AudioEngine=globalThis.AudioContext??globalThis.webkitAudioContext;
    if(!AudioEngine)throw Error('Web Audio недоступно.');
    if(!context){
      context=new AudioEngine();
      gain=context.createGain();gain.gain.value=volume;gain.connect(context.destination);
    }
    const token=generation;
    const awake=context.resume();
    track??=fetch(narration.src).then(response=>{
      if(!response.ok)throw Error('Аудиозапись недоступна.');
      return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).catch(error=>{track=null;throw error;});
    const [decoded]=await Promise.all([track,awake]);
    if(token!==generation)return;
    const [offset,end]=clip;
    if(offset>=decoded.duration||end>decoded.duration+.12)throw Error('Аудиофрагмент недоступен.');
    source=context.createBufferSource();
    source.buffer=decoded;source.connect(gain);source.start(0,offset,end-offset);
    source.onended=()=>{source?.disconnect();source=null;};
  }
  function speak(text,src,failed=()=>{}){
    stop();
    const token=generation;
    const clip=narration.clips?.[text];
    if(clip){
      void clipPlayback(clip).catch(()=>{if(generation===token)speakLocal(text,failed);});
    }else if(src){
      player=new Audio(src);player.volume=volume;
      player.play().catch(()=>{if(generation===token)speakLocal(text,failed);});
    }else speakLocal(text,failed);
  }
  function controls(text,src){
    const n=el('div','relic-audio'), message=el('p','relic-audio-note',
      src||narration.clips?.[text]?'':adultMessage);
    message.setAttribute('role','status');
    const range=el('input');range.type='range';range.min='0';range.max='1';range.step='.05';range.value=volume;
    range.setAttribute('aria-label','Громкость рассказа');
    range.addEventListener('input',()=>{
      volume=Number(range.value);
      if(gain)gain.gain.value=volume;
      if(player)player.volume=volume;
    });
    n.append(button('Прослушать',()=>speak(text,src,()=>{message.textContent=adultMessage;})),
      button('Остановить звук',stop),range,message);
    return n;
  }
  return {speak,stop,controls};
}
