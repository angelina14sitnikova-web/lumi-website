import {icon} from '../logic/art.js';
import {el,svg} from '../writing/ui.js';
import {features,vocabulary} from './attributes.js';
const colors={red:'#bc4057',blue:'#3976b8',gold:'#d5a82f',mint:'#418a69',purple:'#8f63b3'};
const silhouettes={circle:['circle',{cx:50,cy:50,r:33}],oval:['ellipse',{cx:50,cy:50,rx:38,ry:27}],
 triangle:['path',{d:'M50 12 89 83H11Z'}],square:['rect',{x:18,y:18,width:64,height:64,rx:6}],
 rectangle:['rect',{x:11,y:25,width:78,height:50,rx:6}]};
let serial=0;
export function description(o){
 return o.name??features.filter(f=>o[f]!=null).map(f=>vocabulary[f]?.[o[f]]??o[f]).join(', ');
}
export function crystalArt(o){
 if(o.art)return icon(o.art);
 const [tag,attrs]=silhouettes[o.shape]??silhouettes.circle;
 const node=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'});
 const group=svg('g',{transform:o.size==='small'?'translate(18 18) scale(.64)':o.size==='medium'?'translate(8 8) scale(.84)':''});
 const clip=svg('clipPath',{id:'l56-model-'+(++serial)});
 clip.append(svg(tag,attrs));
 node.append(svg('defs',{}));node.firstChild.append(clip);
 group.append(svg(tag,{...attrs,fill:colors[o.color]??'#6e65aa',stroke:'#273945','stroke-width':3}));
 const texture=svg('g',{'clip-path':'url(#'+clip.id+')',opacity:.68});
 if(o.pattern==='stripes')for(let x=-45;x<102;x+=15)texture.append(svg('path',{d:'M'+x+' 93l58 -86',stroke:'#fff8e4','stroke-width':5}));
 if(o.pattern==='dots')for(let y=23;y<87;y+=13)for(let x=23;x<87;x+=13)texture.append(svg('circle',{cx:x,cy:y,r:2.4,fill:'#fff8e4'}));
 group.append(texture);
 if(o.offset!=null){
  const pos=20+60*o.offset;
  const cut=o.quarter?'M50 12V88M12 50H88':o.symbol==='│'?'M'+pos+' 10V90':'M10 '+pos+'H90';
  group.append(svg('path',{d:cut,stroke:'#213a50','stroke-width':4,'clip-path':'url(#'+clip.id+')'}));
 }
 for(let i=0;i<Number(o.ornaments);i++){
  const x=50+(i-(o.ornaments-1)/2)*15;
  group.append(svg('path',{d:'M'+x+' 63l5 6-5 6-5-6Z',fill:'#fff1ae',stroke:'#453a32'}));
 }
 node.append(group);return node;
}
export function artwork(o){
 if(o?.visual)return o.visual();
 if(o?.shape||o?.art)return crystalArt(o);
 return el('span','l56-glyph',o?.symbol??'');
}
export const artUrl=name=>new URL('./media/'+name+'.webp',import.meta.url).href;
