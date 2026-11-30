import { findCourse,programUrl } from '../course-model.js';
import { mountRound } from '../logic/course.js';
import { styles,hero,link } from '../logic/ui.js';
import { icon } from '../logic/art.js';
import { mountFreeBuild } from './construction.js';
import { el,button } from '../writing/ui.js';

const course=findCourse('logic-4-5');
const root=document.querySelector('#emerald-workshop');
const free=['circle:red','circle:gold:small','square:blue','triangle:mint','rectangle:rose','triangle:gold:small','square:purple:small','oval:blue'];
const games=[
 {id:'lens',title:'Волшебная лупа',art:'color',module:0,lessons:[0,2,5]},
 {id:'collector',title:'Коллекционер',art:'basket',module:1,lessons:[2,4,5]},
 {id:'patterns',title:'Фабрика узоров',art:'ribbon',module:2,lessons:[4]},
 {id:'order',title:'Башня порядка',art:'gear',module:3,lessons:[1,3]},
 {id:'mosaic',title:'Мозаичная мастерская',art:'part',module:4,lessons:[0,3]},
 {id:'nature',title:'Лаборатория природы',art:'plant',module:5,lessons:[0,1,2],open:true},
 {id:'motion',title:'Лаборатория движения',art:'ball',module:5,lessons:[3],open:true},
 {id:'guesses',title:'Академия догадок',art:'gem',module:6,lessons:[1]},
 {id:'solutions',title:'Дворец разных решений',art:'bridge',module:6,lessons:[2]},
 {id:'builder',title:'Конструктор Изумрудного королевства',art:'house',module:6,lessons:[]},
];
styles();
root.classList.add('logic-lesson');
let active;
const gameUrl=game=>'emerald-workshop.html?'+new URLSearchParams({game:game.id});
const menu=()=>{
 active?.dispose();
 const options=el('div','logic-workshop-options');
 for(const game of games){
  const item=link(game.title,gameUrl(game));
  item.prepend(icon(game.art));options.append(item);
 }
 root.replaceChildren(hero(7,course.modules[6]),el('h1','','Мастерская исследователя'),options,link('К курсу',programUrl(course)));
};
function practice(game,index=0){
 active?.dispose();
 const module=course.modules[game.module];
 const nav=el('div','lesson-actions');
 nav.append(link('Все игры','emerald-workshop.html'),link('К курсу',programUrl(course,module)));
 const panel=el('div');
 root.replaceChildren(el('h1','',game.title),nav,panel);
 if(game.id==='builder'){active=mountFreeBuild(panel,free);return;}
 const rounds=game.lessons.flatMap(i=>module.lessons[i].practice.flatMap(task=>task.rounds));
 const options=game.open
  ? [...new Map(rounds.filter(round=>round.kind==='experiment').map(round=>[round.world,round])).values()]
  : rounds;
 if(!options.length){menu();return;}
 const current=options[index];
 if(options.length>1)nav.append(button('Другой вариант',()=>practice(game,(index+1)%options.length)));
 nav.append(button('Заново',()=>practice(game,index)));
 const round=game.open?{...current,prompt:'Меняй условия, проверяй и наблюдай. Можно выбрать любой вариант.',
  goals:[{label:'Выбери условия своего опыта.',inputs:{},outcome:{},example:{}}],
  compare:false,guess:null,distinct:null}:current;
 active=mountRound(panel,round,{next:()=>practice(game,(index+1)%options.length)});
}
const requested=games.find(game=>game.id===new URLSearchParams(location.search).get('game'));
if(requested)practice(requested);
else menu();
