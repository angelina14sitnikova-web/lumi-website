import {arrow, define, figure, item, lesson, map, order, pick, predict, route, scene, sort, word} from './build.js';

export const stories={
  planting:[word('Горшок с землёй','pot'),word('Посадить семечко','seed'),word('Полить','watering'),word('Дождаться ростка','plant')],
  sandwich:[word('Первый ломтик хлеба','bread'),word('Положить сыр','cheese'),word('Второй ломтик','bread-top'),word('На тарелку','sandwich')],
  drawing:[word('Взять лист','paper'),word('Нарисовать контур','sketch'),word('Раскрасить','paint'),word('Поставить в рамку','paper-frame')],
  hands:[word('Намочить руки','wet-hands'),word('Намылить и потереть','soap-hands'),word('Смыть мыло','rinse-hands'),word('Вытереть','dry-hands')],
  boat:[word('Сложить лист пополам','paper'),word('Согнуть верхние углы','paper-fold'),word('Раскрыть и сложить ромбом','kite'),word('Развести края лодочки','sailboat')],
  watering:[word('Взять лейку','watering'),word('Наполнить лейку','water'),word('Подойти к цветку','flower'),word('Полить цветок','watering-flower'),word('Поставить лейку на место','shelf')],
};
const plan=(items,prompt='Выложи действия по порядку.')=>order(prompt,items,'Посмотри на рисунки. Что уже должно быть готово для следующего шага?');
export const routeScene=(text,width,height,start,goal,program,terrain)=>scene(text,'route',{map:map(width,height,start,goal,terrain),program});
const range=(width,height,start,goal,prompt,props={},terrain)=>route(prompt,map(width,height,start,goal,terrain),props);
const predictAt=(width,height,start,goal,program)=>predict('Выполни команды и отметь конечную клетку.',map(width,height,start,goal),program);
const frames=(text,items,kind='line')=>scene(text,kind,{items});
const signal=[item('signal','Зелёный',{color:'green'}),item('signal','Красный',{color:'red'})];
const lights=[word('Идти вперёд','arrow'),word('Остановиться','wall')];
const square=figure('green','square'), circle=figure('blue','circle');
const leftRight=[{label:'Левая корзина',art:'basket'},{label:'Правая корзина',art:'basket'}];
const road=[word('Открытая дорога','road'),word('Закрытая дорога','wall')];
const roadActions=[word('Идти прямо','arrow'),word('Выбрать обход','bridge')];

export const workshop=define(3,[
  lesson([
    frames('Карточки посадки цветка перепутаны.',[stories.planting[2],stories.planting[0],stories.planting[3],stories.planting[1]],'shuffle'),
    frames('Земля, семечко, вода, росток.',stories.planting),
    frames('План помогает делать всё последовательно.',stories.planting,'story'),
  ],
  plan(stories.planting,'Собери план посадки цветка.'),plan(stories.sandwich,'Собери бутерброд по порядку.'),
  plan(stories.drawing,'Восстанови порядок работы над рисунком.'),plan(stories.hands,'Разложи этапы мытья рук.'),
  order('Сложи бумажный кораблик по показанной схеме.',stories.boat,'Сравни карточки с четырьмя стадиями.',{sample:stories.boat})),
  lesson([
    routeScene('Одна стрелка вправо — одна клетка.',3,3,[1,1],[2,1],['right']),
    routeScene('Вверх, вниз и влево тоже идут по одной клетке.',3,3,[2,2],[1,2],['up','down','left']),
    routeScene('Луми выполняет команды слева направо.',3,3,[1,1],[3,2],['right','up','right']),
  ],
  predictAt(3,3,[1,1],[3,1],['right','right']),predictAt(3,3,[1,1],[1,3],['up','up']),
  predictAt(3,3,[1,1],[3,2],['right','up','right']),predictAt(4,4,[2,2],[1,4],['left','up','up']),
  predictAt(4,4,[1,1],[3,4],['up','right','right','up','up'])),
  lesson([
    frames('Если горит зелёный фонарь, идём.',[signal[0],lights[0]],'story'),
    frames('Если горит красный фонарь, ждём.',[signal[1],lights[1]],'story'),
    scene('Круглое положим слева. Всё остальное — справа.','group',{items:[circle,square],accepted:[0],traits:['Круглые','Остальные']}),
  ],
  signal.map((entry,i)=>pick('Что сделать при таком сигнале?',lights,i,'На зелёный идём, на красный останавливаемся.',{sample:[entry]})),
  sort('Жёлтые звёзды — в сундук солнца. Остальные — в сундук луны.',
    ['yellow','blue','yellow','violet'].map(color=>figure(color,'star')),[word('Солнце','sun'),word('Луна','moon')],
    entry=>entry.color==='yellow'?0:1,'Смотри на цвет звезды.'),
  sort('Круглые фигуры — влево, остальные — вправо.',[circle,square,figure('red','circle'),figure('blue','triangle')],
    leftRight,entry=>entry.shape==='circle'?0:1,'Форма круглая или нет?'),
  sort('Направь коробки в склады подходящего размера.',
    [item('box','Маленькая коробка',{scale:.56}),item('box','Большая коробка'),item('box','Малая коробка',{scale:.56})],
    [word('Малый склад','bag-small'),word('Большой склад','bag-big')],(_,i)=>i===1?1:0,'Сравни размер коробки и значок склада.'),
  [
    sort('Задай правило. Открытая дорога — прямо. Закрытая — обход.',road,roadActions,(_,i)=>i,'На закрытую дорогу идти нельзя.'),
    ...road.map((entry,i)=>pick('Проверь правило на этой дороге.',roadActions,i,'Сначала проверь, открыта ли дорога.',{sample:[entry]})),
  ]),
  lesson([
    routeScene('Стрелка ведёт в клумбу. Луми остановился.',3,3,[1,1],[3,2],['right','right','up'],{walls:[[2,1]]}),
    frames('Поменяем первую команду. Сначала нужно вверх.',[arrow('right'),arrow('up')],'compare'),
    routeScene('С новой командой Луми дошёл до цели.',3,3,[1,1],[3,2],['up','right','right'],{walls:[[2,1]]}),
  ],
  range(3,3,[1,1],[3,1],'Замени одну стрелку, чтобы Луми дошёл до цели.',{initial:['right','up'],edit:'replace',moves:2}),
  range(3,3,[1,1],[3,1],'Удали лишнюю стрелку.',{initial:['right','up','right'],edit:'remove',moves:2}),
  range(3,3,[1,1],[2,2],'Замени стрелку, ведущую за край.',{initial:['down','right'],edit:'replace',moves:2}),
  order('Исправь порядок посадки.',stories.planting,'Поливать нужно после посадки.',{initial:[0,2,1,3]}),
  range(3,3,[1,1],[3,2],'Переставь команды и обойди клумбу.',{initial:['right','right','up'],edit:'reorder',moves:3},{walls:[[2,1]],via:[[1,2]]})),
  lesson([
    frames('Полоска ждёт стрелки. Они зададут путь.',[arrow('up'),arrow('right')],'shuffle'),
    routeScene('План может идти через отмеченную точку.',4,4,[1,1],[3,2],['up','right','right'],{via:[[1,2]]}),
    routeScene('Нажимаем запуск. Теперь Луми выполняет план.',4,4,[1,1],[3,3],['up','right','right','up']),
  ],
  range(3,3,[1,1],[3,1],'Проведи героя двумя командами.',{moves:2}),
  range(3,3,[1,1],[3,3],'Проложи любой путь из четырёх шагов.',{moves:4}),
  range(3,3,[1,1],[3,1],'Дойди до цели, обходя закрытую клетку.',{},{walls:[[2,1]]}),
  range(4,4,[1,1],[4,3],'Собери оба кристалла и дойди до сундука.',{},{collect:[[2,1],[2,3]]}),
  range(5,5,[1,1],[5,4],'Дойди через флажок и обойди закрытые клетки.',{},{via:[[3,3]],walls:[[2,1],[3,2]]})),
  lesson([
    routeScene('К одной цели можно прийти разными путями.',4,3,[1,1],[4,1],['up','right','right','right','down']),
    routeScene('Одинаковую команду можно повторить несколько раз.',4,4,[1,1],[1,4],['up','up','up']),
    routeScene('Луми собирает оба кристалла по плану.',4,4,[1,1],[4,2],['right','up','right','right'],{collect:[[2,1],[3,2]]}),
  ],
  range(4,3,[1,1],[4,1],'Найди короткий путь из трёх шагов.',{moves:3}),
  range(4,4,[1,1],[1,4],'Используй повтор. Поднимись на три клетки.',{moves:3,repeat:true,repeatRequired:true,program:['up','up','up']}),
  range(4,4,[1,1],[4,4],'Пройди через два флажка по порядку.',{},{via:[[2,2],[3,3]]}),
  range(4,4,[1,1],[4,4],'Обойди три препятствия.',{},{walls:[[2,1],[2,2],[4,3]]}),
  range(5,4,[1,1],[5,4],'Собери два кристалла и доставь их к сундуку.',{repeat:true},
    {collect:[[3,1],[3,3]],walls:[[4,2],[4,3]]})),
]);
