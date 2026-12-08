const path = (d, fill, stroke = 'none', width = 4) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const dot = (cx, cy, r, fill) => oval(cx, cy, r, r, fill);
const box = (x, y, width, height, fill, rx = 7) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}"/>`;
const blue = '#4576a6', pale = '#e9f4f4', gold = '#e1ae55', cream = '#fff0d4';
const dark = '#344663', wood = '#a77760', jade = '#5db3a3', coral = '#cb776a';
const handle = path('M100 88h38q11 0 11 7t-11 7h-38', 'none', gold, 8);
const wheel = (x) => dot(x,122,15,dark) + dot(x,122,6,pale);
const water = path('M15 139q15-9 30 0t30 0 30 0 30 0 30 0', 'none', jade, 6);
const tallHouse = (top) => box(53,top,74,144-top,blue) + path(`M45 ${top+3} 90 ${top-29} 135 ${top+3}Z`,coral)
  + box(78,114,24,30,wood,3) + [top+11,top+36].filter(y=>y<100).map(y=>box(66,y,15,16,cream,3)+box(100,y,15,16,cream,3)).join('');
const road = (width) => path(`M${90-width} 154 78 39h24l${width-12} 115Z`,'#9b93a5')
  + path('M90 146v-15m0-14v-14m0-14V77m0-14V50','none',cream,4);
const stair = path('M20 143h31v-29h29V86h29V57h29V30h24v114Z',blue);
const arrow = path('M45 77 91 37l46 40m-46-40v80','none',gold,9);
const wingPlane = path('M43 101 86 83l38-39 25 4-20 43-3 15-65 11Z',blue)
 + path('M43 101 83 92l47-41-15 29-8 22-46 15Z',pale);
const wingBird = path('M37 110q18-38 62-55 44-16 60-8-9 22-29 31 16-2 23 3-10 15-35 22 17-3 23 3-15 16-42 23-22 8-54 1z',gold)
 + path('M54 120q35-25 76-55m-52 54 49-27m-26 27 19-9','none',wood,3);
const boat = path('M27 109h125l-22 26H50z',blue) + box(61,76,45,34,cream,4)
 + box(68,86,11,12,dark,2) + box(87,86,11,12,dark,2) + box(97,61,10,19,coral,3) + water;
const star = (x,y) => path(`M${x} ${y-8}l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z`,cream);
const owl = oval(90,115,44,40,'#b48676') + oval(90,119,30,32,'#e6c6a9')
  + oval(53,116,13,28,wood) + oval(127,116,13,28,wood) + oval(64,150,13,6,gold) + oval(115,150,13,6,gold)
  + path('M46 66 44 31 71 46q20-10 38 0l26-15-1 35q4 35-44 39-48-4-44-39Z',wood)
  + oval(73,67,22,23,cream) + oval(108,67,22,23,cream)
  + dot(74,67,11,blue) + dot(105,67,11,blue) + dot(74,67,6,dark) + dot(105,67,6,dark)
  + dot(70,63,3,pale) + dot(102,63,3,pale) + path('M82 78h17l-9 13Z',gold)
  + path('M48 98q42 14 84 0l-4 11q-34 12-73 1ZM108 107h15l4 24-16-5Z',blue);
const lantern = path('M73 40q0-26 17-26t17 26','none',wood,6) + box(56,43,68,99,gold,16)
  + box(67,56,46,73,blue,9) + star(83,79) + star(98,104) + path('M52 142h76l6 10H46Z',wood);

const moss='#72a58c', copper='#c28755';
const chalkboard=box(31,35,118,77,wood)+box(39,44,102,58,'#458776',4)
  +path('M62 145l11-35m47 35-12-35','none',wood,8);
const train=box(27,88,123,36,blue)+box(39,50,53,55,copper)
  +box(47,58,33,26,pale)+box(104,75,35,24,blue)+box(119,56,9,24,wood)
  +wheel(52)+wheel(126);
const beaver=path('M58 123q-49-33-46-2 12 35 45 18Z',wood,dark)
  +oval(90,119,42,37,copper)+oval(92,126,29,25,cream)
  +oval(58,146,17,8,wood)+oval(121,146,17,8,wood)
  +dot(54,44,18,copper)+dot(122,43,18,copper)+dot(54,44,10,wood)+dot(122,43,10,wood)
  +oval(88,68,49,39,copper)+oval(90,83,27,19,cream)
  +dot(71,66,8,dark)+dot(108,66,8,dark)+dot(73,64,3,pale)+dot(110,64,3,pale)
  +oval(90,79,8,5,dark)+box(82,91,16,14,pale,3)+path('M90 93v10','none',wood,2)
  +path('M44 97q44 18 88-1l-6 12q-38 13-75 1ZM110 108h15l5 23-19-3Z',moss);
const workshop=box(33,50,116,94,wood,5)+path('M21 57 90 18l69 39Z',blue)
 +box(43,65,21,32,cream,4)+box(101,83,38,61,dark,5)
 +path('M98 82 75 91v63l23-10z',copper)+path('M81 118h10','none',gold,4)
 +path('M25 146h133','none',moss,6);
const lilac='#9884bd', slate='#586989';
const gramm=oval(90,119,42,38,lilac)+path('M121 133q39 4 35-31','none',lilac,14)
  +oval(68,147,14,9,slate)+oval(108,147,14,9,slate)
  +path('M47 64 44 31 73 47q17-6 34 0l28-16-3 36q11 31-23 42H70q-31-10-23-45Z',lilac)
  +path('M51 40 66 50l-15 12Zm75 0-15 10 15 10Z',coral)
  +oval(70,74,13,16,cream)+oval(108,74,13,16,cream)
  +dot(73,75,7,blue)+dot(105,75,7,blue)+dot(74,76,3,dark)+dot(105,76,3,dark)
  +path('M84 86h12l-6 6Z',coral)+path('M75 98q9 5 15-6 7 11 15 6','none',dark,2)
  +path('M49 103q44 12 82 0l-3 9q-37 12-73-1ZM106 110h18l6 27-16-7Z',gold);
const mapBackdrop=path('M0 128q76-15 180 0v52H0Z','#e7e7c9')
 +path('M33 59v78','none',wood,10)+oval(32,60,27,19,moss)+oval(19,80,15,12,jade)+oval(42,78,18,16,moss)
 +path('M68 83h49m-38 0v44m28-44v44','none',wood,9)
 +path('M131 118h31l-4 19h-24Z',copper)+path('M131 118h31l-5-7h-22Z',gold);
const burgundy='#96556d', honey='#e9b46b';
const aria=oval(98,117,43,33,burgundy)+path('M121 113l51-36-14 40-30 20Z','#976d97')
 +oval(69,78,43,42,'#ba826e')+oval(65,91,29,25,cream)
 +path('M33 76 9 87l27 10Z',gold)+oval(57,74,14,17,cream)+dot(54,73,9,blue)+dot(53,73,5,dark)+dot(56,69,3,pale)
 +path('M84 101q35-2 46 23-38 27-48 5Z','#865f85')+path('M84 148v12m27-14v14','none',copper,6);
const sage='#70a492', peach='#e6a184', amber='#bc8b52';
const mira=oval(90,119,38,38,peach)+oval(63,147,15,8,peach)+oval(110,147,16,8,peach)
 +oval(69,43,13,35,peach)+oval(114,43,13,35,peach)+oval(69,42,7,24,cream)+oval(114,43,7,24,cream)
 +oval(90,82,43,33,peach)+oval(89,96,26,13,cream)+dot(74,82,7,dark)+dot(104,82,7,dark)
 +dot(75,81,2,pale)+dot(106,81,2,pale)+oval(90,93,6,4,burgundy)+path('M61 111q28 10 54 1l9 15h-17l2 15-15-9-18 2-1-12Z',sage);
const oscar=path('M31 118 16 103l15-11-3-18 16 4 5-24 15 11 15-22 13 13 18-12 5 17 20 1-3 16 21 3-10 15 18 10-17 19q-62 26-113-7Z',wood)
 +oval(96,105,47,37,cream)+oval(64,135,13,12,amber)+oval(113,137,13,12,amber)
 +dot(113,94,5,dark)+dot(137,97,5,dark)+oval(144,105,7,5,dark)+oval(74,91,9,10,peach)
 +path('M73 122q32 9 55-1v9q-26 13-55 1Z',sage);
const stori=path('M110 135q46-1 48-38 17 2 17 21-4 36-54 32Z',coral)+oval(87,122,38,33,coral)
 +path('M39 64 43 23l31 26q18-6 34 1l31-25 1 43q12 32-35 45H75q-44-13-36-49Z',coral)
 +path('M47 64q20 13 43 22 22-12 42-22 8 44-42 51-52-7-43-51Z',cream)+dot(68,73,6,dark)+dot(110,73,6,dark)
 +oval(90,91,7,5,dark)+path('M58 110q31 10 69-2v11q-33 10-66 1Z',blue);
const keeper=oval(90,111,51,43,wood)+path('M42 56 39 27l28 13q20-9 43 0l28-13-4 31q9 42-45 44-52-4-47-46Z',amber)
 +oval(70,66,21,21,cream)+oval(109,66,21,21,cream)+dot(73,66,8,dark)+dot(107,66,8,dark)
 +path('M83 76h15l-8 13Z',gold)+path('M42 105q24-9 48 4 22-13 48-4v37q-25-3-48 8-24-11-48-8Z',blue)+path('M90 110v36','none',pale,4);
const fab=oval(92,119,40,36,'#9180ae')+path('M114 126q33-6 43-34 25 39-35 50Z',lilac)
 +path('M64 110 38 93l-14 40 42-6m49-17 26-21 17 42-38-6',blue)
 +oval(87,71,49,39,lilac)+path('M48 51 35 33 54 28l16 21m37-3 15-22 18 12-10 23Z',gold)
 +oval(84,91,35,17,cream)+dot(67,69,8,dark)+dot(105,69,8,dark)+dot(69,68,3,pale)+dot(107,68,3,pale)
 +path('M72 91q13 10 25-2','none',burgundy,4)+path('M59 113q31 9 63 0v11q-31 13-65 0z',gold);
export const art67 = {
  owl67: ['Совёнок Лекс', owl],
  morph67: ['Бобр Морф',beaver],
  gramma67: ['Кошечка Грамма',gramm],
  aria67: ['Соловей Ария',aria],
  mira67: ['Зайчиха Мира',mira],
  stori67: ['Лисёнок Стори',stori],
  archiveKeeper67: ['Филин Архивариус',keeper],
  fabul67: ['Дракончик Фабул',fab],
  airship67: ['Воздушный корабль',oval(89,61,65,33,coral)+path('M35 64h109M86 29v62M55 86l14 36m58-36-17 36','none',gold,5)
   +path('M59 120h64l-12 24H72Z',blue)+path('M75 132h30','none',cream,4)],
  pier67: ['Причал',path('M15 131q25-13 57 0t52 0 42 0v29H15Z',jade)+path('M30 90h119v21H30Zm11 21v40m93-40v40','none',wood,10)+path('M47 101h86','none',gold,4)],
  mitten67: ['Рукавичка',path('M69 135 55 95q-5-14 10-19l16 15-2-42q0-24 23-25 27 0 28 26l-3 85Z',lilac)+box(66,126,64,23,blue,4)+star(102,83)],
  shelter67: ['Навес',path('M27 81 90 40l63 41Z',coral)+path('M40 80v65m100-65v65','none',wood,8)+path('M25 145h130','none',moss,6)],
  bead67: ['Бусины',dot(61,105,19,blue)+dot(95,89,18,lilac)+dot(128,101,17,jade)+dot(55,100,5,pale)+dot(91,83,4,pale)+dot(125,96,4,pale)],
  feather67: ['Пёрышко',path('M45 145q6-75 81-111 34 46-19 87-32 19-62 24Z',pale,blue)+path('M42 153q29-54 75-95m-52 60 43-14m-25-7 11-27','none',blue,4)],

  oscar67: ['Ёжик Оскар',oscar],
  clock67: ['Часы',dot(90,90,54,sage)+dot(90,90,44,cream)+path('M90 59v33l24 15','none',dark,7)+dot(90,90,5,dark)],
  nut67: ['Орех',path('M49 105q-3-34 40-65 41 22 44 64-7 32-43 41-34-4-41-40Z',amber)+path('M91 46q-30 47-5 90m-21-26 19 11 26-14','none',wood,4)],
  grass67: ['Трава',path('M41 128q8-30-14-50 25 6 36 42-7-51 26-75-13 39 3 81 8-47 34-65-6 28-23 67 21-27 46-31-16 20-20 41H40Z',sage)],

  ticket67: ['Театральный билет',path('M29 56h122v26q-17 8 0 16v26H29V98q17-8 0-16Z',honey)+path('M62 65v49','none',burgundy,4)+star(106,90)],
  turtle67: ['Черепаха',oval(85,104,54,30,moss)+oval(139,106,18,16,jade)+dot(145,102,3,dark)
    +oval(50,127,11,8,copper)+oval(107,128,12,8,copper)+path('M53 109q14-31 45-16m-30 11 22 17','none',cream,4)],
  friends67: ['Друзья',dot(64,72,23,honey)+dot(115,72,23,lilac)+path('M36 139q4-37 28-37t28 37m-4 0q4-37 27-37t28 37','none',jade,9)],

  spatialBackdrop67: ['Дерево, стол и открытая коробка',mapBackdrop],
  ribbon67: ['Красная лента',path('M34 65q27-29 57 16 32-52 57-30 20 24-27 44l22 36-32-3-15 22-13-46-34 40-20-19 41-29q-51-6-36-31z',coral)
   +path('M88 87q-32-37-49-18 17 20 37 19m19-2q35-39 49-28-15 27-36 29','none',cream,4)],
  blueflower67: ['Синий цветок',path('M90 151q-4-40 0-79','none',jade,9)+oval(108,119,22,10,moss)
   +[0,60,120,180,240,300].map(angle=>`<g transform="rotate(${angle} 90 66)">${oval(90,41,17,26,blue)}</g>`).join('')+dot(90,67,13,gold)],
  orange67: ['Апельсин',dot(90,93,42,'#e69a4c')+oval(100,50,21,8,moss)+oval(73,76,11,7,gold)],
  stocking67: ['Чулок',path('M56 24h48l-2 86 31 24q13 24-10 26H54Z',lilac)+path('M57 37h43','none',cream,6)],
  puddle67: ['Лужа',oval(90,112,65,21,'#96c4d2')+oval(90,113,45,11,pale)+oval(90,114,30,6,blue)],

  workshopDoor67: ['Открытая дверь мастерской',workshop],
  engine67: ['Поезд',train],
  board67: ['Школьная доска',chalkboard],
  brick67: ['Кирпич',box(33,56,114,70,coral)+path('M34 79h112m-68-22v22m35 0v45','none',wood,4)],
  glassy67: ['Стеклянная ваза',path('M64 34h54l-14 40q29 23 23 66-39 16-75 0-5-42 24-66Z','#a2d0db',blue)+path('M78 83q-17 22-13 48','none',pale,5)],
  helmet67: ['Строительная каска',path('M34 113q6-65 57-65t57 65Z',gold)+box(21,105,141,16,copper,5)+path('M83 47q-16 24-14 56','none',cream,5)],
  shovel67: ['Лопата',path('M106 36 83 105','none',wood,10)+path('M99 35l8-15 17 7-10 15Z',copper)+path('M61 91l34 11-2 27q-11 20-30 20-15-16-9-33z',blue)],
  sapling67: ['Молодое дерево',path('M90 150V56','none',wood,8)+oval(75,70,23,16,moss)+oval(105,50,23,16,jade)+oval(115,86,24,13,moss)],
  snowball67: ['Снежинка',path('M90 26v126m-54-94 108 62M37 121l107-62m-67-36 13 14 14-14m-27 123 13-14 14 14','none',blue,7)],
  driver67: ['Руль автомобиля',dot(90,90,52,dark)+dot(90,90,39,pale)+path('M47 64l43 27 42-27M90 91v50','none',dark,12)+dot(90,90,13,blue)],
  squeezed67: ['Стакан сока',path('M50 52h80l-9 93H59z','#b5dbe2',blue)+path('M58 81h64l-7 54H65Z',gold)+path('M101 90l15-60 25-11','none',coral,6)],
  river67: ['Река',path('M-3 115q62-58 105-33t82-26v71q-53 54-91 22t-94 8Z',blue)
    +path('M15 128q61-42 84-24t61-2','none',pale,5)],

  lantern67: ['Фонарь со звёздами', lantern],
  hammer67: ['Молоток', path('M74 144l32-81','none',wood,17)+box(63,38,86,36,dark)],
  saw67: ['Пила', path('M27 106 120 58l16 31-86 48 1-9-9 2 1-9-9 2 1-9-7 1Z',blue)+path('M113 61l25-13q24-9 25 14-1 18-27 28z',gold)],
  bus67: ['Автобус',box(16,54,149,67,gold,13)+[33,64,95,126].map(x=>box(x,64,24,26,pale,4)).join('')+wheel(45)+wheel(135)],
  plane67: ['Самолёт',path('M20 91h99q31 0 46 12-19 18-49 14H47z',pale,dark)+path('M64 103 119 35l23 3-43 70z',blue)+path('M28 94 18 67h15l22 33z',gold)],
  ship67: ['Корабль',boat],
  bow67: ['Нос корабля',boat+path('M157 79l-9 23','none',coral,5)+path('M139 92l8 13 13-7','none',coral,5)],
  birdwing67: ['Крыло птицы',wingBird],
  planewing67: ['Крыло самолёта',wingPlane],
  pen67: ['Ручка для письма',path('M48 119 127 43l18 17-75 79-31 10z',blue)+path('M48 119l22 20-31 10Z',gold)+path('M120 45l20-15 18 18-13 12z',jade)],
  doorhandle67: ['Ручка двери',box(46,27,105,130,wood,2)+box(59,38,79,107,'#b67c62',4)+handle],
  opendoor67: ['Открытая дверь',box(40,25,109,128,dark,3)+path('M42 25l76 17v117L42 147Z',wood)+path('M91 96h16','none',gold,7)],
  cuphandle67: ['Ручка чашки',path('M111 67q48-10 49 17 2 24-46 28','none',gold,12)+path('M35 64h86l-5 53q-39 34-75 0Z',jade)+oval(78,64,43,12,cream)+oval(78,65,35,7,wood)],
  fountain67: ['Фонтан',oval(89,131,69,26,blue)+oval(89,126,56,15,pale)+path('M89 119V57m0 12q-19-20-39 21m39-21q19-20 38 21','none',jade,7)],
  high67: ['Высокий дом',tallHouse(46)],
  low67: ['Низкий дом',tallHouse(93)],
  wide67: ['Широкая дорога',road(71)],
  narrow67: ['Узкая дорожка',road(27)],
  stairs67: ['Лестница вверх',stair+arrow],
  down67: ['Лестница вниз',stair+`<g transform="rotate(180 91 77)">${arrow}</g>`],
  whiteflower67: ['Белый цветок',path('M87 145q0-36 4-59','none',jade,8)+path('M87 133q-33-2-41-23 31-1 41 23Z',jade)+[0,60,120,180,240,300].map(angle=>`<g transform="rotate(${angle} 90 66)">${oval(90,40,16,24,pale)}</g>`).join('')+dot(90,66,15,gold)],
};

export const rewardArt = {
  medal: box(67,14,47,83,blue,7) + path('M67 58 47 108l26-8 18 11 17-52m6 0 20 50-26-8-17 10-17-52',blue)
    + dot(90,112,46,gold) + oval(90,112,37,37,'#f1c971') + star(90,112),
  seal: dot(90,90,66,'#c38c41') + dot(90,90,54,gold) + dot(90,90,44,blue)
    + path('M57 71q18-8 33 4 15-12 33-4v34q-18-5-33 5-15-11-33-5Z',cream)
    +path('M90 75v35','none',wood,3),
};

export const factoryRewardArt = {
  medal: box(67,14,47,83,moss,7)+path('M72 57 48 109l25-9 17 11 19-52m5 0 20 50-26-8-17 10-17-52',moss)
    +dot(90,113,46,gold)+dot(90,113,35,copper)+path('M69 114l15 15 28-31','none',cream,8),
  seal: dot(90,90,66,copper)+dot(90,90,55,gold)+dot(90,90,44,moss)
    +path('M65 104h50M90 67v38m-16-23 16-16 16 16','none',cream,9),
};

export const grammarRewardArt = {
 medal: box(67,14,47,83,lilac,7)+path('M72 57 48 109l25-9 17 11 19-52m5 0 20 50-26-8-17 10-17-52',lilac)
  +dot(90,113,46,gold)+dot(90,113,35,slate)+path('M67 122v-18h46v18m-23-17v17','none',cream,7),
 seal: dot(90,90,66,lilac)+dot(90,90,54,gold)+dot(90,90,44,slate)
  +path('M62 105h56M66 103V76q24-18 48 0v27M90 69v35','none',cream,7),
};

export const theatreRewardArt={
 medal:box(67,14,47,83,burgundy,7)+dot(90,113,47,gold)+dot(90,113,35,burgundy)+path('M65 107h10l23-12v30l-23-12H65Zm45-13q16 13 0 26','none',cream,6),
 seal:dot(90,90,66,copper)+dot(90,90,54,gold)+dot(90,90,44,burgundy)
  +path('M67 71q23 7 46 0v15q-4 29-23 32-19-3-23-32Z',cream)+path('M77 92q13 13 26 0','none',burgundy,5),
};

const chapterPrizes=(accent,icons)=>({
 medal:box(67,14,47,83,accent,7)+dot(90,113,47,gold)+dot(90,113,35,accent)+icons(113),
 seal:dot(90,90,66,copper)+dot(90,90,54,gold)+dot(90,90,44,accent)+icons(90),
});
export const dialogueRewardArt=chapterPrizes(sage, y=>path(`M63 ${y-15}h54v29H87l-13 10v-10H63Z`,cream));
export const descriptionRewardArt=chapterPrizes(amber,y=>dot(86,y-3,16,cream)+dot(86,y-3,11,amber)+path(`M99 ${y+9}l14 14`,'none',cream,8));

export const adventureRewardArt=chapterPrizes(coral,y=>path(`M65 ${y-15}h50v31H65Zm8 8 12 7 11-9 11 4`, 'none',cream,6));
export const archiveRewardArt=chapterPrizes(moss,y=>path(`M65 ${y-15}q15-7 25 1 10-8 25-1v29q-15-5-25 2-10-7-25-2Z`,cream));
export const authorRewardArt=chapterPrizes(blue,y=>path(`M68 ${y+15}q4-28 37-36 13 15-12 33Z`,cream));
