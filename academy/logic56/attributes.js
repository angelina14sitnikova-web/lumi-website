export const vocabulary={
 color:{red:'Красный',blue:'Синий',gold:'Жёлтый',mint:'Зелёный',purple:'Сиреневый'},
 shape:{circle:'Круг',square:'Квадрат',triangle:'Треугольник',rectangle:'Прямоугольник',oval:'Овал'},
 size:{small:'Маленький',medium:'Средний',big:'Большой'},
 pattern:{plain:'Без узора',stripes:'Полоски',dots:'Точки'},
 ornaments:{0:'Без украшений',1:'Одно украшение',2:'Два украшения'},
 purpose:{drink:'Пить',draw:'Рисовать',travel:'Передвигаться',store:'Хранить воду',scoop:'Зачерпнуть жидкость',shelter:'Укрыться от дождя',cool:'Освежиться',carry:'Перенести вещь',play:'Играть'},
 material:{wood:'Дерево',metal:'Металл',fabric:'Ткань'},
 category:{fruit:'Фрукты',dish:'Посуда',furniture:'Мебель',clothes:'Одежда',transport:'Транспорт',animal:'Животные'},
 branch:{land:'Наземный',water:'Водный',air:'Воздушный',summer:'Летняя одежда',winter:'Зимняя одежда',domestic:'Домашние',wild:'Дикие'},
 position:{left:'Слева',middle:'Посередине',right:'Справа'},
};
export const labels={color:'Цвет',shape:'Форма',size:'Размер',pattern:'Узор',ornaments:'Украшения',purpose:'Назначение',material:'Материал',category:'Категория',branch:'Подгруппа',position:'Положение'};
export const features=Object.keys(vocabulary).slice(0,5);
export const crystal=(id,color='red',shape='circle',size='big',pattern='plain',ornaments=0,more={})=>({id,color,shape,size,pattern,ornaments,...more});
export const item=(id,art,name,props)=>({id,art,name,...props});
export function matches(object,conditions){
 return conditions.every(({field,value,not})=>{
  const actual=object[field];
  if(actual===undefined)return false;
  const equal=Array.isArray(actual)?actual.includes(value):actual===value;
  return not?!equal:equal;
 });
}
export const matchingFields=(left,right,fields)=>fields.filter(field=>left[field]!==undefined&&left[field]===right[field]);
export const sameSet=(left,right)=>Array.isArray(left)&&left.length===right.length&&new Set(left).size===left.length&&right.every(value=>left.includes(value));
export const sameOrder=(left,right)=>Array.isArray(left)&&left.length===right.length&&right.every((value,index)=>left[index]===value);
export function binsFor(objects,fields){
 const all=fields.map(field=>[...new Set(objects.map(object=>object[field]))]);
 return all.reduce((bins,values)=>bins.flatMap(bin=>values.map(value=>[...bin,value])),[[]]);
}
export function fitGroups(objects,fields,bins,placed){
 return placed?.length===objects.length&&objects.every((object,index)=>{
  const bin=bins[placed[index]];
  return bin&&fields.every((field,pos)=>object[field]===bin[pos]);
 });
}
