import { theme,hero } from './ui.js';
import { el,button } from '../writing/ui.js';
import { image } from '../logic/art.js';
import { diploma } from '../logic/finale.js';
import { drag } from '../logic/board.js';
import { graphic,link } from '../logic/ui.js';
import { lessonUrl,programUrl } from '../course-model.js';

const title='Кристалл воспоминаний';
const diplomaTitle='Хранитель волшебных воспоминаний Академии Луми';
const shardProgress='lumi.academy.memory45.crystal.v1';
const positions=[
 {x:34,y:32,shape:'176 36 124 75 138 115 185 105',color:'#66bb91',game:'lens'},
 {x:49,y:22,shape:'176 36 224 24 260 85 188 105',color:'#b79bdb',game:'cabinet'},
 {x:65,y:34,shape:'224 24 277 70 280 112 260 85',color:'#e8b661',game:'forest'},
 {x:35,y:59,shape:'138 115 185 105 201 151 170 198 119 164',color:'#d99fc0',game:'music'},
 {x:50,y:56,shape:'185 105 260 85 249 158 201 151',color:'#81b6db',game:'train'},
 {x:65,y:58,shape:'260 85 280 112 280 160 231 198 249 158',color:'#73c3bf',game:'mirrors'},
];
const crystalImage=(opened,ready)=>image(
 '<defs><linearGradient id="memory-sky" x2="0" y2="1"><stop stop-color="#e4e9f3"/><stop offset="1" stop-color="#a4d3d2"/></linearGradient></defs>'+
 '<rect width="400" height="255" rx="19" fill="url(#memory-sky)"/><ellipse cx="200" cy="225" rx="100" ry="18" fill="#709b99"/>'+
 '<path d="M130 204h140l23 23H107z" fill="#afc6bd" stroke="#e2bd75" stroke-width="5"/>'+
 positions.map(({shape,color},i)=>'<polygon points="'+shape+'" fill="'+(opened.has(i)?color:'#547b8260')+'" stroke="'+(opened.has(i)?'#fff0c6':'#73969c')+'" stroke-width="3" class="'+(opened.has(i)?'logic45-lit-branch':'')+'"/>').join('')+
 (ready?Array.from({length:16},(_,i)=>'<circle class="logic45-wisdom-light" cx="'+(26+i*23)+'" cy="'+(33+(i*43)%160)+'" r="'+(2+i%3)+'" fill="#fff6c3" style="animation-delay:'+i*42+'ms"/>').join(''):''),
 '0 0 400 255'
);

export function mountFinale(host,course,complete,stars){
 theme();
 host.classList.add('logic-finale');document.body.classList.add('logic-finale-page');
 document.title=title+' · Академия Луми';
 const top=hero(course.modules[5],6),nav=el('div','lesson-actions');
 nav.append(link('К урокам',programUrl(course)),link('В лабораторию','memory-lab.html'),link('В Академию',course.agePage));
 if(!complete){
  host.replaceChildren(top,el('h1','',title),el('p','','Пройдено '+stars+' из 36 уроков. Собери шесть осколков, чтобы открыть зал.'),nav);
  return;
 }
 const surface=el('section','logic45-wisdom-surface');
 const tree=el('div','logic45-wisdom-tree memory45-crystal');
 const inventory=el('div','logic-field');
 const gallery=el('div','logic45-wisdom-worlds');
 const result=el('section','logic-final-result');
 const caption=el('p','logic-caption','Возьми осколок и установи его на подходящее гнездо.');
 const status=el('p','logic-feedback');status.setAttribute('role','status');
 const opened=new Set();
 let selected=null;
 try{
  const loaded=JSON.parse(localStorage.getItem(shardProgress)??'[]');
  if(Array.isArray(loaded))for(const key of loaded)if(Number.isInteger(key)&&positions[key])opened.add(key);
 }catch{}
 function place(i,j){
  if(opened.has(j))return;
  if(i==null){status.textContent='Сначала выбери осколок.';return;}
  if(i!==j){status.textContent='Найди гнездо такого цвета.';return;}
  selected=null;opened.add(i);
  try{localStorage.setItem(shardProgress,JSON.stringify([...opened]));}catch{}
  status.textContent=course.modules[i].location+' оживает!';
  render();
 }
 function render(){
  const ready=opened.size===positions.length;
  tree.replaceChildren(crystalImage(opened,ready));
  inventory.replaceChildren();gallery.replaceChildren();
  caption.hidden=ready;
  for(const [i,module] of course.modules.entries()){
   const {x,y,game}=positions[i],lit=opened.has(i);
   const target=button('',()=>place(selected,i));
   target.className='logic45-branch-target'+(lit?' is-lit':'');
   target.style.left=x+'%';target.style.top=y+'%';target.dataset.slot=i;
   target.setAttribute('aria-label',(lit?'Осколок на месте. ':'Гнездо. ')+module.shardName);
   target.append(graphic(module.memoryShard));
   target.disabled=lit;tree.append(target);
   if(lit){
    const play=link(module.location,'memory-lab.html?game='+game);
    play.prepend(graphic(module.cover));
    gallery.append(play);
    continue;
   }
   const leaf=button('',()=>{
    selected=selected===i?null:i;render();
    inventory.querySelector('[data-shard="'+i+'"]')?.focus({preventScroll:true});
   });
   leaf.className='logic-tile logic-movable'+(selected===i?' logic-chosen':'');
   leaf.setAttribute('aria-label',module.shardName);leaf.setAttribute('aria-pressed',String(selected===i));
   leaf.dataset.shard=i;leaf.append(graphic(module.memoryShard));
   const suppress=drag(leaf,surface,i,place);
   leaf.addEventListener('click',event=>{if(suppress())event.stopImmediatePropagation();},true);
   inventory.append(leaf);
  }
  if(!ready||result.childElementCount)return;
  const starList=el('div','logic-final-stars');
  starList.setAttribute('aria-label',stars+' звезды');
  for(let i=0;i<stars;i++){const star=el('span','','★');star.setAttribute('aria-hidden','true');starList.append(star);}
  const awards=el('div','logic-rewards logic-final-rewards');
  for(const module of course.modules)awards.append(graphic(module.memoryMedal,module.reward),graphic(module.memoryShard,module.shardName));
  result.append(el('h2','','Остров вспомнил!'),el('p','','Луми поздравляет тебя. Все шесть осколков снова вместе.'),
   starList,awards,diploma(course,stars,{title:diplomaTitle,tokens:'осколков',filename:'lumi-memory-keeper.png',medal:course.modules[5].memoryMedal}));
  top.querySelector('img:nth-child(2)').src='memory45/media/lumi-7.webp';
  nav.append(link('Пройти курс ещё раз',lessonUrl(course,course.modules[0],course.modules[0].lessons[0])));
 }
 surface.append(tree,caption,inventory,status,gallery);
 host.replaceChildren(top,el('h1','',title),surface,result,nav);render();
}
