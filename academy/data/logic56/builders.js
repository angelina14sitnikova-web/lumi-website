import {solutions} from '../../logic56/model.js';

export function round(mode,instruction,hint,options={}) {
  return {mode,instruction,hint,...options};
}

export function lesson(module,number,goal,scenes,exercises) {
  const id='logic-56-lesson-'+module+'-'+number;
  return [id,{
    format:'logic56',
    goal,
    scenes:scenes.map(([text,example],i)=>({id:id+'-scene-'+(i+1),text,example,audioSrc:null})),
    practice:exercises.map(([type,...rounds],i)=>({
      kind:'logic56',id:id+'-exercise-'+(i+1),type,goal,
      instructionText:rounds[0].instruction,narrationText:rounds[0].instruction,audioSrc:null,
      visualAssets:rounds.map(entry=>({objects:entry.objects?.map(object=>object.art??'crystal'),
        picture:entry.picture??null,apparatus:entry.apparatus??null,board:entry.mode})),
      objects:rounds.map(entry=>entry.objects??[]),
      conditions:rounds.map(entry=>entry.conditions??entry.slots??entry.target??[]),
      acceptedAnswers:rounds.map(solutions),validationRule:rounds.map(entry=>entry.mode),
      difficulty:i+1,hint:rounds[0].hint,responseMode:rounds[0].mode,
      requiresAdult:rounds.some(entry=>entry.confirm===true),rounds,
    })),
  }];
}
