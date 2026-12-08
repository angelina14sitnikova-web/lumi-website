import {mountGoldenActivity} from '../speech56/activity.js';
import {mountMovement} from './movement.js';
import {startSpeech} from '../speech/course.js';
import {hero} from '../speech/ui.js';
import {createLessonAudio} from '../literacy/audio.js';

export async function openVoice(lesson) {
  const base = new URL('./media/', import.meta.url);
  const number = lesson.id.slice('speech-67-lesson-'.length);
  let clips;
  try {
    const response = await fetch(new URL('voice-' + number + '.json', base));
    if (!response.ok) return null;
    clips = await response.json();
  } catch {
    return null;
  }
  const sources = Object.fromEntries([...new Set(Object.values(clips).map(clip => clip[0]))]
    .map(file => [file, new URL(file, base)]));
  const audio = createLessonAudio(sources);
  let audibleVolume = .65;
  const setVolume = value => {
    if (value > 0) audibleVolume = value;
    audio.setVolume(value);
  };
  async function playClips(phrases, onClip) {
    const sequence = phrases.flat().map(entry => {
      const {text, gain} = typeof entry === 'string' ? {text:entry} : entry;
      const clip = clips[text];
      if (!clip) throw new Error('Запись фразы отсутствует.');
      return {sound:clip[0], offset:clip[1], duration:clip[2], gain};
    });
    return audio.play(sequence, {onClip});
  }
  return {
    ...audio, setVolume,
    mute: quiet => setVolume(quiet ? 0 : audibleVolume),
    play: (...phrases) => playClips(phrases),
    readCards: (phrases, onClip) => playClips(phrases,onClip),
  };
}

export async function startSpeech67(options) {
  options.root.classList.add('ym-hide-content','great-book-course');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('./course.css', import.meta.url);
  document.head.append(css);
  const voice = await openVoice(options.lesson);
  if (voice) window.addEventListener('pagehide', () => void voice.dispose(), {once:true});
  return startSpeech({
    ...options,
    voice,
    mountMotion:mountMovement,
    mountSpecial:mountGoldenActivity,
    courseHero: world => {
      const header = hero(world, {
        name: options.module.location,
        cover: new URL(options.module.cover ?? './media/kingdom.webp', import.meta.url),
      });
      const lex = document.createElement('img');
      lex.src = new URL(options.module.guardianPortrait ?? './media/lex.webp', import.meta.url);
      lex.alt = options.module.guardian ?? 'Совёнок Лекс';
      lex.className = 'great-book-guardian';
      header.append(lex);
      return header;
    },
  });
}
