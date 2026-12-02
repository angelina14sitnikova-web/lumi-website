import { word, custom, scene, choice, repeat, order, multi, sort, audioChoice } from '../literacy45/builders.js';
import { words, sounds } from './words.js';

export const W = word;
export const S = key => sounds[key]?.audio ?? custom(key);
export const V = text => 'voice:' + text;
export const wordsFor = values => values.map(W);
export const audioFor = values => values.map(S);
export const tokens = ['one','two','three','four'];
export const strip = 'sentence-strip';
export const chip = 'crystal-beat';
export const types = ['vowel','hard','soft'];
export const soundKinds = ['vowel','consonant'];
export const noise = ['rain','bell','leaves','wind','stream','drum','bird','rattle','sample:footsteps'];
export const soundIds = value => words[W(value)].sounds.map(S);
export const cue = (text, clips, art, demonstration='reveal') => scene(text, clips, art, demonstration);
export const heard = (example, variants, answer, params={}) =>
  audioChoice([].concat(example),variants,variants.indexOf(answer),{type:'soundDiscrimination',...params});
export const picture = (example, variants, answer, params={}) =>
  choice([].concat(example),wordsFor(variants),W(answer),{type:'environmentSoundMatching',...params});
export const spoken = (clips, visualAssets=[], params={}) =>
  repeat(clips,{type:'oralImitation',visualAssets,requiresAdult:false,...params});
export const place = (clips, cards, answer, params={}) =>
  order(clips,cards,answer,{type:'soundSequence',editable:true,...params});
export const tiles = (clips, cards, answer, params={}) => ({
  kind:'compose', strict:true, sounds:clips, options:cards, answer, editable:true, type:'soundSchemeBuilder',...params,
});
export const rhythm = (value, token=chip) => ({
  kind:'rhythm', sounds:[W(value)], options:[token], answer:Array(words[W(value)].syllables).fill(token),
  type:'syllableCounting',visualAssets:[W(value)],
});
export const position = (value, index, variants, positionType) => {
  const item=words[W(value)];
  const target=item.sounds.at(index);
  const targetPosition=positionType??(index===0?'initialSound':index===-1?'finalSound':'middleSound');
  return heard(W(value),audioFor(variants),S(target),{type:targetPosition,targetSound:target,targetPosition,
    phonemeSequence:item.sounds,visualAssets:[W(value)],hint:'Послушай слово ещё раз и обрати внимание на нужное место звуковой дорожки.'});
};
export const audioOrder = (sample, answer, params={}) => {
  const ids=[...new Set(answer)];
  const key=id=>'note-'+ids.indexOf(id);
  return place(sample,ids.map(key),answer.map(key),{
    choices:Object.fromEntries(ids.map(id=>[key(id),id])),listenChoices:true,...params,
  });
};
export const category = (clips, cards, answers, type, params={}) =>
  sort(clips,cards,answers,{type,...params});
export const chooseWords = (clips, values, correct, type, params={}) =>
  multi(clips,wordsFor(values),wordsFor(correct),{type,choices:Object.fromEntries(values.map(x=>[W(x),W(x)])),
    listenChoices:true,pictureChoices:true,...params});
export const choose = (clips, cards, answer, type, params={}) => choice(clips,cards,answer,{type,...params});
export const syllableCount = value => choice(W(value),tokens.slice(0,3),tokens[words[W(value)].syllables-1],{
  type:'syllableCounting',visualAssets:[W(value)],syllableSequence:words[W(value)].syllableSequence,
});
export const classify = (keys, general=false) => category(audioFor(keys),general?soundKinds:types,
  keys.map(key=>general&&sounds[key].category!=='vowel'?'consonant':sounds[key].category),
  general?'vowelConsonantSorting':'hardSoftDiscrimination',{soundCategories:keys.map(key=>sounds[key].category)});
export const scheme = (value, general=false) => {
  const entry=words[W(value)];
  return tiles([W(value)],general?soundKinds:types,entry.soundCategories.map(x=>general&&x!=='vowel'?'consonant':x),{
    visualAssets:[W(value)],phonemeSequence:entry.sounds,soundCategories:entry.soundCategories,helpAudio:soundIds(value),
  });
};
export const schemeId = value => 'scheme-'+words[W(value)].soundCategories.map(x=>x[0]).join('');
export const countSounds = value => tiles(soundIds(value),[chip],soundIds(value).map(()=>chip),{
  type:'phonemeSequence',visualAssets:[W(value)],phonemeSequence:words[W(value)].sounds,
});
export const phonemeOrder = value => audioOrder([W(value)],soundIds(value),{
  type:'phonemeSequence',phonemeSequence:words[W(value)].sounds,visualAssets:[W(value)],helpAudio:soundIds(value),
});
export const activity = (name,instruction,...rounds) => ({name,instruction,rounds});
export function moduleContent(world, rows){
  return Object.fromEntries(rows.map(([goal,scenes,...activities],lessonIndex)=>{
    const id='literacy-56-lesson-'+world+'-'+(lessonIndex+1);
    const practice=activities.map((task,index)=>({
      ...task,id:id+'-exercise-'+(index+1),kind:'literacy56',type:task.rounds[0].type,
      educationalGoal:goal,instructionText:task.instruction,narrationText:task.instruction,
      audioSrc:V(task.instruction),transcript:task.instruction,
      targetSound:task.rounds[0].targetSound??null,targetPosition:task.rounds[0].targetPosition??null,
      phonemeSequence:task.rounds[0].phonemeSequence??[],syllableSequence:task.rounds[0].syllableSequence??[],
      soundCategories:task.rounds[0].soundCategories??[],acceptedAnswers:task.rounds.map(round=>round.accepts??[round.answer]),
      visualAssets:[...new Set(task.rounds.flatMap(round=>round.visualAssets??[]))],
      requiresAdult:task.rounds.some(round=>round.requiresAdult),responseMode:task.rounds.every(round=>round.kind==='repeat')?'oral-confirmation':'interactive',
      hint:'Послушай ещё раз. Можно попросить взрослого помочь.',
      difficulty:{step:index+1,rounds:task.rounds.length,maxOptions:Math.max(...task.rounds.map(round=>round.options.length))},
    }));
    return [id,{format:'literacy56',world,goal,scenes,practice,reviewPending:true}];
  }));
}
