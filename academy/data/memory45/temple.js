import {scene as s,task as t,moduleLessons,order,question,layout,round,diff,spot,track} from './builders.js';
import {puzzle} from '../logic45/mosaic.js';
import {expected as solvePuzzle} from '../../logic/model.js';
import {two,three,varied,lostThree,newFour,swapped,shelf,tallPlace,mixedPlace} from './palace.js';
import {bells,source,basket,chooseBall,bellBasket,contains,reversed} from './forest.js';
import {mixed,three as threeSounds,long} from './music.js';
import {cardSet,mechanism,expedition,story3,opening,finalFrame,missing,openStory} from './railway.js';

const house=diff('house-blue','house-pink',['roof']);
const garden=diff('fair','fair-changed',['roof','ball','tree']);
const openRoom=spot('room',['lamp','ball','desk']);
const twoShapes=layout(['circle',null,'square',null],2,'Рассмотри, где расположены две фигуры. Потом собери их.');
const threeShapes=layout([null,'triangle','circle','square',null,null],3,'Запомни и собери композицию из трёх фигур.');
const puzzleSpec=puzzle('apple',3,false);
const puzzleWork=round('memoryPuzzle','Запомни целую картинку. Собери её из трёх фрагментов.',puzzleSpec.items,solvePuzzle(puzzleSpec),{puzzle:puzzleSpec,ordered:true});
const reversedCards=round('storyMemory','Изменился ли порядок картинок?',['yes','no'],'yes',{sample:['ball','bear'],after:['bear','ball']});
const storyBefore=question(expedition,expedition,0,'Что было перед остановкой у колокольчика?');
const takeFirst=question(['event-bear-basket','event-train-bell','event-train-flower'],['event-bear-basket','event-train-bell','event-train-flower'],0,'Что Луми заметил первым?');
const softTrack=track(['leaf','basket','flower-gold'],[[1,0,2],[0,2,1]],'firefly');
export const temple=moduleLessons(6,[
 [[s('Когда обе картинки видны, Луми сравнивает их по деталям.',house),s('В другом зале витрина закрывается. Луми вспоминает, чего не хватает.',lostThree),s('Предмет может исчезнуть, появиться или поменять место.',swapped)],t('Две видимые картинки',house),t('Предмет исчез',lostThree),t('Здесь что-то появилось',newFour),t('Игрушки переехали',shelf),t('Зал изменяющихся картин',garden,lostThree,newFour,swapped)],
 [[s('Две фигуры занимают две ячейки. Луми рассматривает их.',twoShapes),s('У трёх фигур тоже есть свои места.',threeShapes),s('Луми собирает изображение из трёх фрагментов, вспомнив целую картинку.',puzzleWork)],t('Два предмета',two),t('Три фигуры',threeShapes),t('Где сидят игрушки?',tallPlace),t('Картинка из трёх частей',puzzleWork),t('Мозаика воспоминаний',twoShapes,threeShapes,mixedPlace,puzzleWork)],
 [[s('Луми слышит знакомый звуковой сигнал и выбирает источник.',bells),s('Луми слушает короткую просьбу до конца.',basket),s('В следующей просьбе два действия. Выполним их по порядку.',bellBasket)],t('Узнай сигнал',source('stream',['rain','stream','leaves'])),t('Одно поручение',chooseBall),t('Два названия',mixed),t('Два действия',bellBasket),t('Говорящие порталы',contains,basket,mixed,openStory)],
 [[s('Луми вспоминает последовательность трёх независимых картинок.',cardSet),s('Две картинки поменялись местами. Вспомним первый показ.',reversedCards),s('Луми сравнивает порядок в двух звуковых цепочках.',reversed)],t('Перепутанные картинки',reversedCards),t('Три изображения',cardSet),t('Перепутанные звуки',reversed),t('Действия по образцу',{...mechanism,hide:true}),t('Перепутанные воспоминания',cardSet,reversed,{...mechanism,hide:true})],
 [[s('Луми смотрит историю, а потом вспоминает её начало.',takeFirst),s('Перед остановкой у колокольчика была другая остановка.',storyBefore),s('После просмотра Луми возвращает три кадра на места.',order(story3))],t('Первый предмет',takeFirst),t('Какое событие было раньше?',storyBefore),t('Где был мишка в начале?',opening),t('Три события',order(expedition)),t('Книга воспоминаний',opening,storyBefore,missing,finalFrame)],
 [[s('Луми вспоминает зрительный поиск и состав витрины.',varied),s('Луми снова слушает цепочку звуков и вспоминает ритм.',threeSounds),s('Чтобы завершить путешествие, Луми восстанавливает порядок событий.',order(expedition))],t('Зал наблюдательности',openRoom,garden,softTrack),t('Хрустальная витрина',three,tallPlace),t('Поющий лес',contains),t('Музыкальная шкатулка',threeSounds,long),t('Последний осколок',mechanism,order(story3))],
]);
