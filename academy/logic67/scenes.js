import {el,button,reduced} from '../writing/ui.js';
import {initialState} from '../logic56/robot-model.js';
import {field,geometryGraphic,runAnimation} from './boards.js';
import {labModel} from './experiments.js';
import {visual, itemTile, islandArt, lumi, artImage} from './art.js';

const motion=(node,frames,duration=580,delay=0)=>{
  if(reduced()||!node.animate){
    Object.assign(node.style,frames.at(-1));return Promise.resolve();
  }
  return node.animate(frames,{duration,delay,fill:'both',easing:'ease-in-out'}).finished.catch(()=>{});
};

export function lighthouse(lit=false){
  const node=el('span','island-lighthouse');
  node.setAttribute('role','img');
  node.setAttribute('aria-label',lit?'Маяк зажжён':'Маяк погашен');
  node.dataset.lit=String(lit);
  node.append(el('i','island-beam'),el('i','island-lantern'),el('i','island-tower'));
  return node;
}
export function archipelago(course,starCounts=[],{links=false,url}={}){
  const map=el('div','island-map');
  for(const [index,module] of course.modules.entries()){
    const card=el(links?'a':'div','island-map-stop');
    if(links)card.href=url(module);
    const graphic=artImage(islandArt(index+1),'');
    const lit=(starCounts[index]??0)===module.lessons.length;
    card.dataset.lit=String(lit);
    card.append(graphic,lighthouse(lit),el('span','',module.location));
    map.append(card);
  }
  return map;
}

export function scenePlayer(host,scene,course) {
  const stage=el('div','island-stage');
  stage.dataset.scene=scene.kind;
  host.append(stage);
  let busy=false;
  async function play() {
    if(busy)return;
    busy=true;
    stage.replaceChildren();
    try{
      if(scene.kind==='map'){
        const map=archipelago(course);
        stage.append(map,lumi('island-map-mascot'));
        await motion(map,[{transform:'scale(.7)',opacity:.25},{transform:'scale(1)',opacity:1}]);
      } else if(scene.kind==='route'){
        const board=field(scene.map,initialState(scene.map));
        stage.append(board.host);
        const commands=el('div','island-scene-row');
        commands.append(...scene.program.map(direction=>visual({direction})));
        stage.append(commands);
        await runAnimation(scene.map,scene.program,board);
      } else if(scene.kind==='experiment'){
        const model=labModel(stage,scene.round);
        await model.play();
      } else if(scene.kind==='build'){
        const view={...scene,pieces:scene.silhouette.map(([shape])=>shape)};
        const picture=geometryGraphic(view);
        stage.append(picture);
        const placements=scene.silhouette.map(([,x,y,turn])=>[x,y,turn??0]);
        const full=geometryGraphic(view,placements,{outline:false});
        for(const [index,part] of [...full.children].entries()){
          picture.append(part);
          void motion(part,[{transform:'translate(-1.2px,-.5px)',opacity:0},{transform:'translate(0,0)',opacity:1}],550,index*140);
        }
      } else if(scene.kind==='grid'){
        const grid=el('div','island-mosaic');
        grid.style.setProperty('--columns',scene.cols);
        stage.append(grid);
        await Promise.all(scene.grid.map((id,index)=>{
          const cell=visual(scene.items[id]);grid.append(cell);
          return motion(cell,[{transform:'scale(.45)',opacity:.25},{transform:'scale(1)',opacity:1}],390,index*50);
        }));
      } else if(['group','venn','regroup','filter'].includes(scene.kind)){
        await grouping(stage,scene);
      } else if(scene.kind==='mirror'){
        const row=el('div','island-mirror-scene');
        stage.append(row);
        for(const [i,entry] of scene.items.entries()){
          const left=visual(entry),right=visual(entry);right.classList.add('island-reflection');
          row.append(left,el('i','island-axis'),right);
          await motion(right,[{transform:'scaleX(-1) translateX(40px)',opacity:0},{transform:'scaleX(-1)',opacity:1}],680,i*50);
        }
      } else {
        await objects(stage,scene);
      }
    } finally {busy=false;}
  }
  const replay=button('Показать ещё раз',()=>void play());
  host.append(replay);
  void play();
}

async function objects(stage,scene) {
  const row=el('div','island-scene-row');
  const pieces=scene.items.map((item,index)=>{
    if(index===scene.missing)return el('span','island-empty-slot');
    const tile=itemTile(item);
    if(scene.focus===index)tile.classList.add('island-guided');
    if(scene.block)tile.dataset.block=(Math.floor(index/scene.block)%2?'second':'first');
    return tile;
  });
  stage.append(row);
  row.append(...pieces);
  if(scene.features) {
    const clues=el('div','island-controls');
    stage.append(clues);
    for(const [i,name] of scene.features.entries()){
      const label=el('span','island-clue',name);
      if(scene.matches?.includes(i))label.classList.add('island-matched');
      clues.append(label);
      void motion(label,[{opacity:0},{opacity:1}],420,180+i*240);
    }
  }
  await Promise.all(pieces.map((piece,i)=>{
    const visual=piece.querySelector('.island-visual')??piece;
    if(scene.kind==='turn')return motion(visual,[{transform:'rotate(0deg)'},{transform:'rotate(90deg)'}],850,i*300);
    if(scene.kind==='compare')return motion(visual,[{transform:'scale(.65)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],700,i*210);
    if(scene.kind==='top')return motion(visual,[{transform:'perspective(240px) rotateX(45deg)',opacity:.35},
      {transform:'perspective(240px) rotateX(0deg)',opacity:1}],780,i*330);
    return motion(visual,[{transform:scene.kind==='shuffle'?'translateX(32px) rotate(15deg)':'translateY(20px) scale(.86)',opacity:.15},
      {transform:'translate(0,0) scale(1)',opacity:1}],550,i*(scene.kind==='story'?270:135));
  }));
}
async function grouping(stage,scene) {
  const row=el('div','island-scene-row'), destination=el('div','island-scene-dest');
  const tiles=scene.items.map(entry=>itemTile(entry));
  row.append(...tiles);
  stage.append(row);
  if(scene.kind==='filter'){
    const clues=el('div','island-controls');
    clues.append(...(scene.traits??[]).map(text=>el('span','island-clue island-matched',text)));
    stage.append(clues);
    await Promise.all(tiles.map((tile,i)=>motion(tile,scene.accepted.includes(i)?
      [{transform:'scale(.9)'},{transform:'scale(1.1)'},{transform:'scale(1)'}]:
      [{opacity:1},{opacity:.25,transform:'translateY(15px)'}],650,i*130)));
    return;
  }
  destination.classList.toggle('island-scene-venn',scene.kind==='venn');
  const labels=scene.traits??['Первая группа','Вторая группа'];
  const names=scene.kind==='venn'?[labels[0],'Общая область',labels[1],'Вне обручей']:labels;
  const bins=names.map(label=>{const item=el('div','island-scene-bin');item.append(el('strong','',label));return item;});
  destination.append(...bins);stage.append(destination);
  async function moveTo(rule) {
    const before=tiles.map(tile=>tile.getBoundingClientRect());
    tiles.forEach((tile,i)=>{const bin=bins[rule(i)]??bins[0];bin.append(tile);});
    await Promise.all(tiles.map((tile,i)=>{
      const after=tile.getBoundingClientRect();
      return motion(tile,[{transform:'translate('+(before[i].left-after.left)+'px,'+(before[i].top-after.top)+'px)'},
        {transform:'translate(0,0)'}],650,i*100);
    }));
  }
  if(scene.kind==='venn')await moveTo(i=>scene.targets[i]);
  else if(scene.kind==='regroup'){
    await moveTo(i=>scene.first.includes(i)?0:1);
    await moveTo(i=>scene.second.includes(i)?0:1);
  } else await moveTo(i=>scene.accepted.includes(i)?0:1);
}
