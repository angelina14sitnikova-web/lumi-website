import {sound,soundOrder,words,rhythm,scene as s,task as t,moduleLessons} from './builders.js';
import {bellDrum,drumBell,chooseBall,chooseRed,basket,open,bellBasket,shelve} from './forest.js';
const instruments=['bell','drum','rattle','triangleTone'];
const hear=(clips,prompt)=>soundOrder(clips,instruments,clips,prompt);
const twoSame=hear(['drum','drum']),threeSame=hear(['bell','bell','drum']);
const three=hear(['rattle','bell','drum']),third=hear(['drum','triangleTone','bell']);
const gap=sound(['drum','bell','rattle'],instruments,'bell','Какой звук был между барабаном и погремушкой?',{gap:.44});
const orderPick={...sound(['bell','rattle'],['choice-one','choice-two'],'choice-two','Какой порядок прозвучал?'),pairs:[['rattle','bell'],['bell','rattle']]};
const two=rhythm([440]),even=rhythm([440,440]),long=rhythm([305,690]),short=rhythm([690,305]);
const rhythmPick=rhythm([305,690],[[440,440],[305,690],[690,305]]);
const both=(a,b,distractors,ordered=false)=>words(['word:'+a,'word:'+b],[a,b,...distractors],[a,b],ordered?'Повтори порядок услышанных слов.':'Выбери оба названных предмета в любом порядке.',ordered);
const toyWords=both('ball','doll',['car','stack','bear']);
const fruitWords=both('apple','pear',['plum','carrot']);
const mixed=both('ball','apple',['cup','dog']);
const clothAndFood=both('hat','carrot',['pear','cup']);
const ordered=both('cup','bear',['dog','doll'],true);
const one=sound(['word:ball'],['ball','apple','doll'],'ball','Послушай слово и найди картинку.');
export {twoSame,threeSame,three,third,two,even,long,rhythmPick,toyWords,fruitWords,mixed,ordered};
export const music=moduleLessons(4,[
 [[s('Шкатулка играет два разных сигнала с паузой.',bellDrum),s('После образца Луми повторяет порядок на инструментах.',drumBell),s('Инструмент может прозвучать два раза подряд.',twoSame)],t('Два одинаковых сигнала',twoSame),t('Два разных сигнала',bellDrum),t('Другой порядок',drumBell),t('Найди порядок',orderPick),t('Музыкальная шкатулка',twoSame,hear(['triangleTone','rattle']),hear(['rattle','bell']))],
 [[s('Вспомним короткую цепочку из двух звуков.',bellDrum),s('В оркестре прозвучат три инструмента.',three),s('Луми воспроизводит звуки в том же порядке.',third)],t('Один инструмент повторяется',threeSame),t('Три инструмента',three),t('Новая цепочка',third),t('Звук в середине',gap),t('Оркестр воспоминаний',threeSame,three,third)],
 [[s('На барабане два удара с промежутком.',two),s('Три удара могут звучать через одинаковые паузы или через разные.',rhythmPick),s('После двух близких ударов Луми ждёт немного дольше.',long)],t('Два удара',two),t('Три равномерных удара',even),t('Длинная пауза',long),t('Рисунок ритма',rhythmPick),t('Барабанная мастерская',even,long,short)],
 [[s('Луми слышит слово «мяч» и показывает картинку.',one),s('Теперь в заказе два слова — мяч и яблоко.',mixed),s('Оба названных предмета можно собрать в любом порядке.',fruitWords)],t('Две игрушки',toyWords),t('Два фрукта',fruitWords),t('Слова из разных полок',mixed),t('Порядок слов',ordered),t('Магазин волшебных слов',mixed,clothAndFood,fruitWords,ordered)],
 [[s('Луми сначала выслушивает просьбу целиком.',chooseBall),s('Деталь в поручении может назвать цвет предмета.',chooseRed),s('Если в просьбе два шага, Луми выполняет их по порядку.',open)],t('Названная игрушка',chooseBall),t('Название и цвет',chooseRed),t('Предмет и место',basket),t('Два действия',open),t('Секретные поручения',shelve,bellBasket,chooseRed)],
 [[s('Луми вспоминает цепочки из двух и трёх звуков.',three),s('Ритм помогает запомнить рисунок пауз.',long),s('А слова помогают удержать в памяти заказ.',mixed)],t('Пара звуков',drumBell),t('Три инструмента',third),t('Ритм шкатулки',even),t('Два названия',mixed),t('Большая музыкальная шкатулка',three,long,ordered,bellBasket)],
]);
