import {moduleStars} from '../course-model.js';

export const extraPaints=[
  ['#c99942','Золотистая'],['#71bfa9','Мятная'],['#67b9dc','Голубая'],
  ['#a786bd','Лавандовая'],['#e68a79','Коралловая'],['rainbow','Радужная'],
];
export function unlockedPaints(course){
  const paints=course?.id==='writing-4-5'?[
    ['#c99942','Медовая'],['#368a71','Изумрудная'],['#a786bd','Лавандовая'],
    ['#44a9a0','Бирюзовая'],['#67b9dc','Небесная'],['rainbow','Золотая'],
  ]:extraPaints;
  return paints.filter((_,i)=>{
    const module=course?.modules[i];
    return module?.lessons.length&&moduleStars(course,module)===module.lessons.length;
  });
}
