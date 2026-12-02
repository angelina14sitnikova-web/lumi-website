const r=(x,y,w,h,fill,rx=7)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const o=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const p=(d,fill,stroke='none',w=6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const green='#74ad83', pale='#aed3a1', purple='#8f78b9', gold='#e6ac58', cream='#fff2d6', ink='#5d4b68', blue='#5a99ba', brown='#a27455', coral='#d77d79';
const tree=()=>r(82,80,17,75,brown)+o(90,64,43,43,green)+o(56,83,27,27,pale)+o(125,82,27,27,'#88bd8a');
const mini=(f,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${f()}</g>`;
const rabbit=()=>o(69,50,12,34,'#c7abad')+o(108,50,12,34,'#c7abad')+o(69,46,5,21,'#e7b0b5')+o(108,46,5,21,'#e7b0b5')+o(90,123,44,31,'#cfb6b7')+o(89,86,40,34,'#dac2be')+o(75,81,4,5,ink)+o(102,81,4,5,ink)+o(88,93,7,5,coral)+o(74,146,16,8,'#c9a5a7')+o(107,146,16,8,'#c9a5a7');
const cat=()=>o(90,123,40,26,brown)+p('M55 77l4-34 25 20 24-19 20 33v35H55z',gold)+o(76,85,4,5,ink)+o(105,85,4,5,ink)+o(91,97,5,4,coral);
const chair=()=>r(47,30,17,119,brown)+r(63,31,61,58,gold)+r(61,101,77,18,gold)+r(121,113,13,39,brown);
const water=()=>o(90,119,72,35,'#84c1cb')+p('M43 120h54m12-9h32m-91 20h70','none','#cbebdb',4);
const book=()=>r(42,37,97,111,purple,6)+r(50,47,83,92,'#c496ca',4)+r(61,105,14,31,gold,2)+p('M87 71h39m-39 14h25','none',cream,4);
const flower=()=>p('M91 102v52m2-18-25-16m25 21 24-25','none',green,7)+o(91,79,22,22,gold)+Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60} 91 79)">${o(91,52,10,19,coral)}</g>`).join('');
const leaf=()=>p('M46 129Q18 51 142 44 166 144 46 129z',green)+p('M40 143l74-68','none',pale);
const bench=()=>r(32,71,116,22,gold)+r(30,99,124,16,brown)+r(44,110,12,41,brown)+r(124,110,12,41,brown);
const scene=(sky='#d9e8ef',ground='#c5d5a5')=>r(7,22,166,135,sky,21)+r(7,113,166,44,ground,9);
const stage=()=>r(14,32,151,117,'#f4dfb9')+p('M19 36h48q-7 58-48 83zm142 0h-48q7 58 48 83z',coral)+r(21,133,138,10,brown);
const vase=()=>p('M64 39h53c-12 30 33 49 25 80-7 30-97 32-103 2-6-29 30-46 25-82z','#86bdbb',blue,3)+p('M64 87q13-9 24-6m-20 18h20','none','#d5eee3',4);
const star=()=>p('M90 24l16 42 46 5-35 30 12 41-39-22-39 22 12-41-35-30 46-5z',gold);
export const art56={
 rabbit:['Заяц',rabbit], squirrel:['Белка',()=>p('M116 132q49-4 49-46 0-48-34-44-31 6-17 35 33 5 7 31z','#c58456')+o(87,120,31,32,'#d59462')+o(70,80,32,25,'#d59462')+p('M54 68l-2-29 18 21 15-16 6 22z','#bb744b')+o(59,79,4,4,ink)+o(49,87,5,4,brown)],
 goat:['Коза',()=>o(96,110,54,30,'#d6c6b3')+p('M62 91v64m38-50v50m27-49v47','none','#a98877',11)+o(52,69,29,25,'#ded1bb')+p('M34 59 29 32m25 26 13-27m-25 55 5 20','none',brown,6)+o(46,66,4,4,ink)],
 braid:['Коса',()=>o(74,50,32,27,'#9b6144')+[0,1,2,3].map(i=>o(83+i%2*13,66+i*21,18,14,i%2?brown:'#b07954')).join('')+r(76,133,34,11,coral,3)+p('M81 143l-7 20h39l-9-20z',brown)],
 tree:['Дерево',tree], 'tree-pack':['Деревья',()=>mini(tree,2,31,.54)+mini(tree,69,15,.62)], 'chair-pack':['Стулья',()=>mini(chair,0,20,.62)+mini(chair,78,27,.56)], 'cat-pack':['Коты',()=>mini(cat,0,24,.62)+mini(cat,75,27,.58)],
 forest:['Лес',()=>scene('#d8e6e2')+mini(tree,0,35,.68)+mini(tree,62,20,.75)], garden:['Сад',()=>scene()+mini(tree,3,33,.66)+mini(flower,80,65,.55)+mini(flower,121,59,.55)],
 pond:['Пруд',()=>scene()+water()+p('M36 135v-22m99 21v-25','none',green,5)], sky:['Небо',()=>scene('#a3d4e5','#d1e5b3')+o(103,64,38,12,'#fffaf0')+o(87,54,20,19,'#fffaf0')],
 long:['Длинная полоска',()=>r(17,78,147,22,blue,9)], short:['Короткая полоска',()=>r(52,77,78,22,coral,9)], night:['Ночь',()=>r(15,27,150,129,'#454e7a',19)+p('M110 46Q65 41 63 75q-2 37 39 40-28-39 8-69z',cream)+o(120,105,5,5,gold)+o(134,58,4,4,gold)],
 bell:['Колокольчик',()=>p('M46 117h89q-19-20-19-45 0-31-26-31t-27 31q0 26-17 45z',gold)+o(90,120,18,8,brown)+o(90,129,7,7,coral)], boat:['Лодка',()=>water()+p('M24 111h137l-22 33H50z',brown)+p('M87 38v72H52z',cream)+p('M96 45l42 48H96z',coral)],
 gift:['Подарок',()=>r(39,70,102,72,coral)+r(35,63,111,19,'#eaa4a0')+r(83,61,14,82,gold)+p('M88 64q-52-12-29-30 15-11 29 30 14-44 36-26 13 12-36 26','none',gold,9)],
 link:['Связь',()=>p('M68 97 48 116q-25 20-40-3t12-42l28-28q21-20 43 2m4 38 29-29q23-19 39 4t-4 40l-27 29q-21 19-43-1M59 83l60-31','none',blue,10)],
 split:['Различие',()=>p('M49 66h78M49 108h78m-58 37 39-115','none',purple,12)],
 'volume-book':['Том книги',()=>book()+p('M103 101V72m-20 0h40','none',ink,5)],
 letter:['Письмо',()=>r(25,49,131,84,cream)+p('M31 57l59 42 59-42m-114 68 35-33m78 33-35-33','none',gold,5)],
 picture:['Картина',()=>r(20,33,139,112,brown)+r(29,42,121,94,cream)+p('M34 128l39-51 26 29 18-21 30 43z',green)+o(114,66,11,11,gold)],
 crown:['Корона',()=>p('M38 118 26 57l39 26 24-42 26 42 39-26-12 61z',gold,brown,3)+o(90,105,11,10,coral)],
 castle:['Замок',()=>r(37,71,106,77,'#91a7ca')+r(24,56,30,94,blue)+r(127,56,30,94,blue)+p('M19 58 39 27 59 58zm103 0 20-31 20 31z',purple)+r(78,106,25,42,brown)],
 cake:['Пирог',()=>o(90,110,62,28,brown)+o(90,98,63,26,gold)+p('M45 99l79-13m-51-9 47 35','none','#fae2ad',5)],
 child:['Ребёнок',()=>o(90,61,33,37,'#e8b88b')+r(64,92,55,49,blue,14)+p('M65 70q-10-47 20-45 35-13 39 43-16-16-37-15z',brown)+o(75,65,4,4,ink)+o(103,65,4,4,ink)],
 school:['Школа',()=>r(24,55,132,95,'#dca66d')+p('M18 55l71-35 72 35z',coral)+r(78,100,23,48,brown)+r(37,72,27,23,blue)+r(116,72,27,23,blue)],
 stairs:['Лестница',()=>p('M25 143h39v-25h33V93h24V68h28V43','none',brown,14)],
 sled:['Сани',()=>p('M34 119h108q13-1 13-16m-116 8V76m74 40V76M30 74h105','none',brown,10)],
 'bread-box':['Хлебница',()=>r(30,80,121,53,brown)+p('M33 81Q42 36 123 49l24 31z',gold)+r(73,71,35,10,cream)],
 sugar:['Сахар',()=>r(54,73,54,54,'#eee8df')+p('M54 73l25-19h52l-23 19-1 54 24-17V54','none','#c4b8ac',4)],
 salt:['Соль',()=>vase()+o(90,45,21,8,'#fcf9ef')], 'sugar-bowl':['Сахарница',()=>vase()+o(90,48,42,10,gold)+o(90,35,10,6,brown)],
 'soap-dish':['Мыльница',()=>o(90,105,66,21,blue)+r(56,73,68,31,coral,16)],
 snow:['Снег',()=>o(82,123,68,20,'#d3eaf3')+p('M90 33v74m-34-57 68 41m-68 0 68-41','none',blue,5)],
 wet:['Мокрое',()=>p('M89 33q-49 61-40 81 10 29 40 29t40-29q8-20-40-81z',blue)],
 wind:['Ветер',()=>p('M23 67h99q33-22 3-29M35 90h106q40 27-9 30m-107-5h69','none',blue,7)],
 'toy-car':['Игрушечная машина',()=>r(31,83,116,41,coral)+p('M49 82l20-33h47l21 32z',blue)+o(57,125,13,13,ink)+o(122,125,13,13,ink)],
 star:['Звезда',star], vase:['Ваза',vase], leaf:['Лист',leaf], bench:['Скамейка',bench], stage:['Сцена',stage], 'garden-flower':['Цветок',flower], frame:['Рама',()=>r(20,33,139,112,gold)+r(32,45,114,89,cream)],
};
