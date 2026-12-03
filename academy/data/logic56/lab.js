import {moduleLessons,scene as s,task as t,pick} from './builders.js';
const object=(id,name,art)=>({id,name,art});
const rain=object('rain','Дождь','cloud'),sun=object('sun','Солнце','sun'),press=object('press','Нажали кнопку','switch'),
 stable=object('stable','Широкая опора','platform'),removed=object('removed','Убрали опору','block'),stop=object('stop','Закрыли заслонку','door'),
 barrier=object('barrier','Поставили препятствие','block'),puddle=object('puddle','Лужа','water'),lamp=object('lamp','Загорается лампа','lamp'),
 tower=object('tower','Башня опускается','pyramid'),wall=object('wall','Механизм остановился','gear');
const cause=(prompt,result,candidates,valid)=>pick('causeEffectMatching',prompt,candidates,valid,[result]);
const exp=(prompt,world,goal,example,extra={})=>({type:'virtualExperiment',prompt,world,objects:[],conditions:[],responseMode:'experiment',
 validationRule:'experiment',goals:[{outcome:goal,example}],...extra});
const machine=(type,prompt,world,initial,editable,outcomes,extra={})=>({
 type,prompt,world,initial,editable,outcomes,conditions:[],objects:[],responseMode:'experiment',validationRule:'machine',...extra,
});
const ball=(prompt,extra={})=>machine('prediction',prompt,'ball',{arrow:'right',obstacle:'none',shutter:'open'},['arrow','obstacle','shutter'],['left','right','stop'],extra);
const water=machine('prediction','Предположи путь воды и запусти открытый шлюз.','water',{shutter:'open',slope:'left'},['shutter','slope'],['left','right','stop']);
const supports=machine('virtualExperiment','Выбери опору, выскажи догадку и проверь.','bridge',{platform:'narrow'},['platform'],['hold','fall']);
const hole=machine('virtualExperiment','Выбери отверстие для треугольника, предскажи результат и проверь.','hole',{hole:'circle'},['hole'],['pass','stop'],{figure:'triangle'});
const lock=exp('Проверь, какой ключ открывает круглый замок.','lock',{success:true},{key:'round'},{target:'round'});
const bridge=exp('Подбери деталь, которая достаёт до другого берега.','bridge',{success:true},{span:'arch'});
const box=exp('Найди коробку, в которую поместится крупная игрушка.','box',{success:true},{size:'big'},{minimum:2});
const route=exp('Проведи машинку к дому по открытой тропе.','route',{success:true},{path:'wood'});
const light=exp('Включи лампу и проверь, видно ли игрушку.','light',{visibility:true},{lamp:'on'},{guess:'visibility',target:'right'});
const field=(id,name,symbol)=>({id,name,symbol});
const short=field('short','Три шага','→ → ↑'),long=field('long','Пять шагов','↑ → → ↓ →');
const few=field('few','Две детали','■ ■'),many=field('many','Три детали','■ ■ ■');
const decide=(prompt,options,value)=>pick('solutionComparison',prompt,options,value);
const rainReason=cause('Что в показанной сцене привело к появлению лужи?',puddle,[rain,sun,press],'rain');
const towerReason=cause('Башня опустилась после одного действия. Какого?',tower,[press,removed,stable],'removed');
const jam=cause('Отчего механизм остановился в этой сцене?',wall,[barrier,rain,stable],'barrier');
export const lab=moduleLessons(6,[
 ['Находить причину результата в наблюдаемой ситуации.',[
  s('Пошёл дождь. На дорожке собралась лужа.',rainReason),
  s('Нажимаем кнопку исправного механизма. Загорается лампа.',light),
  s('Когда из башни убрали опору, кубик опустился вниз.',supports),
 ],t('Откуда лужа',rainReason),t('Почему упала башня',towerReason),
 t('Действие и результат',rainReason,cause('Что привело к включению лампы?',lamp,[rain,press,stable],'press')),
 t('Механизм остановился',jam),t('Лаборатория причин',towerReason,jam,rainReason)],
 ['Связывать действие с возможным результатом и проверять догадку.',[
  s('На краю узкой опоры кубик в нашей модели опускается.',supports),
  s('Можно заранее предположить результат и затем проверить.',ball('Предскажи, куда попадёт шарик.')),
  s('Вода идёт по желобу к нижнему краю, когда шлюз открыт.',water),
 ],t('Водяной желоб',water),t('Знакомая кнопка',light),t('Убери опору',{...supports,prompt:'Убери опору и проверь, что произойдёт.'}),
 t('Дорожка шарика',ball('Предскажи движение шарика и проверь.')),
 t('Машина предсказаний',water,ball('Предскажи результат запуска шарика.'),supports)],
 ['Изменять параметр и видеть причинный эффект.',[
  s('Если поменять наклон желоба, вода потечёт к другому краю.',{...water,exampleInputs:{slope:'right'}}),
  s('В этой модели препятствие останавливает шарик на выбранной дорожке.',ball('Передвинь препятствие.',{exampleInputs:{obstacle:'right'}})),
  s('Изменяем направление стрелки. Шарик выбирает другую дорожку.',ball('Поверни стрелку.',{exampleInputs:{arrow:'left'}})),
 ],t('Заслонка',ball('Измени положение заслонки и проверь движение шарика.',{initial:{arrow:'right',obstacle:'none',shutter:'closed'},editable:['shutter'],exampleInputs:{shutter:'open'},requireChange:true})),
 t('Открытые ворота',{...water,prompt:'Открой шлюз и проверь, какой выход доступен.',initial:{shutter:'closed',slope:'left'},editable:['shutter'],requireChange:true,exampleInputs:{shutter:'open'}}),
 t('Поворот стрелки',ball('Поверни стрелку и предскажи результат.',{editable:['arrow'],requireChange:true,exampleInputs:{arrow:'left'}})),
 t('Убери деталь',{...supports,prompt:'Убери широкую опору и проверь, что изменилось.',initial:{platform:'wide'},requireChange:true,exampleInputs:{platform:'none'}}),
 t('Лаборатория изменений',ball('Измени положение препятствия, предположи результат и проверь.',{editable:['obstacle'],requireChange:true,exampleInputs:{obstacle:'right'}}),water,hole)],
 ['Подбирать средство по критерию задачи.',[
  s('Проверим, какая деталь достаёт до двух берегов.',bridge),
  s('Круглому замку нужен подходящий по форме ключ.',lock),
  s('Для крупной игрушки выбираем коробку с достаточным местом.',box),
 ],t('Ключ',lock),t('Деталь моста',bridge),t('Коробка',box),t('Обход',route),
 t('Бюро полезных изобретений',lock,bridge,box,route,exp('Проверь, какая фигура входит в квадратное отверстие.','fit',{success:true},{part:'square'},{target:'square'}))],
 ['Сравнивать способы по указанным признакам.',[
  s('По короткой дорожке три шага, по длинной пять. Если нужен меньший путь, выбираем три.',decide('Укажи маршрут с меньшим числом шагов.',[short,long],'short')),
  s('Сравним количество деталей у двух подходящих конструкций.',decide('Укажи конструкцию с меньшим количеством деталей.',[few,many],'few')),
  s('Когда важнее прийти к цели, обе свободные тропы могут подойти.',route),
 ],t('Меньше шагов',decide('Выбери маршрут с меньшим числом шагов.',[long,short],'short')),
 t('Меньше деталей',decide('Выбери конструкцию с меньшим числом деталей.',[many,few],'few')),
 t('Все условия',route),t('Два критерия',decide('Выбери конструкцию из двух деталей для прохода.',[few,many],'few'),bridge),
 t('Совет изобретателей',decide('Выбери более короткий маршрут и объясни, как сравнил.',[short,long],'short'),route)],
 ['Предположить результат, провести опыт и сопоставить наблюдение.',[
  s('Попробуй предсказать, пройдёт ли треугольник через круглое отверстие.',hole),
  s('Запустим опыт и посмотрим, куда попадёт шарик.',ball('Проверь догадку о шарике.')),
  s('Если догадка отличается от результата, можно изменить параметр и повторить опыт.',supports),
 ],t('Отверстие для фигуры',hole),t('Шарик и стрелка',ball('Выбери предполагаемый выход и запусти шарик.')),
 t('Надёжная опора',supports),
 t('Повторная проверка',ball('Передвинь заслонку и повтори опыт.',{editable:['shutter'],requireChange:true,exampleInputs:{shutter:'closed'}})),
 t('Большая лаборатория открытий',water,hole,supports)],
]);
