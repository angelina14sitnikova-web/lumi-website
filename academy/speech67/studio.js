import {storyStore} from '../speech45/stories.js';
import {mountBook} from '../speech56/book.js';

export const bookStore=storyStore('lumi.academy.speech67.books');
export const formats=[
 ['fairy','Сказка','Выбери сказочного героя. Какое необычное событие запустит сказку?'],
 ['adventure','Рассказ о приключении','Где герой начал путь и что с ним случилось?'],
 ['nature','Рассказ о природе','Опиши небо, растения и явление, которое заметил герой.'],
 ['friends','История о дружбе','Что друзья сделали вместе? Как один помог другому?'],
 ['mystery','Детективная история','Какую вещь потерял герой? Какая подсказка помогла её найти?'],
 ['description','Рассказ-описание','Выбери объект. Какие части и признаки важнее всего?'],
 ['riddle','Иллюстрированная загадка','Покажи признаки. Отгадку оставь на последней странице.'],
 ['poems','Книга стихотворений','Придумай две короткие строки и подбери к ним иллюстрацию.'],
 ['free','Свободная авторская история','Представь, с чего начинается твоя история и чем она может закончиться.'],
];
const cover=(module)=>'speech67/'+module.cover.replace(/^\.\//,'');
export const personalKey='lumi.academy.speech67.book-of-stories.project';
export function mountStudio(root,course,{voice,choose=false}={}){
 const heroes=[['lumi','Луми'],['owl67','Лекс'],['morph67','Морф'],['gramma67','Грамма'],['aria67','Ария'],['mira67','Мира'],
  ['oscar67','Оскар'],['stori67','Стори'],['archiveKeeper67','Архивариус'],['fabul67','Фабул']];
 const props=[['lantern67','Фонарь'],['map','Карта'],['book','Книга'],['airship67','Воздушный корабль'],
  ['letter','Письмо'],['whiteflower67','Цветок'],['ribbon67','Лента'],['mitten67','Рукавичка'],['star','Звезда']];
 const backgroundOptions=course.modules.map((m,i)=>[String(i+1),m.location]);
 function playPrompt(text,status){
  if(!voice){status.textContent='Прочитайте речевую опору вместе со взрослым.';return;}
  void voice.play(text).catch(()=>status.textContent='Прочитайте речевую опору вместе со взрослым.');
 }
 function selectBook(book,status){
  try{localStorage.setItem(personalKey,book.id);location.href='speech67-workshop.html?view=finale';}
  catch{status.textContent='Браузер не смог запомнить, какую книгу ты выбрал.';}
 }
 return mountBook(root,{store:bookStore,backgroundFor:id=>cover(course.modules[Number(id)-1]??course.modules[0]),
  backgroundOptions,heroes,props,formats,formalCover:true,playPrompt,selectBook:choose?selectBook:undefined});
}
