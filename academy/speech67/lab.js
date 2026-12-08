import {button,el} from '../writing/ui.js';
import {accepted,example,roundValid} from '../speech/model.js';
import {mountRound} from '../speech/board.js';
import {mountGoldenActivity} from '../speech56/activity.js';
import {mountMovement} from './movement.js';
import {openVoice} from './course.js';

export const modes=[
 ['Сокровищница слов',[1],['categoryClassification','generalizingWord','polysemyMatching','synonymMatching','antonymMatching','contextualWordChoice']],
 ['Фабрика слов',[2],['wordFamily','diminutiveFormation','professionFormation','adjectiveFormation']],
 ['Грамматический конструктор',[3],['grammaticalAgreement','pluralFormation','spatialPreposition','conjunctionSentence','grammarCorrection']],
 ['Мастерская объяснений',[3,5,7],['causalSentence','argumentation','characterMotivation']],
 ['Театр живых голосов',[4],['speechModelListening','speechImitation','speechTempo','voiceContext','pauseRecognition','intonationRecognition','expressiveRecitation']],
 ['Клуб собеседников',[5],['clarifyingQuestion','extendedAnswer','politeDisagreement','branchingDialogue']],
 ['Музей удивительных вещей',[6],['objectDescription','comparativeDescription','animalDescription','natureDescription']],
 ['Клуб загадок',[6],['riddleCreation']],
 ['Архипелаг сюжетов',[7],['storyStructure','pictureSequence','storyConstruction','storyContinuation']],
 ['Библиотека пересказов',[8],['textTopic','mainCharacters','keyEvents','retellingPlan','perspectiveRetelling','summaryRetelling']],
 ['Поэтическая мастерская',[9],['rhymeRecognition','figurativeLanguage','poetryCreation']],
 ['Фестиваль рассказчиков',[7,8,9],['storyConstruction','fairytaleConstruction','freeNarrative','summaryRetelling']],
];

function rng(seed){
 let state=seed>>>0;
 return ()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296;};
}
function shuffle(values,random){
 const output=[...values];
 for(let i=output.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[output[i],output[j]]=[output[j],output[i]];}
 return output;
}
export function generateLab(course,mode,difficulty,seed){
 const [,worlds,types]=modes[mode];
 const source=worlds.flatMap(world=>course.modules[world-1].lessons.flatMap(lesson=>
  lesson.practice.flatMap(task=>task.rounds.filter(item=>types.includes(item.type)&&!item.studio).map(round=>({lesson,round})))));
 const sorted=source.sort((a,b)=>Math.abs(a.round.difficulty-difficulty)-Math.abs(b.round.difficulty-difficulty));
 const distance=Math.abs(sorted[0].round.difficulty-difficulty);
 const pool=sorted.filter(x=>Math.abs(x.round.difficulty-difficulty)===distance);
 const random=rng(seed);
 const selection=pool[Math.floor(random()*pool.length)];
 const round={...selection.round,id:'speech-67-lab-'+mode+'-'+difficulty+'-'+seed,cards:shuffle(selection.round.cards,random),
  generation:{mode,difficulty,seed,source:selection.round.id}};
 if(!roundValid(round)||!accepted(round,example(round)))throw new Error('Вариант упражнения ещё недоступен.');
 return {round,lesson:selection.lesson};
}

export function mountLab(root,course){
 const title=el('h1','','Свободная речевая лаборатория'),menu=el('div','speech-workshop-menu');
 const level=el('select');level.setAttribute('aria-label','Сложность');
 ['Знакомство','Практика','Вызов'].forEach((label,i)=>{const entry=el('option','',label);entry.value=String(i+1);level.append(entry);});
 const board=el('div'),status=el('p','speech-status');status.setAttribute('role','status');
 const selects=modes.map(([label],i)=>{const action=button(label,()=>{mode=i;next();});menu.append(action);return action;});
 let mode=0,nonce=0,view,voice,seed=0;
 function next(){seed=(seed+1)>>>0;void draw();}
 async function draw(){
  const version=++nonce;view?.dispose();voice?.dispose();voice=null;
  status.textContent='';selects.forEach((action,i)=>action.setAttribute('aria-pressed',String(i===mode)));
  const area=el('div');board.replaceChildren(el('h2','',modes[mode][0]),area);
  try{
   const chosen=generateLab(course,mode,Number(level.value),seed);
   const sound=await openVoice(chosen.lesson);if(version!==nonce){sound?.dispose();return;}
   voice=sound;
   const start=chosen.round.motion?mountMovement:['creative','branch'].includes(chosen.round.responseMode)?mountGoldenActivity:mountRound;
   view=start(area,chosen.round,()=>{status.textContent='Задание выполнено. Можно выбрать ещё одно.';},{voice});
   board.append(button('Повторить задание',()=>void draw()));
  }catch{if(version===nonce)status.textContent='Пока не удалось открыть задание.';}
 }
 level.addEventListener('change',next);
 root.append(title,menu,level,button('Другое задание',next),board,status);
 window.addEventListener('pagehide',()=>{nonce++;view?.dispose();voice?.dispose();},{once:true});
 next();
}
