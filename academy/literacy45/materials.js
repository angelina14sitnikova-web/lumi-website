import {literacyArt,artLabel,canIllustrate as literacyHasArt} from '../literacy/art.js';
import {picture} from '../speech/art.js';
import {lexicon} from '../data/literacy45/words.js';
import {worlds} from '../data/literacy45/worlds.js';

const asset=name=>new URL('./media/'+name,import.meta.url).href;
const legacy=new Set(['bell','drum','leaves','bird','stream','rain','rattle','dog','cat','cow','duck','paper']);
const byWord={
 'иглы':'<path d="M60 126 122 41m-40 103 64-87m-100 52 62-82" stroke="#8296aa" stroke-width="5" stroke-linecap="round"/><path d="m115 42 8-12q9 1 6 9l-8 10m17 2 8-11q9 1 6 9l-9 10m-43-37 7-10q9 0 7 8l-8 9" stroke="#8296aa" stroke-width="4" fill="none"/>',
 'аист':'<path d="M65 103q-8-31 22-42 18-3 31 11l19 1-16 7-13-4-8 23q-13 30-40 16-20-7-24-19l26 9z" fill="#f8f7eb" stroke="#8295a4" stroke-width="3"/><path d="M132 71l29 5-29 4M72 123l-10 36m18-36 10 36" stroke="#d17a67" stroke-width="5"/><path d="M61 106q-17-10-27-28 34 0 51 24z" fill="#586271"/><circle cx="116" cy="68" r="2" fill="#414d55"/>',
 'бак':'<path d="M42 54h95l-10 90H54z" fill="#85a7b3" stroke="#687f88" stroke-width="4"/><ellipse cx="90" cy="54" rx="48" ry="12" fill="#d4e4e8" stroke="#687f88" stroke-width="4"/><path d="M54 83h73m-67 27h60" stroke="#a5bfca" stroke-width="5"/>',
 'лук':'<path d="M92 54q9-25 22-36m-24 40-9-34" stroke="#87a76f" stroke-width="6" fill="none"/><path d="M90 46q7 20 36 43 27 20 8 48-21 24-61 14-38-9-31-36 4-18 24-41z" fill="#d6996c" stroke="#ae795a" stroke-width="4"/><path d="M89 58q-34 43-23 71m34-71q33 39 22 72" stroke="#efbb93" stroke-width="4" fill="none"/>',
 'люк':'<ellipse cx="90" cy="100" rx="60" ry="40" fill="#aab6b9" stroke="#71888c" stroke-width="5"/><ellipse cx="90" cy="96" rx="49" ry="28" fill="#cbd1cc" stroke="#71888c" stroke-width="4"/><path d="M50 91h81m-71-12h61m-61 25h61" stroke="#71888c" stroke-width="4"/>',
 'мял':'<path d="M42 88 61 49l26 18 29-13 21 34-18 24 17 27-47 9-18-17-39 7z" fill="#f7ecdb" stroke="#b9a58c" stroke-width="4"/><path d="m50 82 27 14 12-20 20 22 19-10m-56 38 8-27 37 10" stroke="#c5b69c" stroke-width="4" fill="none"/>',
 'нёс':'<path d="M78 74q25-24 48 0v38H76zM90 110l-23 35m40-35 19 35" fill="#81afb6" stroke="#638691" stroke-width="8" stroke-linecap="round"/><circle cx="99" cy="48" r="24" fill="#e6c09a"/><rect x="35" y="80" width="55" height="38" rx="8" fill="#ad856d"/><path d="M57 102q24 15 35-15" fill="none" stroke="#edc597" stroke-width="8"/>',
 'шок':'<circle cx="90" cy="85" r="57" fill="#f1d39e"/><path d="M55 58q11-13 23-4m25 0q12-9 23 4" fill="none" stroke="#70535a" stroke-width="5"/><circle cx="68" cy="75" r="6" fill="#4f4350"/><circle cx="111" cy="75" r="6" fill="#4f4350"/><ellipse cx="89" cy="108" rx="15" ry="19" fill="#795560"/>',
 'облако':'<path d="M38 122Q18 110 31 91q10-14 28-12 7-29 29-31 26-4 39 21 26-1 32 21 8 30-22 34H38z" fill="#e3f3f8" stroke="#8ab6ca" stroke-width="5"/>',
 'мак':'<path d="M90 145V77m0 36q-20-27-46-21m46 12q13-22 37-23" stroke="#648f78" fill="none" stroke-width="7"/><path d="M93 76c-25 16-63 0-47-30 8-14 34-21 44-7 19-20 54-4 51 17-4 20-36 29-48 20z" fill="#d86f77"/><ellipse cx="90" cy="58" rx="16" ry="12" fill="#564451"/>',
 'шишка':'<path d="M94 33q44 17 34 74-10 41-33 45-30-3-43-38-15-38 18-71z" fill="#ab785a"/><path d="M66 61q19 24 40 0m-47 20q28 26 56 0m-52 18q25 24 51 0m-43 20q17 16 32 0" stroke="#dfb38a" stroke-width="7" fill="none" stroke-linecap="round"/>',
 'сок':'<path d="M53 48h72l-9 99H63z" fill="#cce3de" stroke="#709f9c" stroke-width="5"/><path d="M61 80h55l-5 59H67z" fill="#eab565"/><path d="m100 81 13-44 15-9" stroke="#c4778d" stroke-width="6" fill="none"/>',
 'дверь':'<path d="M37 153V36q53-27 106 0v117" fill="#dbba9a" stroke="#a47763" stroke-width="9"/><path d="M43 147V37l66 17v93z" fill="#b98769"/><circle cx="94" cy="92" r="5" fill="#f5cc74"/>',
 'самолёт':'<path d="M14 99 76 85l21-57q8-12 21-1l-10 52 40 4 18 12-8 11-65 3-25 39-12-1 10-35-43-2z" fill="#a9cbd9" stroke="#638a9f" stroke-width="4"/>',
};
function simple(body){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 180 180');svg.setAttribute('aria-hidden','true');svg.innerHTML=body;return svg;
}
const labels={
 'same':'Одинаково','different':'По-разному','ready':'Продолжить','together':'Выполнили вместе',
 'four':'Четыре хлопка','single-sound':'Отдельный звук речи','whole-word':'Целое слово','footsteps':'Шаги','door':'Дверь',
};
export function art(id){
 if(legacy.has(id)){
  const image=document.createElement('img');image.alt='';image.src=new URL('../literacy/media/forest/'+id+'.webp',import.meta.url).href;
  return image;
 }
 if(id==='sled')return simple('<path d="M40 113h91q25 0 21-15m-103 9 8-31m60 31-8-31" stroke="#789ab0" fill="none" stroke-width="7" stroke-linecap="round"/><path d="M41 74h88" stroke="#c78a63" stroke-width="12" stroke-linecap="round"/>');
 if(['one','two','three','four'].includes(id)){
  const count=['one','two','three','four'].indexOf(id)+1;
  return simple(Array.from({length:count},(_,i)=>'<circle cx="'+(90+(i-(count-1)/2)*38)+'" cy="90" r="13" fill="#ab86ba"/>').join(''));
 }
 if(id==='single-sound')return literacyArt('other');
 if(id==='whole-word')return literacyArt('human');
 if(id==='footsteps')return simple('<path d="M63 26q19 0 22 27l-9 36-25 1-5-40q1-23 17-24m44 63q20 0 20 23l-4 38-26 3-11-33q-7-24 21-31z" fill="#91b29d"/>');
 if(id==='door')return simple(byWord['дверь']);
 const entry=lexicon[id];
 if(!entry)return ['stage','park','house','girl','happy','sad','book'].includes(id)?picture(id):literacyArt(id);
 if(byWord[entry.spelling])return simple(byWord[entry.spelling]);
 if(['som','whale','turtle','elephant','goat','braid'].includes(entry.art))return literacyArt(entry.art);
 if(entry.spelling==='суп')return picture('soup');
 if(entry.spelling==='сумка')return picture('cloth-bag');
 return picture(entry.art);
}
export async function openMaterials(world){
 const folder=worlds[world-1][3];
 const response=await fetch(asset(folder+'-audio.json'));
 if(!response.ok)throw Error('Не загрузилась библиотека звуков');
 const records=await response.json();
 const manifest={},clips={};
 for(const [id,entry] of Object.entries(records)){
  const href=new URL(entry.file,import.meta.url).href;
  manifest[href]=href;
  clips[id]=entry.offset==null?{sound:href}:{sound:href,offset:entry.offset,duration:entry.duration};
 }
 return {cover:asset(folder+'.webp'),lumi:new URL('../literacy/media/forest/lumi-listen.webp',import.meta.url).href,
  manifest,clips,labels,art,
  label:id=>lexicon[id]?.spelling??artLabel(id),
  canIllustrate:id=>Boolean(lexicon[id]||['single-sound','whole-word','footsteps','door','sled','one','two','three','four'].includes(id)||literacyHasArt(id)),
  describe:clip=>records[clip]?.text??artLabel(typeof clip==='string'?clip:clip.sound),
  success:'voice:Получилось!',retry:'voice:Послушай ещё раз. Можно попробовать снова.',
 };
}
