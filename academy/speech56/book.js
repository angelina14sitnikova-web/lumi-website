import {button,el} from '../writing/ui.js';
import {downloadImage,toBlob} from '../writing/gallery.js';
import {storyStore,loadPicture,lines} from '../speech45/stories.js';
import {picture,caption} from '../speech/art.js';
import {worlds} from '../data/speech56/metadata.js';

const database=storyStore('lumi.academy.speech56.books');
const palette=[['rabbit','Зайчик'],['fox','Лисёнок'],['squirrel','Белочка'],['lumi','Луми'],['girl','Девочка'],['boy','Мальчик']];
const objects=[['map','Карта'],['lamp','Фонарь'],['flower','Цветок'],['book','Книга'],['boat','Кораблик'],['letter','Письмо'],['ball','Мяч']];
const wardrobe=[['none','Без аксессуара'],['scarf','Шарф'],['cape','Плащ'],['crown','Корона'],['bag','Рюкзак']];
const backgrounds=worlds.map(([name],i)=>[String(i+1),name]);
const mascot=new URL('../../images/lumi-transparent.png',import.meta.url);
const sceneSrc=world=>new URL(`./media/world-${world}.webp`,import.meta.url).href;
const newPage=()=>({background:'1',entities:[],text:''});
const newBook=()=>({id:crypto.randomUUID(),title:'',updated:Date.now(),created:Date.now(),pages:[newPage(),newPage(),newPage()]});
const clamp=n=>Math.min(.9,Math.max(.1,n));
function figure(id){
 if(id==='lumi'){const img=el('img');img.src=mascot;img.alt='Луми';img.draggable=false;return img;}
 const graphic=picture(id);graphic.setAttribute('aria-label',caption(id));return graphic;
}
function image(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
function cover(ctx,img,w,h){const ratio=Math.max(w/img.width,h/img.height),iw=img.width*ratio,ih=img.height*ratio;ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);}
async function exportPage(page,title='',backgroundFor=sceneSrc){
 const canvas=el('canvas'),w=1120,h=660;canvas.width=w;
 const ctx=canvas.getContext('2d');
 ctx.font='30px sans-serif';const words=page.text.trim()?lines(ctx,page.text,970):[];
 const titleHeight=title.trim()?88:0;const storyHeight=words.length?words.length*39+55:0;canvas.height=h+titleHeight+storyHeight;
 ctx.fillStyle='#fff5e3';ctx.fillRect(0,0,w,canvas.height);ctx.save();ctx.translate(0,titleHeight);
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();cover(ctx,await image(backgroundFor(page.background)),w,h);
 const content=await Promise.all(page.entities.map(async a=>({a,img:await loadPicture(a.art),accessory:a.dress&&a.dress!=='none'?await loadPicture(a.dress):null})));
 for(const {a,img,accessory} of content){
  const size=(a.kind==='hero'?198:141)*(a.scale??1), ratio=Math.min(size/img.width,size/img.height), iw=img.width*ratio,ih=img.height*ratio;
  const x=a.x*w,y=a.y*h;ctx.drawImage(img,x-iw/2,y-ih/2,iw,ih);
  if(accessory)ctx.drawImage(accessory,x+iw*.15,y-ih*.16,61,61);
 }
 ctx.restore();ctx.fillStyle='#423559';
 if(titleHeight){ctx.font='bold 39px Georgia';ctx.textAlign='center';ctx.fillText(title,w/2,58,1000);}
 ctx.textAlign='left';ctx.font='30px sans-serif';words.forEach((text,i)=>ctx.fillText(text,75,h+titleHeight+42+i*39,970));
 return toBlob(canvas);
}
function field(name,input){const label=el('label','',name);input.setAttribute('aria-label',name);label.append(input);return label;}
function choice(name,options,value,change){const select=el('select');for(const [id,title] of options){const o=el('option','',title);o.value=id;select.append(o);}select.value=value;select.addEventListener('change',()=>change(select.value));return field(name,select);}
function sprite(item){
 const node=el('span','golden-book-sprite');node.append(figure(item.art));
 if(item.dress&&item.dress!=='none'){const worn=el('span','golden-worn');worn.append(figure(item.dress));node.append(worn);}
 return node;
}
export function mountBook(root,{
 store=database,backgroundFor=sceneSrc,backgroundOptions=backgrounds,heroes=palette,props=objects,
 formats=[],formalCover=false,playPrompt,selectBook,
}={}){
 const view=el('section','golden-book story-library ym-hide-content');
 const status=el('p','speech-status');status.setAttribute('role','status');root.append(view);
 let generation=0,printing=false;
 function base(text){generation++;status.textContent='';view.replaceChildren(el('h2','',text),status);}
 async function png(page,title){try{downloadImage(await exportPage(page,title,backgroundFor),'lumi-story-page.png');}catch{status.textContent='Не удалось подготовить эту страницу.';}}
 async function print(book){
  if(printing)return;printing=true;
  const printout=el('section','golden-print ym-hide-content'),urls=[];
  function cleanup(){printout.remove();document.body.classList.remove('golden-print-page');urls.forEach(URL.revokeObjectURL);printing=false;}
  try{
   const blobs=await Promise.all(book.pages.map((page,i)=>exportPage(page,i===0?book.title:'',backgroundFor)));
   for(const blob of blobs){const url=URL.createObjectURL(blob);urls.push(url);const img=await image(url);img.alt='Страница истории';printout.append(img);}
   document.body.append(printout);document.body.classList.add('golden-print-page');window.addEventListener('afterprint',cleanup,{once:true});window.print();
  }catch{cleanup();status.textContent='Не удалось подготовить книгу для печати.';}
 }
 function board(page,edit,selected){
  const surface=el('div','golden-book-board');surface.style.backgroundImage=`url("${backgroundFor(page.background)}")`;
  let drag;
  for(const [i,item] of page.entities.entries()){
   const node=edit?button('',()=>edit(i)):el('div');node.className='golden-book-piece';node.style.left=item.x*100+'%';node.style.top=item.y*100+'%';
   node.style.width=(item.kind==='hero'?19:14)*(item.scale??1)+'%';node.append(sprite(item));
   if(edit){node.setAttribute('aria-label',caption(item.art));node.setAttribute('aria-pressed',String(selected===i));
    node.addEventListener('pointerdown',event=>{if(event.button!==0||drag)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};try{node.setPointerCapture(event.pointerId);}catch{}});
    node.addEventListener('pointermove',event=>{
     if(drag?.id!==event.pointerId)return;
     if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6&&!drag.moved)return;
     drag.moved=true;const box=surface.getBoundingClientRect();item.x=clamp((event.clientX-box.left)/box.width);item.y=clamp((event.clientY-box.top)/box.height);
     node.style.left=item.x*100+'%';node.style.top=item.y*100+'%';
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(name,event=>{if(drag?.id===event.pointerId){const moved=drag.moved;drag=null;if(moved)edit(i);}});
   }
   surface.append(node);
  }
  return surface;
 }
 function editor(book){
  base('Конструктор книги');
  const title=el('input','ym-disable-keys');title.maxLength=80;title.value=book.title;title.autocomplete='off';
  title.addEventListener('input',()=>{book.title=title.value;});view.append(field('Название книги по желанию',title));
  if(formats.length){
   const situation=el('p','speech-model');
   const renderPrompt=()=>{situation.textContent=formats.find(([id])=>id===book.format)?.[2]??formats[0][2];};
   view.append(choice('Литературный формат',formats,book.format??formats[0][0],value=>{book.format=value;renderPrompt();}),situation);
   if(playPrompt)view.append(button('Послушать речевую опору',()=>playPrompt(situation.textContent,status)));
   renderPrompt();
  }
  const pages=el('div');view.append(pages);
  const draw=()=>{
   pages.replaceChildren();
   for(const [i,page] of book.pages.entries()){
    const frame=el('section','story-page');frame.append(el('h3','',formalCover&&i===0?'Обложка':`Страница ${formalCover?i:i+1}`));
    let selected=-1,hero=heroes[0][0],object=props[0][0],dress='none';
    const stage=el('div');
    const position=el('div','lesson-actions');
    const redraw=()=>{
     stage.replaceChildren(board(page,index=>{selected=index;redraw();},selected));position.replaceChildren();
     if(selected<0||!page.entities[selected])return;
     const item=page.entities[selected];
     for(const [label,dx,dy] of [['Левее',-.08,0],['Правее',.08,0],['Выше',0,-.08],['Ниже',0,.08]]){
      position.append(button(label,()=>{item.x=clamp(item.x+dx);item.y=clamp(item.y+dy);redraw();}));
     }
     if(formalCover){
      for(const [caption,delta] of [['Уменьшить',-.15],['Увеличить',.15]])position.append(button(caption,()=>{
       item.scale=Math.min(1.65,Math.max(.55,(item.scale??1)+delta));redraw();
      }));
     }
     position.append(button('Убрать выбранное',()=>{page.entities.splice(selected,1);selected=-1;redraw();}));
    };
    function add(art,kind){
     if(page.entities.length>=10){status.textContent='На этой странице уже 10 фигур. Можно добавить страницу.';return;}
     const x=.23+(page.entities.length%4)*.17,y=.52+(Math.floor(page.entities.length/4)%3)*.10;
     page.entities.push({art,kind,dress:kind==='hero'?dress:'none',x,y});selected=page.entities.length-1;redraw();
    }
    frame.append(choice('Фон',backgroundOptions,page.background,value=>{page.background=value;redraw();}),stage,position);
    const controls=el('div','story-options');
    controls.append(choice('Герой',heroes,hero,value=>{hero=value;}),choice('Одежда или аксессуар',wardrobe,dress,value=>{dress=value;}),
     button('Добавить героя',()=>add(hero,'hero')),choice('Предмет',props,object,value=>{object=value;}),button('Добавить предмет',()=>add(object,'object')));
    const text=el('textarea','ym-disable-keys');text.maxLength=380;text.rows=3;text.value=page.text;text.addEventListener('input',()=>{page.text=text.value;});
    const flow=el('div','lesson-actions');
    const up=button('Страницу раньше',()=>{[book.pages[i-1],book.pages[i]]=[book.pages[i],book.pages[i-1]];draw();});up.disabled=i<=(formalCover?1:0);
    const down=button('Страницу позже',()=>{[book.pages[i+1],book.pages[i]]=[book.pages[i],book.pages[i+1]];draw();});down.disabled=i===book.pages.length-1||(formalCover&&i===0);
    const del=button('Убрать страницу',()=>{if(book.pages.length>1&&confirm('Убрать эту страницу из книги?')){book.pages.splice(i,1);draw();}});del.disabled=book.pages.length<=1||(formalCover&&i===0);
    flow.append(up,down,del,button('Скачать страницу PNG',()=>void png(page,i===0?book.title:'')));
    frame.append(controls,field('Текст страницы по желанию (ввод взрослым)',text),flow);pages.append(frame);redraw();
   }
  };
  const actions=el('div','lesson-actions');const save=button('Сохранить книгу',async()=>{
   save.disabled=true;
   try{book.updated=Date.now();await store.save(book);open(book);}
   catch{status.textContent='Браузер не сохранил книгу. Страницы можно скачать в PNG.';}
   finally{save.disabled=false;}
  },true);
  actions.append(button('Добавить страницу',()=>{if(book.pages.length<10){book.pages.push(newPage());draw();}else status.textContent='В книге уже 10 страниц.';}),save,
   button('Распечатать книгу',()=>void print(book)),button('Мои книги',()=>void library()));view.append(actions);draw();
 }
 function open(book){
  base(book.title.trim()||'Моя история');
  function pageAt(i){
   const page=book.pages[i],frame=el('section','story-page');
   frame.append(el('h3','',formalCover&&i===0?'Обложка':'Страница '+(formalCover?i:i+1)),board(page),el('p','story-text',page.text),button('Скачать страницу PNG',()=>void png(page,i===0?book.title:'')));
   return frame;
  }
  if(formalCover){
   let current=0;const stage=el('div'),paging=el('div','lesson-actions');
   const draw=()=>{stage.replaceChildren(pageAt(current));prev.disabled=current===0;next.disabled=current===book.pages.length-1;};
   const prev=button('Предыдущая страница',()=>{current--;draw();}),next=button('Следующая страница',()=>{current++;draw();});
   paging.append(prev,next);view.append(stage,paging);draw();
  }else for(const i of book.pages.keys())view.append(pageAt(i));
  const tools=el('div','lesson-actions');tools.append(button('Продолжить редактирование',()=>editor(structuredClone(book))),button('Распечатать книгу',()=>void print(book)),button('Мои книги',()=>void library()));if(selectBook)tools.append(button('Добавить в Великую книгу',()=>selectBook(book,status)));view.append(tools);
 }
 async function library(){
  base('Моя книга историй');const run=generation;
  view.append(el('p','speech-grown','Книги хранятся в этом браузере. Очистка его данных может удалить их. Расскажи историю по картинкам своими словами.'),button('Новая книга',()=>editor(newBook()),true));
  try{
   const books=(await store.all()).sort((a,b)=>b.updated-a.updated);if(run!==generation||!view.isConnected)return;
   if(!books.length)status.textContent='Здесь появятся твои книги.';
   for(const book of books){
    const card=el('article','story-saved'),actions=el('div','lesson-actions');
    actions.append(button('Открыть книгу',()=>open(book)),button('Создать копию',async()=>{
     try{const copy={...structuredClone(book),id:crypto.randomUUID(),title:(book.title||'Моя история').slice(0,70)+' (копия)',created:Date.now(),updated:Date.now()};await store.save(copy);open(copy);}
     catch{status.textContent='Не удалось скопировать книгу.';}
    }),button('Удалить книгу',()=>{
     const ask=el('div','lesson-actions');ask.dataset.confirmBook='';
     ask.append(el('p','','Удалить книгу из подборки?'),button('Да, удалить',async()=>{try{await store.remove(book.id);void library();}catch{status.textContent='Не удалось удалить книгу.';}}),button('Отмена',()=>ask.remove()));
     card.querySelector('[data-confirm-book]')?.remove();card.append(ask);
    }));
    card.append(el('h3','',book.title.trim()||'Моя история'));if(formalCover)card.append(board(book.pages[0]));card.append(actions);view.append(card);
   }
  }catch{if(generation===run)status.textContent='Хранилище книг сейчас недоступно. Можно создавать и скачивать страницы.';}
 }
 void library();
}
