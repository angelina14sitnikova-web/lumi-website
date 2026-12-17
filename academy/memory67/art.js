import {el,svg} from '../writing/ui.js';
import {picture as speechPicture} from '../speech/art.js';
import {visual as fromAcademy,lumi,swatches,tileShape} from '../logic67/art.js';

export {lumi};
const shades={...swatches,white:'#fffaf4',silver:'#bacde4',black:'#2d3440'};
const color=(tone,fallback='#c28cc8')=>shades[tone]??fallback;
const node=(tag,attrs)=>svg(tag,attrs);
const rect=(x,y,w,h,fill,rx=4,stroke='#4f5270')=>node('rect',{x,y,width:w,height:h,fill,rx,stroke,'stroke-width':2});
const circle=(x,y,r,fill,stroke='#4f5270')=>node('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':2});
const ellipse=(x,y,a,b,fill,stroke='#4f5270')=>node('ellipse',{cx:x,cy:y,rx:a,ry:b,fill,stroke,'stroke-width':2});
const path=(d,fill='none',stroke='#4f5270',width=2)=>node('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
const star=(x,y,r,fill)=>{
  const points=Array.from({length:10},(_,i)=>{
   const angle=(i*.2-.5)*Math.PI,size=i%2?.45*r:r;
   return [x+Math.cos(angle)*size,y+Math.sin(angle)*size].join(',');
  }).join(' ');
  return node('polygon',{points,fill,stroke:'#576080','stroke-width':1.4});
};
function shape(x,y,r,kind,fill){
 if(kind==='star')return star(x,y,r,fill);
 if(kind==='square')return rect(x-r,y-r,r*2,r*2,fill,3);
 if(kind==='oval')return ellipse(x,y,r*.8,r*1.18,fill);
 if(kind==='triangle')return path('M'+x+' '+(y-r)+'l'+r+' '+2*r+'h-'+2*r+'z',fill);
 return circle(x,y,r,fill);
}
const line=(d,stroke,width)=>path(d,'none',stroke,width);

function butterfly(g,item){
 const fill=color(item.color,'#b771b7');
 g.append(path('M50 52Q19 8 10 30Q6 52 31 63Q12 78 39 81Z',fill),
  path('M50 52Q81 8 90 30Q94 52 69 63Q88 78 61 81Z',fill),
  line('M49 48q-12-25-19-22m21 22q12-25 19-22','#67526c',2),ellipse(50,58,4,19,'#5f4b67'));
 const x=item.wing==='right'?69:31;
 for(let i=0;i<(item.spots??2);i++)g.append(shape(x+(i===1?-6:0),43+i*12,i?.05*100:7,item.mark,'#fff4dc'));
}
function leaf(g,item){
 g.append(path('M17 79Q9 26 80 13Q93 66 28 83Z',color(item.color,'#79b98f')),line('M14 89 77 19','#4f7751',3));
 for(let i=0;i<(item.veins===undefined?3:item.veins-1);i++){
  const x=27+i*5.5,y=74-i*6;
  g.append(line('M'+x+' '+y+'l-8 -12','#436a4b',2));
 }
}
function key(g,item){
 const metal='#eac16c';
 g.append(shape(24,47,17,item.head,metal),shape(24,47,7,item.head,'#fffbeb'),
  path('M40 42H91V53H40Z',metal));
 for(let i=0;i<(item.teeth??2);i++)g.append(rect(89-i*8,49,4,11,metal,1));
}
function house(g,item){
 g.append(rect(23,43,54,42,color(item.color,'#eacb9f')),path('M12 44 50 14 88 44Z',color(item.roof,'#c48186')),
  shape(50,55,7,item.windowShape,'#b4dff0'),rect(45,66,12,19,color(item.door,'#8bb9a7'),2));
 if(item.chimney)g.prepend(rect(65,14,9,28,'#c57b70'));
}
function flower(g,item){
 g.append(line('M50 75V92q1-8 12-7','#47826b',4));
 const petals=item.petals??5,petal=color(item.color,'#dc8dbc');
 for(let i=0;i<petals;i++){
  const a=2*Math.PI*i/petals;
  g.append(circle(50+Math.cos(a)*19,45+Math.sin(a)*19,13,petal));
 }
 g.append(circle(50,45,11,color(item.center,'#efbf57')));
}
function lantern(g,item){
 const edge='#775a61';
 g.append(item.handle==='square'?rect(37,8,26,23,'#fffae5',3,edge):ellipse(50,18,13,11,'#fffae5',edge),
  rect(29,23,42,11,'#ca9166',3,edge),
  shape(50,55,22,item.glass??'oval','#fff0b4'),
  shape(50,55,9,item.mark??'star',color(item.color,'#f5c367')),
  rect(item.base==='foot'?23:29,77,item.base==='foot'?54:42,9,'#c6906a',2,edge));
}
const custom={butterfly,leaf,key,house,flower,lantern,
 flag:(g,item)=>g.append(line('M25 86V13','#84725d',5),path('M27 15Q43 8 59 17T86 14V54Q69 61 54 53T27 55Z',color(item.color,'#cc849c'))),
 forest:g=>{
  for(const [x,y,h,c] of [[28,39,32,'#81b293'],[52,24,48,'#6ea489'],[76,38,33,'#93bc91']]){
   g.append(rect(x-3,y+h-4,6,20,'#a38068',1),path('M'+x+' '+y+'l'+h/2+' '+h+'h-'+h+'z',c));
  }
 },
 tree:g=>g.append(rect(44,52,12,34,'#ae8565',2),circle(35,42,19,'#83b494'),
  circle(64,43,20,'#6eac86'),circle(50,29,23,'#8abb93')),

 pillow:(g,item)=>g.append(path('M19 27Q51 36 83 25L77 73Q48 68 19 76Z',color(item.color,'#ca9abf')),
  line('M26 34Q45 43 62 37','#fff9',3)),
 umbrella:(g,item)=>g.append(path('M9 46Q47 5 91 46Q73 38 51 47Q28 38 9 46Z',color(item.color,'#b38ec4')),
  line('M51 46v26q0 14 12 11','#6e5d6b',4)),
 box:(g,item)=>{
  g.append(rect(20,33,60,51,color(item.color,'#d5b184')),rect(15,24,70,17,color(item.color,'#d5b184')));
  if(item.shape)g.append(shape(50,54,10,item.shape,'#fff6d7'));
  for(let i=0;i<(item.count??0);i++)g.append(star(50+(i-((item.count??0)-1)/2)*15,72,6,'#fff3b4'));
 },
 pot:(g,item)=>{
  g.append(path('M23 41H77L69 83H31Z',color(item.color,'#d59c7a')),rect(20,35,60,9,color(item.color,'#d59c7a')));
  if(item.mark)g.append(shape(50,61,11,item.mark,'#f8eacb'));
 },
 pond:g=>g.append(ellipse(50,55,35,22,'#81c6e2'),line('M25 55q14-9 27 0m0 8 15-4','#e9fbfb',3)),
 bell:g=>g.append(path('M32 34Q32 18 50 18Q68 18 68 34l6 22 8 10H18l8-10z','#e1b75a'),circle(50,69,8,'#b58242')),
 drum:g=>g.append(rect(23,35,54,36,'#c17b87'),ellipse(50,34,28,11,'#f6d9a5'),
  line('M26 39 38 66 51 39 63 66 74 39','#fce6ab',3)),
 triangle:g=>g.append(line('M53 19 21 72H80L62 33','#7a93aa',7),line('M70 63 88 42','#91704d',4)),
 book:(g,item)=>g.append(path('M16 20H77q7 0 7 7v54H21q-7 0-7-7z',color(item.color,'#ab92c1')),
  rect(23,73,57,8,'#fff3d9',1),line('M31 31H68M31 41H58','#fff2da',3)),
 clock:g=>g.append(circle(50,50,31,'#fff0cd'),line('M50 29v21l15 7','#667896',3)),
 snowballs:g=>g.append(circle(33,62,15,'#e9f7fc'),circle(63,61,19,'#e0f2fa'),circle(51,36,12,'#f3fcfe')),
 'snowman-base':g=>g.append(circle(50,69,20,'#deeff8'),circle(50,42,16,'#f1f8fb')),
 snowman:g=>g.append(circle(50,72,20,'#deeff8'),circle(50,50,15,'#f1f8fb'),circle(50,28,12,'#fffaf7'),
  line('M42 39 58 41','#c46d91',6),line('M51 29h10','#dca35a',3)),
 gardener:g=>g.append(circle(50,26,12,'#e8b99e'),rect(24,14,52,8,'#dcae67'),path('M36 38H64L73 84H27Z','#89ad83')),
 squirrel:g=>g.append(path('M65 69Q94 46 78 29Q62 14 63 40Q56 23 71 16Q96 10 94 51Q91 79 61 84Z','#cb906b'),
  ellipse(43,63,20,25,'#c28564'),circle(32,37,13,'#d19a75'),circle(27,35,2,'#3a3154')),
 hedgehog:g=>g.append(path('M17 67 24 44 33 48 44 27 53 39 66 25 73 38 88 31 90 51 96 59 82 73 49 78Z','#a78b85'),
  path('M16 68 26 51 49 73Z','#e5bb9e'),circle(27,64,2,'#3b4252')),
 car:(g,item)=>g.append(path('M12 51 30 46 40 27H70L79 46 89 52V68H12Z',color(item.color,'#7ba9c5')),
  path('M40 34H65L73 46H35Z','#c4e5f1'),circle(29,69,9,'#445366'),circle(74,69,9,'#445366')),
 sprout:g=>g.append(line('M49 79V38','#5e8e75',4),ellipse(38,47,12,7,'#92b982'),ellipse(59,40,12,7,'#7dae88'),
  path('M27 80Q50 63 75 80Z','#cb9c75')),

 apple:(g,item)=>g.append(path('M50 31Q76 17 81 48Q87 79 61 84L50 79Q20 89 17 56Q14 24 50 31Z',color(item.color,'#dd7278')),
  line('M50 32q0-15 7-22','#6e5d58',4),ellipse(65,21,12,5,'#74a987')),
 orange:(g,item)=>g.append(circle(50,53,32,color(item.color,'#eea356')),ellipse(61,25,14,5,'#7aaa7a')),
 'orange-half':g=>g.append(circle(50,53,33,'#e29764'),circle(50,53,27,'#ffe0a0'),
  ...Array.from({length:6},(_,i)=>line('M50 53l'+(Math.cos(i*Math.PI/3)*24)+' '+(Math.sin(i*Math.PI/3)*24),'#cd8d66',2))),
 lemon:g=>g.append(ellipse(50,50,35,24,'#f0d16d')),
 peach:g=>g.append(circle(50,53,31,'#f1a483'),line('M52 27q-14 32 4 51','#bc756a',2)),
 cherry:g=>g.append(circle(35,64,13,'#ba4c72'),circle(65,60,12,'#b05175'),line('M35 57 54 22 65 52','#638861',4)),
 grapes:g=>{for(const [x,y] of [[35,37],[55,35],[69,41],[44,55],[61,58],[52,75]])g.append(circle(x,y,11,'#9869b4'));},
 mushroom:(g,item)=>g.append(rect(43,45,15,36,'#e9d4bd'),path('M13 53Q16 13 50 15Q83 15 88 53Z',color(item.color,'#df7476')),
  circle(34,36,4,'#fff1d7'),circle(64,38,5,'#fff1d7')),
 window:(g,item)=>g.append(shape(50,49,29,item.shape,'#a9d9ee'),line('M50 22V76M23 49H77','#6c83a7',2)),
 roof:(g,item)=>g.append(path('M10 73 50 24 90 73Z',color(item.color,'#dd818b'))),
 chimney:(g,item)=>g.append(rect(36,21,27,57,color(item.color,'#af6f67')),rect(31,17,37,12,'#b36f69')),
 center:(g,item)=>g.append(circle(50,50,22,color(item.color,'#efb967'))),
 yarn:g=>g.append(circle(49,50,29,'#bd80a1'),line('M28 29 69 68M21 43 57 77M41 22 77 54m0 14q-6 20 7 23','#863e6b',3)),
 rug:(g,item)=>g.append(rect(13,28,74,45,color(item.color,'#a77fbb'),6),line('M19 37H81M19 65H81','#f6e5bf',4)),
 picture:g=>g.append(rect(12,17,76,63,'#dbb97e',5),rect(20,25,60,47,'#cadbbf',2),path('M24 66 40 45 55 61 65 50 77 66Z','#8ab197')),
 map:g=>g.append(path('M13 21 36 11 64 22 88 12V78L64 88 36 76 13 87Z','#f6dfa7'),
  line('M36 11V76M64 22V88M24 57l16-23 20 22 11-20','#ad875c',3)),
 cake:g=>g.append(rect(20,49,60,26,'#e7b884',9),rect(19,43,62,15,'#eaa1bb',7),
  ...[37,50,63].flatMap(x=>[line('M'+x+' 42v-13','#8d8ccb',4),ellipse(x,25,3,6,'#edab5a')])),
 observatory:g=>g.append(rect(29,53,42,33,'#bba4d0'),path('M23 54Q19 14 50 17Q81 18 77 54Z','#8e81b8'),
  line('M50 17 68 6','#647c9b',7),rect(46,65,10,21,'#e5cd8f')),
 fence:g=>g.append(...[23,40,58,75].map(x=>rect(x,22,7,57,'#dbb88d')),line('M16 40H87M16 65H87','#9b785e',4)),
 gem:(g,item)=>g.append(path('M50 13 82 42 71 73 50 88 30 74 17 42Z',color(item.color,'#7fc2c0')),
  line('M50 13 37 42 50 88 64 42 50 13M17 42H82','#fff8',2)),
 'sleeping-cat':g=>g.append(ellipse(54,62,34,20,'#d6a780'),circle(30,52,15,'#d6a780'),
  path('M16 49 17 32 28 44M34 43 42 32 45 48','#d6a780'),line('M21 53q4 4 8 0m5 0q3 4 7 0','#77585e',2)),
 envelope:g=>g.append(rect(12,25,76,52,'#ecbd85'),line('M14 27 50 54 86 27','#936a51',3)),
 nut:g=>g.append(ellipse(50,57,23,29,'#ce9a6c'),path('M29 43Q50 21 71 43Z','#93694f'),line('M50 27v-12','#775a56',3)),
};
const fallback={
 sparrow:'bird',pigeon:'bird',hedgehog:'mouse',chair:'armchair',car:'bus',boat:'sailboat',backpack:'bag-small',
 notebook:'book',relic:'gem',forests:'tree',forest:'tree',feeder:'basket',oven:'chest',juicer:'pitcher',
 balloon:'balloon',stand:'platform',snowballs:'winter','snowman-base':'winter',snowman:'winter',
 adult:'girl',girl:'girl',sad:'sad',cloud:'cloud',shovel:'spoon',clock:'plate',gift:'gift-bow',
 door:'door',button:'button',wall:'wall',
};

export function object(item) {
 const wrap=el('span','memo-visual');
 if(!item)return wrap;
 if(item.id==='lumi'||item.art==='lumi'){wrap.append(lumi());return wrap;}
 if(['short','long'].includes(item.art)){
  const dot=el('i','memo-duration');
  dot.dataset.length=item.art;
  wrap.append(dot);return wrap;
 }
 if(Number.isInteger(item.count)&&item.art!=='box'){
  const count=el('span','memo-count');
  for(let i=0;i<item.count;i++)count.append(object({...item,count:undefined,targets:undefined}));
  wrap.append(count);return wrap;
 }
 if(item.targets?.length){
  const composition=el('span','memo-composite');
  composition.append(object({...item,targets:undefined}),...item.targets.map(object));
  wrap.append(composition);return wrap;
 }
 if(!item.art&&item.shape){
  const model=tileShape(item.shape,item.color,item.size);
  model.style.setProperty('--gem',color(item.color));
  if(item.edge)model.classList.add('memo-silver');
  wrap.append(model);return wrap;
 }
 if(['adult','fish','girl','sad'].includes(item.art)){
  wrap.append(speechPicture(item.art));
 } else if(custom[item.art]){
  const graphic=node('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});
  custom[item.art](graphic,item);wrap.append(graphic);
 } else if(item.art==='arrow'){
  wrap.append(el('span','memo-arrow','→'));
 } else {
  const picture=fromAcademy({...item,art:fallback[item.art]??item.art,size:item.size==='small'?'small':item.size});
  if(picture.querySelector('.island-symbol-label')){
   const glyphs={stand:'rect',clock:'circle',boot:'rect',ball:'circle',bird:'triangle',chest:'rect',plate:'circle',
    crayon:'rect',book:'square',lamp:'triangle',wall:'square'};
   const symbol=tileShape(glyphs[item.art]??'oval',item.color??'teal');
   wrap.append(symbol);
   wrap.dataset.abstract=item.art??'';
  } else wrap.append(picture);
  if(item.color){
   wrap.style.setProperty('--hint-color',color(item.color));
   wrap.classList.add('memo-colored-art');
  }
  if(item.mark)wrap.append(tileShape(item.mark,item.color??'yellow'));
 }
 if(item.turn)wrap.style.transform='rotate('+item.turn+'deg)';
 if(item.size==='small')wrap.style.scale='.72';
 if(item.size==='big')wrap.style.scale='1.08';
 return wrap;
}
export function card(item,{caption=true}={}){
 const node=el('span','memo-card');
 node.append(object(item));
 if(item&&caption)node.append(el('span','memo-card-label',item.label));
 return node;
}
