import {assemble, count, define, evidence, figure, gaps, item, lesson, observe, order, pick, scene, select, tiles, word} from './build.js';
import {stories} from './workshop.js';
import {castleTools} from './castle.js';

const {key,house}=castleTools;
const event=(text,art)=>word(text,art);
const light=[word('Светло','sun'),word('Темно','moon')];
const rolled=[word('Скатывается вниз','ramp'),word('Остаётся наверху','ball')];
const ice=[word('Лёд','ice'),word('Вода','water')];
const stack=(n)=>item('stack','Кубиков: '+n,{count:n});
const paths=[word('Верхняя дорожка','path-up'),word('Нижняя дорожка','path-down')];
const lane=(label,n)=>item('trail',label,{count:n});
const plank=word('Полоса целиком в рамке','paper-frame');
const bridge=[lane('Верхний мост',4),lane('Нижний мост',6)];
const builder=(text,events)=>scene(text,'story',{items:events});
const show=(text,items,kind='line',props={})=>scene(text,kind,{items,...props});
const cause=(a,b)=>order('Разложи причину и следствие.',[a,b],'Сначала происходит то, что изменяет ситуацию.',
  {slots:[word('Сначала','seed'),word('Затем','plant')]});
const simulate=(text,id,items,correct,parameter,conclusion)=>scene(text,'experiment',
  {round:observe('Посмотри, что произошло.',id,items,correct,parameter,conclusion)});
const grow=[word('Семечко','seed'),word('Росток','sprout'),word('Растение','plant'),word('Цветок','flower')];
const redHome=house('red','triangle',1), blueHome=house('blue','triangle',1), greenHome=house('green','triangle',1);
const routeEvidence=[lane('Три шага',3),lane('Пять шагов',5)];

export const lab=define(6,[
  lesson([
    simulate('В тёплой комнате лёд тает.','ice',ice,1,{warm:true},'Лёд растаял.'),
    builder('Порыв ветра двигает листья.',[word('Ветер','fan'),word('Листья двигаются','leaf')]),
    simulate('Луми толкает мяч. От толчка мяч катится.','push',rolled,0,{push:true},'После толчка мяч покатился.'),
  ],
  cause(word('Нагреваем лёд','sun'),word('Лёд тает','water')),
  cause(word('Порыв ветра','fan'),word('Листья движутся','leaf')),
  cause(word('Толкаем мяч','hand'),word('Мяч катится','ball')),
  pick('Какая причина лужи подходит к показанной сцене?',[word('Дождь','rain'),word('Включили лампу','lamp'),word('Открыли книгу','book')],
    0,'На картинке вода падает с облака.',{sample:[word('Дождь над лужей','rain')]}),
  [cause(word('Включаем лампу','switch'),word('Появляется свет','lamp')),
    cause(word('Нажимаем кнопку','button'),word('Слышен звонок','bell'))]),
  lesson([
    show('Если отпустить шар, что произойдёт?',[word('Шар на наклоне','ramp')],'compare'),
    show('Сравним две догадки.',rolled,'compare'),
    simulate('Проверили. Шар скатился вниз.','slope',rolled,0,{slope:true},'Шар оказался внизу.'),
  ],
  observe('Куда покатится отпущенный шар? Выбери догадку и запусти опыт.','slope',rolled,0,{slope:true},'Шар скатился к нижнему краю.'),
  observe('Что будет со льдом через некоторое время в тёплой комнате?','ice',ice,1,{warm:true},'Лёд превратился в воду.'),
  observe('Что изменится, если выключить единственную лампу?','lamp',light,1,{on:false},'Лампа погасла, стало темно.'),
  observe('Мяч легче воды такого же объёма. Что будет в воде?','float',
    [word('Останется на поверхности','ball'),word('Опустится на дно','stone')],0,{floats:true},'Мяч остался на поверхности.'),
  observe('В левую стопку одинаковых книг добавят книгу. Какая станет выше?','books',
    [word('Левая','book'),word('Правая','book')],0,{left:3,right:3,add:0},'Слева четыре книги, справа три.')),
  lesson([
    show('Луми предполагает, что на крутом спуске шар финиширует раньше.',[word('Крутой склон','ramp'),word('Пологий склон','ramp')],'compare'),
    simulate('Дорожки одинаковой длины. Шары стартуют вместе.','race',paths,0,{angles:[50,20]},'На более крутом спуске шар финишировал раньше.'),
    show('Сравниваем результат с догадкой.',paths,'filter',{accepted:[0],traits:['Результат опыта']}),
  ],
  observe('Какая дорожка приведёт шар вниз раньше? Проверь.','race',paths,0,{angles:[50,20]},'На более крутом спуске шар финишировал первым.'),
  observe('На правую башню поставят кубик. Какая станет выше?','stack',[word('Левая','block'),word('Правая','block')],
    1,{left:3,right:3,add:1},'Слева три кубика, справа четыре.'),
  observe('Проверь, что произойдёт после включения лампы.','lamp',light,0,{on:true},'С лампой комната осветилась.'),
  observe('Какая из двух одинаковых полос помещается в рамке целиком?','fit',
    [word('Горизонтальная','rectangle'),word('Вертикальная','ruler')],0,{width:4,height:2,length:3},
    'Полоса длиной три клетки помещается в ширину рамки из четырёх клеток.'),
  observe('Какой путь требует меньше шагов? Проверь оба.','steps',paths,1,{left:6,right:4},
    'На первой дорожке шесть шагов, на второй четыре.')),
  lesson([
    show('У растения меняется вид: семечко, росток, листья, цветок.',grow),
    show('Вернём карточки к тому, что было сначала.',[grow[2],grow[0],grow[3],grow[1]],'shuffle'),
    builder('Семечко проросло, растение выросло и зацвело.',grow),
  ],
  order('Восстанови стадии развития растения.',grow),
  order('Как получилось слепить снеговика?', [word('Снег','winter'),word('Снежные комья','snowballs'),
    word('Собранная фигура','snowman-base'),word('Украшенный снеговик','snowman')]),
  order('Восстанови, как готовили сок.',[word('Целый апельсин','orange'),word('Дольки','orange-half'),
    word('Отжать сок','juicer'),word('Стакан с соком','glass')]),
  order('Расположи этапы строительства башни.',[word('Один кубик','tower-base'),word('Два кубика','tower-mid'),word('Три кубика','tower-top')]),
  order('Расскажи историю с лейкой по картинкам.',stories.watering,'Луми сначала взял лейку, а после полива убрал её.',{sample:stories.watering})),
  lesson([
    show('К одной цели ведут два открытых моста.',bridge,'compare'),
    simulate('Пройдём оба моста и сравним шаги.','steps',paths,0,{left:4,right:6},'Оба пути открыты. Верхний короче.'),
    show('Четыре меньше шести. Верхний мост короче.',bridge,'filter',{accepted:[0],traits:['Меньше шагов']}),
  ],
  pick('Какой из открытых маршрутов короче?',bridge,0,'Сосчитай клетки двух дорожек.'),
  select('Найди все варианты, где шесть игрушек помещаются в две корзины по три.',
    [item('baskets','Три и три',{loads:[3,3],variation:'color'}),item('baskets','Два и четыре',{loads:[2,4]}),
      item('baskets','По три разных игрушки',{loads:[3,3],variation:'shape'}),item('baskets','Пять и один',{loads:[5,1]})],
    entry=>entry.loads.every(n=>n<=3),'В каждой корзине помещается максимум три предмета.'),
  [assemble('Собери прямоугольник из шести квадратов.',3,3,
    Array.from({length:6},(_,i)=>['square',i%3,Math.floor(i/3)])),
    assemble('Собери тот же прямоугольник из трёх длинных деталей.',3,3,
      Array.from({length:3},(_,i)=>['rectangle',i,0,90]))],
  select('Подойдут мосты не длиннее пяти шагов. Отметь все.',[lane('Первый мост',4),lane('Второй мост',5)],
    entry=>entry.count<=5,'Четыре и пять шагов подходят.'),
  pick('Обе программы приводят к цели. В какой меньше команд?',
    [item('commands','Четыре команды',{commands:['up','right','down','right']}),item('commands','Две команды',{commands:['right','right']})],
    1,'Сосчитай все стрелки в каждой программе.')),
  lesson([
    show('Луми выбирает короткий маршрут.',routeEvidence,'filter',{accepted:[0]}),
    simulate('Проверяем выбор: считаем шаги на обоих путях.','steps',paths,0,{left:3,right:5},'Три шага меньше пяти.'),
    show('Совпадающие цвет и форма объясняют выбор.',[figure('blue','circle','small'),figure('blue','circle','big')],'features',
      {features:['Цвет','Форма','Размер'],matches:[0,1]}),
  ],
  [pick('Какая башня выше?',[stack(6),stack(4)],0,'Посчитай одинаковые кубики.'),
    order('Покажи количество кубиков: высокая башня, потом низкая.',tiles([6,4],'block'),'В высокой башне шесть, в низкой — четыре.')],
  [pick('Найди синий ключ с круглой головкой.',[key('blue','medium','circle'),key('blue','medium','square'),key('red')],0,
    'Сверь цвет и форму головки.'),
    evidence('Какие признаки доказывают выбор?',[['Цвет','palette'],['Форма','circle'],['Размер','ruler']],[0,1],'Нужны синий и круглая головка.')],
  [gaps('Найди продолжение узора.',[word('Луна','moon'),word('Звезда','star')],[0,1],3,[5]),
    order('Собери повторяющуюся часть узора.',[word('Луна','moon'),word('Звезда','star')],'Два элемента повторяются в том же порядке.')],
  [pick('Какая дорожка короче?',routeEvidence,0,'Сравни количество клеток.'),
    order('Покажи, сколько шагов на короткой дорожке и на длинной.',tiles([3,5],'stone'),'Сосчитай шаги на обеих дорожках.')],
  [order('Синий дом левее красного. Зелёный правее красного.',[blueHome,redHome,greenHome]),
    evidence('Покажи обе подсказки, которые подтверждают ответ.',[['Синий левее красного','garden-left'],
      ['Зелёный правее красного','garden-reversed'],['Синий правее зелёного','garden-above']],[0,1],
      'Красный в середине. Объясни взрослому, почему синий оказался слева.')]),
]);
