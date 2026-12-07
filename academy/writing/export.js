import {BOARD} from './geometry.js';
import {paintStroke} from './canvas.js';
import {paperColors} from './ink.js';
import {downloadImage,printDrawing,saveDrawing,toBlob} from './gallery.js';
import {el,button} from './ui.js';

export async function picturePng({backdrop,ink,readPaper},scale=2){
  const sheet=el('canvas'), lines=el('canvas');
  sheet.width=lines.width=Math.round(BOARD.width*scale);
  sheet.height=lines.height=Math.round(BOARD.height*scale);
  const ctx=sheet.getContext('2d');
  ctx.fillStyle=paperColors[readPaper()]??paperColors.plain;
  ctx.fillRect(0,0,sheet.width,sheet.height);
  const clean=backdrop.cloneNode(true);
  clean.setAttribute('width',String(sheet.width));
  clean.setAttribute('height',String(sheet.height));
  const source='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clean));
  const svg=await new Promise((resolve,reject)=>{
    const picture=new Image();
    picture.onload=()=>resolve(picture);
    picture.onerror=()=>reject(new Error('The drawing background could not be rendered.'));
    picture.src=source;
  });
  ctx.drawImage(svg,0,0,sheet.width,sheet.height);
  const draw=lines.getContext('2d');
  draw.scale(scale,scale);
  for(const stroke of ink.read())paintStroke(draw,stroke);
  ctx.drawImage(lines,0,0);
  return toBlob(sheet);
}

export function installDrawingExport(context,{id,items,onSave,course,created,title,outlines,finalWork,baseItems}={}){
  const status=el('p','write-feedback');
  status.setAttribute('role','status');
  const advanced=['writing-4-5','writing-5-6'].includes(course);
  let active=false,current=id,createdAt=created;
  const field=el('input','write-drawing-title ym-disable-keys');
  field.type='text';field.maxLength=80;field.value=title??'';
  const label=el('label','write-drawing-label ym-hide-content','Название рисунка (по желанию)');label.append(field);
  async function perform(action){
    if(active)return;
    active=true;
    status.textContent='';
    try{
      const strokes=context.ink.read(),paper=context.readPaper(),decor=context.readItems?.()??items;
      const snapshot={backdrop:context.exportBackdrop?.()??context.backdrop.cloneNode(true),ink:{read:()=>strokes},readPaper:()=>paper};
      const png=await picturePng(snapshot);
      if(action==='save'){
        const thumbnailBytes=advanced?await (await picturePng(snapshot,.42)).arrayBuffer():undefined;
        const file=await saveDrawing({id:current,created:createdAt,png,paper,strokes,items:decor,outlines,baseItems,course,
          ...(advanced?{title:field.value.trim(),board:{...BOARD},thumbnailBytes,finalWork:Boolean(finalWork)}:{})});
        current=file.id;createdAt=file.created;
        status.textContent='Рисунок в галерее.';
        onSave?.(file);
      }else if(action==='print')await printDrawing(png);
      else downloadImage(png,'lumi-drawing.png');
    }catch{status.textContent=action==='save'?'Браузер не сохранил рисунок. Его можно скачать в PNG.':'Не удалось подготовить рисунок. Попробуй ещё раз.';}
    finally{active=false;}
  }
  if(advanced)context.toolbar.append(label);
  context.toolbar.append(button('Сохранить в галерею',()=>void perform('save'),true),button('Скачать PNG',()=>void perform('download')));
  if(advanced)context.toolbar.append(button('Печать',()=>void perform('print')));
  context.toolbar.append(status);
}
