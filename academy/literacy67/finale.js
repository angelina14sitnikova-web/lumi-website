import {alphabet, consonants, vowels} from '../data/literacy67/activities.js';
import {moduleStars, programUrl} from '../course-model.js';
import {diploma} from '../speech/finale.js';
import {el} from '../writing/ui.js';
import {header} from './art.js';

const title = 'Великая звёздная азбука';
const certificate = 'Великий исследователь Алфавитной вселенной Академии Луми';

function link(text, href) {
  const node = el('a', 'academy-button', text);
  node.href = href;
  return node;
}

function image(src, alt) {
  const node = el('img');
  node.src = src;
  node.alt = alt;
  return node;
}

export function mountLiteracy67Finale(root, course, complete) {
  const css = el('link');
  css.rel = 'stylesheet';
  css.href = new URL('./course.css', import.meta.url);
  document.head.append(css);
  document.title = title + ' · Академия Луми';
  root.classList.add('literacy67', 'literacy67-finale', 'ym-hide-content');
  document.body.classList.add('literacy67-finale-page');

  const stars = course.modules.reduce((total, module) => total + moduleStars(course, module), 0);
  const links = el('nav', 'lesson-actions');
  links.setAttribute('aria-label', 'Навигация по Академии');
  links.append(link('К урокам курса', programUrl(course)), link('В Академию', course.agePage));
  const banner = header(course.modules.at(-1), 9);
  if (!complete) {
    root.replaceChildren(banner, el('h1', '', title),
      el('p', '', 'Собери звёзды всех уроков, чтобы зажечь девять созвездий. Сейчас у тебя ' + stars + ' из 54.'), links);
    return;
  }

  const map = el('section', 'literacy67-final-map');
  map.append(el('h2', '', 'Карта 33 букв'));
  const glyphs = el('ol', 'literacy67-alphabet-map');
  glyphs.setAttribute('aria-label', 'Русский алфавит по порядку');
  for (const glyph of alphabet) {
    const node = el('li', '', glyph);
    node.dataset.group = vowels.includes(glyph) ? 'vowel' : consonants.includes(glyph) ? 'consonant' : 'sign';
    glyphs.append(node);
  }
  map.append(glyphs, el('p', '', 'Розовый — гласные буквы, голубой — согласные, золотистый — Ь и Ъ.'));

  const starRow = el('div', 'literacy67-final-stars');
  starRow.setAttribute('role', 'img');
  starRow.setAttribute('aria-label', stars + ' звезды');
  for (let index = 0; index < stars; index++) {
    const star = el('span', '', '✦');
    star.setAttribute('aria-hidden', 'true');
    starRow.append(star);
  }

  const worlds = el('ol', 'literacy67-trophy-list');
  for (const [index, module] of course.modules.entries()) {
    const card = el('li', 'literacy67-trophy');
    const cover = module.cover ?? 'literacy67/media/world-' + (index + 1) + '.webp';
    const badges = el('div', 'literacy67-trophy-badges');
    badges.append(image(module.literacyMedal, module.reward), image(module.literacyCrystal, module.crystal));
    const label = link(module.location, programUrl(course, module));
    const guardian = module.literacyGuardian ?? 'Совёнок Веста';
    const picture = index < 3
      ? 'literacy67/media/' + (module.literacyGuardianPicture ?? 'vesta.webp')
      : cover;
    const portrait = image(picture, guardian);
    portrait.className = 'literacy67-trophy-world';
    card.append(portrait, label, el('p', '', guardian), badges,
      el('p', '', module.reward), el('p', '', module.crystal));
    worlds.append(card);
  }
  const award = diploma(course, stars, {certificate, recipient:'Исследователь Алфавитной вселенной',
    rewardText:'9 созвездий', filename:'lumi-alphabet-universe.png', medalCount:9,
    medalSource:course.modules.at(-1).literacyMedal});
  root.replaceChildren(banner, el('h1', '', title),
    el('p', '', 'Ты вернул свет всем созвездиям. Звёздные послания снова долетают до своих адресатов!'),
    el('p', '', stars + ' звезды · 9 медалей · 9 созвездий'), starRow, map, el('h2', '', 'Девять миров и их Хранители'), worlds, award, links);
}
