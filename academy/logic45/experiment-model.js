export const choices = {
 rain:{
  position:[['open','На открытой дорожке','road'],['under','Под навесом','canopy']],
  shelter:[['none','Без зонтика','road'],['umbrella','Поставить зонтик','umbrella'],['canopy','Поставить навес','canopy']],
  weather:[['dry','Пока без дождя','sun'],['rain','Запустить дождь','cloud']],
 },
 plant:{
  water:[['none','Без полива','pot'],['enough','Одно деление воды','watering'],['extra','Три деления воды','water']],
  light:[['light','У светлого окна','sun'],['dim','Вдали от окна','lamp:gray']],
  tool:[['can','Лейка','watering'],['brush','Кисточка','paintbrush'],['key','Ключ','key']],
 },
 light:{
  lamp:[['off','Лампа выключена','lamp:gray'],['on','Лампа включена','lamp:gold']],
  beam:[['none','Фонарик выключен','torch:gray'],['left','Фонарик направлен влево','torch:blue'],['right','Фонарик направлен вправо','torch:gold']],
 },
 motion:{
  support:[['base','Широкая опора','platform'],['block','Опора из кубиков','block'],['none','Убрать опору','road']],
  ramp:[['flat','Ровная дорожка','road'],['slope','Наклонная дорожка','ramp']],
 },
 bridge:{
  span:[['short','Короткая дощечка','plank:brown:small'],['arch','Арочный мостик','bridge'],['plank','Длинная широкая доска','plank']],
 },
 lock:{
  key:[['tri','Треугольный ключ','key:gold:big:triangle'],['round','Круглый ключ','key:blue:big:circle'],['square','Квадратный ключ','key:mint:big:square']],
 },
 box:{
  size:[['small','Маленькая коробка','box:cream:small'],['medium','Средняя коробка','box:cream:medium'],['big','Большая коробка','box']],
 },
 route:{
  path:[['river','Тропа у реки','road:blue'],['wood','Тропа через лес','road:mint'],['closed','Закрытая тропа','road:rose']],
 },
 fit:{
  part:[['circle','Круг','circle:blue'],['triangle','Треугольник','triangle:blue'],['square','Квадрат','square:blue']],
 },
};

export const prediction = {
 wet:[['yes','Намокнет','water'],['no','Останется сухой','road']],
 growth:[['yes','Будет расти','plant'],['no','Нужен другой уход','pot']],
 visibility:[['yes','Игрушку будет видно','bear'],['no','Игрушку будет трудно разглядеть','lamp:gray']],
 stable:[['yes','Кубик останется на месте','block'],['no','Кубик опустится на площадку','platform']],
 rolled:[['yes','Мяч покатится','ball'],['no','Мяч останется на месте','road']],
 success:[['yes','Получится','gem'],['no','Понадобится другой способ','part']],
};

export function initialInputs(r){
 return Object.fromEntries(Object.entries(choices[r.world]).map(([key,entries])=>[key,r.initial?.[key]??entries[0][0]]));
}

export function observe(r,input){
 const complete={...initialInputs(r),...input};
 if(r.world==='rain'){
  const raining=complete.weather==='rain';
  const protectedToy=complete.position==='under'||complete.shelter!=='none';
  return {wet:raining&&!protectedToy,roadWet:raining,protectedToy,method:complete.position==='under'?'shelter':complete.shelter};
 }
 if(r.world==='plant'){
  const watered=complete.tool==='can';
  const soil=!watered||complete.water==='none'?'dry':complete.water==='enough'?'moist':'soggy';
  return {soil,growth:soil==='moist'&&complete.light==='light',toolWorks:watered};
 }
 if(r.world==='light')return {left:complete.lamp==='on'||complete.beam==='left',right:complete.lamp==='on'||complete.beam==='right',
  visibility:complete.lamp==='on'||complete.beam===(r.target??'right')};
 if(r.world==='motion')return {stable:complete.support!=='none',rolled:complete.ramp==='slope'};
 if(r.world==='bridge')return {success:complete.span!=='short',method:complete.span};
 if(r.world==='lock')return {success:complete.key===(r.target??'round')};
 if(r.world==='box')return {success:['small','medium','big'].indexOf(complete.size)>=(r.minimum??2)};
 if(r.world==='route')return {success:complete.path!=='closed',method:complete.path};
 if(r.world==='fit')return {success:complete.part===(r.target??'triangle'),method:complete.part};
 return {};
}

const sameConditions=(values,filter)=>Object.entries(filter??{}).every(([key,value])=>values[key]===value);
export function meets(r,trial,goal){
 const available=choices[r.world];
 if(!available||!trial?.inputs||!Object.entries(available).every(([key,options])=>options.some(([value])=>trial.inputs[key]===value)))return false;
 if(r.guess&&!prediction[r.guess]?.some(([value])=>value===trial.guess))return false;
 return sameConditions(trial.inputs,goal.inputs)&&sameConditions(observe(r,trial.inputs),goal.outcome);
}

export function differentOutcome(r,trial,previous){
 if(!r.distinct)return true;
 const demonstrate=observe(r,trial.inputs);
 return previous.every(prior=>{
  const other=observe(r,prior.inputs);
  return r.distinct.some(key=>demonstrate[key]!==other[key]);
 });
}

export function experimentAnswer(r,trials){
 if(!Array.isArray(trials)||trials.length!==r.goals.length)return false;
 return r.goals.every((goal,i)=>meets(r,trials[i],goal)&&differentOutcome(r,trials[i],trials.slice(0,i)));
}

export function experimentExample(r){
 return r.goals.map(goal=>{
  const inputs={...initialInputs(r),...goal.example};
  return {inputs,guess:r.guess?(observe(r,inputs)[r.guess]?'yes':'no'):null};
 });
}

export function experimentHint(r,index,previous,input){
 const goal=r.goals[index];
 const authored=experimentExample(r)[index];
 if(differentOutcome(r,authored,previous))return authored;
 const dimensions=Object.entries(choices[r.world]);
 const variants=dimensions.reduce((cases,[key,values])=>cases.flatMap(fields=>values.map(([value])=>({...fields,[key]:value}))),[{}]);
 const usable=variants.map(inputs=>({inputs,guess:r.guess?'yes':null}))
  .filter(trial=>meets(r,trial,goal)&&differentOutcome(r,trial,previous));
 const distance=trial=>dimensions.filter(([key])=>trial.inputs[key]!==input[key]).length;
 return usable.sort((a,b)=>distance(a)-distance(b))[0]??authored;
}

export function validExperiment(r){
 return Boolean(choices[r.world]&&r.goals?.length&&experimentAnswer(r,experimentExample(r)));
}
