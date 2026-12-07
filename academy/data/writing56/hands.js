import {define,hand,seq,sort,mosaic} from './kit.js';
const im=(prompt,...moves)=>hand('fingerImitation',prompt,moves);
const patt=(prompt,...moves)=>hand('fingerSequence',prompt,moves);
const pair=(prompt,moves,alternate=false)=>hand('bilateralMovement',prompt,moves,{both:true,alternate});
const keys=(prompt,pattern,count=4)=>seq('fingerSequence',prompt,pattern,count);
const fingers=['greet1','greet2','greet3','greet4'];
const warm=im('Мягко раскрой ладонь и закрой её, словно цветок.','open','fist','open');
const first=im('Коснись указательного пальца большим.','greet1','open');
const both=pair('Мягко раскрой и закрой обе ладони.',['open','fist','open']);
const press=seq('bilateralMovement','Коснись левой части поля, затем правой.',[0,1,0,1],2);
const colors=['rose','blue','gold','mint'];
const pieces=(type,array,key)=>array.map(([color,shape,goal],i)=>[type+(i+1),color+':'+shape,goal??key]);
const colorSort=sort('Разложи виртуальные пуговицы в коробочки такого же цвета.',pieces('button',colors.flatMap(c=>[[c,'button',c],[c,'button',c]])),colors);
const forms=sort('Отправь круглые и квадратные детали в свои отделения.',pieces('shape',[
 ['gold','circle','circle'],['mint','square','square'],['blue','circle','circle'],['rose','square','square'],['mint','circle','circle']]),['circle','square']);
const beads=sort('Размести бусины по размеру.',pieces('bead',[
 ['blue','beadSmall','beadSmall'],['rose','beadLarge','beadLarge'],['mint','beadSmall','beadSmall'],['gold','beadLarge','beadLarge']]),['beadSmall','beadLarge']);
const machine=sort('Вставь детали в углубления подходящей формы.',pieces('gear',[
 ['gold','triangle','triangle'],['blue','gear','gear'],['rose','circle','circle'],['mint','triangle','triangle'],['blue','gear','gear']]),['gear','triangle','circle']);
const A='rose:circle',B='blue:square',C='gold:triangle',D='mint:circle';
const row=mosaic('Выложи четыре детали по образцу.',4,[A,B,C,D]);
const strip=mosaic('Продолжи ряд из двух чередующихся элементов.',6,[A,B,A,B,A,B],[A,B,A,B]);
const small=mosaic('Восстанови мозаику в двух рядах по три клетки.',3,[C,A,C,B,D,B]);
const panel=mosaic('Заполни девять клеток по образцу.',3,[A,B,A,C,D,C,A,B,A]);
const invention=mosaic('Собери декоративное панно из деталей Тоби.',3,[C,B,C,A,D,A,C,B,C],[C,null,C]);
export const hands=define(1,[
 ['Согласовывать движения пальцев.',[
  ['Попробуй мягко соединить большой палец с остальными по очереди.',patt('Пальчики знакомятся',...fingers)],
  ['Раскрой ладошку, затем мягко закрой кисть без напряжения.',warm],
  ['Повтори одной рукой. Потом попробуй другой, если удобно.',pair('По одной руке',['greet1','greet1','open'],true)]],
  [first,patt('Коснись большим пальцем остальных пальцев по очереди.',...fingers),warm,
   keys('Зажги фонарики в показанном порядке.',[0,1,2,3]),
   [patt('Механизм Тоби. Выполни движения указательным и средним пальцами.','greet1','greet2','open'),keys('Запусти механизм касаниями в нужном порядке.',[0,2,1,3])]]],
 ['Повторять короткие последовательности пальчиковых движений.',[
  ['Открытая ладонь и мягкий кулачок образуют пару движений.',patt('Два движения','open','fist')],
  ['Добавим третье движение. Мягкий кулачок можно повторить.',patt('Три движения','fist','open','fist')],
  ['Две одинаковые пары образуют двигательный узор.',patt('Две пары','open','fist','open','fist')]],
  [patt('Повтори: ладошка, кулачок.','open','fist'),patt('Повтори: кулачок, ладошка, кулачок.','fist','open','fist'),
   patt('По очереди соедини большой палец с тремя пальцами.',...fingers.slice(0,3)),keys('Воспроизведи порядок касаний клавиш.',[0,2,3,1]),
   [patt('Пальчиковое пианино. Повтори два мягких захвата.','pinch','open','pinch'),keys('Коснись клавиш по порядку, без спешки.',[2,0,3,1,2])]]],
 ['Согласовывать и чередовать движения обеих рук.',[
  ['Две ладони раскрываются одновременно.',pair('Раскрытые ладони',['fist','open'])],
  ['Обе руки делают одинаковые мягкие движения.',both],
  ['Левая и правая руки могут работать по очереди.',pair('По очереди',['tap','tap','tap','tap'],true)]],
  [pair('Одновременно раскрой обе ладони.',['fist','open']),both,pair('Поочерёдно коснись ладонями стола.',['tap','tap','tap','tap'],true),press,
   seq('bilateralMovement','Двойной механизм. Коснись правой, левой и снова правой части поля.',[1,0,1,0,1],2)]],
 ['Точно размещать виртуальные предметы по форме, цвету и размеру.',[
  ['Пуговица отправляется в коробочку с такой же цветной отметкой.',colorSort],
  ['Форма и размер помогают найти подходящее отделение.',beads],
  ['У каждой детали механизма есть своё углубление.',machine]],
  [colorSort,forms,beads,machine,[sort('Сундук изобретателя. Разложи детали по форме.',pieces('last',[
   ['rose','triangle','triangle'],['blue','square','square'],['gold','triangle','triangle'],['mint','gear','gear'],['mint','square','square'],['rose','gear','gear']]),['gear','square','triangle']),small]]],
 ['Воспроизводить и продолжать мозаику.',[
  ['Ряд деталей читаем слева направо.',row],['Сначала два раза повторяется пара. Дополним ряд той же парой.',strip],
  ['Из двух рядов по три клетки получается мозаичная картинка.',small]],
  [row,strip,small,panel,invention]],
 ['Применять пальчиковые движения и точное размещение деталей.',[
  ['Сначала разогреем ладони мягким движением.',warm],['Покажу, как руки сменяют друг друга.',pair('Две руки',['tap','tap','tap'],true)],
  ['Затем соберём детали по образцу.',invention]],
  [warm,patt('Повтори три движения.','open','greet1','fist'),machine,panel,
   [mosaic('Большое изобретение. Собери корпус волшебного механизма.',3,[B,C,B,D,A,D,B,C,B]),keys('Зажги четыре части собранного механизма.',[3,1,0,2])]]],
]);
