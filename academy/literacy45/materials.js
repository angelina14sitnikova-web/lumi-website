import {literacyArt,artLabel,canIllustrate as literacyHasArt} from '../literacy/art.js';
import {picture} from '../speech/art.js';
import {lexicon} from '../data/literacy45/words.js';
import {worlds} from '../data/literacy45/worlds.js';

const asset=name=>new URL('./media/'+name,import.meta.url).href;
const legacy=new Set(['bell','drum','leaves','bird','stream','rain','rattle','dog','cat','cow','duck','paper']);
const byWord={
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
 'single-sound':'Отдельный звук речи','whole-word':'Целое слово','footsteps':'Шаги','door':'Дверь',
};
function art(id){
 if(legacy.has(id)){
  const image=document.createElement('img');image.alt='';image.src=new URL('../literacy/media/forest/'+id+'.webp',import.meta.url).href;
  return image;
 }
 if(id==='single-sound')return literacyArt('other');
 if(id==='whole-word')return literacyArt('human');
 if(id==='footsteps')return simple('<path d="M63 26q19 0 22 27l-9 36-25 1-5-40q1-23 17-24m44 63q20 0 20 23l-4 38-26 3-11-33q-7-24 21-31z" fill="#91b29d"/>');
 if(id==='door')return simple(byWord['дверь']);
 const entry=lexicon[id];
 if(!entry)return literacyArt(id);
 if(byWord[entry.spelling])return simple(byWord[entry.spelling]);
 if(['som','whale','turtle','elephant'].includes(entry.art))return literacyArt(entry.art);
 if(entry.spelling==='суп')return picture('soup');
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
  canIllustrate:id=>Boolean(lexicon[id]||['single-sound','whole-word','footsteps','door'].includes(id)||literacyHasArt(id)),
  describe:clip=>records[clip]?.text??artLabel(typeof clip==='string'?clip:clip.sound),
  success:'voice:Получилось!',retry:'voice:Послушай ещё раз. Можно попробовать снова.',
 };
}
