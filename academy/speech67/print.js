import {button,el} from '../writing/ui.js';
import {picture} from '../speech/art.js';
import {paperBoat} from '../data/speech67/archipelago.js';
import {libraryTexts} from '../data/speech67/archive.js';

export const prints=[
 ['Обобщающие слова','Разрежьте карточки. Предложите собрать две группы и объяснить их названия.',
  [['Яблоко','apple'],['Груша','pear'],['Слива','plum'],['Чашка','cup'],['Миска','bowl'],['Тарелка','plate']]],
 ['Синонимы и антонимы','Прочитайте слова и попросите найти близкое или противоположное. Обсудите контекст.',
  [['Смелый','bridge'],['Храбрый','bridge'],['Грустный','sad'],['Печальный','sad'],['Широкий','wide67'],['Узкий','narrow67']]],
 ['Многозначные слова','Попросите придумать две фразы со словом «ручка» и две фразы со словом «крыло».',
  [['Ручка чашки','cuphandle67'],['Ручка двери','doorhandle67'],['Ручка для письма','pen67'],['Крыло птицы','birdwing67'],['Крыло самолёта','planewing67']]],
 ['Родственные слова','Соберите семьи слова «лес» и слова «вода». Проговорите связь по смыслу.',
  [['Лес','tree'],['Лесной','tree'],['Лесник','adult'],['Вода','water'],['Водный','boat'],['Водичка','cup']]],
 ['Грамматические упражнения','Договорите вслух прилагательное и формы после «много». Используйте картинки и не требуйте письма.',
  [['Красная …','ribbon67'],['Красное …','apple'],['Много …','pear'],['Много …','orange67'],['Синие …','blueflower67'],['Много …','chair']]],
 ['Пространственные предлоги','Вырежьте карточку мяча и двигайте её по картинке. Попросите положить мяч на стол, под стол и в коробку.',
  [['Игровое поле','spatialBackdrop67'],['Мяч','ball'],['Из-за дерева','tree'],['Из-под стола','table']]],
 ['Диалоговые ситуации','Распределите роли. Выберите тему разговора, задайте уточняющий вопрос, начните и завершите беседу.',
  [['Потерянный мяч','ball'],['Встреча у башни','high67'],['Рисунок для выставки','picture'],['Как пройти к мосту?','bridge']]],
 ['Планы описаний','Выберите экспонат. Разрешите менять порядок опор. Уточните только деталь, которая помогает слушателю.',
  [['Название','glassy67'],['Внешний вид','eye'],['Часть','cuphandle67'],['Материал','glassy67'],['Назначение','lantern67']]],
 ['Сюжетные последовательности','Разрежьте и перемешайте картинки. Предложите восстановить ход событий и рассказать историю.',paperBoat.map(([,art])=>['',art]).reverse()],
 ['Планы пересказов','Прочитайте рассказ из примечания, затем расположите опоры по порядку. Поддержите пересказ своими словами.',
  libraryTexts.glove.events,libraryTexts.glove.text],
 ['Рифмы','Прочитайте слова вслух и найдите пары. Затем предложите придумать новую рифму.',
  [['Кот','cat'],['Рот','mouth'],['Дом','low67'],['Сом','fish'],['Сад','garden'],['Наряд','dress']]],
 ['Конструкторы сказок','Выберите героя и место. Добавьте исходное событие, одно действие и результат. Говорить можно по карточкам.',
  [['Герой','fabul67'],['Место','garden'],['Начало','letter'],['Действие','arrow'],['Результат','lantern67']]],
 ['Шаблоны иллюстрированных книг','Нарисуйте обложку и картинки. Можно рассказать книгу вслух без записи текста.',
  [['Обложка'],['Первая сцена'],['Следующее событие'],['Завершение']]],
];
export function mountPrint(root){
 const selected=el('select');selected.setAttribute('aria-label','Раздел печатных материалов');
 const monochrome=el('input');monochrome.type='checkbox';
 const econom=el('label','','Экономичная печать');econom.append(monochrome);
 const area=el('section','speech67-print-sheet');
 function draw(){
  const [title,instruction,cards,story]=prints[Number(selected.value)];
  area.classList.toggle('speech67-economy',monochrome.checked);
  area.replaceChildren(el('h1','',title),el('p','',instruction));
  if(story)area.append(el('p','',story));
  const grid=el('div','speech67-print-grid');
  for(const [label,art] of cards){
   const tile=el('article');
   if(art)tile.append(picture(art));else tile.classList.add('speech67-draw-here');
   tile.append(el('p','',label));grid.append(tile);
  }
  area.append(grid);
 }
 prints.forEach(([label],i)=>{const entry=el('option','',label);entry.value=String(i);selected.append(entry);});
 selected.addEventListener('change',draw);monochrome.addEventListener('change',draw);
 function print(){
  const sheet=area.cloneNode(true);
  sheet.id='speech67-print-only';
  document.body.append(sheet);document.body.classList.add('speech67-print-open');
  const cleanup=()=>{sheet.remove();document.body.classList.remove('speech67-print-open');};
  window.addEventListener('afterprint',cleanup,{once:true});window.print();
 }
 root.append(el('h1','','Мастерская печатных материалов'),selected,econom,button('Печать на A4',print,true),area);draw();
}
