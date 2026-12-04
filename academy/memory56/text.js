import {propertyLabels} from '../data/memory56/build.js';
const common={'color':'Цвет','shape':'Форма','size':'Размер','pattern':'Узор','category':'Группа','detail':'Отметки'};
export function spokenLines(lesson){
 const rounds=[...lesson.scenes.map(s=>s.example),...lesson.practice.flatMap(t=>t.rounds)];
 return ['Получилось!',...lesson.scenes.map(s=>s.text),...rounds.flatMap(r=>[
  r.prompt,r.hint,
  ...(r.rules??[]).flatMap(rule=>Object.entries(rule).filter(([key])=>propertyLabels[key]).map(([key,value])=>common[key]+' — '+propertyLabels[key][value])),
  ...(r.voiceContent??[]),
 ])];
}
