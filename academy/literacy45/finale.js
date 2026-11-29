import {programUrl,moduleStars} from '../course-model.js';
import {el,button} from '../writing/ui.js';
import {downloadImage,toBlob,printDrawing} from '../writing/gallery.js';
import {mountCrystalOrgan} from './organ.js';

const key='lumi.academy.literacy45.crystals.v1';
const award='Мастер хрустальных звуков Академии Луми';
const prefix=new URL('./media/',import.meta.url);
const effects=[
 'Звуки окружающего мира и речь','Длительность звучания','Первые звуки слов',
 'Различение звуков','Ритм и интонация','Большой звуковой концерт',
];
function image(name,alt=''){
 const img=el('img');img.src=new URL(name,prefix);img.alt=alt;return img;
}
function link(label,url){
 const a=el('a','academy-button',label);a.href=url;return a;
}
function diploma(){
 const section=el('section','crystal-diploma ym-hide-content');
 const input=el('input','ym-disable-keys');input.maxLength=45;input.autocomplete='off';input.spellcheck=false;
 input.setAttribute('aria-label','Имя ребёнка по желанию');
 const label=el('label','','Имя ребёнка по желанию');label.append(input);
 const canvas=el('canvas');canvas.width=1440;canvas.height=1018;
 canvas.setAttribute('aria-label',award);
 const ctx=canvas.getContext('2d');
 const lumi=el('img');lumi.src=new URL('../../images/lumi-transparent.png',import.meta.url);
 const icon=image('medal-6.svg');
 const status=el('p','literacy-message');status.setAttribute('role','status');
 function paint(){
  if(!ctx)return;
  const fill=ctx.createLinearGradient(0,0,1440,1018);
  fill.addColorStop(0,'#e5daf4');fill.addColorStop(.54,'#fff6e5');fill.addColorStop(1,'#dbeff8');
  ctx.fillStyle=fill;ctx.fillRect(0,0,1440,1018);
  ctx.strokeStyle='#c09956';ctx.lineWidth=6;ctx.strokeRect(42,42,1356,934);
  ctx.lineWidth=2;ctx.strokeRect(58,58,1324,902);
  ctx.fillStyle='#4d4369';ctx.textAlign='center';
  ctx.font='44px Georgia';ctx.fillText('Игровая грамота',720,160);
  ctx.font='bold 63px Georgia';ctx.fillText('Мастер хрустальных звуков',720,263,1280);
  ctx.font='bold 45px Georgia';ctx.fillText('Академии Луми',720,335);
  if(lumi.naturalWidth){
   const scale=Math.min(390/lumi.naturalWidth,365/lumi.naturalHeight);
   const w=lumi.naturalWidth*scale,h=lumi.naturalHeight*scale;
   ctx.drawImage(lumi,330-w/2,638-h/2,w,h);
  }
  if(icon.naturalWidth)ctx.drawImage(icon,863,655,147,147);
  ctx.font='bold 46px Georgia';ctx.fillText(input.value.trim()||'Юный мастер звуков',934,539,698);
  ctx.font='28px sans-serif';ctx.fillText('36 уроков · 6 медалей · 6 кристаллов',934,598,698);
  ctx.font='27px sans-serif';ctx.fillText('Памятная награда за прохождение курса',720,900,1100);
 }
 for(const item of [lumi,icon])item.addEventListener('load',paint);
 input.addEventListener('input',paint);
 const exportDiploma=async print=>{
  try{
   if(!lumi.complete||!icon.complete||!lumi.naturalWidth||!icon.naturalWidth)throw Error('Images loading');
   paint();const blob=await toBlob(canvas);
   if(print)await printDrawing(blob);else downloadImage(blob,'lumi-crystal-sounds.png');
   status.textContent='';
  }catch{status.textContent='Проверьте, загрузились ли иллюстрации, и попробуйте ещё раз.';}
 };
 const nav=el('div','lesson-actions');
 nav.append(button('Скачать PNG',()=>void exportDiploma(false)),button('Распечатать',()=>void exportDiploma(true)));
 section.append(el('h2','','Игровая грамота'),label,canvas,nav,status);paint();return section;
}

export function mountCrystalFinale(root,course,complete){
 const css=el('link');css.rel='stylesheet';css.href=new URL('style.css',import.meta.url);document.head.append(css);
 document.body.classList.add('crystal-print-page');
 root.replaceChildren(el('h1','','Дворец хрустального органа'));
 const stars=course.modules.reduce((sum,module)=>sum+moduleStars(course,module),0);
 if(!complete){
  root.append(el('p','','Пройдено уроков: '+stars+' из 36. Закончи уроки, чтобы открыть финальный зал.'),link('К урокам',programUrl(course)));
  return;
 }
 let installed=0;
 try{
  const saved=Number(localStorage.getItem(key));
  if(Number.isInteger(saved))installed=Math.max(0,Math.min(6,saved));
 }catch{}
 const stage=el('div','crystal-final-stage');stage.style.backgroundImage='url("'+new URL('palace.webp',prefix)+'")';
 const sockets=el('div','crystal-sockets'),bank=el('div','crystal-bank'),organHost=el('div','crystal-instrument');
 const status=el('p','literacy-message');status.setAttribute('role','status');
 const prizes=el('section','crystal-final-reward');
 const organ=mountCrystalOrgan(organHost,{unlocked:installed});
 function install(index){
  if(index!==installed)return;
  installed++;
  try{localStorage.setItem(key,String(installed));}catch{}
  status.textContent=effects[index]+'. Кристаллов в органе: '+installed+' из 6.';
  organ.unlock(installed);organ.playCrystal(index);draw();
  sockets.querySelector('button:enabled')?.focus();
 }
 function draw(){
  sockets.replaceChildren();bank.replaceChildren();
  for(const [index,module] of course.modules.entries()){
   const asset='crystal-'+(index+1)+'.svg';
   const slot=button('',()=>install(index));
   slot.className='crystal-slot';slot.disabled=index!==installed;slot.dataset.socket=index;
   slot.setAttribute('aria-label',(index<installed?'Установлен: ':'Установи: ')+module.crystal);
   if(index<installed){slot.classList.add('installed');slot.append(image(asset));}
   else slot.append(el('span','crystal-empty','◇'));
   sockets.append(slot);
   if(index<installed)continue;
   const crystal=button('',()=>install(index));
   crystal.className='crystal-piece';crystal.disabled=index!==installed;
   crystal.setAttribute('aria-label',module.crystal);
   crystal.append(image(asset));
   crystal.addEventListener('pointerdown',event=>crystal.setPointerCapture(event.pointerId));
   crystal.addEventListener('pointerup',event=>{
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-socket]');
    if(Number(target?.dataset.socket)===index)install(index);
   });
   bank.append(crystal);
  }
  bank.hidden=installed===6;
  if(installed<6||prizes.childElementCount)return;
  stage.classList.add('crystal-final-open');
  const starsRow=el('p','crystal-stars','★ '.repeat(stars));starsRow.setAttribute('aria-label',stars+' звёзд');
  const medals=el('div','crystal-medals');
  medals.append(...course.modules.map((module,i)=>image('medal-'+(i+1)+'.svg',module.reward)));
  prizes.append(el('h2','','Орган снова звучит!'),starsRow,medals,diploma());
 }
 stage.append(sockets);draw();
 const nav=el('div','lesson-actions');
 nav.append(link('Повторить уроки',programUrl(course)),link('Вернуться в Академию','age-4-5.html'));
 root.append(el('p','','Коснись кристалла или перенеси его в гнездо. Когда орган откроется, сыграй свою мелодию.'),stage,bank,status,organHost,prizes,nav);
}
