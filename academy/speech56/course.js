import {startSpeech} from '../speech/course.js';
import {hero} from '../speech/ui.js';
import {worlds} from '../data/speech56/metadata.js';
import {mountGoldenActivity} from './activity.js';
import {openGoldenVoice} from './voice.js';

export async function startSpeech56(options){
 options.root.classList.add('ym-hide-content','golden-course');
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./golden.css',import.meta.url);document.head.append(css);
 return startSpeech({...options,courseHero:world=>hero(world,{name:worlds[world-1][0],cover:new URL(`./media/world-${world}.webp`,import.meta.url)}),
  voice:await openGoldenVoice(options.lesson.world),mountSpecial:mountGoldenActivity});
}
