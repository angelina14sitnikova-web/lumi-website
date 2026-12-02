import { el,button } from '../writing/ui.js';
import { toBlob,downloadImage,printDrawing } from '../writing/gallery.js';
import { storyStore } from '../speech45/stories.js';
import { createLessonAudio } from '../literacy/audio.js';
import { words } from '../data/literacy56/words.js';
import { activityArt,activityLabel,openMaterials } from './course.js';
import { artUrl } from './worlds.js';

const db=storyStore('lumi-literacy56-atlas-v1');
const labels={group:'Коллекция',first:'Первый звук',last:'Последний звук',syllables:'Слоговые дорожки',scheme:'Звуковые схемы'};
const colors={vowel:'#bd3451',hard:'#295fae',soft:'#25845b'};
const makePage=()=>({id:crypto.randomUUID(),title:'',view:'group',items:[],updated:Date.now()});
function load(src){
  return new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;
  });
}
function exportable(id){
  const node=activityArt(id);
  if(node.tagName==='IMG')return load(node.src);
  node.setAttribute('width','180');node.setAttribute('height','180');
  return load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(node)));
}
function drawChip(ctx,kind,x,y){
  ctx.fillStyle=colors[kind]??'#9b86ca';
  ctx.beginPath();
  if(kind==='vowel')ctx.arc(x+14,y+14,14,0,Math.PI*2);
  else ctx.roundRect(x,y,28,28,5);
  ctx.fill();
  ctx.fillStyle='#fff';
  if(kind==='hard')ctx.fillRect(x+9,y+9,10,10);
  else if(kind==='soft'){
    ctx.save();ctx.translate(x+14,y+14);ctx.rotate(Math.PI/4);ctx.fillRect(-5,-5,10,10);ctx.restore();
  }else{
    ctx.beginPath();ctx.arc(x+14,y+14,5,0,Math.PI*2);ctx.fill();
  }
}
const arranged=page=>page.view==='first'||page.view==='last'?[...page.items].sort((a,b)=>words[a][page.view].localeCompare(words[b][page.view])):page.items;
async function exportPage(page){
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=220+Math.max(1,Math.ceil(page.items.length/4))*185;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#faf1df';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(await load(artUrl('world-6')),0,0,960,158);
  ctx.fillStyle='#48426a';ctx.font='bold 34px Georgia';ctx.textAlign='center';
  ctx.fillText(page.title||labels[page.view],480,207,880);
  const items=arranged(page);
  const images=await Promise.all(items.map(exportable));
  items.forEach((id,index)=>{
    const x=27+229*(index%4),y=221+185*Math.floor(index/4);
    ctx.fillStyle='#fffafa';ctx.beginPath();ctx.roundRect(x,y,215,170,16);ctx.fill();
    ctx.drawImage(images[index],x+54,y+4,108,108);
    const word=words[id];
    ctx.font='20px sans-serif';ctx.fillStyle='#41315e';
    ctx.fillText(word.spelling,x+108,y+124,208);
    if(page.view==='scheme'||page.view==='syllables'){
      const chips=page.view==='scheme'?word.soundCategories:Array(word.syllables).fill('crystal');
      chips.forEach((kind,i)=>drawChip(ctx,kind,x+108-chips.length*15+i*30,y+134));
    }else if(page.view==='first'||page.view==='last'){
      ctx.fillText('['+word[page.view]+']',x+108,y+151,208);
    }
  });
  return toBlob(canvas);
}
export async function mountAtlas(root){
  let page=makePage();
  const status=el('p');status.setAttribute('role','status');
  const list=el('div','literacy56-palette');
  const canvas=el('div','literacy56-atlas-sheet');
  const collection=el('div','literacy56-palette');
  const name=el('input','ym-disable-keys');name.maxLength=55;name.autocomplete='off';name.setAttribute('aria-label','Название страницы');
  name.placeholder='Название страницы по желанию';
  name.addEventListener('input',()=>{page.title=name.value;});
  let audio;
  async function all(){
    try{
      const materials=await Promise.all([1,3,4,5,6].map(openMaterials));
      const clips=Object.assign({},...materials.map(entry=>entry.clips));
      const manifest=Object.assign({},...materials.map(entry=>entry.manifest));
      audio=createLessonAudio(manifest);
      window.addEventListener('pagehide',()=>audio.dispose(),{once:true});
      for(const id of Object.keys(words).filter(id=>clips[id])){
        const node=button(activityLabel(id),()=>{
          void audio.play([clips[id]]).catch(()=>{status.textContent='Не удалось воспроизвести название.';});
          if(!page.items.includes(id)&&page.items.length<16){page.items.push(id);paint();}
        });
        node.classList.add('literacy56-tile');node.prepend(activityArt(id));collection.append(node);
      }
    }catch{status.textContent='Не удалось загрузить звуки атласа. Обновите страницу для повторной попытки.';}
  }
  const select=el('select');select.setAttribute('aria-label','Вид страницы');
  for(const [value,title] of Object.entries(labels)){
    const option=el('option','',title);option.value=value;select.append(option);
  }
  select.addEventListener('change',()=>{page.view=select.value;paint();});
  async function refresh(){
    try{
      const pages=(await db.all()).sort((a,b)=>b.updated-a.updated);
      list.replaceChildren(...pages.map(saved=>button(saved.title||'Страница от '+new Date(saved.updated).toLocaleDateString('ru-RU'),()=>{
        page=structuredClone(saved);paint();
      })));
    }catch{status.textContent='Локальное хранилище недоступно в этом браузере.';}
  }
  function paint(){
    name.value=page.title;select.value=page.view;
    const ordered=arranged(page);
    canvas.replaceChildren(...ordered.map(id=>{
      const word=words[id];
      const card=el('article');
      const art=activityArt(id);
      const note=page.view==='first'||page.view==='last'?el('p','','['+word[page.view]+']'):
        page.view==='scheme'?activityArt('scheme-'+word.soundCategories.map(kind=>kind[0]).join('')):
        page.view==='syllables'?activityArt('syllable-track-'+word.syllables):null;
      card.append(art,el('p','',word.spelling));
      if(note)card.append(note);
      card.append(button('Убрать',()=>{page.items=page.items.filter(item=>item!==id);paint();}));
      return card;
    }));
  }
  async function save(){
    if(!page.items.length){status.textContent='Выбери хотя бы одну картинку.';return;}
    try{
      page.updated=Date.now();await db.save(page);
      status.textContent='Страница сохранена на этом устройстве.';await refresh();
    }catch{status.textContent='Браузер не смог сохранить страницу. Её можно выгрузить в PNG.';}
  }
  async function exportAs(print){
    if(!page.items.length){status.textContent='Выбери хотя бы одну картинку.';return;}
    try{const png=await exportPage(page);if(print)await printDrawing(png);else downloadImage(png,'lumi-sound-atlas.png');}
    catch{status.textContent='Не удалось подготовить страницу. Проверьте, загрузились ли картинки.';}
  }
  const commands=el('div','lesson-actions');
  commands.append(button('Сохранить страницу',save,true),
    button('Новая страница',()=>{page=makePage();status.textContent='';paint();}),
    button('Экспорт PNG',()=>void exportAs(false)),button('Распечатать',()=>void exportAs(true)),button('Остановить звук',()=>audio?.stop()),
    button('Удалить страницу',async()=>{
      if(!confirm('Удалить эту страницу атласа?'))return;
      try{await db.remove(page.id);page=makePage();paint();await refresh();status.textContent='Страница удалена.';}
      catch{status.textContent='Не удалось удалить страницу.';}
    }));
  root.append(el('p','','Нажми на картинку, чтобы услышать название и добавить её в свою коллекцию.'),
    el('h2','','Мои страницы'),list,name,select,canvas,commands,status,el('h2','','Коллекция картинок'),collection);
  paint();void all();void refresh();
}
