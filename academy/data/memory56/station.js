import {moduleOf,object as o,shuffled,search,perform,action as a,audio} from './make-module.js';
const bank=shuffled(['red','blue','gold','mint'].flatMap((color,i)=>['circle','square','triangle'].map((shape,j)=>
 o(color+shape,'shape',{color,shape,size:(i+j)%2?'small':'big',pattern:(i+j)%3?'plain':'stripes'}))),35);
const flowers=bank.map(item=>({...item,art:'flower'}));
const groups=['fox','train','boat','dog','bunny','bus'].map((art,i)=>o(art,art,{category:i%2===0&&i!==2||i===3?'animals':'transport'}));
export const rule=(prompt,condition,type='ruleSwitching',objects=bank)=>search(prompt,objects,[condition],{type,signal:'Текущее правило',landscape:true});
const color=(value,prompt)=>rule(prompt,{color:value},'attributeSwitching');
const shape=(value,prompt)=>rule(prompt,{shape:value},'attributeSwitching');
const trait=(value,prompt)=>rule(prompt,value,'attributeSwitching');
export const sounds=(prompt,id)=>audio(prompt,[id],['bell','drum','rattle'],[id],'modalitySwitching');
const eyes=(prompt,condition)=>rule(prompt,condition,'modalitySwitching');
const commands=(prompt,steps,verb='move')=>perform(prompt,steps,{type:'commandSwitching',placementVerb:verb,extra:['key','book','gem','flower','shell']});
const pick=object=>a('choose',object), move=(object,destination='shelf')=>a('move',object,destination), press=object=>a('press',object);
export const swapColor=[color('red','Найди красные фигуры.'),color('blue','Сигнал сменился. Найди синие фигуры.')];
export const swapTrait=[swapColor[0],shape('circle','Теперь отметь все круги.')];
export const swapSense=[sounds('Слушаем. Прослушай звук и покажи его источник.','bell'),
 eyes('Смотрим. Теперь найди все треугольники.',{shape:'triangle'})];
export const switchAct=commands('Флик показывает команды. Выбери ракушку, потом перемести книгу на полку.',[pick('shell'),move('book')]);
const square=shape('square','Новый сигнал. Найди квадраты.'), small=trait({size:'small'},'Найди маленькие предметы.'),
 big=trait({size:'big'},'Теперь найди большие предметы.');
const striped=trait({pattern:'stripes'},'Отметь предметы в полоску.'), plain=trait({pattern:'plain'},'Теперь найди предметы без узора.');
const stationJobs=commands('Сигнальная станция. Расположи грузы по текущим карточкам.',
 [a('put','wheel','crate'),a('put','key','shelf'),a('put','lamp','crate'),press('switch')],'put');
export const station=moduleOf(3,[
 ['Менять правило по сигналу.',[
  ['На карточке круг. Я выбираю круги любого цвета.',swapTrait[1]],
  ['Флик показал квадрат. Теперь выбираю только квадраты.',square],
  ['Новое правило видно на карточке. Проверю по ней свой ответ.',shape('triangle','Треугольный сигнал')]],
 [[swapTrait[1],square],[rule('Найди синие цветы.',{color:'blue'},'ruleSwitching',flowers),rule('Теперь найди жёлтые цветы.',{color:'gold'},'ruleSwitching',flowers)],
 [rule('Выбери животных.',{category:'animals'},'ruleSwitching',groups),rule('Теперь выбери транспорт.',{category:'transport'},'ruleSwitching',groups)],
 [...swapColor,color('mint','Новый сигнал означает зелёный цвет.')],stationJobs]],
 ['Переключаться между цветом и формой.',[
 ['Сначала я сверяю только цвет.',swapColor[0]],['После смены сигнала я ищу круги.',swapTrait[1]],
 ['Треугольник может быть любого цвета. Теперь важна форма.',shape('triangle','Поиск по форме')]],
 [swapTrait,[color('blue','Собери группу синих фигур.'),square],[color('gold','Отметь жёлтые фигуры.'),shape('triangle','Теперь отметь треугольники.')],
 [...swapTrait,...swapColor],commands('Волшебный конвейер. Разложи фигуры по указаниям.',
 [a('put','circle','crate'),a('put','square','shelf'),a('put','triangle','shelf')],'put')]],
 ['Чередовать слуховые и зрительные сигналы.',[
 ['Когда появился знак уха, я слушаю звук и вспоминаю его источник.',swapSense[0]],
 ['Теперь знак глаза. Ищу указанную фигуру на поле.',swapSense[1]],
 ['Сигнал вернулся к слуху. Послушаю ещё раз.',sounds('Сигнал уха','drum')]],
 [sounds('Послушай звук и выбери инструмент.','rattle'),eyes('Найди синий квадрат.',{color:'blue',shape:'square'}),swapSense,
 [sounds('Какой инструмент звучит?','drum'),eyes('Теперь найди круги.',{shape:'circle'}),sounds('Снова слушаем.','rattle')],
 [sounds('Станция звуков и знаков. Первый сигнал нужно услышать.','bell'),eyes('Второй сигнал показывает маленькие предметы.',{size:'small'}),
 sounds('Третий сигнал нужно услышать.','drum'),eyes('По последней карточке найди зелёные предметы.',{color:'mint'})]]],
 ['Учитывать новое условие на том же поле.',[
 ['На первой карточке маленькие предметы. Ищу только их.',small],['Теперь нужны большие. Набор на поле тот же.',big],
 ['Сравню обе карточки. В новом задании узор должен исчезнуть.',plain]],
 [[small,big],[striped,plain],[swapColor[0],small],
 [trait({color:'gold',size:'small'},'Найди маленькие жёлтые фигуры.'),trait({color:'gold',size:'big'},'Теперь найди большие жёлтые фигуры.')],
 [small,big,striped,plain]]],
 ['Чередовать разные игровые действия.',[
 ['Знак выбора просит отметить предмет. Знак перемещения показывает, куда его поставить.',switchAct],
 ['Я выбрал книгу. Следующий знак просит нажать кнопку.',commands('Смотрим на следующий знак',[pick('book'),press('switch')])],
 ['Смотрю на каждый новый сигнал, прежде чем действовать.',commands('Чередуем действия',[pick('shell'),move('lamp'),pick('gem'),move('book')])]],
 [switchAct,commands('Выбери картинку, затем нажми на переключатель.',[pick('flower'),press('switch')]),
 commands('Выполни четыре чередующиеся команды.',[pick('book'),move('shell'),pick('gem'),move('flower')]),
 commands('Переключайся между нажатием и переносом.',[press('switch'),move('lamp'),press('door'),move('leaf')]),
 commands('Пульт Флика. Выбери, перенеси, активируй и верни.',[pick('gem'),move('book'),a('activate','lamp'),a('return','book')])]],
 ['Менять правила в своём темпе.',[
 ['Вспомним, чем отличается сигнал цвета от сигнала формы.',swapTrait[0]],
 ['Остановлюсь и проверю новую карточку.',swapTrait[1]],['Посмотрю на знак, а потом выполню действие.',switchAct]],
 [swapColor,swapTrait,swapSense,commands('Выполни разные действия по сигналам.',[pick('gem'),move('leaf'),press('switch'),a('activate','lamp')]),
 [color('gold','Большое путешествие по станции. Найди жёлтые грузы.'),sounds('На второй платформе определи звук.','rattle'),
 square,commands('На последней платформе перенеси книгу и нажми переключатель.',[move('book'),press('switch')])]]],
]);
