import {lesson,round as r} from './builders.js';
import {apparatus} from '../../logic56/experiment-model.js';
const task=(type,...rounds)=>[type,...rounds];
const experiment=(instruction,kind,setting=0,options={})=>r('investigate',instruction,
  'Выбери предположение, запусти модель и сравни то, что увидишь, со своей догадкой.',
  {apparatus:kind,setting,...options});
const predict=(instruction,kind,setting=0)=>experiment(instruction,kind,setting,{fixed:true});
const cause=(instruction,kind,setting=1)=>r('cause',instruction,
  'Посмотри, что показала модель. Затем выбери действие, которое дало этот результат.',
  {apparatus:kind,setting,fixed:true});
const pairs=(instruction,eventNames)=>r('group',instruction,'Прочитай или прослушай действие. Найди, что оно изменило в показанном механизме.',{
  objects:eventNames.map(([kind,index,art])=>({label:apparatus[kind].setting[index],art,event:kind})),
  groups:eventNames.map(([kind,index])=>({name:apparatus[kind].results[index],conditions:[{key:'event',value:kind,label:apparatus[kind].results[index]}]})),
});
const path=(label,steps,valid=true,reaches=true)=>({label,steps,valid,reaches,art:'road'});
const build=(label,parts,valid=true,reaches=true)=>({label,parts,valid,reaches,art:'bridge'});
const shortest=[path('Обход слева',5),path('Обход справа',3)];
const beams=[build('Мост из четырёх деталей',4),build('Мост из двух деталей',2)];
const safe=[path('Путь со стеной',3,false),path('Свободный путь',5),path('Путь мимо нужной точки',4,false)];
const compare=(instruction,objects,criterion=null)=>r('solution',instruction,
  'Сначала проверь, достигает ли способ цели. Потом сравни по правилу на карточке.',
  {objects,criterion});
export const inventions=Object.fromEntries([
 lesson(6,1,'Связывать показанное действие с его результатом.',[
  ['В этой сцене шёл дождь. Вода собралась в углублении, и появилась лужа.',cause('Откуда взялась лужа?','rain')],
  ['Лампа здесь подключена к исправному механизму. Нажатие кнопки зажигает её.',cause('Что зажгло лампу?','lamp')],
  ['Когда снимаем опору, верхняя часть теряет опору и падает.',cause('Что изменилось у башни?','tower',0)],
 ],[
  task('causeEffectMatching',cause('Посмотри сцену и выбери причину появления лужи.','rain')),
  task('causeEffectMatching',cause('Выбери причину падения башни.','tower',0)),
  task('causeEffectMatching',pairs('Соедини действия и последствия.',[['rain',1,'cloud'],['lamp',1,'switch'],['gate',0,'canopy']])),
  task('causeEffectMatching',cause('Посмотри, почему остановился механизм.','mechanism',0)),
  task('causeEffectMatching',cause('Лаборатория причин. Из-за чего шарик остановился?','gate',0),
    cause('Что запустило механизм?','mechanism',1),cause('Что удержало башню?','tower',1)),
 ]),
 lesson(6,2,'Предвидеть результат и проверять догадку.',[
  ['В этой модели край остался без опоры. Посмотрим, что произойдёт с башней.',predict('Прогноз для башни','tower',0)],
  ['Предположу, что башня упадёт. Запускаю и сравниваю догадку с тем, что вижу.',predict('Проверка прогноза','tower',0)],
  ['Откроем шлюз. Шарик проходит, потому что створка больше не преграждает путь.',predict('Открытая заслонка','gate',1)],
 ],[
  task('prediction',predict('Предскажи, куда потечёт вода в наклонённом желобе.','water',0)),
  task('prediction',predict('Предскажи результат нажатия кнопки.','lamp',1)),
  task('prediction',predict('Что произойдёт при удалении опоры?','tower',0)),
  task('prediction',predict('Куда покатится шарик по этой дорожке?','ball',1)),
  task('virtualExperiment',predict('Машина предсказаний. Проверь закрытую заслонку.','gate',0),
    predict('Проверь, пройдёт ли фигура через отверстие.','aperture',1)),
 ]),
 lesson(6,3,'Исследовать, как изменение одного условия влияет на результат.',[
  ['Поменяем только наклон. Сравним, как едет шарик по двум дорожкам.',experiment('Сравним наклон','incline',0,{change:true,trials:2})],
  ['Если переставить препятствие, другой путь станет свободным.',experiment('Перемещаем преграду','obstacle',0,{change:true,trials:2})],
  ['Меняю направление стрелки. Проверяю, какой выход теперь получился.',experiment('Меняем направление','ball',0,{change:true,trials:2})],
 ],[
  task('prediction',predict('Куда сможет покатиться шарик после перемещения преграды?','obstacle',1)),
  task('prediction',predict('Проверь путь после открытия ворот.','gate',1)),
  task('prediction',predict('Предскажи результат, когда стрелку поменяли на левую.','ball',0)),
  task('prediction',predict('Что произойдёт, если вынуть шестерёнку из передачи?','mechanism',0)),
  task('virtualExperiment',experiment('Лаборатория изменений. Сравни обе дорожки.','incline',0,{change:true,trials:2}),
    experiment('Открой и закрой ворота, сравни два результата.','gate',0,{change:true,trials:2})),
 ]),
 lesson(6,4,'Выбирать средство, подходящее к заданной цели.',[
  ['Деталь должна опираться на обе стороны. Проверим ширину пролёта.',experiment('Проверяем длину детали','bridge',0)],
  ['У круглого замка подходит круглый ключ. Квадратный ключ здесь не входит.',experiment('Сравниваем ключи','key',0)],
  ['Подарок помещается, когда внутри коробки достаточно места.',experiment('Сравниваем размеры','box',0)],
 ],[
  task('virtualExperiment',experiment('Подбери ключ к замку.','key',0,{goal:1})),
  task('virtualExperiment',experiment('Подбери подходящую деталь моста.','bridge',0,{goal:1})),
  task('virtualExperiment',experiment('Найди коробку, в которую помещается подарок.','box',0,{goal:1})),
  task('solutionComparison',compare('Выбери дорогу, обходящую стену и проходящую нужную точку.',safe)),
  task('virtualExperiment',
    experiment('Бюро изобретений. Подбери ключ.','key',0,{goal:1}),experiment('Подбери деталь для пролёта.','bridge',0,{goal:1}),
    experiment('Подбери коробку.','box',0,{goal:1}),experiment('Установи опору.','tower',0,{goal:1}),
    experiment('Дай шарику пройти.','gate',0,{goal:1})),
 ]),
 lesson(6,5,'Сравнивать способы по заранее указанному критерию.',[
  ['Обе дороги ведут к цели. По правой требуется меньше шагов.',compare('Сравниваем шаги',shortest,'steps')],
  ['Два моста решают задачу. Из двух деталей можно построить подходящий мост.',compare('Сравниваем детали',beams,'parts')],
  ['Если правило меняется, можно выбрать другой способ. Без ограничения по длине обе свободные дороги подходят.',compare('Сравниваем достижение цели',shortest)],
 ],[
  task('solutionComparison',compare('Выбери маршрут с меньшим количеством шагов.',shortest,'steps')),
  task('solutionComparison',compare('Найди мост, для которого нужно меньше деталей.',beams,'parts')),
  task('solutionComparison',compare('Покажи способ, в котором выполнены все условия.',safe)),
  task('solutionComparison',compare('Выбери свободный путь с меньшим количеством шагов.',[...safe,path('Другой свободный путь',6)],'steps')),
  task('solutionComparison',compare('Совет изобретателей. Какие пути подходят, если нужно только дойти до цели?',shortest),
    compare('Теперь найди самый короткий свободный маршрут.',[path('Синий путь',4),path('Зелёный путь',4),path('Тупик',2,false,false)],'steps')),
 ]),
 lesson(6,6,'Завершать цикл наблюдения, догадки, опыта и вывода.',[
  ['Мы видим фигуру и отверстие. Сделаем догадку, поместится ли фигура.',predict('Сделаем предположение','aperture',0)],
  ['Запускаем модель. Посмотри, дошла ли фигура на другую сторону.',predict('Проведём опыт','aperture',0)],
  ['Сравниваем догадку с результатом. Теперь можно изменить фигуру и проверить ещё раз.',experiment('Проверяем снова','aperture',0,{trials:2,change:true})],
 ],[
  task('virtualExperiment',experiment('Предположи, пройдёт ли фигура, и проверь.','aperture',1)),
  task('virtualExperiment',experiment('Предскажи маршрут шарика, затем запусти механизм.','ball',0)),
  task('virtualExperiment',experiment('Выбери опору и проверь устойчивость башни в модели.','tower',0)),
  task('virtualExperiment',experiment('Измени одно условие и сравни два опыта.','obstacle',0,{trials:2,change:true})),
  task('virtualExperiment',experiment('Большая лаборатория. Проверь две позиции шлюза.','gate',0,{trials:2,change:true}),
    experiment('Проверь два состояния передачи.','mechanism',0,{trials:2,change:true})),
 ]),
]);
