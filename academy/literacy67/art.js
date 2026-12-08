import {el} from '../writing/ui.js';
import {picture} from '../speech/art.js';

const asset = path => new URL('./media/' + path, import.meta.url);
const lumi = new URL('../../images/lumi-transparent.png', import.meta.url);
const illustration = {
  rocket: 'rocket', landing: 'landing', letter: 'letter', phone: 'phone', voice: 'voice',
  vesta: 'vesta', flight: 'rocket',
};
const labels = {
  'conversation': 'Луми и Веста разговаривают',
  'phone': 'Луми говорит по телефону',
  'letter': 'Конверт с письмом',
  'book': 'Луми читает книгу',
  'tale': 'Веста слушает рассказ Луми',
  'writing': 'Веста пишет письмо',
  'sending': 'Письмо летит к получателю',
  'receiving': 'Луми получает письмо',
  'lumi-flight': 'Луми летит',
  'rocket': 'Ракета',
  'landing': 'Ракета над посадочной площадкой',
  'voice': 'Звуковая запись',
  'vesta': 'Совёнок Веста',
};

function image(src, alt) {
  const node = el('img');
  node.src = src;
  node.alt = alt;
  node.draggable = false;
  return node;
}

export function wordBlocks(words, {showText = false} = {}) {
  const row = el('div', 'literacy67-strip-row');
  row.setAttribute('aria-label', 'Слов на схеме: ' + words.length);
  for (const word of words) row.append(el('span', 'literacy67-strip', showText ? word : ''));
  return row;
}

const scenes = {
  conversation: ['lumi', 'voice', 'vesta'],
  phone: ['lumi', 'phone'],
  book: ['lumi', 'book'],
  tale: ['lumi', 'voice', 'vesta'],
  writing: ['vesta', 'paper', 'crayon'],
  sending: ['letter', 'rocket'],
  receiving: ['lumi', 'letter'],
  'lumi-flight': ['lumi', 'rocket'],
};

function objectArt(id) {
  if (id === 'lumi') return image(lumi, 'Луми');
  if (illustration[id]) return image(asset(illustration[id] + '.webp'), labels[id] ?? '');
  return picture(id);
}
export function art(id) {
  if (!id) return null;
  if (id.startsWith('scheme-')) return wordBlocks(Array(Number(id.at(-1))).fill(''));
  const box = el('div', 'literacy67-illustration');
  if (id === 'story') {
    for (const event of ['writing', 'sending', 'receiving']) box.append(art(event));
    box.classList.add('literacy67-story');
    return box;
  }
  if (scenes[id]) {
    box.dataset.art = id;
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', labels[id]);
    for (const item of scenes[id]) {
      const drawing = objectArt(item);
      drawing.setAttribute('aria-hidden', 'true');
      box.append(drawing);
    }
    return box;
  }
  box.append(objectArt(id));
  return box;
}

export function header(module) {
  const section = el('header', 'literacy67-hero');
  section.append(image(asset('world-1.webp'), ''), el('p', '', module.location));
  const inhabitants = el('div', 'literacy67-characters');
  inhabitants.append(image(lumi, 'Луми'), image(asset('vesta.webp'), 'Совёнок Веста'));
  section.append(inhabitants);
  return section;
}
