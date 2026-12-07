import {moduleOf,object as o,shuffled,search,arr,action as a,perform,compare,track,observe} from './make-module.js';
const at=(art,i,more={})=>o(art+i,art,{position:i,...more});
const base=[at('flower',0,{size:'small'}),at('cup',3),at('lantern',6,{lit:false})];
const patch=(updates,source=base)=>source.map((item,i)=>({...item,...updates[i]}));
const changed=(prompt,updates,event=false)=>observe(prompt,base,patch(updates),event);
const flowers=changed('Какой цветок раскрылся?',[{size:'big',detail:2}]);
const move=changed('Какой предмет переехал?',[{}, {position:4}]);
const light=changed('Какая лампа зажглась?',[{}, {},{lit:true}]);
const three=changed('Отметь три изменившихся предмета.',[{size:'big'},{position:4},{lit:true}]);
const flying=[
 track('Проследи за бабочкой до цветка.','butterfly',[[0,5,6,9]],{8:'flower',9:'flower',11:'flower'}),
 track('Отметь, где остановилась лодка.','boat',[[3,6,5,8]],{8:'flag',9:'flag',11:'flag'}),
 track('Следи за отмеченным шаром среди трёх шаров.','balloon',[[0,5,6,10],[3,7,5,8],[9,6,4,0]]),
 track('Найди отмеченную игрушку после перемещения.','train',[[8,5,6,11],[3,7,5,8],[9,6,4,0]]),
];
const bank=['shell','book','wheel','key','lamp','cup','flower','boat','ball','gem','gear','flag'];
function collect(prompt,ids){
 const objects=shuffled(bank.map((art,i)=>o(art+i,art,{target:ids.includes(art),color:ids.includes(art)?'gold':'mint'})),39);
 return search(prompt,objects,[{target:true}],{type:'taskCompletion',sampleObjects:objects.filter(item=>item.target),landscape:true});
}
const parts=['wheel','gear','key','lamp','flag'];
const mosaic=['circle','triangle','oval','square'];
const hand=[a('put','wheel','crate'),a('put','gear','crate'),a('put','flag','shelf'),a('activate','switch')];
const small=['cup','leaf','boat'], long=['key','flower','shell','book','cup','lantern'], table=['book',null,'flag','boat','key','plant'];
const garden=(count,seed)=>compare('Найди '+count+' отличия в саду.','garden',count,seed);
const mill=(prompt,count)=>{
 const before=[at('wheel',1,{color:'gold'}),at('flower',4,{size:'small'}),at('flag',7,{color:'mint'})];
 return observe(prompt,before,patch([{art:'seal'},{size:'big'},{color:'red'}].slice(0,count),before),true);
};
export const valley=moduleOf(2,[
 ['Следить за выбранным объектом до остановки.',[
 ['Бабочка летит медленно. Слежу глазами, на какой цветок она сядет.',flying[0]],
 ['Лодка качается на извилистой реке. Вспомним её конечную остановку.',flying[1]],
 ['Шары похожи. Буду следить за тем, который обозначили в начале.',flying[2]]],
 [...flying,[track('Парад. Проследи за первым кораблём.','boat',[[0,1,6,11],[8,9,5,3]]),
  track('Новый раунд. Отмеченный корабль направился в другую сторону.','boat',[[8,9,5,0],[11,7,6,10],[2,5,4,8]])]]],
 ['Замечать изменения во время наблюдения.',[
 ['Один цветок распускается на глазах.',flowers],['Чашка перемещается на другое место.',move],['Зажигается один из фонарей. Можно спокойно отметить его после показа.',light]],
 [flowers,move,light,three,[changed('Живая долина. Что изменилось в саду?',[{color:'rose'},{position:4}]),
 observedArrival(),changed('Теперь отметь два изменения у пристани.',[{art:'boat'},{},{lit:true}])]]],
 ['Доводить несколько связанных шагов до результата.',[
 ['По списку соберу пять деталей мельницы.',collect('Пять деталей',parts)],
 ['Заполненные ячейки показывают, какая часть работы уже сделана.',arr('Сверяем ячейки',long,3,false)],
 ['В одном месте не хватает листика. Замечу пропуск до завершения.',arr('Недостающий лист',small,3,false,{preset:['cup',null,'boat']})]],
 [collect('Найди все четыре предмета из списка.',parts.slice(0,4)),arr('Заполни шесть ячеек.',long,3,false),
 arr('Заверши мозаику.',mosaic,2,false,{preset:[null,'triangle',null,'square'],type:'taskCompletion'}),
 perform('Выполни четыре шага по карточкам.',hand),[collect('Восстановление мельницы. Собери все детали.',parts),perform('Установи детали и запусти механизм.',hand)]]],
 ['Систематически сравнивать две картинки.',[
 ['Сравниваю верхний ряд, потом средний и нижний.',garden(3,28)],
 ['Проверяю цвет, форму и мелкие отметки.',compare('Сравниваем мастерские','station',4,111)],
 ['Обе картинки останутся открытыми. Сравню то, что ещё не смотрел.',compare('Проверяем пристань','harbor',5,54)]],
 [garden(3,42),compare('Найди четыре отличия в мастерской.','station',4,27),
 compare('Найди пять отличий на пристани.','harbor',5,40),compare('Найди изменения формы, цвета и размера.','table',4,99),
 compare('Двойная карта долины. Найди шесть отличий.','harbor',6,78)]],
 ['Исправлять пропуски и перестановки перед подтверждением.',[
 ['Я разложил предметы. Одно место пока пустое.',arr('Пустое место',small,3,false,{preset:['cup',null,'boat']})],
 ['Сверяю каждую ячейку с образцом. Листик должен быть посередине.',arr('Сверяем позиции',small,3,false,{preset:['cup',null,'boat']})],
 ['Теперь исправлю недостающее место и проверю снова.',arr('Проверяем ещё раз',small,3,false,{preset:['cup',null,'boat']})]],
 [arr('Заполни пропущенное место.',small,3,false,{preset:['cup',null,'boat']}),
 arr('Исправь один неправильно размещённый объект.',small,3,false,{preset:['cup','book','boat'],other:['book']}),
 arr('Проверь таблицу по образцу.',table,3,false,{preset:['book','flag',null,'boat','key','plant']}),
 arr('Исправь два несоответствия.',mosaic,2,false,{preset:['oval','triangle','circle','square']}),
 [arr('Мастерская проверки. Собери витрину.',table,3,false),
 arr('Теперь отдельно проверь готовую витрину.',table,3,false,{preset:['book',null,'flag','key','boat','plant']})]]],
 ['Наблюдать короткие события до конца.',[
 ['Смотрю на мельницу. Её знак постепенно меняется.',mill('Появление знака',1)],
 ['Спокойно отмечу два события: появление знака и раскрытие цветка.',mill('Два события',2)],
 ['Если нужно, могу поставить показ на паузу и повторить его.',mill('Повтор короткого показа',3)]],
 [mill('Отметь, где появился новый знак.',1),changed('Отметь раскрытие цветка.',[{size:'big',detail:2}],true),
 mill('Найди целевое событие в коротком показе.',1),mill('Отметь два показанных события.',2),
 [mill('Праздник долины. Посмотри первый эпизод.',3),changed('После перерыва отметь огни и движение.',[{}, {position:4},{lit:true}],true)]]],
]);
function observedArrival(){
 return observe('Отметь появившийся флажок.',base,base.concat(at('flag',8)),false);
}
