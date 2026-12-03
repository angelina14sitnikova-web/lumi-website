export const variables={
 shutter:{name:'Заслонка',values:{open:'Открыта',closed:'Закрыта'}},
 slope:{name:'Наклон',values:{left:'Влево',right:'Вправо'}},
 arrow:{name:'Стрелка',values:{left:'Влево',right:'Вправо'}},
 obstacle:{name:'Препятствие',values:{left:'Слева',right:'Справа',none:'Нет'}},
 platform:{name:'Опора',values:{wide:'Широкая',narrow:'Узкая',none:'Нет'}},
 hole:{name:'Отверстие',values:{circle:'Круг',square:'Квадрат',triangle:'Треугольник'}},
};
export const results={left:'У левого края',right:'У правого края',stop:'Остановится',pass:'Пройдёт',hold:'Останется на месте',fall:'Опустится вниз'};
export function result(world,input,figure='triangle'){
 switch(world){
  case 'water':return input.shutter==='closed'?'stop':input.slope;
  case 'ball':return input.shutter==='closed'||input.obstacle===input.arrow?'stop':input.arrow;
  case 'bridge':return input.platform==='wide'?'hold':'fall';
  case 'hole':return input.hole===figure?'pass':'stop';
  default:return null;
 }
}
export function machineCheck(r,v){
 if(!v||!Object.hasOwn(results,v.guess)||!v.inputs||!Object.entries(r.initial).every(([key,value])=>
  Object.hasOwn(variables[key].values,v.inputs[key])&&(r.editable.includes(key)||value===v.inputs[key])))return false;
 if(r.requireChange&&r.editable.filter(vary=>r.initial[vary]!==v.inputs[vary]).length!==1)return false;
 return result(r.world,v.inputs,r.figure)===v.observed;
}
