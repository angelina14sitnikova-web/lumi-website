import {defineModule, hand, objects, scene, task} from './kit.js';

const fingers = (moves, extra) => hand('fingerExercise', moves, extra);
const both = (moves, alternate = false, accent) => hand('physicalImitation', moves, {both:true, alternate, accent});
const flowers = (pattern, music = false) => objects('objectPlacement','keys',Math.max(...pattern)+1,{pattern, appearance:music?'musicFlower':'flower', quiet:!music});
const place = (object, count, extra) => objects('objectPlacement', object, count, extra);
const sort = (object, count, extra) => objects('sorting', object, count, extra);
const greetings = ['greet1','open','greet2','open','greet3','open','greet4','open'];
const colors = {groups:[1,0,1,0,0], binColors:['#c86987','#3c9ca0']};
const shapes = {groups:[2,0,1,0,2], binColors:['#d99534','#8867ad','#659266'], matchShape:true};

export const makers45 = defineModule(1, [
  ['Развивать подвижность пальцев и координацию простых движений.',[
    scene('Утро в мастерской','Луми открывает ставни. Раскрой ладонь, мягко собери её в кулачок и снова раскрой.',fingers(['open','fist','open'])),
    scene('Пальчики знакомятся','Большой пальчик по очереди касается остальных. После каждой встречи расправляй пальцы.',fingers(greetings)),
    scene('Цветок просыпается','Посмотри вместе со взрослым, как кулачок превращается в раскрытый цветок. Повтори в своём темпе.',fingers(['fist','open','fist','open'],{accent:'flower'})),
  ],task('Повтори «Кулачок — ладошка»',fingers(['fist','open','fist','open'])),
  task('Соедини большой палец с указательным, затем со средним',fingers(['greet1','open','greet2'])),
  task('Повтори игру «Пальчики здороваются»',fingers(greetings)),
  task('Нажимай на цветы в порядке подсветки',flowers([0,2,1,3])),
  {...task('Разомни пальчики и разбуди волшебные цветы',fingers(['fist','open','greet1','open'],{accent:'flower'}),flowers([0,1,2])),title:'Цветочная разминка'}],
  ['Развивать точность воспроизведения простых пальчиковых движений.',[
    scene('Указатель мастера','В игрушечной мастерской Луми показывает путь. Вытяни указательный палец и мягко пошевели им.',fingers(['point','wiggle','point'])),
    scene('Четыре приветствия','Пальчики здороваются с большим по очереди. Между касаниями раскрывай ладонь.',fingers(greetings)),
    scene('Два движения подряд','Сначала покажи кулачок, потом указательный палец. Повтори их по очереди.',fingers(['fist','point','fist','point'])),
  ],task('Мягко пошевели указательным пальчиком',fingers(['point','wiggle','point'])),
  task('Повтори приветствие большого пальца с остальными',fingers(greetings)),
  task('Покажи кулачок и указательный пальчик по очереди',fingers(['fist','point'])),
  task('Нажми на огоньки в показанном порядке',flowers([1,0,2,0])),
  {...task('Повтори движения и сыграй две короткие мелодии',fingers(['open','fist','point']),flowers([0,2,1],true),flowers([2,0,3,1],true)),title:'Мастерская музыкальных пальчиков'}],
  ['Развивать согласованность движений обеих рук.',[
    scene('Две ладошки','Луми заглянул в фонарную мастерскую. Раскрой обе ладошки вместе.',both(['fist','open'])),
    scene('Ладошки встретились','Поверни ладони друг к другу и мягко соедини их. Затем разведи руки.',both(['open','meet','open'])),
    scene('По очереди','Коснись стола одной ладонью, потом другой. Начни с той, с которой удобно.',both(['tap','tap','tap','tap'],true)),
  ],task('Раскрой и закрой обе ладошки одновременно',both(['open','fist','open','fist'])),
  task('Повтори «Ладошки встретились»',both(['open','meet','open'])),
  task('Коснись стола правой и левой ладонью по очереди',both(['tap','tap','tap','tap'],true)),
  task('Коснись огоньков слева и справа по очереди',{...flowers([0,1,0,1]), optionalPair:true}),
  {...task('Повтори движение обеими руками и зажги фонари',both(['fist','open','meet','open'],false,'sun'),flowers([0,1])),title:'Два волшебных фонаря'}],
  ['Развивать точность захвата и размещения крупных деталей.',[
    scene('Мозаика на столе','Взрослый показывает Луми крупную мозаику. Посмотри, как детали находят свои места.',place('shape',3,{matchShape:true})),
    scene('Бережный захват','Большой и указательный пальчики мягко сближаются, когда берут деталь.',fingers(['open','pinch','open'])),
    scene('Из лепестков получается цветок','Положи каждый крупный лепесток вокруг серединки. У цветка появится новый наряд.',place('petal',4,{layout:'flower'})),
  ],task('Перемести три детали в подходящие ячейки',place('shape',3,{matchShape:true})),
  task('Собери цветок из крупных лепестков',place('petal',4,{layout:'flower',any:true})),
  task('Размести украшения на деревянной игрушке',place('shape',4,{layout:'toy',any:true})),
  task('Собери мозаику по образцу',place('shape',5,{layout:'mosaic',matchShape:true})),
  {...task('Создай украшение из крупных виртуальных бусин',place('bead',5,{any:true,layout:'necklace'})),title:'Мастерская украшений'}],
  ['Развивать зрительно-моторную координацию и сортировку по цвету и форме.',[
    scene('Игрушки в корзине','В мастерской пора навести порядок. Перенеси игрушки в большую корзину.',place('pom',4)),
    scene('Цвет подсказывает место','Розовые детали отправятся в розовое отделение, бирюзовые — в бирюзовое.',sort('button',5,colors)),
    scene('Ищем такую же форму','Сравни фигуру с ячейкой. У подходящих фигур одинаковый контур.',sort('shape',5,shapes)),
  ],task('Перенеси четыре предмета в корзину',place('pom',4)),
  task('Разложи детали по двум цветовым группам',sort('button',5,colors)),
  task('Помести фигуры в ячейки подходящей формы',sort('shape',5,shapes)),
  task('Разложи камешки по отделениям мастерской',sort('stone',5,{groups:[2,1,2,0,1],binColors:['#d99534','#8867ad','#659266']})),
  {...task('Рассортируй материалы и подготовь рабочий стол',sort('shape',5,shapes),sort('button',5,colors)),title:'Помощник мастера'}],
  ['Закреплять координацию пальцев, движения обеими руками и размещение деталей.',[
    scene('Площадь готовится к празднику','Раскрой ладонь, собери мягкий кулачок и снова раскрой. Луми разминается вместе с тобой.',fingers(['open','fist','open'])),
    scene('Движения дружат','Соедини ладошки, разведи их и раскрой обе вместе.',both(['meet','fist','open'])),
    scene('Украшение для площади','Посмотри, как из деталей складывается праздничная мозаика.',place('shape',4,{layout:'mosaic',matchShape:true})),
  ],task('Выполни короткую пальчиковую разминку',fingers(['fist','open','greet1','open'])),
  task('Повтори два движения обеими руками',both(['fist','open','meet'])),
  task('Рассортируй детали мастерской по цветам',sort('button',5,colors)),
  task('Собери небольшую мозаику по образцу',place('shape',5,{layout:'mosaic',matchShape:true})),
  {...task('Собери украшение для городской площади',place('petal',5,{layout:'flower',any:true})),title:'Праздник маленьких мастеров'}],
]);
