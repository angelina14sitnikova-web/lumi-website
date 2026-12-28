import {art,E,R,P,Z,star} from './shapes.js';

export const place=(id,x,y,s,angle=0)=>({id,x,y,s,angle});
const o=place;
const apple='M47 25C21 9 10 30 12 49C14 79 30 93 47 83Q52 80 59 84C79 92 94 60 88 39C82 18 65 19 47 25Z';
const bunnyHead=E(50,49,32,28);
const catHead='M17 53L19 17L36 33Q50 27 64 33L82 17L85 54Q84 81 50 84Q17 81 17 53Z';
const raw=(...paths)=>paths.map(d=>({d,c:'#f6cfae'}));
Object.assign(art,{
 apple:[...raw(apple,'M47 24Q44 13 52 6','M49 18Q68 1 77 13Q68 28 49 18Z')],
 bunny:[...raw(E(50,76,23,21),E(35,25,9,24),E(65,25,9,24),bunnyHead,E(39,48,3),E(61,48,3),'M45 59Q50 65 55 59',E(34,90,13,6),E(66,90,13,6))],
 cat:[...raw(E(47,76,24,20),catHead,E(39,52,4),E(61,52,4),Z([46,62],[54,62],[50,66]),'M69 84Q99 82 90 61')],
 fox:[...raw(E(51,77,23,19),catHead,Z([21,55],[51,78],[79,55],[66,76],[37,76]),E(36,51,3),E(66,51,3),E(51,68,5),'M69 81Q89 61 98 68Q97 92 72 92Z')],
 turtle:[...raw(E(26,34,11,9),E(25,65,11,9),E(60,31,11,9),E(60,67,11,9),E(83,49,14,11),E(88,46,2),E(46,49,29,23),Z([34,39],[46,32],[58,39],[58,56],[45,65],[34,56]))],
 house:[...raw(R(18,42,65,49),Z([9,43],[50,8],[91,43]),R(27,51,15,17),R(58,51,15,17),R(44,68,16,23))],
 castle:[...raw(R(18,52,64,43),R(39,26,22,55),R(10,38,19,57),R(71,38,19,57),Z([36,26],[50,8],[64,26]),Z([7,38],[20,20],[33,38]),Z([68,38],[81,20],[94,38]),'M42 95V79A8 8 0 0 1 58 79V95Z',E(50,40,4,8),R(16,54,7,13),R(77,54,7,13),'M50 8V0L66 3L50 7')],
 cake:[...raw(R(22,51,56,35),R(32,32,36,19),'M22 58Q31 74 40 60Q50 74 60 60Q70 72 78 58',R(45,18,10,14),'M50 18Q40 13 50 2Q60 13 50 18Z',E(28,78,3),E(43,78,3),E(58,78,3),E(72,78,3))],
 boat:[...raw(Z([8,66],[91,66],[75,86],[23,86]),'M49 66V12',Z([52,15],[84,59],[52,59]),Z([45,31],[20,59],[45,59]),E(65,75,3),E(49,75,3),E(34,75,3),'M7 92Q17 83 27 92T47 92T67 92T87 92')],
 basket:[...raw('M9 49H90L80 86H21Z','M22 49Q24 10 49 10Q75 10 78 49','M14 61H85M17 73H82M33 51L36 84M49 51V85M64 51L62 84')],
 book:[...raw('M50 26Q25 12 8 20V77Q30 69 50 84Q70 69 92 77V20Q64 12 50 26Z','M50 26V83M15 36Q32 31 44 43M15 50Q32 46 44 56M56 42Q70 31 85 36M56 56Q72 44 85 49')],
 owl:[...raw(E(50,58,27,34),Z([21,36],[23,11],[41,24],[60,24],[79,11],[80,37],[50,54]),E(35,36,10),E(65,36,10),E(36,36,4),E(64,36,4),Z([44,47],[56,47],[50,59]),'M22 56Q9 62 20 85Q30 79 33 60M78 56Q91 62 80 85Q70 79 67 60M40 89L34 97M59 89L66 97M36 72Q42 80 48 72Q55 80 63 72')],
 unicorn:[...raw(E(55,74,25,17),'M26 50Q11 46 21 32L35 25Q48 16 62 28L72 69Q53 76 41 59Q30 64 23 58Z',Z([48,26],[43,8],[56,23]),Z([37,26],[30,6],[45,23]),'M57 25Q77 23 83 48Q88 62 76 74L67 48Z',E(39,41,4),'M23 51Q32 54 38 51M45 87L45 98M64 88L64 98',star(75,18,8))],
 dragonFull:[...raw(E(53,66,31,23),'M70 73Q83 81 94 52Q103 83 74 92Z',E(39,34,26,21),'M37 45Q14 53 12 41Q14 34 36 33Z',E(30,34,4),Z([24,17],[23,5],[34,15]),Z([50,15],[60,5],[60,22]),'M44 58Q48 33 83 36Q69 43 75 54Q61 48 56 66Z',E(35,87,11,7),E(62,88,11,7),'M46 69Q50 76 54 69Q58 76 62 69')],
 bareTree:[...raw('M37 91L43 62L34 51L22 44L14 28L20 26L31 40L44 45L43 19L49 12L55 39L65 32L78 25L83 31L71 43L57 56L63 91Z')],
 city:[...raw(R(7,48,23,43),R(31,24,28,67),R(59,42,34,49),Z([32,23],[45,5],[58,23]),R(15,54,8,7),R(39,32,11,9),R(39,48,11,9),R(39,66,11,9),R(67,49,16,9),R(67,66,16,9))],
 island:[...raw('M5 64C13 53 28 57 36 37Q57 18 68 42Q75 53 91 56Q101 71 83 76Q51 91 28 79Q10 79 5 64Z')],
});
const terrain=[o('waves',311,367,410),o('cloud',76,59,105),o('cloud',532,65,119)];
const simple=id=>[o(id,320,214,317)];
const spread=(ids,y=225,size=130)=>ids.map((id,i)=>o(id,68+i*(504/(ids.length-1||1)),y+(i%2?34:-12),size));
const stars=[o('star',85,84,66),o('star',182,45,38),o('star',475,54,59),o('star',562,148,49),o('star',131,355,49),o('star',523,348,49)];
export const coloring=[
 simple('lumi'),[o('sun',372,153,220),o('cloud',242,245,245)],simple('balloon'),simple('apple'),simple('butterfly'),simple('fish'),simple('flower'),simple('rainbow'),
 [o('lumi',301,204,250),o('flower',89,301,112),o('flower',523,296,125),o('butterfly',484,85,96),o('grass',34,373,63),o('grass',595,373,71)],
 [o('cat',291,200,280),o('planet',486,321,103),o('leaf',123,341,59)],
 [o('bunny',320,192,292),o('flower',96,331,105),o('butterfly',522,107,94)],
 [o('house',320,204,282),o('tree',109,249,139),o('sun',544,95,113)],
 [...spread(['train','wagon','wagon'],241,185),o('cloud',431,104,144),o('sun',111,83,104)],
 [o('basket',321,278,236),o('apple',262,142,116),o('berry',356,125,94),o('leaf',443,162,94)],
 [o('turtle',320,228,285),o('shell',120,316,106),o('waves',321,85,332)],
 [o('mushroom',317,210,270),o('leaf',113,330,99),o('star',514,111,85)],
 [...stars,o('lumi',280,226,240),o('rocket',483,208,156),o('planet',87,220,128),o('moon',369,62,83)],
 [o('fish',346,176,154),o('turtle',162,241,172),o('fish',526,241,116),o('shell',318,339,110),o('grass',531,344,120),o('grass',59,344,98),o('waves',314,65,335)],
 [o('tree',115,146,209),o('owl',130,93,105),o('fox',311,270,189),o('bunny',505,242,202),o('mushroom',109,339,105),o('leaf',536,376,62)],
 [o('castle',320,207,285),o('cloud',135,83,139),o('moon',530,70,95),o('tree',119,270,137),o('flower',527,339,109)],
 [o('cake',319,213,289),o('balloon',105,127,164),o('balloon',525,128,168),o('bow',505,337,111),o('star',139,337,83)],
 [o('flower',320,237,192),o('butterfly',158,115,140),o('butterfly',490,123,128),o('flower',94,335,106),o('flower',531,335,114),o('bee',317,61,73)],
 [...terrain,o('boat',318,215,318),o('shell',522,325,91),o('fish',112,322,90)],
 [o('house',120,232,175),o('house',333,204,202),o('house',548,234,147),o('tree',444,280,98),...spread(['snow','snow','snow','star'],73,68),o('waves',325,350,480)],
 [o('book',322,217,264),o('book',130,133,145),o('book',499,133,145),o('lamp',95,304,122),o('crystal',515,329,100),o('star',321,64,83),o('flower',185,355,82),o('moon',439,344,86)],
 [...stars,o('lumi',320,225,249),o('moon',82,216,104),o('crystal',552,251,90),o('planet',321,59,88),o('star',324,360,51)],
 [...spread(['city','city','city'],211,175),o('road',322,343,280),o('rocket',478,73,90),o('planet',212,72,100),o('cloud',75,83,95),o('lamp',100,342,112),o('lamp',533,344,110)],
 [o('tree',114,157,191),o('bareTree',522,166,200),o('owl',123,103,92),o('fox',318,263,178),o('mushroom',100,353,101),o('flower',484,348,81),o('crystal',566,327,105),o('moon',318,72,95),o('butterfly',421,154,89)],
 Array.from({length:13},(_,i)=>i===12?o('flower',320,215,146):o(i%2?'leaf':'flower',320+219*Math.cos(i*Math.PI/6),215+145*Math.sin(i*Math.PI/6),82,i*30)),
 [o('star',320,215,138),...Array.from({length:12},(_,i)=>o(i%2?'crystal':'heart',320+199*Math.cos(i*Math.PI/6),215+143*Math.sin(i*Math.PI/6),79,i*30))],
 [o('castle',321,199,238),o('dragonFull',122,264,181),o('dragonFull',506,258,198),o('crystal',214,353,70),o('crystal',422,353,67),o('moon',522,76,93),o('cloud',122,65,116)],
 [o('island',131,119,189),o('island',436,119,185),o('island',265,311,201),o('island',531,322,151),o('castle',132,103,91),o('tree',444,105,95),o('house',253,297,100),o('lumi',527,307,76),o('boat',299,169,85),o('star',57,324,74),o('moon',578,78,79),o('waves',338,249,245)]
];

export const collage=[
 ['tree','circle','bow','star','snow'],['circle','petal','stem','leaf','flower'],['lumi','hat','scarf','bow','crown','star'],
 ['cone','circle','berry','heart'],['square','rectangle','roof','window','door','leaf'],['balloon','bow','heart','star'],
 ['rectangle','icing','berry','berry2','star','flower'],['frame','flower','heart','bow','leaf'],['tree','flower','butterfly','cloud','bee','leaf','grass'],
 ['fish','grass','shell','waves','crystal','circle'],['train','wagon','road','cloud','tree'],['butterfly','circle','oval','star','heart','crystal'],
 ['dragon','oval','wing','tail','circle','star','crown','leaf'],['star','planet','moon','rocket','crystal','circle'],['tower','rectangle','roof','window','flag','gate'],
 ['chair','table','frame','lamp','balloon','book','flower','rectangle'],['leaf','acorn','mushroom','branch','berry','tree'],['circle','oval','crystal','star','heart','leaf','bow'],
 ['house','city','road','tree','grass','lamp','car','cloud'].filter(id=>id!=='car'),['book','frame','flower','lumi','fox','bunny','star','planet','castle'],
 ['oval','circle','square','lumi','dragon','hat','scarf','hat','paw','crown','wing','tail'],['curtain','gate','frame','lumi','bunny','fox','dragonFull','castle','tree','star'],
 ['frame','heart','flower','bow','crystal','cloud','star','snow'],Object.keys(art)
];
export const startingObjects={
 0:[o('tree',320,210,315)],2:[o('lumi',320,224,294)],11:[o('butterfly',320,215,320)],
 17:[o('oval',320,215,276)]
};
