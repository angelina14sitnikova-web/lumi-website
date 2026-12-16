import {el} from '../writing/ui.js';
import {picture} from '../speech/art.js';
import {art as earlierArt} from '../literacy45/materials.js';

const asset = path => new URL('./media/' + path, import.meta.url);
const lumi = new URL('../../images/lumi-transparent.png', import.meta.url);
const chipLabels = {vowel:'Гласный · круг',hard:'Твёрдый согласный · квадрат',soft:'Мягкий согласный · ромб',
  consonant:'Согласный · квадрат', mark:'Место звука', marked:'Место заданного звука'};
export function soundTokens(ids) {
  const box = el('div', 'literacy67-sound-row');
  for (const id of ids) {
    const chip = el('span', 'literacy67-chip');
    chip.dataset.chip = id;
    chip.setAttribute('role','img');
    chip.setAttribute('aria-label',chipLabels[id]);
    box.append(chip);
  }
  return box;
}

export function syllableTokens(ids) {
  const box = el('div', 'literacy67-syllable-row');
  box.setAttribute('aria-label', ids.length + ' слогов' +
    (ids.includes('stress') ? '. Ударный слог: ' + (ids.indexOf('stress') + 1) : ''));
  for (const id of ids) {
    const chip = el('span', 'literacy67-syllable');
    if (id === 'stress') {
      const star = el('span', 'literacy67-accent-star');
      star.setAttribute('aria-hidden', 'true');
      chip.append(star);
    }
    chip.setAttribute('aria-hidden', 'true');
    box.append(chip);
  }
  return box;
}

const illustration = {
  rocket: 'rocket', landing: 'landing', letter: 'letter', phone: 'phone', voice: 'voice',
  vesta: 'vesta', flight: 'rocket', poppy:'poppy', crab:'crab', onion:'onion', air:'air',
  barrel:'barrel', bud:'bud', fire:'fire', juice:'juice', hatch:'hatch', lock:'lock',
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
  'vesta': 'Совёнок Веста', poppy:'Мак', crab:'Рак с клешнями', onion:'Репчатый лук',
  air:'Воздушная струя', barrel:'Бочка', bud:'Почка на веточке', fire:'Жар от огня',
  juice:'Стакан сока', hatch:'Люк', lock:'Навесной замок',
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
  if (id === 'moon' || id === 'raspberry') return image(new URL('../literacy56/media/' + id + '.webp', import.meta.url), id === 'moon' ? 'Луна' : 'Малина');
  if (id === 'sleeping-cat') return image(new URL('../literacy56/media/sleeping-cat.webp', import.meta.url), 'Спящий кот');
  if (id === 'playing-cat') return picture({props:[['cat',8,20,.75],['ball',70,74,.42]]});
  if (id === 'turtle') return picture('turtle67');
  if (id === 'pain') return picture({props:[['lumi',2,27,.73],['sad',76,26,.42]]});
  return id === 'footsteps' ? earlierArt(id) : picture(id);
}
const letterStrokes = {
  'a-left': 'M16 83 L50 16', 'a-right': 'M50 16 L84 83', 'a-cross': 'M31 55 H69',
  top: 'M16 16 H84', 'o-left': 'M50 16 A34 34 0 0 0 50 84',
  'o-right': 'M50 16 A34 34 0 0 1 50 84', 'u-left': 'M16 16 L50 51',
  'u-right': 'M84 16 L20 84', 'side-left': 'M18 16 V84', 'side-right': 'M82 16 V84',
  'i-diagonal': 'M18 84 L82 16',
  'n-bar': 'M18 51 H82', 'r-stem': 'M22 18 V85', 'r-loop': 'M22 18 H58 A17 17 0 0 1 58 52 H22',
  'g-stem': 'M20 18 V85', 'g-bar': 'M20 18 H82', 'k-upper': 'M22 51 L82 17', 'k-lower': 'M22 51 L82 84',
};
const letterAssemblies = {
  'А': ['a-left', 'a-right', 'a-cross'],
  'О': ['o-left', 'o-right'],
  'У': ['u-left', 'u-right'],
  'И': ['side-left', 'side-right', 'i-diagonal'],
  'Н': ['side-left','side-right','n-bar'],
  'Р': ['r-stem','r-loop'],
  'Г': ['g-stem','g-bar'],
  'К': ['r-stem','k-upper','k-lower'],
};

function drawLetterStrokes(strokes, label) {
  const box = el('div', 'literacy67-illustration literacy67-letter-strokes');
  const namespace = 'http://www.w3.org/2000/svg';
  const graphic = document.createElementNS(namespace, 'svg');
  graphic.setAttribute('viewBox', '0 0 100 100');
  graphic.setAttribute('aria-hidden', 'true');
  if (label) {
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', label);
  }
  for (const stroke of strokes) {
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', letterStrokes[stroke]);
    graphic.append(path);
  }
  box.append(graphic);
  return box;
}

export function assembledLetter(strokes) {
  return drawLetterStrokes(strokes, 'Выбранные детали буквы');
}

export function art(id) {
  if (!id) return null;
  if (id.startsWith('letters:')) return el('span', 'literacy67-letter-sample', id.slice(8));
  if (id.startsWith('letter-part:')) return drawLetterStrokes([id.slice(12)]);
  if (id.startsWith('letter-assembly:')) {
    const glyph = id.slice(16);
    return drawLetterStrokes(letterAssemblies[glyph], 'Образец буквы ' + glyph);
  }
  if (id.startsWith('syllable-row:')) return syllableTokens(Array(Number(id.slice(13))).fill('syllable'));
  if (id.startsWith('stress-row:')) {
    const [count, stress] = id.slice(11).split('-').map(Number);
    return syllableTokens(Array.from({length:count}, (_, index) => index === stress ? 'stress' : 'syllable'));
  }
  if (id.startsWith('chip:')) return soundTokens([id.slice(5)]);
  if (id.startsWith('sound-row:')) return soundTokens(id.slice(10).split('-'));
  if (id==='mark') return soundTokens(['mark']);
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

export function header(module, world) {
  const section = el('header', 'literacy67-hero');
  section.classList.toggle('literacy67-wide-world', world >= 4);
  section.append(image(asset('world-' + world + '.webp'), world >= 4 ? module.literacyGuardian : ''), el('p', '', module.location));
  const inhabitants = el('div', 'literacy67-characters');
  inhabitants.append(image(lumi, 'Луми'));
  if (world < 4) inhabitants.append(image(asset(module.literacyGuardianPicture ?? 'vesta.webp'), module.literacyGuardian ?? 'Совёнок Веста'));
  section.append(inhabitants);
  return section;
}
