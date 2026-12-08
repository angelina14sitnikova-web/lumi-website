import {findCourse,programUrl} from '../course-model.js';
import {el} from '../writing/ui.js';
import {link} from '../speech/ui.js';
import {workshopUrl,mountGreatBook,mountKingdom,getStars} from './kingdom.js';
import {mountLab} from './lab.js';
import {mountStudio} from './studio.js';
import {mountPrint} from './print.js';
import {openVoice} from './course.js';

const root=document.querySelector('#great-book-workshop');
const course=findCourse('speech-6-7');
const view=new URLSearchParams(location.search).get('view')??'lab';
const nav=el('nav','lesson-actions');
nav.append(link('К урокам',programUrl(course)),link('Карта',workshopUrl('map')),link('Речевая лаборатория',workshopUrl('lab')),
 link('Литературная студия',workshopUrl('book')),link('Материалы для печати',workshopUrl('print')),link('В Академию','../academy.html'));
root.append(nav);
if(view==='map')mountKingdom(root,course);
else if(view==='finale')mountGreatBook(root,course);
else if(view==='print')mountPrint(root);
else if(['book','choose'].includes(view)){
 root.append(el('h1','','Литературная студия'));
 const voice=await openVoice({id:'speech-67-lesson-studio'});
 if(voice)window.addEventListener('pagehide',()=>voice.dispose(),{once:true});
 mountStudio(root,course,{voice,choose:view==='choose'&&getStars(course).every((count,i)=>count===course.modules[i].lessons.length)});
}else mountLab(root,course);
