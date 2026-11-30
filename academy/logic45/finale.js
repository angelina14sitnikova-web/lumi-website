import { el,button } from '../writing/ui.js';
import { image } from '../logic/art.js';
import { diploma } from '../logic/finale.js';
import { drag } from '../logic/board.js';
import { styles,graphic,link,hero } from '../logic/ui.js';
import { lessonUrl,programUrl } from '../course-model.js';

const title='Древо мудрости';
const diplomaTitle='Исследователь Изумрудного королевства Академии Луми';
const leafProgress='lumi.academy.logic45.tree.v1';
const branches=[
 {x:13,y:58,path:'M208 216q-70-59-151-53',game:'lens'},
 {x:13,y:35,path:'M211 198q-51-82-154-100',game:'collector'},
 {x:32,y:17,path:'M209 192q-14-86-75-142',game:'patterns'},
 {x:50,y:11,path:'M210 215q-15-91 0-184',game:'order'},
 {x:69,y:17,path:'M213 193q16-87 78-145',game:'mosaic'},
 {x:87,y:35,path:'M212 199q55-82 153-102',game:'nature'},
 {x:87,y:58,path:'M211 214q65-63 154-52',game:'solutions'},
];
const treeImage=(opened,ready)=>image(
 '<defs><linearGradient id="wisdom-sky" x2="0" y2="1"><stop stop-color="#e5f1d4"/><stop offset="1" stop-color="#a8d6c6"/></linearGradient></defs>'+
 '<rect x="0" y="0" width="420" height="280" rx="19" fill="url(#wisdom-sky)"/>'+
 '<ellipse cx="210" cy="253" rx="142" ry="17" fill="#6c9d844d"/>'+
 '<path d="M157 250q44-17 40-91l14-29 13 29q-4 74 40 91-38-14-52 0-25-12-55 0" fill="#957350"/>'+
 branches.map(({x,y,path},i)=>{
  const glow=opened.has(i);
  const puts=[[6,14],[16,-12],[-20,-3],[15,20],[-13,18]];
  return '<g class="'+(glow?'logic45-lit-branch':'')+'"><path d="'+path+'" fill="none" stroke="'+(glow?'#be9249':'#827762')+'" stroke-width="12" stroke-linecap="round"/>'+
   (glow?puts.map(([dx,dy],j)=>'<ellipse cx="'+(x*4.2+dx)+'" cy="'+(y*2.8+dy)+'" rx="15" ry="8" fill="'+(j%2?'#e1c66c':'#589f70')+'" transform="rotate('+((j%2?1:-1)*31)+' '+(x*4.2+dx)+' '+(y*2.8+dy)+')"/>').join('')+
   '<circle cx="'+(x*4.2+8)+'" cy="'+(y*2.8+26)+'" r="6" fill="#ffdd81"/>' : '')+'</g>';
 }).join('')+
 (ready?Array.from({length:16},(_,i)=>'<circle class="logic45-wisdom-light" cx="'+(38+i*23)+'" cy="'+(72+(i*71)%145)+'" r="'+(2+i%4)+'" fill="'+(i%2?'#fff9bf':'#fffae7')+'" style="animation-delay:'+i*55+'ms"/>').join(''):''),
 '0 0 420 280'
);

export function mountEmeraldFinale(host,course,complete,stars){
 styles();
 host.classList.add('logic-finale');document.body.classList.add('logic-finale-page');
 document.title=title+' · Академия Луми';
 const top=hero(7,course.modules[6]),nav=el('div','lesson-actions');
 nav.append(link('К урокам',programUrl(course)),link('В мастерскую','emerald-workshop.html'),link('В Академию',course.agePage));
 if(!complete){
  host.replaceChildren(top,el('h1','',title),el('p','','Пройдено '+stars+' из 42 уроков. Собери все семь листьев, чтобы открыть зал.'),nav);
  return;
 }
 const surface=el('section','logic45-wisdom-surface');
 const tree=el('div','logic45-wisdom-tree');
 const inventory=el('div','logic-field');
 const gallery=el('div','logic45-wisdom-worlds');
 const result=el('section','logic-final-result');
 const caption=el('p','logic-caption','Возьми лист и положи его на ветвь с таким же знаком.');
 const status=el('p','logic-feedback');status.setAttribute('role','status');
 const opened=new Set();
 let selected=null;
 try{
  const loaded=JSON.parse(localStorage.getItem(leafProgress)??'[]');
  if(Array.isArray(loaded))for(const key of loaded)if(Number.isInteger(key)&&branches[key])opened.add(key);
 }catch{}
 function place(i,j){
  if(opened.has(j))return;
  if(i==null){status.textContent='Сначала выбери лист.';return;}
  if(i!==j){status.textContent='Найди ветвь со знаком этого листа.';return;}
  selected=null;opened.add(i);
  try{localStorage.setItem(leafProgress,JSON.stringify([...opened]));}catch{}
  status.textContent=course.modules[i].logicKey+' зажёг ветвь.';
  render();
 }
 function render(){
  const ready=opened.size===branches.length;
  tree.replaceChildren(treeImage(opened,ready));
  inventory.replaceChildren();gallery.replaceChildren();
  caption.hidden=ready;
  for(const [i,module] of course.modules.entries()){
   const {x,y,game}=branches[i],lit=opened.has(i);
   const target=button('',()=>place(selected,i));
   target.className='logic45-branch-target'+(lit?' is-lit':'');
   target.style.left=x+'%';target.style.top=y+'%';target.dataset.slot=i;
   target.setAttribute('aria-label',(lit?'Ветвь зажглась. ':'Ветвь. ')+module.logicKey);
   target.append(graphic(module.logicKeyArt));
   target.disabled=lit;tree.append(target);
   if(lit){
    const play=link(module.location,'emerald-workshop.html?game='+game);
    play.prepend(graphic(module.cover));
    gallery.append(play);
    continue;
   }
   const leaf=button('',()=>{
    selected=selected===i?null:i;render();
    inventory.querySelector('[data-leaf="'+i+'"]')?.focus({preventScroll:true});
   });
   leaf.className='logic-tile logic-movable'+(selected===i?' logic-chosen':'');
   leaf.setAttribute('aria-label',module.logicKey);leaf.setAttribute('aria-pressed',String(selected===i));
   leaf.dataset.leaf=i;leaf.append(graphic(module.logicKeyArt));
   const suppress=drag(leaf,surface,i,place);
   leaf.addEventListener('click',event=>{if(suppress())event.stopImmediatePropagation();},true);
   inventory.append(leaf);
  }
  if(!ready||result.childElementCount)return;
  const starList=el('div','logic-final-stars');
  starList.setAttribute('aria-label',stars+' звезды');
  for(let i=0;i<stars;i++){const star=el('span','','★');star.setAttribute('aria-hidden','true');starList.append(star);}
  const awards=el('div','logic-rewards logic-final-rewards');
  for(const module of course.modules)awards.append(graphic(module.logicMedal,module.reward),graphic(module.logicKeyArt,module.logicKey));
  result.append(el('h2','','Древо засияло!'),el('p','','Луми поздравляет тебя с путешествием по Изумрудному королевству.'),
   starList,awards,diploma(course,stars,{title:diplomaTitle,tokens:'листьев',filename:'lumi-emerald-explorer.png'}));
  top.querySelector('img:nth-child(2)').src='logic45/media/lumi-8.webp';
  nav.append(link('Пройти курс ещё раз',lessonUrl(course,course.modules[0],course.modules[0].lessons[0])));
 }
 surface.append(tree,caption,inventory,status,gallery);
 host.replaceChildren(top,el('h1','',title),surface,result,nav);render();
}
