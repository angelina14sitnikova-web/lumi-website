import {bezier,linked,oval,pictures,poly,row,travel} from '../../writing67/paths.js';
import {moduleLessons,motion,pattern,repeat,route,trace} from './build.js';

const vertical=pattern('Проведи четыре вертикальные линии сверху вниз.',repeat(['bar'],4),{directed:true});
const horizontal=trace('Соедини три пары точек слева направо.',[116,215,315].map(y=>poly([83,y],[556,y])),{dots:true,directed:true});
const slants=pattern('Проведи четыре наклонные линии по стрелкам.',repeat(['slant'],4),{directed:true});
const fence=trace('Дорисуй вертикальные доски забора.',row(repeat(['bar'],7)),{given:[poly([58,187],[582,187]),poly([58,244],[582,244])]});
const house=trace('Добавь стены домика и две наклонные линии крыши.',[poly([169,203],[169,355]),poly([471,203],[471,355]),poly([169,203],[320,82]),poly([320,82],[471,203])],{given:[poly([169,355],[471,355]),poly([169,203],[471,203])]});
const shorts=pattern('Нарисуй четыре коротких штриха по образцу.',repeat(['short'],4),{copy:true,lined:true});
const longs=pattern('Проведи три длинных вертикальных штриха.',repeat(['long'],3),{lined:true});
const rays=trace('Дорисуй короткие и длинные лучи солнца.',Array.from({length:9},(_,i)=>{
  const a=i/9*2*Math.PI;
  return poly([320+80*Math.cos(a),215+80*Math.sin(a)],[320+(i%2?124:168)*Math.cos(a),215+(i%2?124:168)*Math.sin(a)]);
}),{given:[oval(320,215,64,64)]});
const missingOval=trace('Дорисуй недостающую половинку овала.',[oval(320,208,112,154,-90,90)],{given:[oval(320,208,112,154,90,270)]});
const flower=trace('Дополни цветок овальными лепестками.',[oval(320,99,41,61),oval(426,205,61,41),oval(320,313,41,61),oval(214,205,61,41)],{given:[oval(320,205,45,45)]});
const rainbow=trace('Дорисуй две половинки радуги.',[oval(320,291,190,170,-90,0),oval(320,291,136,113,-90,0)],
  {given:[oval(320,291,190,170,180,270),oval(320,291,136,113,180,270)],tolerance:18});
const threeArcs=trace('Соедини три дуги плавным движением.',[travel.arches.slice(0,-2)],{tolerance:24});
const semi=route('Обведи дорожку из связанных полуовалов.',linked(['left','right','left','right']));
const cloudToFlower=route('Проведи единую дорожку от облака до цветка, включая дуги и наклонные участки.',
  bezier([55,288],[87,278,121,227,155,205],[200,83,247,107,286,215],[312,285,351,281,388,207],[415,137,462,102,481,170],[529,201,550,246,586,249]),
  {ends:['cloud','flower']});
const demo=(a,b,c)=>[motion(a[0],a[1]),motion(b[0],b[1]),motion(c[0],c[1])];

export const lines=moduleLessons(2,[
 [demo(['Точка спускается сверху вниз. Так появляется вертикальная линия.',{...vertical,paths:[poly([320,75],[320,351])]}],
   ['Горизонтальная линия идёт слева направо.',{...horizontal,paths:[horizontal.paths[1]]}],
   ['Две наклонные линии встретились. Посмотри, как появилась крыша домика!',house]),
  [vertical,horizontal,slants,fence,house]],
 [demo(['Короткий штрих занимает только часть строки.',pattern('Короткий штрих',['short'],{lined:true})],
   ['Длинный штрих тянется выше. Направление движения такое же.',pattern('Длинный штрих',['long'],{lined:true})],
   ['Повторим короткий и длинный штрихи. Получается орнамент.',pattern('Орнамент',repeat(['short','long'],3),{lined:true})]),
  [shorts,longs,rays,pattern('Продолжи ряд. Короткий, длинный, короткий, длинный.',repeat(['short','long'],4),{prefix:4,lined:true}),
   pattern('Укрась забор. Повтори два коротких и один длинный штрих трижды.',repeat(['short','short','long'],3),{lined:true,given:fence.given})]],
 [demo(['Посмотри, как овал возвращается к начальной точке.',trace('Крупный овал',[oval(320,209,127,150)])],
   ['У полуовала края остаются разомкнутыми.',pattern('Полуовал',['left'],{scale:2.5})],
   ['Из похожих движений вырастают лепестки.',flower]),
  [trace('Обведи три крупных овала.',[125,320,515].map(x=>oval(x,212,69,126))),missingOval,
   pattern('По стрелкам проведи полуовалы, открытые вправо и влево.',['left','right'],{directed:true,scale:2}),
   flower,pattern('Нарисуй два овала и два полуовала.',['oval','oval','left','right'],{lined:true})]],
 [demo(['Большая дуга похожа на радугу.',trace('Дуга',[oval(320,305,224,193,180,360)])],
   ['Петля заворачивается и пересекает свою линию.',pattern('Петля',['loop'],{scale:2.35,directed:true})],
   ['Если соединить три дуги, появится декоративная дорожка.',threeArcs]),
  [trace('Обведи три дуги разного размера.',[oval(135,270,82,75,180,360),oval(320,270,89,138,180,360),oval(509,270,66,100,180,360)]),
   rainbow,pattern('Проведи крупную петлю от стартовой точки по стрелкам.',['loop'],{scale:2.5,directed:true}),
   pattern('Воспроизведи последовательность из трёх петель.',repeat(['loop'],3),{copy:true,lined:true}),
   trace('Укрась воздушного змея двумя дугами и двумя петлями.',row(['arc','loop','arc','loop'],{left:137,right:503,scale:.75}),{given:[pictures.kite[0]]})]],
 [demo(['Соединим две наклонные линии в одной точке.',route('Наклонные отрезки',poly([106,312],[320,124],[534,312]))],
   ['Теперь плавно соединим округлые движения.',threeArcs],['Рука может ненадолго остановиться и продолжить с того же места.',semi]),
  [route('Проведи одну непрерывную волнистую линию. Если нужно, остановись и продолжи с того же места.',travel.wave),
   threeArcs,semi,trace('Продолжи плавный узор из дуги и волны.',[linked(['arc','wave','arc','wave'],260,222,336)],{
      given:[linked(['arc','wave'],53,222,207)],directed:true,tolerance:21}),cloudToFlower]],
 [demo(['Начнём с прямой дорожки.',route('Прямая',travel.straight,{actor:'lumi'})],
   ['Волны сменяются поворотами. Веди ручку спокойно.',route('Дорожка с поворотами',travel.bends,{actor:'lumi'})],
   ['На одном маршруте встречаются разные движения.',route('Разные участки',travel.mixed,{ends:['house','castle']})]),
  [route('Проведи Луми по широкой прямой дорожке.',travel.straight,{actor:'lumi'}),
   route('Пройди зигзагообразную дорожку.',travel.zig),route('Проведи линию по волнистому маршруту.',travel.wave),
   route('Пройди дорожку с тремя дугами и двумя поворотами.',travel.arches),
   route('Соедини домик и замок, пройдя прямые, наклонные и округлые участки.',travel.mixed,{ends:['house','castle']})]],
]);
