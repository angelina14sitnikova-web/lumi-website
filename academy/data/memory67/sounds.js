import {action,define,figure,lesson,order,place,scene,select,soundSequence,thing,things,token,variant,wordsMemory} from './build.js';

const instruments=things('bell drum triangle');
const nature=things('rain bird drum bell');
const animals=things('dog cat bird rain');
const rhythm=things('short long');
const listen=(items,ids)=>soundSequence('Сначала послушай. Затем восстанови порядок звуков.',items,ids.split(' '));
const beat=ids=>soundSequence('Собери ритм. Можно прослушать и свой вариант.',rhythm,ids.split(' '),{rhythm:true});
const speech=speech=>({speech});
const sceneOption=(id,label,art,extras)=>action(id,label,art,extras);
const pillows=['blue','red','green'].map(color=>variant('pillow',color+'-pillow',{color},'Подушка '+color));
const girl=thing('girl'), squirrel=thing('squirrel'), hare=thing('rabbit'), lumi=thing('lumi');
const grouped=(id,label,art,count,color)=>variant(art,id,{count,color},label);
const apples=grouped('three-red-apples','Три красных яблока','apple',3,'red');
const nuts=grouped('two-nuts','Два ореха','nut',2);
const redFlag=variant('flag','red-flag',{color:'red'},'Красный флажок');
const yellowStar=figure('yellow','star');
const blueBox=variant('box','blue-box',{color:'blue'},'Синяя коробка');
const adult='Если удобно, повтори предложение вслух вместе со взрослым.';
function phrasePick(saying,items,id){
 return select('Послушай предложение. Найди подходящую картинку.',items,id,{study:speech(saying),adult});
}
function phraseBoard(saying,items,ids,slots,extra={}){
 return place('Послушай и собери услышанную сцену.',items,ids,{study:speech(saying),cols:slots.length,slots,adult,...extra});
}
const takeBall=action('take-ball','Взять мяч','ball');
const basketBall=action('basket-ball','Положить мяч в корзину','ball',['basket']);
const openChest=action('open-chest','Открыть сундук','chest');
const getStar=action('get-star','Достать звезду','star',['chest']);
const starTable=action('star-table','Положить звезду на стол','star',['table']);
const getFlag=action('get-flag','Выбрать красный флажок','flag',[redFlag]);
const flagHouse=action('flag-house','Поставить красный флажок около домика','flag',['house']);
const light=action('lantern-on','Включить фонарь','lantern');
const takeBook=action('take-book','Взять книгу','book');
const bookShelf=action('book-shelf','Поставить книгу на полку','book',['shelf']);
const ballTable=action('ball-table','Положить мяч под стол','ball',['table']);
const openDoor=action('open-door','Открыть дверь','door');
const flowerTable=action('flower-table','Поставить цветок на стол','flower',['table']);
const switchLamp=action('switch-lamp','Включить лампу','lamp');
const openBox=action('open-box','Открыть коробку','box');
const getGem=action('get-gem','Достать кристалл','gem',['box']);
const gemStand=action('gem-stand','Положить кристалл на подставку','gem',['stand']);
const getBlock=action('get-block','Взять кубик','block');
const blockShelf=action('block-shelf','Поставить кубик на полку','block',['shelf']);
export function instructions(list,decoys=[],text){
 return order('Вспомни действия по порядку.',[...list,...decoys],list.map(x=>x.id),
  {study:speech(text??list.map(x=>x.label).join('. ')+'.'),actions:true});
}

export const soundValley=define(4,[
 lesson([
  scene('Слушаем два разных инструмента.','sound',[],{audio:['bell','drum']}),
  scene('После прослушивания поставим карточки по порядку.','assemble',things('bell drum')),
  scene('Попробуем запомнить уже три звука.','sound',[],{audio:['bell','drum','triangle']}),
 ],listen(instruments,'bell drum'),listen(nature,'rain bird rain'),listen(instruments,'drum bell triangle'),
 listen(animals,'dog cat bird dog'),listen(instruments,'bell drum triangle drum bell')),
 lesson([
  scene('Два коротких звука. Слушай, сколько звучит каждый.','sound',[],{audio:['short','short']}),
  scene('Тембр тот же. Первый звук теперь длинный.','sound',[],{audio:['long','short','short']}),
  scene('Сравни длительности. Короткая и длинная карточки обозначают длину звука.','line',rhythm),
 ],beat('short short'),beat('long short'),beat('short long short'),beat('short short long short'),beat('long short short long short')),
 lesson([
  scene('Запомним три слова на слух.','sound',[],{speech:'Мяч, яблоко, книга.'}),
  scene('Луми выбирает те картинки, которые услышал.','assemble',things('ball apple book')),
  scene('Попробуй мысленно увидеть каждый названный предмет.','imagine',things('ball apple book')),
 ],
 wordsMemory('Какие три слова звучали?','ball cat cup','doll key flower'),
 wordsMemory('Вспомни четыре слова.','pear boot car tree','apple mitten train fox'),
 wordsMemory('Выложи четыре слова в услышанном порядке.','moon book flower key','sun lamp pear',true),
 wordsMemory('Вспомни пять слов среди восьми картинок.','umbrella fish house apple spoon','pigeon pear bell'),
 wordsMemory('Выложи пять картинок по порядку.','star ball hat bicycle cup','moon book bus',true)),
 lesson([
  scene('Послушай, что случилось с зайчиком.','sound',[],{speech:'Зайчик нашёл красный мяч.'}),
  scene('Кто? Что сделал? Какого цвета предмет?','clues',things('rabbit ball'),{clues:['Герой','Действие','Деталь']}),
  scene('Луми соединил зайчика и красный мяч.','imagine',[hare,variant('ball','red-ball',{color:'red'},'Красный мяч')]),
 ],
 phrasePick('Котёнок спит на синей подушке.',[
  sceneOption('cat-red','Котёнок на красной подушке','sleeping-cat',[pillows[1]]),
  sceneOption('cat-blue','Котёнок спит на синей подушке','sleeping-cat',[pillows[0]]),
  sceneOption('rabbit-blue','Зайчик на синей подушке','rabbit',[pillows[0]])],'cat-blue'),
 phraseBoard('Луми положил яблоко в корзину.',things('lumi apple basket pear fox box'),['lumi','apple','basket'],
  ['Кто?','Что положил?','Куда?']),
 phraseBoard('Белочка спрятала два ореха под деревом.',[squirrel,nuts,thing('tree'),thing('rabbit'),
  grouped('three-nuts','Три ореха','nut',3),thing('table')],['squirrel','two-nuts','tree'],['Кто?','Что спрятал?','Под чем?']),
 phrasePick('Девочка открыла жёлтый зонт около дома.',[
  sceneOption('yellow-house','Девочка, жёлтый зонт, дом','girl',[variant('umbrella','yellow-umbrella',{color:'yellow'},'Жёлтый зонт'),'house']),
  sceneOption('blue-house','Девочка, синий зонт, дом','girl',[variant('umbrella','blue-umbrella',{color:'blue'},'Синий зонт'),'house']),
  sceneOption('yellow-tree','Девочка, жёлтый зонт, дерево','girl',[variant('umbrella','yellow-umbrella',{color:'yellow'},'Жёлтый зонт'),'tree'])],
  'yellow-house'),
 phraseBoard('Маленький зайчик положил три красных яблока на стол.',[variant('rabbit','little-hare',{size:'small'},'Маленький зайчик'),
  hare,apples,grouped('two-green-apples','Два зелёных яблока','apple',2,'green'),thing('table'),thing('shelf'),
  action('place','Положил','hand'),action('take','Взял','hand')],['little-hare','place','three-red-apples','table'],
  ['Кто?','Что сделал?','Что положил?','Куда?'])),
 lesson([
  scene('Луми слушает два действия.','sound',[],{speech:'Возьми кубик и поставь его на полку.'}),
  scene('Первое действие готовит второе.','story',[getBlock,blockShelf]),
  scene('Теперь послушаем три действия по очереди.','sound',[],{speech:'Открой сундук, достань звезду и положи её на стол.'}),
 ],
 instructions([takeBall,basketBall],[getBlock],'Возьми мяч, положи его в корзину.'),
 instructions([openChest,getStar,starTable],[openDoor]),
 instructions([getFlag,flagHouse,light],[switchLamp]),
 instructions([takeBook,bookShelf,ballTable],[basketBall]),
 instructions([openDoor,flowerTable,bookShelf,switchLamp],[openChest,light])),
 lesson([
  scene('Шкатулка прислала звуковое послание.','sound',[],{audio:['bell','drum','triangle']}),
  scene('Луми вспоминает звуки и образы.','assemble',things('bell drum triangle house key')),
  scene('Открылись пять музыкальных комнат.','lift',things('bell drum book fox lantern')),
 ],
 listen(nature,'rain bell bird drum'),beat('short long short short'),
 wordsMemory('Выбери пять названных предметов.','house ball fox key flower','hat ship book'.replace('ship','boat')),
 phraseBoard('Лисёнок спрятал жёлтую звезду в синюю коробку.',
  [thing('fox'),yellowStar,blueBox,thing('bear'),figure('blue','star'),thing('chest')],
  ['fox',yellowStar.id,blueBox.id],['Кто?','Что?','Куда?']),
 instructions([openBox,getGem,gemStand,light],[openDoor,getStar])),
]);
