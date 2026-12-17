import { courseCompleted, celebrationUrl } from './activities/celebration.js';
import { canOpen, courseCounts, findCourse, isComplete, lessonUrl, moduleStars, practiceIsReady } from './course-model.js';

const catalog = document.querySelector('#modules');
const params = new URLSearchParams(location.search);
const course = findCourse(params.get('course') ?? undefined);
const startLogicMap = course?.id === 'logic-6-7'
  ? (await import('./logic67/course.js')).startMap : null;
const startMemoryMap = course?.id==='memory-6-7' ?
  (await import('./memory67/course.js')).startMemoryMap : null;
const startWritingMap = course?.id==='writing-6-7' ?
  (await import('./writing67/course.js')).mountWritingMap : null;
const updateLogicMap = startLogicMap ? ()=>startLogicMap(course,catalog) : null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function updateCatalog() {
  if (!course || !course.modules.length) {
    const notice = element('div', 'course-notice academy-frame');
    notice.append(element('p', '', course
      ? 'Список модулей и уроков появится здесь после утверждения программы.'
      : 'Эта учебная программа пока недоступна.'));
    if (!course) {
      document.querySelector('#course-title').textContent = 'Учебная программа';
      document.querySelector('#course-count').hidden = true;
    }
    catalog.replaceChildren(notice);
    return;
  }

  const list = element('ol', 'course-modules');
  course.modules.forEach((module, moduleIndex) => {
    const card = element('li', 'academy-frame course-module');
    const details = element('details');
    details.id = 'module-' + module.id;
    details.open = moduleIndex === 0 && !location.hash;
    const summary = element('summary');
    const cover = element('img', 'course-module-cover');
    cover.src = module.cover || course.icon;
    cover.alt = '';
    cover.width = 96;
    cover.height = 96;
    cover.loading = 'lazy';
    const name = element('span', 'course-module-name');
    name.append(element('span', 'course-kicker', 'Модуль ' + (moduleIndex + 1)), element('strong', '', module.title));
    if(module.location)name.append(element('span','',module.location));
    const count = element('span', 'course-module-count', 'Уроков: ' + module.lessons.length);
    summary.append(cover, name, count);
    const colorModule = module.lessons.some(lesson => lesson.format === 'colors');
    if (module.reward || colorModule || module.lessons.some(lesson => lesson.format === 'comparison')) {
      const stars = moduleStars(course, module);
      const progress = element('div', 'cmp-module-progress');
      const badge = element('span', stars === module.lessons.length ? 'cmp-medal' : 'cmp-module-star', '★');
      badge.setAttribute('aria-hidden', 'true');
      const text = element('div', '');
      text.append(element('strong', '', 'Звёздочки: ' + stars + ' из ' + module.lessons.length));
      if (stars === module.lessons.length) text.append(element('p', '', module.reward || (colorModule ? 'Радужная медаль Луми' : 'Медаль внимательного исследователя')));
      progress.append(badge, text);
      details.append(summary, progress);
      if (module.speechMedal && stars === module.lessons.length) {
        for (const [src,label] of [[module.speechMedal,module.reward],[module.speechLantern,module.speechLanternName]]) {
          const icon = element('img','course-module-cover');
          icon.src = src;
          icon.alt = label;
          details.append(icon);
        }
      }
      if (module.crystalArt && stars === module.lessons.length) {
        for(const [src,alt] of [[module.memoryMedal,module.reward],[module.crystalArt,module.crystal]]){
          const award=element('img','course-module-cover');award.src=src;award.alt=alt;details.append(award);
        }
      }
      if (module.memoryShard && stars === module.lessons.length) {
        for (const [src,label] of [[module.memoryMedal,module.reward],[module.memoryShard,module.shardName]]) {
          const badge = element('img','course-module-cover');
          badge.src=src;badge.alt=label;details.append(badge);
        }
      }
      if (module.logicMedal && stars === module.lessons.length) {
        for (const [src,label] of [[module.logicMedal,module.reward],[module.logicKeyArt,module.logicKey]]) {
          const icon = element('img', 'course-module-cover');
          icon.src = src;
          icon.alt = label;
          details.append(icon);
        }
      }
      if (module.literacyMedal && stars === module.lessons.length) {
        const medal = element('img', 'course-module-cover');
        medal.src = module.literacyMedal;
        medal.alt = module.reward;
        medal.width = medal.height = 80;
        details.append(medal);
        if(module.literacyCrystal){
          const crystal=element('img','course-module-cover');
          crystal.src=module.literacyCrystal;crystal.alt=module.crystal;
          details.append(crystal,element('p','',module.crystal));
        }
      }
      if (module.writingMedal && stars === module.lessons.length) {
        const medal = element('img', 'course-module-cover');
        medal.src = module.writingMedal;
        medal.alt = module.reward;
        medal.width = medal.height = 80;
        if(module.writingBrushImage){
          const brush=element('img','course-module-cover');brush.src=module.writingBrushImage;brush.alt=module.writingBrush;details.append(brush);
        }
        details.append(medal, element('p', '', module.writingBrush || 'Волшебная краска · ' + module.writingPaint));
      }
      if (module.memoryAlbum && stars === module.lessons.length) {
        const entry = element('figure', 'mem-album-page');
        const art = element('img');
        art.src = module.memoryAlbum.image;
        art.alt = '';
        art.loading = 'lazy';
        art.width = 160;
        art.height = 90;
        const medal = element('img');
        medal.src = module.memoryAlbum.medal;
        medal.alt = module.reward;
        medal.loading = 'lazy';
        medal.width = 60;
        medal.height = 60;
        entry.append(art, medal, element('figcaption', '', 'Страница альбома · ' + module.memoryAlbum.title));
        details.append(entry);
      }
    } else {
      details.append(summary);
    }

    if (!module.lessons.length) {
      details.append(element('p', 'course-module-empty', 'Уроки готовятся.'));
    } else {
      const lessons = element('ol', 'course-lessons');
      module.lessons.forEach((lesson, lessonIndex) => {
        const row = element('li', lesson.format === 'comparison'
          ? 'course-lesson-row cmp-course-row' : 'course-lesson-row');
        const number = (moduleIndex + 1) + '.' + (lessonIndex + 1);
        row.append(element('span', 'course-lesson-number', number));
        const link = element('a', '', lesson.title);
        link.href = lessonUrl(course, module, lesson);
        row.append(link);
        const complete = isComplete(course, module, lesson);
        const ready = practiceIsReady(lesson);
        const status = complete ? 'Пройден'
          : !canOpen(lesson) ? 'Скоро'
            : ready && lesson.reviewPending ? 'Пробный урок'
            : ready ? (['comparison', 'colors', 'sensory', 'memory34', 'memory45', 'memory56', 'memory67', 'writing34', 'writing45', 'writing56', 'writing67', 'literacy34', 'literacy45', 'literacy56', 'literacy67', 'logic34', 'logic45', 'logic56', 'logic67', 'speech34', 'speech45', 'speech56', 'speech67'].includes(lesson.format) ? 'Начать' : 'Доступен') : 'Объяснение доступно';
        row.append(element('span', 'course-status', status));
        const arrow = element('span', 'course-open-arrow', '→');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        lessons.append(row);
      });
      details.append(lessons);
    }
    card.append(details);
    list.append(card);
  });
  catalog.replaceChildren(list);
  startMemoryMap?.(course,catalog);
  startWritingMap?.(course,catalog);
  if (course.id==='logic-6-7' && updateLogicMap) updateLogicMap();
  if(course.id==='memory-5-6'){
    const map=element('a','academy-button','Карта архипелага');map.href=celebrationUrl(course);
    const lab=element('a','academy-button','Свободная лаборатория');lab.href='memory56-lab.html';
    const workshop=element('a','academy-button','Мастерская воспоминаний');workshop.href='memory56-lab.html?view=workshop';
    catalog.prepend(map,lab,workshop,element('p','','Семь кристаллов утратили силу. Помоги Луми и Хранителям вернуть свет Великого маяка.'));
  }
  if(course.id==='memory-4-5'){
    const lab=element('a','academy-button','Лаборатория воспоминаний');
    lab.href='memory-lab.html';catalog.prepend(lab);
  }
  if(course.id==='writing-5-6'){
    const links=[['Карта мастерских',celebrationUrl(course)],['Свободная графическая лаборатория','writing56-hall.html'],
      ['Художественная студия','writing56-hall.html?view=studio'],['Печатные задания A4','writing56-hall.html?view=print']];
    catalog.prepend(...links.map(([title,url])=>{const action=element('a','academy-button',title);action.href=url;return action;}),
      element('p','','Помоги Луми и семи Хранителям вернуть свет Золотому перу. Дополняй игры рисованием карандашом на бумаге.'));
  }
  if (['writing-3-4','writing-4-5'].includes(course.id)) {
    const studio = element('a', 'academy-button', 'Свободная мастерская');
    studio.href = 'writing-studio.html'+(course.id==='writing-4-5'?'?course=writing-4-5':'');
    if(course.id==='writing-4-5'){
      const guidance=element('p','','Игры дополняют рисование на бумаге и занятия со взрослым. Можно делать паузы и повторять задания в своём темпе.');
      const story=element('p','','Волшебная кисть потеряла силу. Помоги Луми собрать шесть кистей, вернуть королевству узоры и открыть выставку своих рисунков.');
      catalog.prepend(story,guidance);
    }
    catalog.prepend(studio);
  }
  if (['logic-3-4','logic-4-5'].includes(course.id)) {
    const emerald=course.id==='logic-4-5';
    const workshop = element('a','academy-button',emerald?'Мастерская исследователя':'Мастерская головоломок');
    workshop.href = emerald?'emerald-workshop.html':'logic-workshop.html';
    catalog.prepend(workshop);
  }
  if(course.id==='speech-5-6'){
    const workshop=element('a','academy-button','Свободная речевая мастерская');workshop.href='speech56-workshop.html';
    const book=element('a','academy-button','Моя книга историй');book.href='speech56-workshop.html?view=book';
    catalog.prepend(workshop,book,element('p','','Золотая книга потеряла десять глав. Помоги Луми вернуть их и открыть дворец.'));
  }
  if (['speech-3-4','speech-4-5'].includes(course.id)) {
    const workshop = element('a','academy-button','Свободная речевая мастерская');
    workshop.href = course.id === 'speech-4-5' ? 'speech45-workshop.html' : 'speech-workshop.html';
    catalog.prepend(workshop);
  }
  if (course.id==='literacy-5-6'){
    const lab=element('a','academy-button','Свободная звуковая лаборатория');lab.href='literacy56-lab.html';
    const atlas=element('a','academy-button','Мой звуковой атлас');atlas.href='literacy56-lab.html?view=atlas';
    catalog.prepend(lab,atlas,element('p','','В Алфавитном королевстве исчезли семь кристаллов. Помоги Луми вернуть звуки и восстановить Хрустальное сердце речи.'));
  }
  if (course.id==='literacy-4-5'){
    const workshop=element('a','academy-button','Свободная звуковая мастерская');
    workshop.href='crystal-workshop.html';catalog.prepend(workshop);
  }
  if (course.id==='logic-5-6') {
    const lab=element('a','academy-button','Свободная лаборатория');lab.href='logic56-lab.html';
    const workshop=element('a','academy-button','Мастерская юного изобретателя');workshop.href='logic56-lab.html?view=workshop';
    catalog.prepend(lab,workshop,element('p','','Великий механизм мудрости остановился. Помоги Луми найти семь шестерёнок и вернуть порядок в Королевство загадок.'));
  }
  if (course.id === 'literacy-6-7') {
    const map = element('a', 'academy-button', 'Великая звёздная азбука');
    map.href = celebrationUrl(course);
    const credits = element('a', 'academy-button', 'Источники аудиозаписей');
    credits.href = 'https://github.com/angelina14sitnikova-web/lumi-website/blob/work/literacy-6-7/academy/literacy67/AUDIO-SOURCES.md';
    catalog.prepend(
      element('p', '', 'Девять созвездий погасли. Пройди с Луми девять звёздных миров и верни свет Великой звёздной азбуке.'),
      element('p', '', 'В заданиях, где нет записи, образец читает взрослый. В уроках чтения взрослый помогает по необходимости.'),
      map, credits,
    );
  }
  if (!['literacy-6-7','logic-6-7','memory-6-7','writing-6-7'].includes(course.id) && courseCompleted(course)) {
    const celebration = element('a', 'academy-button', course.id==='writing-5-6'?'Академия Золотого пера':['writing-3-4','writing-4-5'].includes(course.id) ? 'Открыть выставку' : course.id === 'memory-5-6' ? 'Великий маяк воспоминаний' : course.id === 'memory-4-5' ? 'Кристалл воспоминаний' : course.id === 'memory-3-4' ? 'Открыть волшебный альбом' : course.id === 'literacy-3-4' ? 'Открыть праздник звуков' : course.id === 'literacy-5-6' ? 'Хрустальное сердце речи' : course.id === 'literacy-4-5' ? 'Дворец хрустального органа' : course.id === 'speech-3-4' ? 'Праздник слов' : course.id === 'speech-6-7' ? 'Открыть Великую книгу' : course.id === 'speech-5-6' ? 'Открыть Золотую книгу' : course.id === 'speech-4-5' ? 'Королевство живых историй' : course.id === 'logic-4-5' ? 'Древо мудрости' : course.id === 'logic-5-6' ? 'Великий механизм мудрости' : 'Праздник открытий ✨');
    celebration.href = celebrationUrl(course);
    catalog.prepend(celebration);
  }
}

function openModuleFromHash() {
  const current = [...catalog.querySelectorAll('details')].find(details =>
    '#' + encodeURIComponent(details.id) === location.hash);
  if (!current) return;
  current.open = true;
  current.scrollIntoView({ behavior: 'instant', block: 'start' });
}

if (course) {
  document.querySelector('#course-title').replaceChildren((course.id === 'math-6-7' ? 'Академия великих математических открытий' : course.id === 'math-5-6' ? 'Лаборатория математических открытий' : course.id === 'math-4-5' ? 'Мир чисел и фигур' : ['memory-3-4', 'memory-4-5', 'memory-5-6', 'memory-6-7', 'writing-3-4', 'writing-4-5', 'writing-5-6', 'writing-6-7', 'literacy-3-4', 'literacy-4-5', 'literacy-5-6', 'literacy-6-7', 'logic-3-4', 'logic-4-5', 'logic-5-6', 'logic-6-7', 'speech-3-4', 'speech-4-5', 'speech-5-6', 'speech-6-7'].includes(course.id) ? course.nameForCourse : course.title) + ' ',
    element('span', 'course-age-label', '· ' + course.age));
  const counts = courseCounts(course);
  const count = document.querySelector('#course-count');
  count.textContent = 'Модулей: ' + counts.modules + ' · Уроков: ' + counts.lessons;
  count.hidden = false;
  if (course.id === 'speech-6-7') {
    const ready = course.modules.filter(module => module.lessons.every(practiceIsReady)).length;
    count.after(
      element('p', 'course-kicker', 'Девять печатей исчезли, и страницы Великой книги опустели. В первой земле Луми и совёнок Лекс возвращают слова жителям.'),
      element('p', 'course-kicker', 'Готовых модулей: ' + ready + ' из ' + counts.modules + '.'),
    );
    const note = element('aside', 'academy-frame course-foundation');
    note.append(element('p', '', 'Авторский игровой курс для речевой практики. На занятиях можно слушать, играть с карточками и отвечать вслух. Читать и писать самостоятельно не требуется.'));
    const links=element('nav','lesson-actions');
    for(const [label,view] of [['Карта королевства','map'],['Свободная речевая лаборатория','lab'],['Литературная студия и библиотека','book'],['Материалы для печати','print']]){
      const target=element('a','academy-button',label);target.href='speech67-workshop.html?view='+view;links.append(target);
    }
    note.append(links);
    document.querySelector('.course-hero').after(note);
  }
  if (course.id === 'memory-4-5') {
    count.after(element('p','course-kicker','Кристалл воспоминаний распался на шесть осколков. Помоги Луми вернуть их острову.'));
    document.querySelector('#course-room .academy-age-lumi').src = 'memory45/media/lumi-1.webp';
  }
  if (course.id === 'literacy-4-5' && course.modules.some(module => module.lessons.some(lesson => lesson.reviewPending))) {
    count.after(element('p', 'course-kicker', 'Пробная версия. Слуховая проверка отдельных записей ещё продолжается. Задания можно проходить вместе со взрослым.'));
  }
  const main = document.querySelector('#academy-main');
  main.classList.replace('academy-tone-3-4', course.ageTone);
  main.dataset.courseTheme = course.theme;
  if(course.id==='speech-5-6'){
    const workshop=element('a','academy-button','Свободная речевая мастерская');workshop.href='speech56-workshop.html';
    const book=element('a','academy-button','Моя книга историй');book.href='speech56-workshop.html?view=book';
    catalog.prepend(workshop,book,element('p','','Золотая книга потеряла десять глав. Помоги Луми вернуть их и открыть дворец.'));
  }
  if (['speech-3-4','speech-4-5'].includes(course.id)) {
    main.dataset.speechCourse = '';
    document.querySelector('#course-room .academy-age-lumi').src = '../images/lumi-transparent.png';
  }
  if (['logic-3-4','logic-4-5','logic-5-6'].includes(course.id)) {
    main.dataset.logicCourse = '';
    const portraits={
      'logic-3-4':'../images/lumi-transparent.png',
      'logic-4-5':'logic45/media/lumi-1.webp',
      'logic-5-6':'logic56/media/lumi-1.webp',
    };
    document.querySelector('#course-room .academy-age-lumi').src=portraits[course.id];
  }
  const art = document.querySelector('#course-room-art');
  art.alt = course.room.alt;
  art.width = course.room.width;
  art.height = course.room.height;
  art.src = course.room.image;
  document.querySelector('#course-room').hidden = false;
  document.querySelector('.academy-return').href = course.agePage;
  const [ages] = course.age.split(' ');
  document.querySelector('#program-back-label').textContent = 'К предметам для ' + ages + ' лет';
  if (course.readingNote) {
    const note = element('aside', 'academy-frame course-foundation');
    const source = element('a', '', 'Разъяснение о приёме в первый класс');
    source.href = course.readingSource;
    note.append(element('p', '', course.readingNote), element('p'));
    note.lastChild.append(source);
    document.querySelector('.course-hero').after(note);
  }
  document.title = course.title + ' · ' + course.age + ' — Академия Луми';
}
updateCatalog();
openModuleFromHash();
window.addEventListener('hashchange', openModuleFromHash);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    const open = [...catalog.querySelectorAll('details[open]')].map(details => details.id);
    updateCatalog();
    open.forEach(id => { const details = document.getElementById(id); if (details) details.open = true; });
  }
});
