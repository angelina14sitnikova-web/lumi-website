import {r,blue,red,yellow,green,shape,scene,task,lesson,moduleLessons} from './builders.js';

const grayCircle=shape('circle','gray'),graySquare=shape('square','gray'),grayTriangle=shape('triangle','gray');
const palette=[red,blue,yellow,green];
const forms=[grayCircle,graySquare,grayTriangle,shape('oval','gray')];
const playroom=['car','ball','doll','bear'];
const orchard=['apple','pear','plum','banana'];
function weave(seed,items,changes,prompt,locate=false){
 const length=Math.max(seed.length*2,...changes.map(([pos])=>pos))+1;
 const row=Array.from({length},(_,i)=>seed[i%seed.length]);
 return r('pattern',prompt,{seed,items,rule:'image',row,locate,slots:changes.map(([position,bad])=>({position,bad})),
  hintText:'Переведи взгляд на образец. Найди в повторяющемся блоке место для этой карточки.'});
}
const tail=(seed,choices,count=1)=>weave(seed,choices,Array.from({length:count},(_,i)=>[seed.length*2+i]),'Посмотри на два повторения. Продолжи узор.');
const gap=(seed,choices,...positions)=>weave(seed,choices,positions.map(pos=>[pos]),'Сравни с образцом и вставь недостающие карточки.');
const repair=(seed,choices,...changes)=>weave(seed,choices,changes,'Найди место, где узор изменился. Замени карточку.',true);
const create=(items,title)=>r('weave','Выбери две разные карточки, затем повтори свой блок два раза.',{items,repetitions:2,resultLabel:title});
const block=(seed,choices)=>r('patternBlock','Выбери маленький блок, который повторяется в целом узоре.',{seed,options:choices});

const redBlue=[red,blue],yellowGreen=[yellow,green],circleSquare=[grayCircle,graySquare],triCircle=[grayTriangle,grayCircle];
const apples=['apple','pear'],cars=['car','ball'],toyBlock=['doll','doll','bear'];
const colorTail=tail(redBlue,[yellow,red,green]),twoColors=tail(yellowGreen,[red,green,yellow],2);
const shapeTail=tail(circleSquare,[grayCircle,grayTriangle,graySquare]),triangleTail=tail(triCircle,forms);
const carTail=tail(cars,playroom),fruitTail=tail(apples,orchard);
const colorGap=gap(redBlue,palette,2),shapeGap=gap(circleSquare,forms,3),fruitGap=gap(apples,orchard,3);
const colorError=repair(redBlue,palette,[3,yellow]),shapeError=repair(triCircle,forms,[2,graySquare]),toyError=repair(cars,playroom,[1,'doll']);
const triple=tail(toyBlock,['doll','doll','bear','car'],3);
const twoErrors=repair(yellowGreen,[green,yellow,red,blue],[2,red],[5,blue]);
const colored= create(palette,'Ожерелье'),shapes=create(forms,'Ковёр'),toys=create(playroom,'Занавеска');

export const patterns=moduleLessons(3,[
 lesson('Продолжать простое чередование цветов.',[
  scene('На станке две бусины: красная, синяя. За ними можно положить такую же пару.',tail(redBlue,[blue,red])),
  scene('Луми видит две одинаковые пары и восстанавливает цвет в середине.',colorGap),
  scene('Следующая бусина начинает новую пару. Проверим, с чего она начинается.',colorTail),
 ],[
  task('Первая бусина',colorTail),task('Две бусины',twoColors),task('Место в середине',colorGap),
  task('Два окошка',gap(redBlue,[red,blue,green],1,4)),task('Волшебное ожерелье',colored),
 ]),
 lesson('Замечать повторение геометрических форм.',[
  scene('Луми положил серый круг и серый квадрат. У фигур одинаковый цвет.',shapeTail),
  scene('Луми повторяет круг и квадрат и находит недостающую форму.',shapeGap),
  scene('Треугольник и круг образуют новую пару. Луми продолжает узор.',triangleTail),
 ],[
  task('Круг и квадрат',shapeTail),task('Треугольник и круг',triangleTail),task('Фигура в окошке',shapeGap),
  task('Два окошка для фигур',gap(triCircle,forms,1,4)),
  task('Геометрический ковёр',{...tail(circleSquare,[grayCircle,graySquare,grayTriangle,grayCircle],3),fabric:'Ковёр'}),
 ]),
 lesson('Находить закономерности из знакомых предметов.',[
  scene('На ленте два раза повторились яблоко и груша. Луми продолжает ряд.',fruitTail),
  scene('За каждой машинкой едет круглый мячик. Луми проверяет порядок.',carTail),
  scene('На новом станке блок из трёх: две куклы и медвежонок. Смотри на обе тройки.',triple),
 ],[
  task('Яблоко и груша',fruitTail),task('Машинка и мяч',carTail),task('Потерянный фрукт',fruitGap),
  task('Три игрушки в блоке',triple),task('Конвейер игрушек',carTail,fruitGap,tail(['doll','bear','bear'],['doll','bear','bear','ball'],3)),
 ]),
 lesson('Находить нарушение и исправлять его по образцу.',[
  scene('Сначала станок работает правильно. Луми сверяет ряд с образцом.',colorTail),
  scene('Одна бусина меняет цвет. Луми сравнивает место с правильным блоком.',colorError),
  scene('Луми вынимает карточку другой формы и ставит нужную.',shapeError),
 ],[
  task('Цвет сбился',colorError),task('Форма сбилась',shapeError),task('Лишняя игрушка',toyError),
  task('Две поломки',twoErrors),task('Ремонт волшебного станка',colorError,shapeError,toyError,twoErrors,repair(apples,orchard,[2,'plum'])),
 ]),
 lesson('Самостоятельно выбирать элементы и повторять блок.',[
  scene('Луми берёт два разных цвета. Их можно выбрать из нескольких бусин.',colored),
  scene('Положив две бусины, Луми повторяет свою пару.',twoColors),
  scene('Так же можно создать узор из двух разных форм.',shapes),
 ],[
  task('Два любимых цвета',colored),task('Две формы',shapes),task('Продолжи свой блок',r('weave','Собери свой блок и повтори его три раза.',{items:palette,repetitions:3,resultLabel:'Шарфик'})),
  task('Две игрушки',toys),task('Дизайнер волшебных тканей',r('weave','Сделай собственный узор для ткани.',{items:[...palette,...forms],repetitions:2,resultLabel:'Ткань',fabrics:['Ковёр','Шарфик','Занавеска']})),
 ]),
 lesson('Продолжать, проверять и создавать разные узоры.',[
  scene('Луми вспоминает, как чередовались две бусины на первом станке.',colorTail),
  scene('Ряд из кругов и квадратов потерял одну фигуру. Луми чинит его.',shapeGap),
  scene('Можно выбрать совсем другие карточки и повторить новую пару.',toys),
 ],[
  task('Цветовая лента',twoColors),task('Потерянная фигура',shapeGap),task('Перепутанные предметы',toyError),
  task('Найди повторяющийся блок',block(apples,[['pear','apple'],apples,['apple','apple']])),
  task('Большая фабрика узоров',colorTail,shapeGap,toyError,{...shapes,resultLabel:'Праздничный ковёр'}),
 ]),
]);
