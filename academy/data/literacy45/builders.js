export const word = value => 'word:' + value;
export const custom = value => 'sample:' + value;
export const line = value => 'voice:' + value;
export const scene = (narration, sounds, objects, action='reveal') => ({
  text:narration,narration:line(narration),sounds,objects,action,
});
export const step = (name, instruction, ...rounds) => ({kind:'literacy45',name,instruction,rounds});
export const choice = (sounds, options, answer, extra={}) => ({
  kind:'choice',sounds:[].concat(sounds),options,answer,...extra,
});
export const repeat = (sounds,extra={}) => ({
  kind:'repeat',sounds:[].concat(sounds),options:['ready','together'],answer:'ready',accepts:['ready','together'],...extra,
});
export const wordChoice = (value, options) => choice(word(value),options.map(word),word(value),{reveal:word(value)});
export const audioChoice = (sounds, samples, index, extra={}) => {
  const options=samples.map((_,i)=>'option-'+(i+1));
  const choices=Object.fromEntries(options.map((id,i)=>[id,samples[i]]));
  return choice(sounds,options,options[index],{choices,listenChoices:true,...extra});
};
export const order = (sounds,options,answer=sounds,extra={}) => ({
  kind:'sequence',sounds,options,answer,...extra,
});
export const multi = (sounds,options,answer,extra={}) => ({kind:'multi',sounds,options,answer,...extra});
export const sort = (sounds,options,answer,extra={}) => ({kind:'sort',sounds,options,answer,...extra});
export const match = (sounds,options,answer,extra={}) => ({kind:'match',sounds,options,answer,...extra});
export function moduleLessons(world,lessons){
  return Object.fromEntries(lessons.map(([goal,scenes,...practice],i)=>[
    'literacy-45-lesson-'+world+'-'+(i+1),{format:'literacy45',world,goal,scenes,practice,reviewPending:true},
  ]));
}
