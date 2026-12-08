import {accepted} from '../speech/model.js';
import {picture} from '../speech/art.js';
import {button,el} from '../writing/ui.js';
import {feedback} from '../speech45/voice-text.js';

export function mountMovement(host, round, next, {voice} = {}) {
  const panel = el('section','speech-board speech67-movement');
  const stage = el('div','speech67-route');
  const scenery = el('div','speech67-building');
  scenery.append(picture(round.motion.backdrop??'workshopDoor67'));
  if(round.motion.backdrop)stage.classList.add('speech67-map');
  scenery.setAttribute('aria-hidden','true');
  const marker = el('div','speech67-marker');
  marker.append(picture(round.motion.actor));
  marker.setAttribute('aria-hidden','true');
  stage.append(scenery,marker);
  const controls = el('div','lesson-actions');
  const destinations = el('div','speech67-destinations');
  const status = el('p','speech-status');
  status.setAttribute('role','status');
  const notes = el('details','speech-adult ym-hide-content');
  notes.append(el('summary','','Подсказка взрослому'), el('p','',round.adultPrompt),
    el('p','',round.instructionText),el('p','',round.speechModel));
  notes.open = !voice;
  const proceed = button('Продолжить',()=>next(location),true);
  proceed.hidden = true;
  let location=round.motion.start;
  const buttons = new Map();

  function listen(text) {
    if (!voice) return;
    void voice.play(text).catch(()=>{
      status.textContent='Запись недоступна. Откройте подсказку и прочитайте текст вместе.';
      notes.open=true;
    });
  }

  function showPosition() {
    const position=round.motion.positions[location];
    marker.style.left=position.x+'%';
    stage.dataset.position=location;
    marker.style.top=position.y==null?'':position.y+'%';
    marker.style.zIndex=position.layer==='back'?'0':'2';
    for (const [id, control] of buttons) {
      control.setAttribute('aria-current',id===location?'location':'false');
      control.disabled=id===location||!proceed.hidden;
    }
  }

  function reset() {
    voice?.stop();
    location=round.motion.start;
    proceed.hidden=true;
    status.textContent='Исходное положение. '+round.motion.positions[location].label+'.';
    showPosition();
  }

  for (const choice of round.cards) {
    const control=button(choice.label,()=>{
      location=choice.id;
      const correct=accepted(round,location);
      proceed.hidden=!correct;
      showPosition();
      status.textContent=correct?round.speechModel:choice.label+'. Попробуй ещё раз из исходного положения.';
      listen(correct?round.speechModel:feedback.retry);
      if(!correct){
        for(const target of buttons.values())target.disabled=true;
        resetButton.focus();
      }
    });
    control.dataset.destination=choice.id;
    buttons.set(choice.id,control);
    destinations.append(control);
  }
  const resetButton=button('Вернуть на исходное место',reset);
  controls.append(resetButton,button('Подсказка',()=>{
    status.textContent=round.motion.backdrop ? 'Найди предмет, названный в инструкции. Сравни, где мяч сейчас и где он должен оказаться.' : round.motion.start==='inside'
      ?'Начали в помещении. Дверь отделяет комнату от тропинки.'
      :'Посмотри, где герой стоит сейчас. Дверь ведёт внутрь мастерской.';
    notes.open=true;
  }));
  if (voice) controls.prepend(button('Послушать инструкцию',()=>listen(round.instructionText)),
    button('Послушать варианты',()=>listen(round.cards.map(card=>card.label))),
    button('Пауза звука',voice.pause),button('Продолжить звук',voice.resume));
  controls.append(proceed);
  panel.append(el('p','speech-instruction',round.instructionText),stage,destinations,status,controls,notes);
  host.replaceChildren(panel);
  reset();
  return {dispose(){voice?.stop();}};
}
