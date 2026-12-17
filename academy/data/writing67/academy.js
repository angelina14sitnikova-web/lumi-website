import {box,gridLayout,halves,mirror,oval,poly,row,travel,triangle} from '../../writing67/paths.js';
import {cells,dict,free,gridFree,half,hatch,moduleLessons,motion,pattern,repeat,route,steps,trace,zone} from './build.js';
import {crossMatrix,heartMatrix,stepsMatrix} from './grids.js';

const lined=(prompt,elements,options={})=>pattern(prompt,elements,{lined:true,...options});
const circles=lined('Расположи четыре кружка внутри одной строки.',repeat(['circle'],4),{copy:true});
const columns=lined('Нарисуй три линии между верхней и нижней границами.',repeat(['bar'],3),{scale:1.13});
const notebooks=trace('Заполни две короткие строки разными элементами по образцу.',[
  ...row(['oval','oval','oval'],{y:120,scale:.77}),...row(['bar','hook','bar','hook'],{y:306,scale:.75})
],{copy:true,guide:false,lines:[68,171,253,357],sample:[
  ...row(['oval','oval','oval'],{y:120,scale:.77}),...row(['bar','hook','bar','hook'],{y:306,scale:.75}),
]});
const copy=(prompt,paths,options={})=>trace(prompt,paths,{guide:false,sample:paths,tolerance:25,...options});
const shapeSet=[oval(128,215,73,73),box(244,152,130,130),triangle(412,147,148,136)];
const houseGrid={cols:8,rows:6};
const houseLayout=gridLayout(8,6,true);
const onGrid=(...pairs)=>pairs.map(([x,y])=>houseLayout.at(x,y));
const houseContour=copy('Нарисуй по клеткам домик из квадрата и крыши.',
 [onGrid([2,3],[2,6],[5,6],[5,3],[2,3]),onGrid([2,3],[3.5,1.5],[5,3])],{grid:houseGrid});
const command=(prompt,start,instructions,dictation=false)=>dict(prompt,start,instructions,{cols:7,rows:6,dictation});
const longDict=command('Выполни восемь графических команд.',[2,1],'R2 D R D2 L D L2 U4',true);
const closed=command('Выполни шесть команд. Начни с золотой точки.',[2,1],'R3 D2 L D2 L2 U4',true);
const patternGold=lined('По образцу нарисуй три повтора: палочка, дуга, овал.',repeat(['bar','arc','oval'],3),{copy:true});
const wing=halves.butterfly;
const pictureTask=steps('Картина великого мастера',
 trace('Обведи контур левых крыльев бабочки.',wing,{axis:true}),
 half('Дорисуй правые крылья бабочки.','butterfly'),
 hatch('На верхних крыльях сделай наклонные штрихи, на нижних — вертикальные.',
   zone(wing[0],-42,4),zone(mirror(wing[0]),-42,4),zone(wing[1],90,4),zone(mirror(wing[1]),90,4)));
const last={...steps('Последняя страница',
 lined('Скопируй три элемента: палочку, овал и петлю.',['bar','oval','loop'],{copy:true}),
 lined('Продолжи этот короткий орнамент.',['arc','bar','arc','bar','arc','bar'],{prefix:2}),
 cells('Восстанови рисунок из цветных клеток.',['..Y..','.YBY.','YBBBY','.YBY.','..Y..']),
 free('Придумай оформление страницы. Добавь свои узоры или рисунки.',{given:[box(48,40,544,347)],region:box(48,40,544,347)})),page:true};
const demo=(a,b,c)=>[motion(a[0],a[1]),motion(b[0],b[1]),motion(c[0],c[1])];

export const academy=moduleLessons(7,[
 [demo(['Откроем тетрадь мастера. Здесь две широкие строки.',{...notebooks,lesson:'outline'}],
   ['У каждой строки есть верхняя и нижняя границы.',{...columns,lesson:'outline'}],
   ['Разместим элементы слева направо так, чтобы у всех было место.',circles]),
  [circles,columns,lined('Воспроизведи ряд одинаковых овалов.',repeat(['oval'],4),{copy:true}),
   lined('Продолжи палочки и крючки, оставляя промежутки.',repeat(['bar','hook'],4),{prefix:4}),notebooks]],
 [demo(['На листе есть верх, низ, левая и правая сторона.',cells('Края листа',['Y..B','....','....','G..P'])],
   ['Отметим две клетки в противоположных углах.',cells('Клетки по углам',['G...','....','....','...B'])],
   ['Из соседних клеток можно составить фигуру.',cells('Клетки рядом',['.G.','GGG','.G.'])]),
  [cells('Закрась верхнюю левую клетку.', ['B...','....','....','....'],{sample:false}),
   cells('Поставь точку в нижнюю правую клетку.', ['....','....','....','...d'],{sample:false}),
   cells('Воспроизведи пять цветных клеток по образцу.', ['G.Y.','....','...B','P..R']),
   command('Нарисуй квадрат со стороной две клетки.',[2,1],'R2 D2 L2 U2'),
   cells('Размести элементы в указанных группах клеток.', ['oo....','oo....','..qq..','..qq..','....**','....**'])]],
 [demo(['Сначала рассмотрим три фигуры целиком.',{...copy('Композиция',shapeSet),lesson:'outline',given:shapeSet}],
   ['Посмотрим на составные части: круг, квадрат и треугольник.',trace('Части',shapeSet,{colored:true})],
   ['Скопируем части, сравнивая их размеры и места.',copy('Копирование',shapeSet)]
  ),
  [copy('Скопируй комбинацию из трёх линий.',[poly([100,300],[100,122]),poly([222,300],[387,300]),poly([454,300],[530,125])]),
   copy('Повтори круг, квадрат и треугольник.',shapeSet),
   {...houseContour,prompt:'Скопируй домик, расположенный на клетчатом поле.'},
   lined('Воспроизведи короткий орнамент из шести элементов.',repeat(['oval','arc','bar'],2),{copy:true}),
   copy('Скопируй пять фигур, сохраняя их примерный размер и расположение.',[
     oval(144,112,54,49),box(252,64,106,99),triangle(427,64,121,99),oval(237,314,79,43),box(390,267,123,86),
   ])]],
 [demo(['Отметим точку, где начинается рисунок.',{...command('Старт',[2,2],'R2 D L2'),lesson:'start'}],
   ['Выполним стрелки по порядку, считая каждую клетку.',command('Вверх, вправо, вниз',[2,4],'U2 R3 D2')],
   ['Сравним конечную точку с начальной. Контур замкнулся.',longDict]),
  [command('Две клетки вправо, одна вниз, две влево.',[2,2],'R2 D L2'),
   command('Две вверх, три вправо, две вниз.',[2,4],'U2 R3 D2'),
   command('Нарисуй квадрат: три вправо, три вниз, три влево, три вверх.',[2,1],'R3 D3 L3 U3'),
   command('Нарисуй ступеньки: две вправо, две вверх, две вправо и две вверх.',[1,5],'R2 U2 R2 U2'),longDict]],
 [demo(['Сначала соберём рисунок из двух рядов цветных клеток.',cells('Пиксельный рисунок',crossMatrix)],
   ['По пересечениям сетки тоже можно рисовать. Так появляются стены и крыша.',houseContour],
   ['Картинка может соединять и цветные клетки, и линии.',{...cells('Клетки и контур',heartMatrix),lesson:'line'}]),
  [cells('Воспроизведи цветной крест из пяти клеток.',crossMatrix),
   cells('Скопируй пиксельное сердце на поле 7×7.',heartMatrix),houseContour,
   cells('Воспроизведи ступенчатый орнамент.',stepsMatrix),
   steps('Создай свой рисунок на поле 8×8. Используй цветные клетки и линии.',
    gridFree('Закрась выбранные клетки своим узором.',8,8),
    free('Добавь линии поверх своего цветного рисунка.',{min:2,grid:{cols:8,rows:8},carryGrid:true}))]],
 [demo(['Перед нами шесть восстановленных страниц. Вспомним наше путешествие.',{type:'story',story:'pages'}],
   ['Ловкие пальчики, линии, клетки, узоры, контуры и волшебные символы помогли нам.',{type:'story',story:'skills'}],
   ['Откроем рабочую тетрадь. Нас ждут пять заданий и последняя страница.',{type:'story',story:'workbook'}]),
  [route('Волшебная дорожка. Проведи карандаш по прямой, наклонной, двум дугам, петле и волне.',travel.mixed,{actor:'pencil',pagePart:true}),
   closed,patternGold,pictureTask,last]],
]);
