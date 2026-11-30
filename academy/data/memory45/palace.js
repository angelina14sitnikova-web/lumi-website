import {set,changed,layout,scene as s,task as t,moduleLessons} from './builders.js';
const toys=['ball','bear','doll','car','duck','stack'];
const two=set(['doll','ball'],['duck','ball','doll','bear']);
const three=set(['car','duck','bear'],toys.slice(0,5));
const varied=set(['leaf','cup','apple'],['ball','apple','cup','duck','leaf']);
const scrambled=set(['stack','ball','doll'],['doll','car','apple','stack','ball']);
const collections=[three,varied,scrambled,set(['bear','apple','duck'],['stack','duck','apple','car','bear'])];
const missing=(before,after,chosen,answer,prompt='Что исчезло, пока витрина была закрыта?')=>changed(before,after,chosen,answer,prompt);
const lostTwo=missing(['bear','doll'],['bear',null],['ball','doll','bear'],'doll');
const lostThree=missing(['car','ball','duck'],['car',null,'duck'],['bear','ball','car'],'ball');
const lostClose=missing(['ball-blue','ball-star','ball'],['ball-blue',null,'ball'],['ball-blue','ball-star','ball'],'ball-star');
const lostRoom=missing(['lamp','ball','desk'],['lamp',null,'desk'],['lamp','duck','ball','desk'],'ball','Один предмет исчез из комнаты. Вспомни его.');
const surprise=(before,after,prompt='Какой предмет появился?')=>changed(before,after,after.filter(Boolean),after[before.indexOf(null)],prompt);
const newThree=surprise(['ball',null,'bear'],['ball','duck','bear']);
const newFour=surprise(['duck','car',null,'stack'],['duck','car','doll','stack']);
const near=surprise(['butterfly-pink',null,'butterfly-blue'],['butterfly-pink','butterfly-pink-spot','butterfly-blue']);
const newRoom=surprise(['lamp','desk',null,'ball'],['lamp','desk','bear','ball'],'Какой предмет появился в комнате?');
const exchange=changed(['ball','car'],['car','ball'],['yes','no'],'yes','Игрушки поменялись местами?');
const untouched=changed(['bear','duck'],['bear','duck'],['yes','no'],'no','Игрушки поменялись местами?');
const swapped=changed(['doll','duck','bear'],['bear','duck','doll'],['doll','duck','bear'],['doll','bear'],'Покажи две игрушки, которые обменялись местами.');
const exchangeTwo={...layout(['ball','duck'],2),preset:['duck','ball']};
const shelf={...layout(['doll','ball','car'],3),preset:['ball','doll','car']};
const onePlace=layout([null,'bear',null,null],2,'Поставь медвежонка в ту же ячейку.');
const pairPlace=layout(['ball',null,null,'doll'],2);
const rowPlace=layout(['car','duck','stack'],3);
const tallPlace=layout([null,'ball','doll',null,'bear',null],3);
const mixedPlace=layout(['leaf',null,'cup','apple',null,null],3);
export {two,three,varied,lostThree,newFour,swapped,shelf,tallPlace,mixedPlace};
export const palace=moduleLessons(2,[
 [[s('Луми гладит занавеску. Запомним две игрушки перед тем, как она закроется.',two),s('Луми вспоминает, какие предметы были за занавеской, и находит обе картинки.',two),s('Теперь в витрине помещаются три игрушки. Порядок выбора может быть любым.',three)],t('Два знакомых предмета',two),t('Три игрушки',three),t('Три из пяти',varied),t('Перемешанная коллекция',scrambled),t('Секретная коллекция',...collections)],
 [[s('На полке стоят знакомые игрушки. Луми рассматривает их до закрытия витрины.',lostThree),s('После закрытия занавески одна игрушка исчезает.',lostTwo),s('Луми вспоминает рисунок на исчезнувшем мяче и возвращает его.',lostClose)],t('Две игрушки',lostTwo),t('Три предмета',lostThree),t('Похожий мяч',lostClose),t('Пустое место в комнате',lostRoom),t('Исчезающие сокровища',lostTwo,lostThree,lostRoom)],
 [[s('На полке два предмета. Луми запоминает их, пока есть время посмотреть.',newThree),s('Когда витрина открывается, в свободном месте видна третья игрушка.',newThree),s('Луми вспоминает, кого видел раньше, и находит новую игрушку.',newFour)],t('Новый гость',newThree),t('Новая игрушка на полке',newFour),t('Похожие бабочки',near),t('Гость в комнате',newRoom),t('Неожиданные подарки',newThree,near,newRoom)],
 [[s('Луми смотрит, где стоят мяч и машинка.',exchange),s('После закрытия витрины предметы поменялись местами.',exchangeTwo),s('Луми восстанавливает начальный порядок трёх игрушек.',shelf)],t('Был ли обмен?',exchange,untouched),t('Два места',exchangeTwo),t('Кто обменялся местами?',swapped),t('Три игрушки на полке',shelf),t('Перепутанные витрины',exchangeTwo,shelf,{...pairPlace,preset:['doll',null,null,'ball']})],
 [[s('Луми запоминает, где сидит медвежонок.',onePlace),s('На маленькой сетке Луми запоминает два места.',pairPlace),s('На большой витрине у трёх предметов свои ячейки.',tallPlace)],t('Одна ячейка',onePlace),t('Два места',pairPlace),t('Длинная полка',rowPlace),t('Три ячейки',tallPlace),t('Хрустальный шкаф',onePlace,tallPlace,mixedPlace)],
 [[s('Луми вспоминает все три предмета из витрины.',three),s('При открытии предмет может исчезнуть или появиться.',newFour),s('Запомним, где стояла каждая игрушка.',tallPlace)],t('Три предмета',varied),t('Исчезнувшая игрушка',lostThree),t('Новое сокровище',newFour),t('Начальные ячейки',mixedPlace),t('Большая выставка воспоминаний',scrambled,lostClose,near,shelf)],
]);
