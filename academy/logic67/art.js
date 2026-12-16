import {drawing, image as draw} from '../logic/art.js';
import {illustration} from '../logic56/art.js';
import {picture} from '../speech/art.js';
import {el,svg} from '../writing/ui.js';
import {arrows,rotateCells} from './model.js';

export const swatches={red:'#d66069',blue:'#5395d5',yellow:'#edbc50',green:'#63af82',
  violet:'#9b72c5',teal:'#55acaf',orange:'#e58d53',pink:'#d978a3',cyan:'#67beea'};
export const accents=['#68ae85','#ecc35c','#69b0e8','#ab8add','#5ebdb1','#e59a60','#c38ed6'];
const lumiSrc=new URL('../../images/lumi-transparent.png',import.meta.url);
const media = new URL('./media/',import.meta.url);
const oldArt=new Set(['bus','bicycle','pencil','armchair','winter-coat','paper-frame','paper-fold','sailboat','fox','wet-hands',
  'soap-hands','rinse-hands','dry-hands','tower-base','tower-mid','tower-top','gift-bow','glass','bag-small','bag-big','fan']);
const speechArt=new Set(['paper','table','cupboard','crayon','rain','winter','sun','mouse']);
const aliases={rabbit:'bunny',flower:'plant',stone:'gem',marker:'pencil',slipper:'shoe',
  pond:'water',sprout:'plant',juicer:'pitcher',sketch:'paper',cheese:'block',bell:'lamp',
  'watering-flower':'watering',orange:'apple','orange-half':'apple','bread-top':'bread'};

export function lumi(className='') {
  const img=el('img',className);
  img.src=lumiSrc.href;
  img.alt='Луми';
  img.draggable=false;
  return img;
}
export function artImage(src,alt='') {
  const img=el('img');
  img.src=src;
  img.alt=alt;
  img.draggable=false;
  return img;
}
export const islandArt=world=>new URL('island-'+world+'.webp',media).href;

export function tileShape(shape,color='blue',size='medium') {
  const icon=el('span','island-gem');
  icon.dataset.shape=shape;
  icon.dataset.size=size;
  icon.style.setProperty('--gem',swatches[color]??swatches.blue);
  return icon;
}

function cellShape(item,turns) {
  const cells=rotateCells(item.cells,turns);
  const width=Math.max(...cells.map(([x])=>x))+1, height=Math.max(...cells.map(([,y])=>y))+1;
  const shape=svg('svg',{viewBox:'-.1 -.1 '+(width+.2)+' '+(height+.2),'aria-hidden':'true'});
  const color=swatches[item.color]??swatches.teal;
  for(const [x,y] of cells) {
    shape.append(svg('rect',{x:x+.04,y:y+.04,width:.92,height:.92,rx:.07,fill:color,stroke:'#385e76','stroke-width':.04}));
    shape.append(svg('path',{d:'M'+(x+.16)+' '+(y+.19)+'h.66',stroke:'#ffffff80','stroke-width':.06,'stroke-linecap':'round'}));
  }
  return shape;
}

function custom(item) {
  const {art}=item;
  const node=el('span','island-custom');
  node.dataset.art=art;
  node.style.setProperty('--item',swatches[item.color]??'#72adc9');
  if (art==='house') {
    const roof=el('span','island-roof');
    roof.dataset.profile=item.roof;
    const wall=el('span','island-house-wall');
    const windows=el('span','island-windows');
    for(let i=0;i<item.windows;i++)windows.append(tileShape(item.windowShape,'cyan'));
    const door=el('span','island-house-door');
    door.style.background=swatches[item.door];
    wall.append(windows,door);
    node.append(roof,wall);
    return node;
  }
  if(art==='chest'||art==='key'||art==='robot') {
    node.dataset.shape=item.head??item.shape??'square';
    if(art==='chest') {
      const mark=item.mark==='moon'?el('span','island-moon'):tileShape('star','yellow');
      const latch=el('span','island-latch');
      latch.style.background=item.lock==='silver'?'#c1cde0':'#efc15d';
      if(item.striped)node.classList.add('island-striped');
      node.append(mark,latch);
    } else if(art==='robot') {
      for(let i=0;i<item.eyes;i++)node.append(el('i'));
    }
    return node;
  }
  if(art==='arrow')return el('span','island-arrow','→');
  if(art==='bread-top'){node.dataset.art='bread';return node;}
  if(art==='star')return tileShape('star','yellow');
  if(art==='moon')return el('span','island-moon');
  if(art==='ice')return tileShape('square','cyan');
  if(art==='signal') {node.append(tileShape('circle',item.color));return node;}
  if(art==='palette'||art==='ruler'||art==='bread'||art==='sandwich'||art==='square-garden'||art.startsWith('garden-')) {
    if (art==='palette') node.append(...['red','yellow','blue'].map(color=>tileShape('circle',color)));
    if (art.startsWith('garden-')) {
      const pond=tileShape('oval','blue'),plant=draw(drawing('plant'));
      node.append(...(art==='garden-reversed'?[plant,pond]:[pond,plant]));
    }
    if(art==='square-garden')node.append(draw(drawing('plant')));
    return node;
  }
  if(art==='butterfly-half') {node.append(draw(drawing('butterfly')));return node;}
  if(art==='snowballs'||art==='snowman'||art==='snowman-base') {
    for(let i=0;i<3;i++)node.append(tileShape('circle','cyan'));
    if(art==='snowman')node.append(draw(drawing('scarf')));
    return node;
  }
  if(art==='squirrel'||art==='hedgehog'||art==='dog') {
    return picture(art==='dog'?'dog':art==='squirrel'?'fox':'mouse');
  }
  return null;
}

export function visual(item,{turn=0}={}) {
  const wrap=el('span','island-visual');
  if (!item) return wrap;
  const angle=90*(turn+(item.turn??0)/90);
  if(item.direction) {
    const pointer=el('span','island-arrow',arrows[item.direction]);
    pointer.style.transform='rotate('+angle+'deg)';
    wrap.append(pointer);
  } else if(item.cells) {
    wrap.append(cellShape(item,turn));
  } else if(item.art==='lumi') {
    wrap.append(lumi());
  } else if(item.art==='trail'||item.art==='commands'||item.art==='stack'||item.art==='baskets'||item.count!==undefined) {
    const group=el('span','island-group-visual');
    group.dataset.kind=item.art;
    if(item.commands) group.append(...item.commands.map(move=>el('span','island-command-mini',arrows[move])));
    else if(item.loads) group.append(...item.loads.map((n,i)=>{
      const basket=el('span','island-load');
      for(let j=0;j<n;j++)basket.append(tileShape(item.variation==='shape'&&i?'triangle':'circle',i?'blue':'orange'));
      return basket;
    }));
    else if(item.art==='trail'||item.art==='stack')for(let i=0;i<item.count;i++)group.append(tileShape('square',item.art==='trail'?'teal':'orange'));
    else for(let i=0;i<item.count;i++)group.append(visual({art:item.art}));
    wrap.append(group);
  } else if(item.art) {
    const override=custom(item);
    const art=aliases[item.art]??item.art;
    const staticArt=drawing(art);
    const show=override ?? (oldArt.has(art)?illustration({art}):staticArt?draw(staticArt):speechArt.has(art)?picture(art):null);
    if(!show) {
      const backup={car:'bus',door:'door',cucumber:'leaf',orange:'apple','path-up':'bridge','path-down':'road'}[art];
      if(backup)wrap.append(draw(drawing(backup)));
      else wrap.append(el('span','island-symbol-label',item.label));
    } else wrap.append(show);
    if(item.scale)wrap.style.setProperty('--object-scale',item.scale);
    if(item.size==='small')wrap.style.setProperty('--object-scale',.74);
    if(item.flip||item.turn) wrap.dataset.flip=item.flip?'true':'false';
    if(item.flip||item.turn) wrap.style.setProperty('--object-transform','rotate('+angle+'deg) scaleX('+(item.flip?-1:1)+')');
    if(item.color&&['apple','lamp','gift-bow','door'].includes(item.art)) {
      wrap.style.setProperty('--swatch',swatches[item.color]);
      wrap.classList.add('has-swatch');
      if(item.art==='apple'&&item.color==='green')wrap.style.filter='hue-rotate(75deg)';
    }
    if(item.striped)wrap.classList.add('island-striped');
  } else if(item.shape) {
    wrap.append(tileShape(item.shape,item.color,item.size));
  } else if(item.color) {
    wrap.append(tileShape('circle',item.color));
  }
  return wrap;
}

export function itemTile(item,{turn=0,label=true}={}) {
  const node=el('span','island-item');
  node.append(visual(item,{turn}));
  if(label)node.append(el('span','island-item-label',item.label));
  return node;
}
