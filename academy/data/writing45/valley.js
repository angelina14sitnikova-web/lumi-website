import {defineModule,scene,task,trace,guide,free,line,curve,item,coordinates} from './kit.js';

const vertical=(x,y1=90,y2=340)=>line(x,y1,x,y2);
const horizontal=(y,x1=100,x2=535)=>line(x1,y,x2,y);
const straight=(paths,opts)=>trace('straightLine',paths,opts);
const diagonal=(paths,opts)=>trace('diagonalLine',paths,opts);
const strokes=(paths,opts)=>trace('strokeLength',paths,opts);
const path=(paths,opts)=>trace('continuousPath',paths,opts);
const missing=(paths,outlines,items)=>trace('completeDrawing',paths,{outlines,items,guide:'dots'});
const point=(x,y)=>[x,y];
const bend=coordinates([85,335],[305,335],[305,113],[555,113]);
const softBend=curve(90,302,548,111,316,313,389,93);
const longBend=coordinates([80,330],[215,254],[346,298],[422,126],[553,157]);
const roof=(x,y,r)=>coordinates([x-r,y],[x,y-r*.72],[x+r,y]);
const rays=[[320,99,320,34],[397,120,446,68],[433,194,548,194],[386,263,437,321],[320,280,320,371],[242,120,203,80],[224,194,108,194]].map(a=>line(...a));
function dots(...p){
  const points=coordinates(...p);
  return trace('connectDots',[guide('connectDots',points,{dots:points,checkpoints:points,tolerance:27})],{guide:'points'});
}
const cloud=(x,y)=>item('cloud',x,y,84);
const flower=(x,y)=>item('flower',x,y,65);
const house=(x,y)=>item('house',x,y,82);
const row=(count=4)=>Array.from({length:count},(_,i)=>vertical(125+i*120,290,223));

export const valley45=defineModule(2,[
  ['Проводить уверенные вертикальные и горизонтальные линии.',[
    scene('Дождь падает вниз','В долине пошёл дождик. Поставь карандаш под облаком и веди его вниз, к земле.',straight([vertical(319)],{items:[cloud(319,65)]})),
    scene('Ручей течёт вправо','Поставь карандаш у левого цветка и проведи его прямо к правому.',straight([horizontal(222,120,520)],{items:[flower(92,222),flower(548,222)]})),
    scene('Забор для долины','Прямые столбики опускаются вниз, а перекладина соединяет их поперёк.',straight([vertical(178),vertical(459),horizontal(193,178,459)])),
  ],task('Проведи вертикали от облаков к земле',straight([vertical(160,105),vertical(320,105),vertical(480,105)],{items:[cloud(160,70),cloud(320,70),cloud(480,70)],outlines:[horizontal(352)]})),
  task('Соедини цветы горизонтальными линиями',straight([horizontal(135,135,505),horizontal(295,135,505)],{items:[flower(100,135),flower(540,135),flower(100,295),flower(540,295)]})),
  task('Нарисуй вертикальные столбики забора',straight([vertical(144),vertical(262),vertical(379),vertical(497)],{outlines:[horizontal(344)]})),
  task('Дорисуй горизонтальные перекладины',missing([horizontal(145,140,500),horizontal(277,140,500)],[vertical(140),vertical(320),vertical(500)])),
  {...task('Восстанови мост: дорисуй столбы и перекладины',straight([vertical(180,147,284),vertical(466,147,284),horizontal(147,180,466),horizontal(284,180,466)],{paper:'clouds'})),title:'Мост через ручей'}],
  ['Проводить прямые линии под наклоном в обе стороны.',[
    scene('Спуск с горки','С горки спускаемся по прямой. Карандаш движется вправо и вниз одновременно.',diagonal([line(145,85,530,334)],{items:[house(105,71)]})),
    scene('Подъём и спуск','Одна линия поднимается, другая опускается. Попробуй оба наклона.',diagonal([line(87,271,265,90),line(352,90,558,304)])),
    scene('Крыша из двух линий','Две наклонные стороны встречаются у вершины крыши.',diagonal([roof(320,219,192)],{outlines:[coordinates([128,219],[128,357],[512,357],[512,219])]})),
  ],task('Проведи дорожку с горки вниз',diagonal([line(110,94,550,340)],{paper:'garden'})),
  task('Соедини шар и корзину наклонной линией',diagonal([line(230,107,443,303)],{items:[item('balloon',205,72,86),item('basket',463,340,86)]})),
  task('Нарисуй наклонные линии рядом с образцом',diagonal([line(305,326,393,175),line(440,326,558,158)],{samples:[line(95,326,211,158)],guide:'sample'})),
  task('Дорисуй крышу домика',missing([roof(320,231,173)],[coordinates([147,231],[147,361],[493,361],[493,231]),horizontal(231,147,493)])),
  {...task('Проведи наклонные тропы и восстанови крыши',diagonal([line(80,344,259,229),line(348,216,550,344)],{items:[house(258,184),house(342,182)]}),diagonal([roof(160,202,105),roof(470,199,105)],{outlines:[coordinates([55,203],[55,330],[265,330],[265,203]),coordinates([365,200],[365,330],[575,330],[575,200])]})),title:'Горная деревушка'}],
  ['Различать и регулировать длину штриха.',[
    scene('Короткий и длинный','Короткому штриху нужно мало места, длинному — больше. Сравни движения карандаша.',strokes([vertical(175,281,210),vertical(415,281,92)])),
    scene('Травинки и стебли','Травинка маленькая, цветочный стебель тянется выше. Начинай у земли.',strokes([vertical(145,327,269),vertical(440,327,125)],{items:[flower(440,93)]})),
    scene('Короткий, длинный','Пусть за коротким штрихом следует длинный, за ним снова короткий.',strokes([vertical(100,320,254),vertical(245,320,155),vertical(390,320,254),vertical(535,320,155)])),
  ],task('Нарисуй короткие травинки',strokes(row(),{paper:'garden'})),task('Проведи длинные стебли цветов',strokes([vertical(160,331,120),vertical(320,331,120),vertical(480,331,120)],{items:[flower(160,90),flower(320,90),flower(480,90)]})),
  task('Дорисуй короткие и длинные лучи солнца',strokes([rays[2],rays[3],rays[4],rays[5],rays[6]],{items:[item('sun',320,192,190)],outlines:rays.slice(0,2)})),
  task('Повтори чередование коротких и длинных штрихов',strokes([vertical(300,318,252),vertical(405,318,140),vertical(510,318,252)],{samples:[vertical(85,318,252),vertical(190,318,140)]})),
  {...task('Нарисуй луг из коротких травинок и длинных стеблей',free({paper:'garden',demoPaths:[vertical(170,330,264),vertical(425,330,138)]})),title:'Волшебный луг'}],
  ['Управлять направлением движения по прямым и поворотам.',[
    scene('Вверх и вниз','К цветку карабкаемся вверх, к корзинке спускаемся вниз.',straight([vertical(170,340,84),vertical(470,84,340)],{items:[flower(170,55),item('basket',470,371)]})),
    scene('Вправо и влево','На верхней тропе карандаш идёт вправо. На нижней он возвращается влево.',straight([horizontal(125,85,540),horizontal(295,540,85)])),
    scene('Дорожка поворачивает','Подними линию до поворота, а затем веди в сторону.',path([coordinates([125,332],[125,127],[537,127])])),
  ],task('Проведи линии к предметам сверху и снизу',straight([vertical(168,343,89),vertical(471,89,343)],{items:[cloud(168,61),flower(471,370)]})),
  task('Соедини предметы слева и справа',straight([horizontal(128,115,525),horizontal(296,525,115)],{items:[flower(83,128),house(558,128),house(83,296),flower(558,296)]})),
  task('Проведи линии с разными наклонами',diagonal([line(94,321,242,100),line(364,99,541,321)])),
  task('Нарисуй дорожку с одним поворотом',path([coordinates([96,317],[358,317],[358,100])])),
  {...task('Восстанови маршруты к домикам',path([bend],{items:[house(580,113)]}),path([longBend],{items:[house(580,157)]})),title:'Перекрёсток волшебных троп'}],
  ['Проводить линии между ориентирами в показанном порядке.',[
    scene('Две точки встречаются','Луми нашёл два огонька. Начни с выделенной точки и проведи линию к другой.',dots(point(100,210),point(540,210))),
    scene('Третья точка','Дойди от первого огонька до второго, затем поверни к третьему.',dots(point(112,314),point(320,108),point(530,314))),
    scene('Точки превращаются в флажок','Соедини три угла и вернись к первой точке. Получится треугольник.',dots(point(320,66),point(524,322),point(116,322),point(320,66))),
  ],task('Соедини две точки прямой линией',dots(point(91,211),point(550,211))),
  task('Соедини три точки в показанном порядке',dots(point(96,291),point(299,106),point(533,235))),
  task('Восстанови треугольный контур',dots(point(322,73),point(506,342),point(132,342),point(322,73))),
  task('Соедини точки так, чтобы получился домик',dots(point(148,185),point(320,65),point(491,185),point(491,354),point(148,354),point(148,185))),
  {...task('Соедини светящиеся звёзды и собери две фигуры',dots(point(121,160),point(318,78),point(520,161),point(318,335),point(121,160)),dots(point(94,300),point(218,135),point(331,302),point(462,114),point(550,286))),title:'Созвездия долины'}],
  ['Проводить длинный маршрут плавно и уметь продолжать после паузы.',[
    scene('Дорожка без спешки','Луми провёл карандаш по прямой тропе. Можно остановиться в любом месте.',path([horizontal(215,75,560)])),
    scene('Тропа поворачивает плавно','Следуй за изгибом дорожки. Если палец оторвался, продолжи от зелёной отметки.',path([softBend])),
    scene('От дома до мастерской','Веди карандаш по части дорожки за раз, пока не доберёшься до конца.',path([longBend],{items:[house(578,158)]})),
  ],task('Проведи непрерывную прямую дорожку',path([horizontal(213,82,560)])),
  task('Соедини домик и цветок по широкой дорожке',path([curve(113,275,525,146,265,271,348,130)],{items:[house(78,280),flower(563,142)]})),
  task('Проведи линию с одним плавным поворотом',path([softBend])),
  task('Пройди графический маршрут с двумя поворотами',path([bend])),
  {...task('Восстанови две тропы до мастерской',path([longBend],{items:[house(580,155)]}),path([curve(76,285,558,240,217,47,434,392)],{items:[house(582,240)],paper:'garden'})),title:'Путешествие через долину'}],
]);
