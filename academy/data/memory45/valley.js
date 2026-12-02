import {find,spot,diff,track,scene as s,task as t,moduleLessons,round} from './builders.js';
const toys=['ball','doll','bear','car','duck','stack'];
const a=find('bear',toys.slice(0,4)), b=find('car',toys), c=find('ball-blue',['ball','ball-star','ball-blue','cup-blue']);
const room=spot('room',['ball','lamp','desk']);
const desk=spot('desk',['cup','leaf','apple']);
const bags=[spot('desk',['apple','bell']),spot('room',['ball','desk']),spot('fair',['tree','ball'])];
const petals=find('petals-five',['petals-four','petals-five','petals-six'],'Сравни крупные лепестки с образцом.');
const wings=find('butterfly-pink-spot',['butterfly-pink','butterfly-pink-spot','butterfly-gold-spot'],'Найди бабочку с таким рисунком крыльев.');
const bow=find('bear-scarf',['bear','bear-blue','bear-scarf','bear-plain']);
const pieces=spot('fair',['roof'], 'Найди на картинке крышу с образца.');
const details=spot('desk',['apple','cup','leaf','ball','bell'],'Покажи по очереди пять деталей с образцов.');
const house=diff('house-blue','house-pink',['roof']);
const two=diff('house-blue','house-pink-shut',['roof','window']);
const garden=diff('fair','fair-changed',['roof','ball','tree']);
const repair=round('repairPicture','Верни домику крышу и окно по образцу.',['roof-pink','roof-blue','window-clear','window-shut'],['roof-blue','window-clear'],{
 sample:['house-blue'],ordered:true,
 revisions:['house-pink-shut','house-blue-shut','house-blue'],
 choices:[['roof-pink','roof-blue'],['window-clear','window-shut']],
});
const leaves=['flower-pink','flower-gold','flower-blue'];
const fly=track(leaves,[[0,2,1]],'butterfly-blue','Покажи цветок, на который села бабочка.');
const balloons=track(['window-blue','window-gold','window-pink'],[[0,1,2],[2,1,0]],'balloon');
const hide=track(['garage-blue','garage-gold','garage-green'],[[0,1,2]],'car','Где остановилась машинка после ширмы?',true);
const three=track(leaves,[[2,0,1],[1,2,0],[0,1,2]],'firefly');
const fire=[track(['leaf','flower-pink','cup'],[[0,2,1]],'firefly'),track(['basket','leaf','flower-blue'],[[1,0,2],[0,2,1]],'firefly'),three];
const circle=spot('shapes-garden',['circle']);
const square=spot('shapes-garden',['square']);
const triangle=spot('shapes-cottage',['triangle']);
const shapes=spot('shapes-cottage',['triangle','square','circle']);
const search=[circle,square,triangle];
export const valley=moduleLessons(1,[
 [[s('Луми смотрит на образец и находит такую же игрушку на полке.',a),s('Похожие мячи отличаются цветом. Синий на образце и на полке одинаковый.',c),s('Луми ищет знакомые предметы на картинке комнаты.',room)],t('Четыре игрушки',a),t('Шесть предметов',b),t('Похожие игрушки',c),t('Комната находок',room),t('Сумка исследователя',...bags)],
 [[s('Луми заметил небольшое круглое окно возле двери.',spot('shapes-cottage',['circle'])),s('Посмотрим через лупу на рисунок крыльев.',wings),s('Луми сверяет крышу на картинке с фрагментом.',pieces)],t('Лепестки цветка',petals),t('Узор на крыльях',wings),t('Шарфик мишки',bow),t('Фрагмент картины',pieces),t('Волшебная лупа',details)],
 [[s('У домиков крыши разного цвета.',house),s('Сначала посмотри на крышу, потом на окно.',two),s('Луми сравнивает сад слева направо и находит три изменения.',garden)],t('Одно отличие',house),t('Два отличия',two),t('Три отличия',garden),t('Восстанови картинку',repair),t('Зеркальная долина',house,two,garden)],
 [[s('Луми наблюдает, куда перелетает бабочка.',fly),s('На старте выберем один из двух шариков. Луми следит за ним до остановки.',balloons),s('Машинка скрывается за ширмой и снова появляется.',hide)],t('Бабочка и цветы',fly),t('Два шарика',balloons),t('Машинка за ширмой',hide),t('Три светлячка',three),t('Путешествие светлячка',...fire)],
 [[s('Луми замечает круг среди украшений.',circle),s('За листьями видно стороны и углы фигуры.',square),s('На домике Луми находит несколько разных форм.',shapes)],t('Круг в саду',circle),t('Квадрат за листьями',square),t('Треугольник',triangle),t('Три знакомые формы',shapes),t('Сад спрятанных форм',...search)],
 [[s('С образцом проще сравнить похожие картинки.',desk),s('Луми сравнивает две картинки и смотрит, что в них изменилось.',garden),s('Дождёмся остановки светлячка и покажем место.',three)],t('Предметы на картинке',room),t('Три изменения',garden),t('Спрятанная форма',square),t('След светлячка',three),t('Большая экспедиция',desk,two,shapes,fly)],
]);
