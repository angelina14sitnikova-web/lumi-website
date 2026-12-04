import {card,icon,image} from '../logic/art.js';
import {base,traits,textFor} from './model.js';
import {el,svg} from '../writing/ui.js';

const palette={red:['#db7279','#962e4a','I'],blue:['#609cd6','#27588c','II'],
  gold:['#efc465','#a77724','III'],mint:['#6cbfa7','#2d7767','IV']};
const shapes={circle:'M60 16a44 44 0 1 1 0 88a44 44 0 1 1 0-88Z',
  square:'M22 18h76q5 0 5 5v74q0 5-5 5H22q-5 0-5-5V23q0-5 5-5Z',
  triangle:'M60 14 109 96H11Z'};
let nextGraphic=0;
export function gem(item,{badge=true}={}) {
  const shape=shapes[item.shape], [light,dark,code]=palette[item.color];
  const scale={small:.62,medium:.8,big:1}[item.size], id='relic-'+(++nextGraphic);
  const texture=item.pattern==='stripes'
    ? '<path d="M4 50l112-30M4 74l112-30M4 98l112-30M4 122l112-30" fill="none" stroke="#fff" stroke-width="9"/>'
    : item.pattern==='dots' ? [30,60,90].flatMap(y=>[28,47,66,85,104].map(x=>
      '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#fff"/>')).join(''):'';
  const gems=Array.from({length:Number(item.jewels)},(_,index)=>{
    const x=60+(index-(Number(item.jewels)-1)/2)*15;
    return '<path d="M'+x+' 57l5 8-5 8-5-8z" fill="#fff6c1" stroke="#805728" stroke-width="1"/>';
  }).join('');
  return image('<defs><linearGradient id="'+id+'"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+
    '"/></linearGradient><clipPath id="'+id+'-clip"><path d="'+shape+'"/></clipPath></defs>'+
    '<g transform="translate(60 60) scale('+scale+') translate(-60 -60)"><path d="'+shape+'" fill="url(#'+id+
    ')" stroke="'+dark+'" stroke-width="2"/><g clip-path="url(#'+id+'-clip)"><path d="M60 15 79 48 109 93 60 105 22 83 19 29z" fill="#fff" opacity=".14"/>'+
    '<path d="M32 43Q47 27 66 29" fill="none" stroke="#fff" opacity=".54" stroke-width="3" stroke-linecap="round"/>'+
    '<g opacity=".40">'+texture+'</g>'+gems+'</g></g>'+
    (badge?'<rect x="3" y="95" width="30" height="21" rx="6" fill="#fff7de" stroke="'+dark+'"/><text x="18" y="110" text-anchor="middle" fill="'+dark+'" font-family="system-ui" font-size="12" font-weight="700">'+code+'</text>':''),'0 0 120 120');
}
const custom={
  lumi56:'<image href="../images/lumi-transparent.png" x="9" y="13" width="162" height="154" preserveAspectRatio="xMidYMid meet"/>',
  owl56:'<path d="M37 45l38 10h32l36-10-11 38q18 48-38 64-61-12-47-62z" fill="#aa91ba" stroke="#76648b" stroke-width="4"/><circle cx="71" cy="92" r="20" fill="#f3e8cc"/><circle cx="112" cy="92" r="20" fill="#f3e8cc"/><circle cx="72" cy="91" r="8" fill="#52678a"/><circle cx="110" cy="91" r="8" fill="#52678a"/><path d="m88 97 12 0-5 13z" fill="#c68e4e"/>',
  'wet-hands':'<path d="M48 54h52v15H48zm45 11h20v20H93z" fill="#829aa7"/><path d="M103 89v27m-8-12-5 17m19-17 5 17" stroke="#72b8cd" stroke-width="4" stroke-linecap="round"/><path d="M39 132q37-38 78-3l29 9-57 17q-18 5-49-11z" fill="#e8b890" stroke="#9e684e" stroke-width="4"/>',
  'soap-hands':'<path d="M39 132q36-46 78-3l29 9-57 17q-18 5-49-11z" fill="#e8b890"/><rect x="38" y="76" width="73" height="31" rx="11" fill="#c995b8"/><g fill="#e0f1ed" stroke="#96c6c1" stroke-width="3"><circle cx="120" cy="75" r="10"/><circle cx="140" cy="52" r="16"/><circle cx="99" cy="49" r="8"/></g>',
  'rinse-hands':'<path d="M41 54h55v15H41zm46 11h20v20H87z" fill="#829aa7"/><path d="M98 89q18 17 0 27-16-8 0-27z" fill="#8bc6d8"/><path d="M40 143q30-41 64-15l29-15 13 15-51 26z" fill="#e8b890"/><circle cx="121" cy="111" r="7" fill="#d1eee9"/>',
  'dry-hands':'<path d="M32 61h116v78H32z" fill="#d895a9" stroke="#915d78" stroke-width="4"/><path d="M36 72h109m-109 55h109" stroke="#f4d0ca" stroke-width="7"/><path d="M83 146q-9-33 22-48 38-18 48 10l-38 45z" fill="#e9b38c"/>',
  'tower-base':'<rect x="38" y="113" width="104" height="45" rx="6" fill="#b2855a" stroke="#896640" stroke-width="4"/>',
  'tower-mid':'<rect x="38" y="113" width="104" height="45" rx="6" fill="#b2855a"/><rect x="55" y="72" width="70" height="46" rx="6" fill="#78a996"/>',
  'tower-top':'<rect x="38" y="113" width="104" height="45" rx="6" fill="#b2855a"/><rect x="55" y="72" width="70" height="46" rx="6" fill="#78a996"/><rect x="70" y="39" width="40" height="37" rx="6" fill="#c47d92"/>',
  'gift-open':'<path d="M36 91h108l-14 56H51z" fill="#c89564"/><path d="M43 86l18-36 93-15-18 41z" fill="#efbc7c"/><circle cx="89" cy="97" r="25" fill="#7cac97"/>',
  'gift-closed':'<rect x="39" y="69" width="102" height="77" rx="6" fill="#cb9c66"/><rect x="32" y="58" width="116" height="23" rx="5" fill="#f3cb8b"/>',
  'gift-bow':'<rect x="39" y="69" width="102" height="77" rx="6" fill="#cb9c66"/><rect x="32" y="58" width="116" height="23" rx="5" fill="#f3cb8b"/><path d="M82 61h16v86H82zM83 58q-50-14-26-30 18-9 33 30m1 0q18-39 36-26 20 24-32 26" fill="#b96c86"/>',
  'paper-frame':'<path d="M47 36h87v111H47z" fill="#fcf1d8" stroke="#b09b7d" stroke-width="4"/>',
  'paper-fold':'<path d="m27 116 64-59 62 59-19 27H49z" fill="#ead1a0" stroke="#aa8d64" stroke-width="4"/><path d="m27 116 60 9 66-9" fill="none" stroke="#b99b6f" stroke-width="4"/>',
  'paper-flag':'<path d="m27 116 64-59 62 59-19 27H49z" fill="#ead1a0" stroke="#aa8d64" stroke-width="4"/><path d="M92 76V32l39 10-39 15" fill="#c6828c" stroke="#936176" stroke-width="4"/>',

  'winter-hat':'<path d="M37 121q-3-69 53-73 58 2 53 73z" fill="#b77990" stroke="#805263" stroke-width="4"/><circle cx="90" cy="45" r="13" fill="#f2bcce"/><rect x="34" y="106" width="112" height="27" rx="8" fill="#d992a8"/>',
  'summer-shirt':'<path d="M46 51 71 38q18 26 38 0l25 13 24 30-28 17-11-16v61H60V82L50 98 22 81z" fill="#73bfb0" stroke="#4e8c82" stroke-width="4"/><path d="M64 115h50" stroke="#dbf0d7" stroke-width="7"/>',
  'winter-coat':'<path d="M62 50 85 35h13l22 15 27 81-24 8-13-42v57H69V97l-13 42-24-8z" fill="#7293b4" stroke="#426681" stroke-width="4"/><path d="M63 51l27 33 29-34M90 84v70" stroke="#f2dfc0" stroke-width="7" fill="none"/>',
  'summer-shorts':'<path d="M46 55h88l10 68-43 9-11-31-11 31-43-9z" fill="#d99665" stroke="#aa664b" stroke-width="4"/><path d="M46 65h88" stroke="#f4cba7" stroke-width="8"/>',
  armchair:'<rect x="44" y="40" width="92" height="94" rx="15" fill="#c288a7"/><path d="M33 87q13-9 24 4l8 24h50l8-24q12-13 24-4v45q0 12-11 12H44q-11 0-11-12z" fill="#a96c90"/><path d="M51 140v18m79-18v18" stroke="#775950" stroke-width="7"/>',
  sailboat:'<path d="M25 121h128l-27 28H53z" fill="#ac7145"/><path d="M88 27v96m-5-86-45 72h45zm10 12 41 60H93z" fill="#ffefc2" stroke="#81908b" stroke-width="3"/><path d="M31 156q14-7 28 0t28 0 28 0 28 0" fill="none" stroke="#6bbacc" stroke-width="6"/>',
  ship:'<path d="M25 113h128l-27 33H52z" fill="#6a9eb0"/><path d="M50 110V86h76v24M64 86V65h43v21" fill="#f7e1b8" stroke="#587988" stroke-width="4"/><path d="M89 67V37h11v30" fill="#ad6e6c"/><path d="M27 155q14-7 28 0t28 0 28 0 28 0" fill="none" stroke="#76becd" stroke-width="6"/>',
  airplane:'<path d="m27 93 47-5 16-52 13 1-4 50 39-2q26 0 26 8t-25 9l-39-1 5 41H92l-16-41-49-2z" fill="#8bbecb" stroke="#4a8292" stroke-width="4"/><path d="M44 93h30m42 0h26" stroke="#e9fafa" stroke-width="4"/>',
  fox:'<path d="m35 36 45 21h19l44-21-10 48q15 31-43 63-58-32-43-63z" fill="#d99159" stroke="#a76341" stroke-width="4"/><path d="M46 100q29-4 44 31 15-35 44-31-3 27-44 48-40-21-44-48z" fill="#fff1d6"/><path d="M67 98h5m35 0h5m-26 30h8" stroke="#554348" stroke-width="6" stroke-linecap="round"/>',

  glass:'<path d="M51 40h79l-9 113H59z" fill="#b9e8ee" stroke="#5d9fae" stroke-width="4"/><ellipse cx="90" cy="40" rx="40" ry="9" fill="#ecffff" stroke="#5d9fae" stroke-width="4"/><path d="M60 98h61l-4 49H64z" fill="#75c5de"/>',
  bottle:'<path d="M75 41h30v28l21 32v46q0 12-10 12H65q-12 0-12-12v-46l22-32z" fill="#90cabb" stroke="#39766d" stroke-width="4"/><rect x="71" y="31" width="38" height="15" rx="4" fill="#9d7642"/><path d="M63 101h54v32H63z" fill="#f3e8b8"/>',
  jar:'<rect x="54" y="57" width="72" height="100" rx="16" fill="#b7e5df" stroke="#568c87" stroke-width="4"/><rect x="48" y="44" width="84" height="22" rx="5" fill="#c4984d"/><path d="M61 103h58v32H61z" fill="#7fc0cf"/>',
  pencil:'<path d="M41 137 113 37l21 14-73 100-31 16Z" fill="#f2bc63" stroke="#95642c" stroke-width="4"/><path d="m41 137 20 14-31 16zm72-100 10-13 22 15-11 12z" fill="#c97b88"/>',
  fan:'<path d="M90 143 30 88Q37 27 88 34q51-6 63 54z" fill="#d1848c" stroke="#94515d" stroke-width="4"/><path d="M90 143 49 61m41 82-19-99m19 99 4-110m-4 110 30-98m-30 98 50-73" fill="none" stroke="#fff0d3" stroke-width="3"/>',
  bus:'<rect x="24" y="48" width="132" height="84" rx="15" fill="#e1ae55" stroke="#9e7034" stroke-width="4"/><path d="M37 62h105v32H37z" fill="#d4f2f1"/><path d="M58 62v32m28-32v32m28-32v32" stroke="#ad7936" stroke-width="5"/><circle cx="53" cy="134" r="14" fill="#40525d"/><circle cx="132" cy="134" r="14" fill="#40525d"/>',
  bicycle:'<g fill="none" stroke-width="5" stroke-linejoin="round"><circle cx="45" cy="121" r="27" stroke="#526372"/><circle cx="135" cy="121" r="27" stroke="#526372"/><path d="M45 121 77 71l23 50H45l60-45h16l14 45-18-65h-13M64 68h24" stroke="#488e7c"/></g>',
  basket:'<path d="M35 88h110l-15 58H50z" fill="#dfb17a" stroke="#a27c49" stroke-width="5"/><path d="M54 91q4-71 36-70 31 0 36 70M48 108h84M53 127h75M68 92l8 51M90 92v51m23-51-8 51" fill="none" stroke="#8f623e" stroke-width="4"/>',
};
for(const [id,width] of [['bag-small',42],['bag-big',126]]){
  const x=90-width/2, step=42;
  custom[id]='<path d="M76 85V68q0-25 14-25t14 25v17" fill="none" stroke="#634865" stroke-width="7"/>'+
    '<rect x="'+x+'" y="80" width="'+width+'" height="60" rx="6" fill="#ac779c" stroke="#634865" stroke-width="3"/>'+
    '<path d="M'+x+' 151h'+width+Array.from({length:width/step+1},(_,i)=>'M'+(x+i*step)+' 146v11').join('')+'" stroke="#634865" stroke-width="3"/>';
}
export function illustration(item) {
  return item.art ? (custom[item.art]?image(custom[item.art]):card(item.art)) : gem(item);
}
export function itemLabel(item) {
  return item.label??traits.map(key=>textFor(key,item[key])).join(', ');
}
export function mark(key,value) {
  if(value===undefined){
    if(['color','shape','size'].includes(key))return icon(key);
    value=key==='pattern'?'stripes':key==='jewels'?'2':undefined;
  }
  if(key==='material') {
    const labels={wood:'#a5754a',metal:'#879ba9',cloth:'#ab7cac'};
    return image('<rect x="38" y="42" width="104" height="96" rx="15" fill="'+labels[value]+'"/><path d="M51 66h78M51 92h78m-78 24h78" stroke="#fff" opacity=".56" stroke-width="5"/>');
  }
  if(!traits.includes(key))return icon('category');
  return gem({...base,color:'mint',[key]:value},{badge:key==='color'});
}
export function labeled(art,label) {
  const n=el('span','relic-label');
  n.append(art,el('span','',label));
  return n;
}
export function effectArt(effect,item) {
  const n=svg('svg',{viewBox:'0 0 240 130','aria-hidden':'true'});
  const art=illustration(item);
  art.setAttribute('x','48');art.setAttribute('y','4');art.setAttribute('width','145');art.setAttribute('height','122');
  const value={
    travel:'<path d="M12 101h216" stroke="#84969b" stroke-width="10"/><path d="M16 101h205" stroke="#fff" stroke-dasharray="14 12" stroke-width="2"/>',
    scoop:'<path d="M113 31q9-14 17 0a10 10 0 0 1-17 0z" fill="#60b7db" class="relic-drop"/>',
    rain:'<path d="M45 9l-7 12m34-15-7 12m40-12-7 12m42-12-7 12m46-11-7 12m24-10-7 12" stroke="#75aed0" stroke-width="4" stroke-linecap="round" class="relic-rain"/>',
    draw:'<path d="M46 111q24-34 51-6t47 0 46-9" fill="none" stroke="#669485" stroke-width="4" stroke-dasharray="180" class="relic-stroke"/>',
    store:'<path d="M122 88l9 15q0 12-9 12t-9-12z" fill="#6bbdd8" class="relic-drop"/>',
    carry:'<rect x="79" y="72" width="81" height="20" rx="5" fill="#ebbb6b" stroke="#8b6739" class="relic-drop"/>',
  }[effect];
  if(effect==='travel')art.classList.add('relic-drive');
  if(value){
    const layer=svg('g');layer.innerHTML=value;
    n.append(...(effect==='travel'?[layer,art]:[art,layer]));
  }
  return n;
}
